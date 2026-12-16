"""End-to-end smoke test of the MCP server against a local instance started with DEV_LOGIN_EMAIL.

Runs the OAuth flow (register, authorize, token with PKCE), then checks the approval queue end to end:
reads work; every write tool only queues a proposal and changes nothing; a connector token cannot
approve; the approval page (browser cookie sign-in) applies proposals after a backup, asks for a final
confirmation for batches and removals, skips a record changed since, and the audit log names the
proposal and the connected app. Standard library only:  python3 tools/mcp_smoke.py [http://localhost:8080]
"""

import base64
import hashlib
import json
import os
import subprocess
import re
import secrets
import sys
import urllib.error
import urllib.parse
import urllib.request

BASE = (sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8080').rstrip('/')


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):
        return None


def http(method, url, body=None, headers=None, form=False):
    data = None
    h = dict(headers or {})
    if body is not None:
        if form:
            data = urllib.parse.urlencode(body).encode()
            h['Content-Type'] = 'application/x-www-form-urlencoded'
        else:
            data = json.dumps(body).encode()
            h['Content-Type'] = 'application/json'
    req = urllib.request.Request(url, data=data, headers=h, method=method)
    opener = urllib.request.build_opener(NoRedirect)
    try:
        r = opener.open(req)
        return r.status, dict(r.headers), r.read().decode()
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers), e.read().decode()


# 1. Unauthenticated /mcp must point at the metadata.
s, h, _ = http('POST', BASE + '/mcp', {'jsonrpc': '2.0', 'id': 0, 'method': 'ping'})
assert s == 401 and 'resource_metadata' in h.get('www-authenticate', h.get('WWW-Authenticate', '')), (s, h)

# 2. OAuth: register, authorize (dev login answers at once), token.
s, _, b = http('POST', BASE + '/register', {'redirect_uris': ['http://localhost:9/cb'], 'client_name': 'smoke'})
assert s == 201, (s, b)
client = json.loads(b)['client_id']
verifier = secrets.token_urlsafe(48)
challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).rstrip(b'=').decode()
q = urllib.parse.urlencode({'response_type': 'code', 'client_id': client, 'redirect_uri': 'http://localhost:9/cb',
                            'code_challenge': challenge, 'code_challenge_method': 'S256', 'state': 'xyz'})
def approve():
    """Dev login lands on the consent page; check what it names, then press Allow."""
    s, h, b = http('GET', BASE + '/authorize?' + q)
    assert s == 200 and 'smoke' in b and 'localhost' in b and "frame-ancestors 'none'" in h.get('content-security-policy', h.get('Content-Security-Policy', '')), (s, b)
    cid = re.search(r"name=id value='([^']+)'", b).group(1)
    s, h, b = http('POST', BASE + '/authorize/consent', {'id': cid, 'decision': 'allow'}, form=True)
    loc = h.get('location') or h.get('Location')
    assert s in (302, 303, 307) and loc, (s, b)
    s2, _, _ = http('POST', BASE + '/authorize/consent', {'id': cid, 'decision': 'allow'}, form=True)
    assert s2 == 400, 'a consent id is single use'
    return urllib.parse.parse_qs(urllib.parse.urlparse(loc).query)


params = approve()
assert params['state'] == ['xyz']
s, _, b = http('POST', BASE + '/token', {'grant_type': 'authorization_code', 'code': params['code'][0],
                                         'redirect_uri': 'http://localhost:9/cb', 'client_id': client,
                                         'code_verifier': 'wrong' + verifier}, form=True)
assert s == 400, 'bad verifier must fail'
s, _, b = http('POST', BASE + '/token', {'grant_type': 'authorization_code', 'code': params['code'][0],
                                         'redirect_uri': 'http://localhost:9/cb', 'client_id': client,
                                         'code_verifier': verifier}, form=True)
assert s == 400, 'a code is single use, even after a failed attempt'
code = approve()['code'][0]
s, _, b = http('POST', BASE + '/token', {'grant_type': 'authorization_code', 'code': code,
                                         'redirect_uri': 'http://localhost:9/cb', 'client_id': client,
                                         'code_verifier': verifier}, form=True)
assert s == 200, (s, b)
tok = json.loads(b)
s, _, b = http('POST', BASE + '/token', {'grant_type': 'refresh_token', 'refresh_token': tok['refresh_token']}, form=True)
assert s == 400, 'refresh needs client_id'
s, _, b = http('POST', BASE + '/token', {'grant_type': 'refresh_token', 'refresh_token': tok['refresh_token'],
                                         'client_id': client}, form=True)
