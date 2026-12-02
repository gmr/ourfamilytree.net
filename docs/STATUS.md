# Project status (master)

The one place that says what is open, what is decided, and which thread to use. Every Claude
thread on this repository should read this file first and update it when it finishes or changes
a piece of work (status, branch, decision). Last full inventory: 2 Dec 2026.

The master thread is the Claude Code session titled **★ MASTER · Project status**. Use it to
review this file, plan, and decide which thread a task belongs in. It does no development itself.

## Naming threads

`<STATUS> · <Area> · <short task>`, renamed whenever the status changes.

| Status | Meaning |
|---|---|
| `ACTIVE` | Being worked on now. At most one per area. |
| `WAITING` | Work done, needs a decision from Michelle (merge, approve, answer a question). |
| `DONE` | Merged/finished. Keep for reference; archive when no longer needed. |
| `OLD` | Superseded or redundant. Read-only reference; archive. |

Areas: `Map` (base map, lines, labels), `Records` (record list, record edits, parity), `Research`
(profiles, family groups, citations), `Site` (pages, server, MCP tools), `Admin` (organization).

Branches cannot be renamed from a thread; record the branch next to the thread here instead.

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
| `project-thread-bdhx39` | Historical townships (Franklin, Newton, Wantage), church record relocations, second listings, parity approvals | DONE: [PR #7](https://github.com/gmr/ourfamilytree.net/pull/7) merged to `main` 2 Dec (f470aba), approved by Michelle |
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

### Other branches

| Branch | State |
|---|---|
| `site-preview` | OLD: test snapshot (`preview/` folder). Its NJ township lines (Snyder) reached `main` in e524075. Keep; do not build on it. |

## Outstanding work

| # | Item | Waiting on | Thread to use |
|---|---|---|---|
| 1 | Check the live site after the PR #7 deploy: Franklin, Newton and Wantage headings, MD 2 at the churches, T 276 / T 482 second listings. `just parity` against the live data was not run. | Michelle: look at the site | A `Records` thread |
| 2 | 45 approved review entries are listed in Records as a private preview, not published (commit 0b4d0ed) | Michelle: publish or keep private | A `Records` thread |
| 3 | Record edits through MCP on 2 Dec (25+ re-categorisations, e.g. Misc → Tax) | Check they are finished; section names refresh only after `just parity` + `just sections` | A `Records` thread with the connector |
| 4 | Research database is empty (no profiles or family groups yet) | Michelle: start research entry when ready | A new `ACTIVE · Research · …` chat in the Project, with the connector |
| 5 | Research/citation log (every finding with source URL) has no shared home yet | Michelle: choose where it lives (see Decisions) | Master thread to set up, once chosen |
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
- Finished cloud sessions are archived, not deleted (2 Dec). Project chats are renamed by
  Michelle inside the project.

## Open decisions

- Where the research/citation log lives. This repository is **public**, so a log of private family
  research should not go here. Options: a file in the Project's knowledge (simple; Project chats
  only), or a private Google Doc (any chat with the Drive connector; the connector returned no
  files on 2 Dec and may need reconnecting).
