"""Compare two records files from tools/extract/records.mjs: ids and every field the importer stores.

A table change must not change a record id (`id`) or the text the importer writes to `record`
(year, type, citation, details, place, marker keys, sections). `legacy` is not compared: the
importer keeps the stored `text_hash` of an existing record.

Records added to the list on purpose (approved by the researcher) are named, one page id per line,
in tools/parity_added.txt. Those may appear in the site file and not in the seed; nothing else may.
Records whose filing was changed on purpose (approved) are named in tools/parity_changed.txt; their
sections, citation, place and marker keys may differ from the seed. Their year, type and details may not.
"""
import json
import os
import sys

FIELDS = ('y', 't', 'c', 'd', 'p', 'mk', 'year')

a, b = (json.load(open(p)) for p in sys.argv[1:3])
A = {r['id']: r for r in a['records']}
B = {r['id']: r for r in b['records']}
_added = os.path.join(os.path.dirname(__file__), 'parity_added.txt')
ADDED = {l.strip() for l in open(_added) if l.strip() and not l.startswith('#')} if os.path.exists(_added) else set()
_changed = os.path.join(os.path.dirname(__file__), 'parity_changed.txt')
CHANGED = {l.split()[0] for l in open(_changed) if l.strip() and not l.startswith('#')} if os.path.exists(_changed) else set()
FILING = ('c', 'p', 'mk', 'sections')
extra = B.keys() - A.keys()
unexpected = extra - ADDED
diff = []
for k in sorted(A.keys() & B.keys()):
    for f in FIELDS:
        if k in CHANGED and f in FILING:
            continue
        if A[k].get(f) != B[k].get(f):
            diff.append((k, f, A[k].get(f), B[k].get(f)))
    if k not in CHANGED and sorted(A[k]['sections']) != sorted(B[k]['sections']):
        diff.append((k, 'sections', A[k]['sections'], B[k]['sections']))
for k, f, x, y in diff[:10]:
    print(f"  {k} {f}: {x!r} -> {y!r}")
print(f"rows {a['rowCount']} / {b['rowCount']}; records {len(A)} / {len(B)}; "
      f"missing {len(A.keys() - B.keys())}; extra {len(extra)} ({len(extra) - len(unexpected)} approved); "
      f"changed fields {len(diff)}; "
      f"page errors {len(b['errors'])}")
for k in sorted(unexpected)[:10]:
    print(f"  unexpected extra record {k}")
ok = (not (A.keys() - B.keys()) and not unexpected and not diff and not b['errors']
      and b['rowCount'] - a['rowCount'] == sum(len(B[k]['sections']) for k in extra)
      + sum(len(B[k]['sections']) - len(A[k]['sections']) for k in (A.keys() & B.keys())))
sys.exit(0 if ok else 1)
