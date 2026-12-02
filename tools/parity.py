"""Compare two records files from tools/extract/records.mjs: ids and every field the importer stores.

A table change must not change a record id (`id`) or the text the importer writes to `record`
(year, type, citation, details, place, marker keys, sections). `legacy` is not compared: the
importer keeps the stored `text_hash` of an existing record.

Records added to the list on purpose (approved by the researcher) are named, one page id per line,
in tools/parity_added.txt. Those may appear in the site file and not in the seed; nothing else may.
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
extra = B.keys() - A.keys()
unexpected = extra - ADDED
diff = []
for k in sorted(A.keys() & B.keys()):
    for f in FIELDS:
        if A[k].get(f) != B[k].get(f):
            diff.append((k, f, A[k].get(f), B[k].get(f)))
    if sorted(A[k]['sections']) != sorted(B[k]['sections']):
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
      and b['rowCount'] - a['rowCount'] == len(extra))
sys.exit(0 if ok else 1)