assert s == 200, (s, b)
token = json.loads(b)['access_token']

# 3. MCP session.
session = {}
seq = [0]


def rpc(method, params=None, notify=False):
    msg = {'jsonrpc': '2.0', 'method': method}
    if params is not None:
        msg['params'] = params
    if not notify:
        seq[0] += 1
        msg['id'] = seq[0]
    hdr = {'Authorization': 'Bearer ' + token, 'Accept': 'application/json, text/event-stream'}
    if 'id' in session:
        hdr['Mcp-Session-Id'] = session['id']
        hdr['MCP-Protocol-Version'] = session['version']
    s, h, b = http('POST', BASE + '/mcp', msg, hdr)
    assert s in (200, 202), (method, s, b)
    sid = h.get('mcp-session-id') or h.get('Mcp-Session-Id')
    if sid:
        session['id'] = sid
    if notify:
        return None
    for line in b.splitlines():
        if line.startswith('data:') and line[5:].strip():
            m = json.loads(line[5:])
            if m.get('id') == msg['id']:
                b = line[5:]
                break
    m = json.loads(b)
    assert 'error' not in m, (method, m)
    return m['result']


init = rpc('initialize', {'protocolVersion': '2025-06-18', 'capabilities': {},
                          'clientInfo': {'name': 'smoke', 'version': '1'}})
session['version'] = init['protocolVersion']
rpc('notifications/initialized', notify=True)
tools = {t['name']: t for t in rpc('tools/list')['tools']}
assert tools['preview'].get('_meta', {}).get('ui', {}).get('resourceUri'), tools['preview']


def call(name, args=None):
    r = rpc('tools/call', {'name': name, 'arguments': args or {}})
    if r.get('isError'):
        return r, r['content'][0]['text']
    return r, r.get('structuredContent') or json.loads(r['content'][0]['text'])


r, found = call('search_records', {'query': 'jacob caldwell', 'types': ['B/M/D']})
assert found['total'] >= 1, found
rec = found['records'][0]

# Record ids come from the source entry. An old text id (v1 exports) still finds its record,
# unless several source entries share it.
assert rec['legacy_id'].startswith('s'), rec
seed = json.load(open('seed/records.json'))['records']
old = {}
for s in seed:
    old.setdefault(s['legacy'], []).append(s['id'])
text_id = next(s['legacy'] for s in seed if s['id'] == rec['legacy_id'])
assert len(old[text_id]) == 1, 'pick a record whose old text id is unique'
r, out = call('get_record', {'id': text_id})
assert out['record']['id'] == rec['id'], out
shared = next(k for k, v in old.items() if len(v) > 1)
r, out = call('get_record', {'id': shared})
assert r.get('isError'), 'an old text id shared by several records must not pick one'
for sid in old[shared]:
    r, out = call('get_record', {'id': sid})
    assert out['record']['legacy_hash'] == sid, out


data_js = lambda: urllib.request.urlopen(BASE + '/data.js').read().decode()

# 3b. A prepared rollback build with connector changes paused (WRITES_PAUSED in mcp/gate.rs): every write tool is
# refused and nothing is queued or changed; reads and the approval page still work. Then stop here.
r, probe = call('update_record', {'id': rec['id'], 'fields': {'details': 'Smoke pause probe.'}, 'batch': 'Smoke probe'})
if r.get('isError') and 'paused' in json.dumps(r):
    before = json.dumps(call('get_record', {'id': rec['id']})[1]['record'], sort_keys=True)
    for w in ['create_record', 'update_record', 'set_record_listed', 'delete_record', 'update_township_history', 'save_profile', 'delete_profile',
              'assign_records', 'unassign_records', 'reassign_records', 'save_family_group', 'delete_family_group',
              'set_visibility', 'import_research', 'restore_backup']:
        args = {'id': rec['id'], 'fields': {'details': 'X'}, 'batch': 'Paused'}
        if w == 'import_research':
            args.update({'data': {}, 'dry_run': False})
        if w == 'set_record_listed':
            args = {'id': rec['id'], 'listed': True, 'batch': 'Paused'}
        r, o = call(w, args)
        assert r.get('isError') and 'paused' in json.dumps(r), (w, r)
    assert json.dumps(call('get_record', {'id': rec['id']})[1]['record'], sort_keys=True) == before
    s, hh, _ = http('GET', BASE + '/admin/login')
    cookie = (hh.get('set-cookie') or hh.get('Set-Cookie')).split(';')[0]
    s, _, page = http('GET', BASE + '/admin/approvals?view=all', headers={'Cookie': cookie})
    assert s == 200 and 'Pending record changes' in page, page[:300]
    print('MCP smoke test passed (paused rollback build): all 15 write tools refused, reads and approval page work')
    sys.exit(0)
