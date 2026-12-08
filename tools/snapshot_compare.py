"""Record integrity between two listings of the SAME records (tools/extract/records.mjs output), made by the
live code and by new code from one read-only snapshot of today's data (tools/snapshot_check.sh).

Fails if any record is missing or added, or if a record's id, year, type, citation, details or place differs:
code must never change what a record says. Where a record is filed (sections, marker keys) may change with an
approved design change; those differences are listed for the report but do not fail.
"""
import json
import sys

a, b = (json.load(open(p)) for p in sys.argv[1:3])
A = {r['id']: r for r in a['records']}
B = {r['id']: r for r in b['records']}
TEXT = ('y', 't', 'c', 'd', 'p', 'year')
missing, extra = sorted(A.keys() - B.keys()), sorted(B.keys() - A.keys())
changed = [(k, f, A[k].get(f), B[k].get(f)) for k in sorted(A.keys() & B.keys()) for f in TEXT if A[k].get(f) != B[k].get(f)]
filing = [k for k in sorted(A.keys() & B.keys())
          if sorted(A[k].get('sections') or []) != sorted(B[k].get('sections') or []) or A[k].get('mk') != B[k].get('mk')]
print(f"records {len(A)} / {len(B)}; rows {a['rowCount']} / {b['rowCount']}; missing {len(missing)}; extra {len(extra)}; "
      f"changed text {len(changed)}; filing changed {len(filing)}; page errors {len(b['errors'])}")
for k in missing[:10]:
    print(f"  missing {k}")
for k in extra[:10]:
    print(f"  extra {k}")
for k, f, x, y in changed[:10]:
    print(f"  {k} {f}: {x!r} -> {y!r}")
for k in filing[:20]:
    print(f"  filing {k}: {A[k].get('sections')} {A[k].get('mk')} -> {B[k].get('sections')} {B[k].get('mk')}")
sys.exit(1 if (missing or extra or changed or b['errors']) else 0)
