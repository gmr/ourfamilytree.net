#!/bin/sh
# Publish gate (deployment safeguard, Dec 2026). Run it just before a push to main; push only if it prints PASS.
#
#   sh tools/publish_gate.sh <publish-commit> <checked-commit>
#
# DigitalOcean deploys every push to main at once (Autodeploy is still on, and the GitHub "Deploy" job is not set up),
# so nothing on the server side can stop a bad deploy. This gate makes sure the code that reaches main has already
# passed every required check on GitHub:
#   1. <checked-commit> (the tip of the development branch) has all required checks finished and passed, run within
#      the last 24 hours (the live-data check uses that day's records);
#   2. <publish-commit> holds exactly the same site code as <checked-commit>, without the preview/ folder;
#   3. <publish-commit> sits directly on today's main, so the push adds nothing else.
# It writes nothing and changes nothing. Needs git and gh (read access to the repository's checks).
set -eu
PUB="${1:?publish commit}"; CHK="${2:?checked commit}"; REPO="${REPO:-gmr/ourfamilytree.net}"; MAXH="${MAX_AGE_HOURS:-24}"
REQUIRED="fmt, clippy, unit tests
Seed, parity, essential browser checks and MCP smoke test
Today's records (read-only snapshot of the live data)"
fail() { echo "FAIL: $*"; exit 1; }
git fetch -q origin main
PUB=$(git rev-parse --verify "$PUB^{commit}"); CHK=$(git rev-parse --verify "$CHK^{commit}"); MAIN=$(git rev-parse origin/main)
echo "publish $PUB, checked $CHK, main $MAIN"
# 1. required checks on the checked commit
RUNS=$(gh api "repos/$REPO/commits/$CHK/check-runs?per_page=100" --jq '.check_runs[]|[.name,.status,(.conclusion//""),(.completed_at//"")]|@tsv')
NOW=$(date -u +%s)
echo "$REQUIRED" | while IFS= read -r name; do
  line=$(printf '%s\n' "$RUNS" | awk -F'\t' -v n="$name" '$1==n' | head -1)
  [ -n "$line" ] || fail "check not found on $CHK: $name"
  st=$(printf '%s' "$line" | cut -f2); co=$(printf '%s' "$line" | cut -f3); at=$(printf '%s' "$line" | cut -f4)
  [ "$st" = completed ] && [ "$co" = success ] || fail "$name: $st $co"
  age=$(( (NOW - $(date -u -d "$at" +%s)) / 3600 ))
  [ "$age" -lt "$MAXH" ] || fail "$name passed $age hours ago (limit $MAXH): check again before publishing"
  echo "ok   $name ($co, $age h ago)"
done
# 2. same site code, no preview folder
git ls-tree -d --name-only "$PUB" | grep -qx preview && fail "the publish commit contains preview/"
[ -z "$(git diff --name-only "$CHK" "$PUB" -- . ':!preview')" ] || { git diff --stat "$CHK" "$PUB" -- . ':!preview'; fail "the publish commit differs from the checked code"; }
echo "ok   publish commit = checked code without preview/"
# 3. directly on main
[ "$(git rev-parse "$PUB^")" = "$MAIN" ] || fail "the publish commit is not directly on today's main ($MAIN)"
echo "ok   publish commit sits directly on main"
echo "PASS: $PUB may be pushed to main"