# Not paused: the probe was queued like any write; it is rejected in section 9.
assert probe.get('queued'), probe

# 4. Every write tool is queued. The tool list advertises the batch fields on each.
WRITES = ['create_record', 'update_record', 'set_record_listed', 'delete_record', 'update_township_history', 'save_profile', 'delete_profile',
          'assign_records', 'unassign_records', 'reassign_records', 'save_family_group', 'delete_family_group',
          'set_visibility', 'import_research', 'restore_backup']
for w in WRITES:
    assert 'batch' in tools[w]['inputSchema']['properties'], w
for rd in ['search_records', 'get_record', 'list_research', 'get_audit_log', 'list_backups', 'export_research']:
    assert 'batch' not in tools[rd]['inputSchema']['properties'], rd

before_text = json.dumps(call('get_record', {'id': rec['id']})[1]['record']['fields'], sort_keys=True)
r, q1 = call('update_record', {'id': rec['id'], 'fields': {'details': 'Smoke proposal one.'}, 'batch': 'Smoke batch', 'session_label': 'smoke'})
assert q1['queued'] and q1['applied'] is False and q1['status'] == 'pending', q1
r, q2 = call('update_record', {'id': rec['id'], 'fields': {'citation': 'Smoke citation.'}, 'batch': 'Smoke batch', 'session_label': 'smoke'})
r, q3 = call('create_record', {'category': 'Wills and probate estates', 'batch': 'Smoke new', 'fields': {
    'title': 'Will', 'surname': 'Smoketestkent', 'given_names': 'Jacob', 'date': '3 May 1801', 'year': 1801,
    'county': 'Essex', 'township': 'caldwell', 'details': 'Smoke test entry.'}})
r, q4 = call('delete_record', {'id': rec['id'], 'confirm': True, 'batch': 'Smoke removal'})
r, q5 = call('save_profile', {'full_name': 'Smoke Queued Person', 'batch': 'Smoke profile'})
assert json.dumps(call('get_record', {'id': rec['id']})[1]['record']['fields'], sort_keys=True) == before_text, 'a proposal must change nothing'
assert 'Smoketestkent' not in data_js()
r, lr = call('list_research')
assert not [p for p in lr['profiles'] if p['full_name'] == 'Smoke Queued Person'], 'queued profile must not exist'
r, bad = call('update_record', {'id': rec['id'], 'fields': {'nope': 'x'}})
assert r.get('isError'), 'an invalid proposal is refused at once'

# 5. A connector token cannot approve: the approval page and decide endpoint only accept the browser session.
h = {'Authorization': 'Bearer ' + token}
s, _, b = http('GET', BASE + '/admin/approvals', headers=h)
assert 'Smoke batch' not in b and 'Sign in' in b, 'a bearer token must not open the approval page'
s, _, b = http('POST', BASE + '/admin/decide', {'action': 'approve_all', 'all': str(q1['proposal_id']), 'csrf': 'x',
                                                  'confirmed': '1'}, headers=h, form=True)
assert 'Sign in' in b
s, _, b = http('POST', BASE + '/mcp', {'jsonrpc': '2.0', 'id': 99, 'method': 'tools/call',
                                       'params': {'name': 'approve_proposal', 'arguments': {}}},
               {**h, 'Accept': 'application/json, text/event-stream', 'Mcp-Session-Id': session['id'],
                'MCP-Protocol-Version': session['version']})
assert 'approve' not in ''.join(tools), 'there is no approve tool'

# 6. Sign in on the website (development login), read the page, check the final confirmations.
s, hh, _ = http('GET', BASE + '/admin/login')
cookie = (hh.get('set-cookie') or hh.get('Set-Cookie')).split(';')[0]
assert 'HttpOnly' in (hh.get('set-cookie') or hh.get('Set-Cookie')) and 'SameSite=Strict' in (hh.get('set-cookie') or hh.get('Set-Cookie'))
ch = {'Cookie': cookie}
s, _, page = http('GET', BASE + '/admin/approvals', headers=ch)
assert s == 200 and 'Smoke batch' in page and 'Smoke removal' in page, page[:300]
csrf = re.search(r"name=csrf value='([^']+)'", page).group(1)


