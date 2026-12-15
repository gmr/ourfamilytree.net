#!/bin/sh
# Read-only report of the deployment safeguard's settings, for the "Safeguard settings" CI job. Changes nothing and
# never prints a secret or a setting's value: only whether things are set.
# Reports: whether the DigitalOcean token and app id reach this run, and which app the id names; whether Autodeploy is off for every component;
# whether APPROVER_EMAILS and ADMIN_EMAILS are set on the app; the commit DigitalOcean is serving now.
set -u
out() { echo "$1"; [ -n "${GITHUB_STEP_SUMMARY:-}" ] && echo "- $1" >> "$GITHUB_STEP_SUMMARY"; return 0; }
if [ -z "${DO_TOKEN:-}" ]; then out "DIGITALOCEAN_ACCESS_TOKEN: NOT available to this run"; else out "DIGITALOCEAN_ACCESS_TOKEN: available"; fi
if [ -z "${DO_APP_ID:-}" ]; then out "DO_APP_ID: NOT available to this run"; else out "DO_APP_ID: available"; fi
if [ -z "${DO_TOKEN:-}" ] || [ -z "${DO_APP_ID:-}" ]; then
  echo "::warning::Deployment safeguard layer 2 cannot work: the DigitalOcean token or app id is missing."; exit 0
fi
if ! doctl apps spec get "$DO_APP_ID" --format json > /tmp/oft-spec.json 2>/tmp/oft-spec.err; then
  out "App settings: could NOT be read with this token and app id ($(head -c 200 /tmp/oft-spec.err))"
  echo "::warning::The token or app id does not work."; exit 0
fi
doctl apps get "$DO_APP_ID" --output json > /tmp/oft-app.json 2>/dev/null || echo '[]' > /tmp/oft-app.json
python3 - /tmp/oft-spec.json /tmp/oft-app.json <<'PY'
import json, os, sys
spec = json.load(open(sys.argv[1]))
app = json.load(open(sys.argv[2]))
app = app[0] if isinstance(app, list) and app else (app if isinstance(app, dict) else {})
summ = os.environ.get("GITHUB_STEP_SUMMARY")
def out(s):
    print(s)
    if summ:
        open(summ, "a").write("- " + s + "\n")
name = spec.get("name", "?")
out("DO_APP_ID points to the app: %s%s" % (name, "" if name == "ourfamilytree" else " (NOT the website app 'ourfamilytree')"))
if name != "ourfamilytree":
    print("::warning::DO_APP_ID is not the website app")
comps = [c for k in ("services", "static_sites", "workers", "jobs") for c in spec.get(k) or []]
for c in comps:
    src = c.get("github") or c.get("git") or {}
    on = bool(src.get("deploy_on_push"))
    out("Autodeploy for %s: %s" % (c.get("name", "?"), "ON (layer 2 refuses to deploy)" if on else "off"))
    if on:
        print("::warning::Autodeploy is still on for " + c.get("name", "?"))
def has(key):
    envs = list(spec.get("envs") or []) + [e for c in comps for e in c.get("envs") or []]
    return [e for e in envs if e.get("key") == key and (e.get("value") or "").strip()]
for key in ("APPROVER_EMAILS", "ADMIN_EMAILS"):
    found = has(key)
    out("%s: %s" % (key, "set (%d place%s; value not shown)" % (len(found), "" if len(found) == 1 else "s") if found else "NOT set"))
dep = app.get("active_deployment") or {}
hashes = sorted({s.get("source_commit_hash") for s in dep.get("services") or [] if s.get("source_commit_hash")})
out("Serving now: deployment %s, commit %s" % (dep.get("id", "?"), ", ".join(hashes) or "not reported"))
PY
exit 0
