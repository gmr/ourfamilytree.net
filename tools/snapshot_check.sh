#!/bin/sh
# Check this code against a read-only snapshot of today's records (technical audit, Dec 2026).
# 1. Takes the live site's public data file (https://ourfamilytree.net/data.js), or a saved copy given as
#    SNAPSHOT=path; nothing is written to the site or its database.
# 2. Builds two static copies of the site with that same data: the live code (BASE_REF, default origin/main)
#    and this code (the working tree).
# 3. Lists every record on both (tools/extract/records.mjs) and fails if a record is lost or added or its id
#    or text differs (tools/snapshot_compare.py); approved filing changes are listed, not failed.
# 4. Runs the essential browser checks (tools/extract/essential.mjs) on this code with today's records.
# Needs node with tools/extract installed (npm ci) and python3. PW_EXECUTABLE or PW_CHANNEL pick the browser.
set -eu
ROOT=$(cd "$(dirname "$0")/.." && pwd)
BASE_REF="${BASE_REF:-origin/main}"
WORK=$(mktemp -d)
trap 'kill $P1 $P2 2>/dev/null || true; git -C "$ROOT" worktree remove --force "$WORK/base-src" 2>/dev/null || true; rm -rf "$WORK"' EXIT
if [ -n "${SNAPSHOT:-}" ]; then cp "$SNAPSHOT" "$WORK/data.js"; else curl -fsSL https://ourfamilytree.net/data.js -o "$WORK/data.js"; fi
echo "snapshot: $(wc -c < "$WORK/data.js") bytes, $(grep -o 'const UPDATED=[^;]*' "$WORK/data.js")"
build() { # $1 source tree, $2 output folder
  (cd "$1" && DATA_URL=data.js sh tools/build_preview.sh >/dev/null && cp -r preview "$2" && rm -rf preview) && cp "$WORK/data.js" "$2/data.js"; }
git -C "$ROOT" worktree add -q --detach "$WORK/base-src" "$BASE_REF"
# the base may predate this script's preview builder changes; use this tree's builder for both
cp "$ROOT/tools/build_preview.sh" "$WORK/base-src/tools/build_preview.sh"
mkdir -p "$WORK/base-src/frontend/fonts"; [ -f "$WORK/base-src/frontend/favicon.svg" ] || touch "$WORK/base-src/frontend/favicon.svg"
# files the builder lists that the base (live code) may not have yet (the Virginia region, Dec 2026): empty stand-ins, so the base builds as it was
for f in region3.js region3-lines.js region3-terrain.js region3-map.js; do [ -f "$WORK/base-src/frontend/$f" ] || touch "$WORK/base-src/frontend/$f"; done
build "$WORK/base-src" "$WORK/base"
mkdir -p "$WORK/new-src/tools" && cp -r "$ROOT/frontend" "$WORK/new-src/" && cp "$ROOT/tools/build_preview.sh" "$ROOT/tools/preview_version.txt" "$WORK/new-src/tools/"
build "$WORK/new-src" "$WORK/new"
PORT1=${PORT1:-8191}; PORT2=${PORT2:-8192}
(cd "$WORK/base" && exec python3 -m http.server "$PORT1" >/dev/null 2>&1) & P1=$!
(cd "$WORK/new" && exec python3 -m http.server "$PORT2" >/dev/null 2>&1) & P2=$!
sleep 2
cd "$ROOT/tools/extract"
node records.mjs "http://localhost:$PORT1/index.html" "$WORK/rec-base.json"
node records.mjs "http://localhost:$PORT2/index.html" "$WORK/rec-new.json"
# integrity: no record lost or added, no id or record text changed (filing changes are listed only)
python3 "$ROOT/tools/snapshot_compare.py" "$WORK/rec-base.json" "$WORK/rec-new.json"
# the essential checks expect at least as many rows as the live code has records
MIN=$(python3 -c "import json,os,sys
h=sys.argv[2]; n=len([l for l in open(h) if l.strip() and not l.startswith('#')]) if os.path.exists(h) else 0
print(len(json.load(open(sys.argv[1]))['records'])-n)" "$WORK/rec-base.json" "$ROOT/tools/snapshot_rollback_hidden.txt" 2>/dev/null || echo 1)
node essential.mjs "http://localhost:$PORT2/index.html" "$MIN"
# personal names (report only, Preview 9.16): name-like phrases on today's records that are not in bold; a new
# record naming someone new shows up here until the name is added to PN_ASSOC or to tools/names_check_reviewed.txt
node names_check.mjs "http://localhost:$PORT2/index.html" || true