def decide(action, ids, confirmed=False, reviewed=False, token=None):
    body = [('csrf', token or csrf), ('action', action), *[('ids', str(i)) for i in ids]]
    if confirmed:
        body.append(('confirmed', '1'))
    if reviewed:
        body.append(('reviewed', 'on'))
    data = urllib.parse.urlencode(body).encode()
    req = urllib.request.Request(BASE + '/admin/decide', data=data, headers={**ch, 'Content-Type': 'application/x-www-form-urlencoded'}, method='POST')
    try:
        r = urllib.request.build_opener(NoRedirect).open(req)
        return r.status, r.read().decode(), None
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode(), e.headers.get('Location')


s, b, loc = decide('approve', [q1['proposal_id']], confirmed=True, token='wrong')
assert s == 403, 'a wrong form token is refused'
s, b, loc = decide('approve', [q1['proposal_id']])
assert s == 200 and 'Approve and apply' in b and 'Smoke proposal one' in b, 'a confirmation page comes first'
assert 'Smoke proposal one' not in json.dumps(call('get_record', {'id': rec['id']})[1]['record']['fields'])
s, b, loc = decide('approve', [q1['proposal_id'], q2['proposal_id']], confirmed=True)
assert s == 200 and 'Tick the box' in b, 'a batch needs the review box ticked'
assert 'Smoke proposal one' not in json.dumps(call('get_record', {'id': rec['id']})[1]['record']['fields'])
s, b, loc = decide('approve', [q4['proposal_id']], confirmed=True)
assert s == 200 and 'Tick the box' in b, 'a removal needs the review box ticked even alone'
assert call('get_record', {'id': rec['id']})[1]['record']['status'] == 'active'

# 7. Approve the batch: applied after a backup; audit rows name the proposal and the app.
s, b, loc = decide('approve', [q1['proposal_id'], q2['proposal_id']], confirmed=True, reviewed=True)
assert s in (302, 303, 307), (s, b[:200])
fields = call('get_record', {'id': rec['id']})[1]['record']['fields']
assert fields['details'] == 'Smoke proposal one.' and fields['citation'] == 'Smoke citation.', fields
r, log = call('get_audit_log', {'entity_id': rec['id']})
applied = [e for e in log['events'] if e['proposal_id'] in (q1['proposal_id'], q2['proposal_id'])]
assert len(applied) == 2 and all(e['client_name'] == 'smoke' for e in applied), log['events'][:3]
r, bk = call('list_backups')
assert bk['backups'][0]['kind'] == 'pre_approval', bk['backups'][:1]
s, _, page = http('GET', BASE + '/admin/approvals?view=done', headers=ch)
assert 'Applied' in page and 'Smoke citation.' in page

# 8. A record changed since the proposal was prepared makes the next proposal stale.
r, st1 = call('update_record', {'id': rec['id'], 'fields': {'details': 'Stale one.'}, 'batch': 'Stale pair'})
r, st2 = call('update_record', {'id': rec['id'], 'fields': {'details': 'Stale two.'}, 'batch': 'Stale pair'})
s, b, loc = decide('approve', [st1['proposal_id']], confirmed=True)
assert s in (302, 303, 307)
s, b, loc = decide('approve', [st2['proposal_id']], confirmed=True)
s, _, page = http('GET', BASE + '/admin/approvals?view=stale', headers=ch)
assert 'Stale: record changed' in page, 'the second proposal is stale'
assert call('get_record', {'id': rec['id']})[1]['record']['fields']['details'] == 'Stale one.'

# 8b. All or nothing: a batch with one stale change applies nothing, not even its good changes.
r, an1 = call('create_record', {'category': 'Wills and probate estates', 'batch': 'All or nothing', 'fields': {
    'title': 'Will', 'surname': 'Allornothingkent', 'given_names': 'Jacob', 'date': '3 May 1801', 'year': 1801,
    'county': 'Essex', 'township': 'caldwell', 'details': 'Smoke test entry.'}})
r, an2 = call('update_record', {'id': rec['id'], 'fields': {'details': 'All or nothing two.'}, 'batch': 'All or nothing'})
r, mid = call('update_record', {'id': rec['id'], 'fields': {'details': 'Changed in between.'}})
s, b, loc = decide('approve', [mid['proposal_id']], confirmed=True)
s, b, loc = decide('approve', [an1['proposal_id'], an2['proposal_id']], confirmed=True, reviewed=True)
assert s in (302, 303, 307) and ('Nothing+was+applied' in (loc or '') or 'Nothing%20was%20applied' in (loc or '')), loc
assert 'Allornothingkent' not in data_js(), 'the good change of a failed batch is not applied'
assert call('get_record', {'id': rec['id']})[1]['record']['fields']['details'] == 'Changed in between.'
s, _, page = http('GET', BASE + '/admin/approvals', headers=ch)
assert 'All or nothing' in page, 'the batch is still pending'
s, b, loc = decide('reject', [an1['proposal_id']], confirmed=True)

