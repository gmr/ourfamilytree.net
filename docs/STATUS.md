# Project status (master)

The one place that says what is open, what is decided, and which thread to use. Every Claude
thread on this repository should read this file first and update it when it finishes or changes
a piece of work (status, branch, decision). Last full inventory: 2 Dec 2026.

The master thread is the Claude Code session titled **★ MASTER · Project status**. Use it to
review this file, plan, and decide which thread a task belongs in. It does no development itself.

## Naming threads

`STATUS-Area-short task`, matching the `OPEN-` names already used in the Genealogy project.
Rename a chat whenever its status changes.

| Status | Meaning |
|---|---|
| `OPEN` | Being worked on now. Ideally one per task. |
| `WAITING` | Work done, needs a decision from Michelle. |
| `DONE` | Finished and saved (files in Project context, records on the map, code merged). Archive. |
| `OLD` | Duplicate or superseded. Archive. |

Areas: `Ratables`, `Kent`, `Kint`, `Records`, `Research`, `Map`, `Site`, `Admin`.

## Where shared context lives (what every thread can see)

| What | Where | Seen by |
|---|---|---|
| Rules, architecture, commands | `CLAUDE.md` on `main` | Every Claude Code thread on this repo, automatically |
| Open work and decisions | this file, `docs/STATUS.md` on `main` | Every thread that reads it (CLAUDE.md points here) |
| Records, township histories, research (profiles, family groups, assignments) | the site's database, through the OurFamilyTree connector | Any chat or thread with the connector |
| Who changed which record, before/after | `get_audit_log` (OurFamilyTree connector) | Same |
| Standing instructions and uploaded files (transcriptions, research log) | the claude.ai Project's instructions and knowledge | Chats inside that Project only |

Not shared: the conversation inside any thread, and commits on a branch that is not merged to
`main`. A decision made in one thread reaches the others only once it is written down in one of
the places above.

## Inventory (2 Dec 2026)

### Claude Code project threads (branches `claude/project-thread-*`)

These threads belong to the Claude Code project and cannot be listed or renamed from outside it;
their state below is read from their branches and pull requests.

| Branch | Work | State |
|---|---|---|
| `project-thread-bdhx39` | Historical townships (Franklin, Newton, Wantage), church record relocations, second listings, parity approvals | DONE: [PR #7](https://github.com/gmr/ourfamilytree.net/pull/7) merged to `main` 2 Dec (f470aba), approved by Michelle; checked on the live site |
| `project-thread-j0t55k` | 1830 county names with label collision detection | DONE: [PR #6](https://github.com/gmr/ourfamilytree.net/pull/6) merged; branch equals `main` |
| `project-thread-br5qc5` | Pennsylvania township lines c. 1830, Delaware River | DONE: on `main` |
| `project-thread-jdkcjs` | Region 2 county names (present-day grey, 1830 brown) | DONE: on `main` |
| `project-thread-qsjcpj` | Present-day county boundaries layer | DONE: on `main` |
| `project-thread-s535qo` | Page tab size | DONE: on `main` |
| `project-thread-c0vs9y` | Overview map at 100%, wills category, theme | DONE: all commits on `main`; [PR #5](https://github.com/gmr/ourfamilytree.net/pull/5) was closed unmerged and is OLD |

### Claude Code cloud sessions

| Session (new title) | Work | State |
|---|---|---|
| ★ MASTER · Project status | This inventory and file | ACTIVE |
| DONE · Site · MCP record write tools (archived 2 Dec) | `create_record`, `update_record`, `delete_record`, `update_township_history`; branch `claude/stoic-heisenberg-4poxrm` | DONE: merged to `main` 1 Dec; also wrote the data-management prompt for the Project |
| OLD · Admin · Chat organization (archived 2 Dec) | Advice on archiving and on keeping transcriptions as Project knowledge files | OLD: superseded by the master thread |

### Genealogy project chats (from Michelle's screenshot, 2 Dec)

The master thread cannot open these chats; this is sorted by title and time only. The project
has 138 context files, instructions and memory.

| Chat | Proposed state |
|---|---|
| Ratables-NJ ratables transcription workflow (holds 1820 Elizabeth Ratables + 7 files) | One of these should become the single `OPEN-Ratables-…` chat; Michelle to say which |
| Ratables-Tax ratables transcription project (unread dot) | Same group |
| Ratables-NJ tax ratables transcription (two chats, same name) | Likely duplicates of the above: `OLD` once files are saved |
| Ratables-Ratables Book Transcription Prompt | `DONE` once the prompt is saved to Instructions or context |
| Ratables-Tax-ratables transcription prompt | Likely duplicate of the one above: `OLD` |
| OPEN-Kent records review, pending entries | `OPEN` (Records) |
| OPEN-Kent families transcriptions | `OPEN` |
| OPEN-Kint family from Holland | `OPEN` |
| Ourfamilytree.net redesign planning | Unknown; check whether its plans were carried out |
| Older chats under "View all" | Not yet sorted |

### Other branches

| Branch | State |
|---|---|
| `site-preview` | OLD: test snapshot (`preview/` folder). Its NJ township lines (Snyder) reached `main` in e524075. Keep; do not build on it. |

## Outstanding work

| # | Item | Waiting on | Thread to use |
|---|---|---|---|
| 2 | 45 approved review entries are listed in Records as a private preview, not published (commit 0b4d0ed) | Michelle: publish or keep private | A `Records` thread |
| 3 | Record edits through MCP on 2 Dec (25+ re-categorisations, e.g. Misc → Tax) | Check they are finished; section names refresh only after `just parity` + `just sections` | A `Records` thread with the connector |
| 4 | Research database is empty (no profiles or family groups yet) | Michelle: start research entry when ready | A new `ACTIVE · Research · …` chat in the Project, with the connector |
| 5 | Upload the starter `Research Log` file to the genealogy Project's knowledge and add the logging line to the Project instructions | Michelle: upload | Done in claude.ai, not in a thread |
| 6 | Transcribed ratables: Drive search found nothing; files need uploading to Project knowledge, then Kent/Kint entries added as records | Michelle: upload files + source links | A new `ACTIVE · Records · Ratables import` chat |

## Decisions already made

- The database is the source of truth; a deploy never touches data. Records, research and
  township histories change only through the MCP tools (CLAUDE.md).
- Michelle does not manage pull requests: finished work is merged to `main` by the thread when she
  approves (1 Dec). Pushing `main` deploys.
- Wills are stored as Court records with sub-category "Wills and estates"; the Records page lists
  them as their own category.
- Research: never infer identity or kinship; every assignment Proven/Probable with a reason; drafts
  until Michelle publishes; no living people.
- Every finding needs a citation with a URL.
- Keep transcriptions as files (Project knowledge), not only in chat history.
- The research/citation log lives in the genealogy Project's knowledge as `Research Log`, not in
  this public repository (2 Dec). Project chats add entries; Claude Code threads cannot read it.
- Finished cloud sessions are archived, not deleted (2 Dec). Project chats are renamed by
  Michelle inside the project.

## Open decisions

None at the moment.

