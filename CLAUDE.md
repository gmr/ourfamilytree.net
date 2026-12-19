# CLAUDE.md

Guidance for Claude Code in this repository.

## Status

Read `docs/STATUS.md` first: open work, decisions made, and which thread handles what. Update it
when you finish or change a piece of work.

## Overview

The Kent and Kint Records Map (ourfamilytree.net): a public map of about 1,040 historical Kent/Kint/Kindt
records in northern New Jersey, plus research (profiles, family groups, record assignments) kept in
PostgreSQL. The site is read-only. Administrators change research, records and township histories only
through the MCP server, from Claude. PRD and design: `plans/` (local only, gitignored).

## Commands

```bash
just db                      # local Postgres on :5442 (copy .env.example to .env first)
just seed                    # load seed/ into the database (safe to re-run)
just serve                   # site + MCP on :8080
just ci                      # fmt-check, clippy -D warnings, unit tests
just smoke                   # MCP end-to-end test (server must run with DEV_LOGIN_EMAIL set)
just parity                  # By-year records of the running site vs seed/records.json
just sections                # store the section names the running site shows (after just parity)
```

## Architecture

- **The front end is the v114 page itself.** `tools/extract/split.mjs` cut the single-file page into
  `frontend/index.html` (markup and CSS) and `frontend/app.js` (its script without the data literals).
  The data literals live in the `dataset` table, and `/data.js` writes them back as `const X=...;`
  plus `const RID=...` (record ids) and `const RESEARCH=...` (published research only). Classic scripts share one global scope, so
  `app.js` runs unchanged. This is what gives exact parity with the original page.
- `frontend/app.js` and `frontend/index.html` are now source code (edited for: research from the
  server, no admin UI, the MCP App hook `window.__oftResearch`). Re-running `just split` overwrites them.
- **One continuous map.** `#map` is drawn in Web Mercator (`proj`/`unproj`, `MERC_S` in `app.js`) over a fixed frame
  (FRAMEMAX). Under it, `frontend/basemap-map.js` draws a MapLibre GL JS base map (vendored at `frontend/vendor/`, served
  as `/maplibre-gl.js`; no key, no other host) from `frontend/basemap.js` (Census 2020 counties, `tools/basemap_geo.py`).
  The base takes no input; it follows the SVG's viewBox. Without WebGL the map is drawn as before. The Upper Susquehanna
  region (`frontend/region2.js`, `region2-lines.js`, `region2-map.js`; see `docs/region2.md`) is drawn into `g.r2` of
  the same `#map`; the region buttons are shortcuts to views.
- **Key order matters.** `dataset.value` is `json`, not `jsonb`, and serde_json has `preserve_order`;
  the page iterates object keys. Do not change either.
- **Records are rows.** `record` holds one row per entry of the record lists (TLR, D, RATS,
  UNPLACED, UNPLACED_M and the items of R): `source_list`, `source_group` (R place key), `position`
  and `entry` (json, as the page reads it). Those datasets keep only a shell; `oft_db::page_datasets`
  fills them from the active rows in `position` order and adds `RID`, the id of each entry in the
  shape `sids()` returns (D, A, T, U, V, M by place). `app.js` reads ids from `RID`; it computes none.
- **A record id never changes.** `legacy_hash` is the page's row id (`data-rid`), stored, never
  recomputed. Seeded entries got the id the page used to derive from the entry (`s…`,
  `records::split_seed`, checked against all 900 in `seed/records.json`); new records use their
  UUID. `text_hash` keeps the old text id (`r…`, PRD §7.1) for v1 exports. Research links to
  records by UUID.
- `records::Ctx::derive` mirrors what the By-year list shows for an entry (year, type, citation,
  details, place, marker keys, `listed`); a test holds it to `seed/records.json`. Section names are
  page groupings: `import-sections` reads them from the running site (`just parity` output).
- TLR entries are stored as the page shows them (`records::normalize_tlr` runs at import; app.js no
  longer rewrites them). `just parity` fails if an id or stored field changes.
- `import-seed` loads the seed and refuses after MCP record edits unless `--force`. A record with
  assignments cannot be removed (by the seed or `delete_record`): unassign or move them first.
- **A deploy does not touch the data.** The database is the source of truth; nothing is wiped and
  repopulated on a push. Research, records and township histories (`OLDTW`) are changed through the
  MCP server, and `import-seed` is a manual command (`just seed` locally), run only when the seed
  itself changes.
