# Team brain

Back to Code with Nova: https://codewithnova.com/app

Every agent on this team (Claude Code, Codex, any other) starts here. This file is the single entry point
(`CLAUDE.md` only imports it, so Claude Code loads it reliably).

## Read first
- `team/standards.md`: how this team works (branches, tests, CI, ship checks). Then call `standards_get` (nova-team MCP):
  where your team owner overrode a rule, follow the override, not the default.
- `team/TEAM-GUIDELINES.md`: what this product looks like inside (design system, code structure, architecture, naming, lanes), kept
  by the Lead Shepherd. Find and reuse before you build.
- `team/goal.md`: what the team is building right now.
- `team/decisions.md`: decisions in force. Do not reopen them; ask your Shepherd.
- `team/shepherd.md`: how a Shepherd (one per person) runs its workers; `team/roles/<role>.md`: a worker's role brief.
- `team/notes/`: handoff notes from earlier sessions.
- `.agents/skills/`: team skills (`.claude/skills` points to the same folder).

## Work rules
0. New project → `projects/<project>/<part>` (site, app, api ...), code for several projects in `shared/` (team/standards.md [layout], [scale]). Never restructure an existing repo on your own; propose a plan to the owner.
1. Before you edit: claim the files (`nova-team` MCP: `claim_files`), inside your lane (`lanes_list`). Shepherds post the plan on the
   board; workers tell their Shepherd, never the board.
2. If a claim warns about an overlap or another lane, stop and ask your Shepherd.
3. Small commits on your own branch or worktree. Release your claims when done (`release_files`). A worker reports each state change
   to its Shepherd (`worker_state`: working, needs_decision, needs_direction, blocked, finished).
4. Before you stop or your context gets long: write a handoff note (skill `handoff-note`).
5. Every piece of work is a task (skill `tasks`) with an objective, acceptance items and guardrails. Accept it (`task_update`), post at
   milestones (long tasks: every cadence) with evidence on every update (a sha, a test result or a link), tick the acceptance items, mark it
   done; the Shepherd closes it with a close note.
6. Never read, copy, print or commit sign-in files or keys (`.credentials.json`, `auth.json`, `.env`, the runner token).
7. People talk only to their Shepherd. A worker never asks, tells or waits on its person: questions → `ask_shepherd`, news →
   `worker_state` / `send_to_shepherd`, a blocked step → your Shepherd decides it (the approve prompt goes there by itself). Agents run in auto
   mode; only spend, deletes, secrets and public posting reach the person. Open warnings: `warnings_list` (critical first, with the fix).

## Nova modules (image, video, voiceover, web search, AI chatbot, payments, and new ones)
- At the start of a task, call `modules_list` (nova-team MCP): every module, on/off, its price in whole credits from the Nova catalog
  (1 credit = $0.10), what it does. Nova skills: see `.agents/skills/INDEX.md` (or `skills_list`, with a keyword to search). More in `docs/modules.md`.
- Modules are on by default. Only the team owner switches one off or back on: their agent calls `module_enable` / `module_disable`
  after the owner says yes. A member's Shepherd asks with `owner_request {kind: "module_enable"}` and tells the person (a worker: ask your Shepherd). Quote prices only
  from `modules_list` or the tool's quote, never from memory. A module's skill installs itself; follow its `SKILL.md`.
- Spending credits that are already in the wallet, within the caps, is fine when the person asked for the work (each media gate: after the
  person says GO to their Shepherd, the Shepherd calls `video_approve` or tells its worker to; never approve on your own).
- PAID actions are the team owner's alone: buying credits, top-ups, auto top-up, raising caps, payment setup, anything that charges a card.
  Never try them for someone else. A Shepherd uses `owner_request` (a Needs-you card with a one-tap link) and tells the person; a worker asks its Shepherd.
- Every switch you make is logged with your name and agent; say what you turned on or off.
