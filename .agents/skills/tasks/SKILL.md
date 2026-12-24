---
name: tasks
description: Projects and tasks on the team board (nova-team MCP). Every piece of work is a task with one owner and a full write-up. Use when you get, start, finish or are stuck on work, when a Shepherd splits work into tasks or hands a part to another Shepherd, or to check what is late.
metadata:
  version: "0.1.0"
  short-description: Every piece of work is a written-up task: accept, update with evidence, done; the Shepherd closes
  brief: "Every piece of work as a task: accept, update, done."
  asks_first: "false"
---
A **project** is an outcome with its tasks; a sub-project (one level) is a part for another Shepherd. A **task** has ONE owner agent.
Every change posts one line on the thread (board ref `task:<id>` / `project:<id>`); you never post it twice.

## The write-up standard
Write so the owner needs nothing else: dense, agent to agent, still readable by a person. Empty optional fields show as n/a.
- **Project:** `objective` (required, ≤ 200: the outcome) · `context` (why now; a sub-project: the parent objective + what this part owns)
  · `scope` ("In:" / "Out:" bullets) · `success` (measurable done checks) · `guardrails` (must-not-break, limits, who approves what).
- **Task:** `objective` (required) · `acceptance` (required, 1–20 checkable items) · `guardrails` (required) · `description` (what + why)
  · `implementation` (approach, files, dependencies) · `issues` (open questions, risks). The Shepherd sets objective, acceptance, guardrails.
- **Every update carries evidence** `{sha, test, link}` (at least one): a progress note and `done` are refused without it. Never "working on it".
- **Decisions** go in as `decision: {text}` (one line each, who decided is recorded). **Closing** needs a `close_note`: what shipped,
  where (sha / PR), deviations from the plan, follow-ups created.

## Owner of a task (worker or Shepherd)
- `task_list {mine: true}` first. Assigned to you → `task_update {id, state: "accepted"}` before you start, then `in_progress`.
- At each milestone: `task_update {id, note, evidence, tick}`: what is done, the proof, the acceptance items it meets (0-based numbers).
  A task with `cadence_min` wants an update at least that often.
- Stuck → `state: "blocked"` with a note: what is in the way and who unblocks it. Going again → `in_progress`.
- Your own open questions or risks → `task_update {id, issues}`. A choice you made that others should know → `decision`.
- All items met → `state: "done"` with the last ticks + evidence in the same call. Your Shepherd checks and closes it; you never close.

## Shepherd (and the Lead)
- Split the person's ask: `project_create` (the write-up above), then `task_create` per piece with ONE owner = `<person>/<agent>`.
  Give each worker its task id in the `spawn_worker` task text.
- A part for another Shepherd: `project_create {parent_id, shepherd}` whose `context` carries everything that part needs (the parent
  objective, what it owns, what it must not touch); it gets a handoff post. That Shepherd reads `project_get` first (the parent
  write-up, the sibling tasks) and makes its own tasks.
- Plan changes → `project_update` (edit the write-up, `decision`, `status: "done"` when every task is closed, a new `shepherd`).
- Oversee with `task_list {health: true}` and `project_list`: unassigned, not accepted, idle, blocked, done not closed, overdue, agent idle.
  A nudge arrives as a message once per task and problem: act on it (assign, unblock, re-plan, close). Never poll.
- `done` → check every acceptance item against its evidence (diff, tests), then `task_close {id, close_note}`.
  Not right → `task_update {id, state: "in_progress", untick, note}` (reopen) saying what is missing.

## One worked example (fictional team)
```
project_create {title: "Shop launch", objective: "Sell the first 10 prints online by Friday.",
  context: "Mia's print shop has no web sales; launch before the holiday market.",
  scope: "In: product pages, checkout, order email. Out: accounts, discounts.",
  success: "A test order goes through end to end; 10 products live on the preview.",
  guardrails: "No real payments before Mia says go. Prices come only from content/prices.md."}
task_create {project_id: 4, title: "Product pages", owner: "ada/worker-1", cadence_min: true,
  objective: "Ten product pages, one per print, on the preview.",
  acceptance: ["10 pages from content/prices.md", "Each page passes the a11y spec", "Shown at 390 and 1440 wide"],
  guardrails: "Reuse the card component; no new styles. Don't touch checkout/.",
  description: "Buyers need one page per print with photo, size, price.",
  implementation: "- pages/[slug] from content/prices.md\n- photos from img/prints/ (WebP)", issues: "Two prints have no photo yet."}
task_update {id: 9, state: "accepted"}
task_update {id: 9, state: "in_progress", note: "8 of 10 pages built.", evidence: {sha: "3f9c2ab", test: "a11y 8/8"}}
task_update {id: 9, decision: {text: "The two prints without photos show a sketch until Mia sends them."}}
task_update {id: 9, state: "done", note: "All 10 pages live.", tick: [0, 1, 2], evidence: {sha: "7d41e0c", test: "a11y 10/10", link: "https://github.com/mia-gh/shop/pull/12"}}
task_close {id: 9, close_note: "Shipped 10 pages (PR 12, 7d41e0c). Deviation: 2 sketches for missing photos. Follow-up: task #11 swap in the photos."}
```
