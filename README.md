# Kent and Kint Records Map

The public site for the Kent and Kint Records Map (ourfamilytree.net), with research saved in
PostgreSQL and an MCP server through which the project administrators manage it from Claude.

## Run locally

```bash
cp .env.example .env        # ADMIN_EMAILS and DEV_LOGIN_EMAIL=dev@localhost: local sign-in skips Google
just db                     # Postgres on localhost:5442
just seed                   # map data and 956 record entries (900 listed)
just serve                  # http://localhost:8080
```

Connect an MCP client to `http://localhost:8080/mcp`. For example, in Claude Code:
`claude mcp add --transport http ourfamilytree http://localhost:8080/mcp`, then `/mcp` to sign in.

`just test` also runs the record-tool tests against PostgreSQL when `DATABASE_URL` is set (each
test makes and drops its own `oft_test_…` database, so the user needs CREATEDB).

## Records

Records are rows of the `record` table, one per entry of the page's record lists. Through MCP an
administrator can `create_record`, `update_record`, `delete_record` (marks it removed; nothing is
deleted) and `update_township_history` (old-township histories by key, e.g. `saddle`). Every change
runs in one transaction, is validated, goes to the audit log with its before and after, and is in
the next backup; `restore_backup` puts records and township histories back too.

A record keeps its id forever: the original records keep the id the page derived from their text,
new records use their UUID, and editing never changes either. After records are added or moved,
`just parity` followed by `just sections` stores the section names the site shows them under.

## Deploy (DigitalOcean App Platform)

The app is described by `.do/app.yaml`. App Platform builds the Dockerfile from `main` on every
push and serves HTTPS for `ourfamilytree.net`.

A deploy does not touch the data. The database is the source of truth: research, records and
township histories are changed through the MCP server, and `oft-api import-seed` is a manual
command, run only when the seed itself changes. It refuses to run after records or township
histories were edited through MCP (it would undo the edits) unless given `--force`.

The first start after the `0006` migration moves each record entry out of the datasets into its
`record` row (logged as "moved 956 record entries"); the page and every record id stay the same.

1. Managed Postgres cluster `ourfamilytree`, database `oft` owned by user `oft` (`ALTER DATABASE oft OWNER TO oft; ALTER SCHEMA public OWNER TO oft;` as `doadmin`, in database `oft`).
2. Google Cloud console: OAuth client of type "Web application" with the redirect URIs
   `https://ourfamilytree-4yskv.ondigitalocean.app/oauth/google/callback` and
   `https://ourfamilytree.net/oauth/google/callback`.
3. `doctl apps update <app-id> --spec .do/app.yaml` applies spec changes. `BASE_URL` is `${APP_URL}`.
4. DNS: point `ourfamilytree.net` and `www` at the app as the control panel shows (App → Settings →
   Domains).
5. In Claude, signed in as an `ADMIN_EMAILS` address: Settings → Connectors → Add custom connector →
   `https://ourfamilytree.net/mcp`.

The database connection verifies the server certificate with the cluster CA (`DATABASE_CA_CERT`,
bound from `${db.CA_CERT}`).
