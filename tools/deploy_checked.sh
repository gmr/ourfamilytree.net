#!/bin/sh
# Deployment safeguard, layer 2: deploys main to DigitalOcean from GitHub Actions, only after every check has passed
# (the "deploy" job in .github/workflows/ci.yml needs the three check jobs). It refuses to run while DigitalOcean's own
# Autodeploy is still on, because then DigitalOcean has already deployed the push without waiting for the checks.
#
# Needs: doctl signed in (DIGITALOCEAN_ACCESS_TOKEN), DO_APP_ID, GITHUB_SHA (the checked commit), git, python3, curl.
# Optional: SITE_URL (default https://ourfamilytree.net), HEALTH_TRIES (default 30, 10 s apart).
set -eu
APP="${DO_APP_ID:?DO_APP_ID}"; SHA="${GITHUB_SHA:?GITHUB_SHA}"; SITE="${SITE_URL:-https://ourfamilytree.net}"
TRIES="${HEALTH_TRIES:-30}"
fail() { echo "::error::$*"; exit 1; }

# 1. DigitalOcean Autodeploy must be off, or this safeguard protects nothing.
doctl apps spec get "$APP" --format json > /tmp/oft-spec.json || fail "could not read the app spec (token or app id wrong?)"
AUTO=$(python3 -c 'import json,sys
s=json.load(open(sys.argv[1]))
on=[c.get("name","?") for k in ("services","static_sites","workers","jobs") for c in s.get(k) or []
    if (c.get("github") or {}).get("deploy_on_push") or (c.get("git") or {}).get("deploy_on_push")]
print(",".join(on))' /tmp/oft-spec.json)
[ -z "$AUTO" ] || fail "DigitalOcean Autodeploy is still on for: $AUTO. Turn it off (App > Settings > the component > Source > Autodeploy) so only checked code is deployed. Nothing was deployed by this job."

# 2. Deploy only the commit that was checked: DigitalOcean deploys the newest commit on main, so if main has moved on,
#    leave it to the newer push's own run (its checks are still running).
git fetch -q origin main
HEAD=$(git rev-parse origin/main)
if [ "$HEAD" != "$SHA" ]; then
  echo "::notice::main has moved on to $HEAD; its own run deploys it after its checks. Nothing deployed for $SHA."
  exit 0
fi

# 3. Deploy and wait.
DEP=$(doctl apps create-deployment "$APP" --wait --format ID --no-header) || fail "the deployment failed; DigitalOcean keeps the previous version running"
DEP=$(printf '%s' "$DEP" | tail -1 | tr -d ' ')
[ -n "$DEP" ] || fail "no deployment id returned"
doctl apps get-deployment "$APP" "$DEP" --output json > /tmp/oft-dep.json || fail "could not read deployment $DEP"
python3 - "$SHA" /tmp/oft-dep.json <<'PY' || fail "deployment $DEP is not the checked commit or did not become active"
import json, sys
sha, path = sys.argv[1], sys.argv[2]
d = json.load(open(path))
d = d[0] if isinstance(d, list) else d
phase = d.get("phase")
hashes = [s.get("source_commit_hash") for s in d.get("services") or [] if s.get("source_commit_hash")]
print("deployment", d.get("id"), "phase", phase, "commits", hashes)
if phase != "ACTIVE":
    sys.exit("phase is %s, not ACTIVE" % phase)
if hashes and any(h != sha for h in hashes):
    sys.exit("deployed commit %s is not the checked commit %s" % (hashes, sha))
if not hashes:
    print("::warning::DigitalOcean did not report the deployed commit; checked only that the deployment is active")
PY

# 4. The live site answers.
i=0
until curl -fsS "$SITE/health" > /dev/null; do
  i=$((i+1)); [ "$i" -lt "$TRIES" ] || fail "$SITE/health does not answer after the deployment"
  sleep 10
done
echo "Deployed $SHA (deployment $DEP); $SITE/health answers."
