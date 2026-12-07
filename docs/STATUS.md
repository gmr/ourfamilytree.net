# Project status

Last updated: 7 Dec 2026 (technical audit). This file is a short pointer, not the checklist.

## Where the status lives

- **The one authoritative checklist** is Michelle's "Master Plan Status" page in the claude.ai project
  (kept by the project's master thread). It replaced the longer inventory that used to be here on 2 Dec 2026;
  an archived copy of that inventory is in the project's shared files (master-plan/archive/).
- Records, township histories and research live in the database and change only through the OurFamilyTree
  MCP connector. `get_audit_log` shows who changed what.

## Rules every thread must follow

- **Publishing:** any push to `main` rebuilds the live site. Push to `main` only after Michelle writes exactly
  "Approved. Publish to the live website." General approval, "Sure", or a choice on a card never counts.
- Build and test in a private preview on a development branch first. Never merge `preview/` into `main`.
- Never run `oft-api import-seed --force`: it would erase the records added through the connector.
- Backups: take a manual backup (`export_research`) before any record batch; keep an off-site copy in the
  project's shared files (backups/) monthly and before each batch.
- Preserve approved design conventions and record parity; ask before any architectural change.

## Work in progress (7 Dec 2026)

| Branch | Work | State |
|---|---|---|
| `claude/project-thread-pkfuog` | Phase 9 consolidated corrections | Private preview; not published |
| `claude/project-thread-vnj9db` | Technical audit improvements (speed, accessibility, security headers, 404 page, icon) | Private preview; not published; kept separate from Phase 9 |

Live code: `d6ee173` (4 Dec 2026).