- Crates: `oft-domain` (data.js writer, research JSON v1/v2, validation), `oft-db` (sqlx runtime
  queries, migrations in `crates/oft-db/migrations`), `oft-api` (Axum server, CLI, OAuth, MCP).
- MCP: `rmcp` streamable HTTP at `/mcp`, behind `auth::require_bearer`. The app is its own OAuth 2.1
  server (DCR + PKCE + refresh rotation), signs people in with Google, then shows a consent page
  naming the client. Only emails in `ADMIN_EMAILS` may sign in, and every MCP call re-checks it. `DEV_LOGIN_EMAIL` skips Google and is refused unless `BASE_URL` is localhost.
- Every MCP write: one transaction, an `audit_log` row, then `AppState::invalidate()` so data.js is
  rebuilt. Destructive tools require `confirm: true`. Record and township writes also take
  `oft_db::lock_entries`. Backups (`research_backup.records`) hold every entry and `OLDTW`; restore
  puts them back in the same transaction as the research.
- The `preview` tool is an MCP App (`ui://ourfamilytree/preview.html`): the whole page inlined, with
  research (drafts included) delivered in the tool result.

## Rules

- Records are never edited by research tools (PRD §4); only the record tools (`create_record`,
  `update_record`, `delete_record`, `update_township_history`) change them. `record.status` is soft
  delete only: never delete a record row.
- Document links (an image or book page) go in a record's `url` field (TLR index 10, D index 5),
  never in the citation or details; the citation keeps the rest of the source wording (book and
  page, collection, film number). The page shows the link as "image" ("book" for a book) and as
  "View the image" in a record's details, the same wording everywhere (`yLink` in `app.js`).
- Bold names (display only, `PN` in `app.js`, with the reviewed `PN_ASSOC` list): bold personal names only, Kent and
  associated people alike. Never bold geographic names (places, states, "South Hero"), government bodies ("State",
  "Commissioners"), occupational or other titles ("Sheriff", "Mr.", "Lord", "Widow"), legal terms ("Common Pleas",
  "Mortgagee") or descriptive words ("Compiler's", "Several"); the name next to them stays bold ("Sheriff Jacob K. Mead"
  bolds Jacob K. Mead). Such words go in `PN`'s `STOP` list, never words that are also surnames here (Squire, Sergeant,
  Clerk, Board, West). After a change, compare every bolded phrase before and after (Records and Name Index) and
  run `tools/extract/names_check.mjs` (Michelle, 11 Dec 2026).
- Name Index rows (`name_row`, Option B): changed only by `add_name_rows`, `update_name_row`, `remove_name_rows` (queued, approved on the website; `list_name_rows` reads). Rows never change a record; backups list them (`NAME_ROWS`) and a restore puts them back as they were (older backups without the key leave rows alone). Rules in `oft_domain::names`.
- Map entries (`map_entry`, 19 Dec 2026): Early Residents, haplogroup rings, added places and added lettered markers (kind
  `letter`, e.g. marker O) change only through `save_map_entries` / `remove_map_entries` (queued, approved on the website;
  `list_map_entries` reads). data.js writes `MAPRES`, `MAPHG`, `MAPPLACES` only when entries exist; letters join `R` and
  `LBL` without changing the stored R dataset. With no residents the Early residents box is hidden. Backups list them
  (`MAP_ENTRIES`). Rules in `oft_domain::mapdata`; approved data and checks in `tools/mapdata/`.
- Fields the page inserts as HTML (RATS entry, prose entries, R items, township histories) allow
  only `<b>` and `<i>`; links must be http(s) (`records::check_markup`, `check_url`).
- Record-tool tests (`crates/oft-api/src/mcp_record_tests.rs`) need `DATABASE_URL`; they skip without it.
- Never infer kinship or identity in code. No living people (dates after 1900 need a confirmation).
- Rust edition 2024.
- Deployment: DigitalOcean App Platform from `.do/app.yaml` (validate with `doctl apps spec validate`).
- Deployment safeguard (active since 15 Dec 2026). DigitalOcean's Autodeploy is off; the CI "deploy" job
  (`tools/deploy_checked.sh`) deploys main only after every check has passed, only the checked commit, and refuses
  while Autodeploy is on. The "Safeguard settings" job reports the settings on every run (no values). Before any push
  to main still: push the exact code to the development branch, wait for its checks, build the publish commit (that
  code without `preview/`, directly on main) and run `sh tools/publish_gate.sh <publish-commit> <checked-commit>`.
  Push only on PASS, and only after Michelle's exact publish phrase. Any push to main is published.
