"""Record integrity between two listings of the SAME records (tools/extract/records.mjs output), made by the
live code and by new code from one read-only snapshot of today's data (tools/snapshot_check.sh).

Fails if any record is missing or added, or if a record's id, year, type, citation, details or place differs:
code must never change what a record says. Where a record is filed (sections, marker keys) may change with an
approved design change; those differences are listed for the report but do not fail.

An approved display rule (tools/snapshot_approved.json) may explain a text change: the change passes only if the
rule turns the old text into exactly the new text. Every such change is counted in the report.

Records the live code could not show and the new code lists on purpose (an approved new group, such as "Place not
stated", 13 Dec 2026) are named in tools/snapshot_added.txt; only those may be extra. Nothing may ever be missing,
except in a prepared rollback that Michelle approved: such a rollback commit (and only it) carries
tools/snapshot_rollback_hidden.txt, naming the records the older pages cannot show again (they stay in the database).
"""
import json
import os
import re
import sys

a, b = (json.load(open(p)) for p in sys.argv[1:3])
A = {r['id']: r for r in a['records']}
B = {r['id']: r for r in b['records']}
TEXT = ('y', 't', 'c', 'd', 'p', 'year')
PERIOD_FIELDS = ('c', 'd')

def period_only(x, y):
    """Approved display rule (Michelle, 21-22 Dec 2026): the page may add ONE closing period to a record's description.
    True only if removing exactly one '.' from the new text gives the old text, and that '.' follows a word or a closing
    bracket and is followed by a space or the end (so no text, link or other punctuation changes)."""
    if not isinstance(x, str) or not isinstance(y, str) or len(y) != len(x) + 1:
        return False
    for j, ch in enumerate(y):
        if ch == '.' and y[:j] + y[j + 1:] == x:
            if j > 0 and y[j - 1] not in ' .' and (j == len(y) - 1 or y[j + 1] == ' '):
                return True
    return False
missing, extra = sorted(A.keys() - B.keys()), sorted(B.keys() - A.keys())
_ap = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'snapshot_added.txt')
ADDED = {l.split()[0] for l in open(_ap) if l.strip() and not l.startswith('#')} if os.path.exists(_ap) else set()
_hp = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'snapshot_rollback_hidden.txt')
HIDDEN = {l.split()[0] for l in open(_hp) if l.strip() and not l.startswith('#')} if os.path.exists(_hp) else set()
hidden = [k for k in missing if k in HIDDEN]
missing = [k for k in missing if k not in HIDDEN]
shown = [k for k in extra if k in ADDED]
extra = [k for k in extra if k not in ADDED]
RULES = []
_rp = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'snapshot_approved.json')
if os.path.exists(_rp):
    RULES = [(r['name'], set(r['fields']), re.compile(r['pattern']), r['replace']) for r in json.load(open(_rp))['rules']]


def approved(f, x, y):
    if not isinstance(x, str) or not isinstance(y, str):
        return None
    for name, fields, pat, rep in RULES:
        if f in fields and pat.sub(rep, x) == y:
            return name
    return None


diff = [(k, f, A[k].get(f), B[k].get(f)) for k in sorted(A.keys() & B.keys()) for f in TEXT if A[k].get(f) != B[k].get(f)]
explained = {}
changed = []
for k, f, x, y in diff:
    n = approved(f, x, y)
    if not n and f in PERIOD_FIELDS and period_only(x, y):
        n = 'closing period added to a description (display only)'
    if n:
        explained[n] = explained.get(n, 0) + 1
    else:
        changed.append((k, f, x, y))
filing = [k for k in sorted(A.keys() & B.keys())
          if sorted(A[k].get('sections') or []) != sorted(B[k].get('sections') or []) or A[k].get('mk') != B[k].get('mk')]
print(f"records {len(A)} / {len(B)}; rows {a['rowCount']} / {b['rowCount']}; missing {len(missing)}; extra {len(extra)} (+{len(shown)} approved additions); "
      f"changed text {len(changed)}; filing changed {len(filing)}; page errors {len(b['errors'])}"
      + (f"; {len(hidden)} hidden again by an approved rollback" if hidden else ""))
for n, c in explained.items():
    print(f"  approved display rule, {c} changes: {n}")
for k in missing[:10]:
    print(f"  missing {k}")
for k in extra[:10]:
    print(f"  extra {k}")
for k, f, x, y in changed[:10]:
    print(f"  {k} {f}: {x!r} -> {y!r}")
for k in filing[:20]:
    print(f"  filing {k}: {A[k].get('sections')} {A[k].get('mk')} -> {B[k].get('sections')} {B[k].get('mk')}")
sys.exit(1 if (missing or extra or changed or b['errors']) else 0)