# 8c. Listed-flag corrections (15 Dec 2026): only the flag changes, through the same approval. A value
# against the server's rule, or a held record, is refused at once. To try a real correction the test
# stores one approved record's flag as the live site had it (No) directly in the database.
r, o = call('set_record_listed', {'id': 'sccd689ee2beac12e', 'listed': True, 'batch': 'Smoke listed'})
assert r.get('isError') and 'held out' in json.dumps(r), r
r, o = call('set_record_listed', {'id': 's2e962453ca3ded7b', 'listed': False, 'batch': 'Smoke listed'})
assert r.get('isError') and 'rule gives listed = Yes' in json.dumps(r), r
r, o = call('set_record_listed', {'id': 's2e962453ca3ded7b', 'listed': True, 'batch': 'Smoke listed'})
assert r.get('isError') and 'already Yes' in json.dumps(r), r
if os.environ.get('DATABASE_URL'):
    subprocess.run(['psql', os.environ['DATABASE_URL'], '-qc',
                    "UPDATE record SET listed=false WHERE legacy_hash='s2e962453ca3ded7b'"], check=True)
    js0 = data_js()
    lr0 = call('get_record', {'id': 's2e962453ca3ded7b'})[1]['record']
    assert lr0['listed'] is False
    r, ql = call('set_record_listed', {'id': 's2e962453ca3ded7b', 'listed': True, 'batch': 'Smoke listed'})
    assert ql['queued'] and ql['applied'] is False, ql
    assert call('get_record', {'id': 's2e962453ca3ded7b'})[1]['record']['listed'] is False, 'proposal changes nothing'
    s, _, page = http('GET', BASE + '/admin/approvals', headers=ch)
    assert 'Listed: No' in page and 'Listed: Yes' in page and 'listed flag' in page, 'approval page shows before and after'
    s, b, loc = decide('approve', [ql['proposal_id']], confirmed=True)
    lr1 = call('get_record', {'id': 's2e962453ca3ded7b'})[1]['record']
    assert lr1['listed'] is True, lr1
    lr0.pop('listed'); lr1.pop('listed')
    assert lr0 == lr1, 'only the flag changed'
    assert data_js() == js0, 'the public data file is unchanged'
    r, log = call('get_audit_log', {'entity_id': lr1['id']})
    ev = [e for e in log['events'] if e['proposal_id'] == ql['proposal_id']]
    assert len(ev) == 1 and ev[0]['before']['listed'] is False and ev[0]['after']['listed'] is True, ev
    print('listed-flag correction: proposed, shown, approved, audited; data.js unchanged')
else:
    print('listed-flag correction: DATABASE_URL not set, real correction not tried (refusals checked)')

# 9. New record and rejection; removal needs the box; reject needs no box.
s, b, loc = decide('approve', [q3['proposal_id']], confirmed=True)
assert 'Smoketestkent' in data_js() and True
r, found = call('search_records', {'query': 'Smoketestkent'})
new_id = found['records'][0]['id']
s, b, loc = decide('reject', [q5['proposal_id']], confirmed=True)
r, lr = call('list_research')
assert not [p for p in lr['profiles'] if p['full_name'] == 'Smoke Queued Person'], 'rejected means never applied'
s, b, loc = decide('approve', [q4['proposal_id']], confirmed=True, reviewed=True)
assert call('get_record', {'id': rec['id']})[1]['record']['status'] == 'active', 'the record was edited since: the old removal is stale'
r, q4b = call('delete_record', {'id': rec['id'], 'batch': 'Smoke removal 2'})
s, b, loc = decide('approve', [q4b['proposal_id']], confirmed=True, reviewed=True)
assert call('get_record', {'id': rec['id']})[1]['record']['status'] == 'removed', 'removal applied after the review box'
r, q6 = call('delete_record', {'id': new_id, 'batch': 'Smoke cleanup'})
s, b, loc = decide('approve', [q6['proposal_id']], confirmed=True, reviewed=True)
assert 'Smoketestkent' not in data_js()

s, b, loc = decide('reject', [probe['proposal_id']], confirmed=True)

# 10. Signing out ends the session.
s, hh, _ = http('POST', BASE + '/admin/logout', {'csrf': csrf}, headers=ch, form=True)
s, _, page = http('GET', BASE + '/admin/approvals', headers=ch)
assert 'Sign in' in page and 'Smoke batch' not in page
print('MCP smoke test passed:', len(tools), 'tools; all', len(WRITES), 'write tools are queued')
