# Team brain

Back to Nova Herd: https://novaherd.com/app

Every agent on this team (Claude Code, Codex, any other) starts here. This file is the single entry point
(`CLAUDE.md` only imports it, so Claude Code loads it reliably).

## Read first
- `team/standards.md`: how this team works (branches, tests, CI, ship checks). Then call `standards_get` (nova-team MCP):
  where your team owner overrode a rule, follow the override, not the default.
- `team/TEAM-GUIDELINES.md`: what this product looks like inside (design system, code structure, architecture, naming, lanes), kept
  by the Lead Shepherd. Find and reuse before you build.
- `team/goal.md`: what the team is building right now.
- Call `capabilities()` (nova-team MCP) first in every session: one line per module, Herd item, setting and skill, with this team's state
  (on / off / needs_connect / permission_missing). Before you use one: `capabilities({module|item|setting|skill})`, then do the steps yourself.
- `team/decisions.md`: decisions in force. Do not reopen them; ask your Shepherd.
- `team/shepherd.md`: how a Shepherd (one per person) runs its Herdies; `team/roles/<role>.md`: a Herdie's role brief.
- `team/notes/`: handoff notes from earlier sessions.
- `.agents/skills/`: team skills (`.claude/skills` points to the same folder).

## Do it yourself (every agent, team/standards.md [doitself])
- Do every step you can through a team tool or a connected service yourself. Never hand your person dashboard clicks, console steps or
  commands a tool could do.
- Ask only for what needs a human: a yes to spend, a first sign-in or connect, a legal confirm, an email only they receive. Once, in one
  message, with the defaults filled in (a Herdie asks its Shepherd, rule 7).
- A needed service isn't connected or lacks a permission: show ONE Connect card in the chat (the pre-ticked Create link, paste once,
  verified), then carry on and do the rest yourself. The same for every service.
- A tool is missing: say in one line what it would need and call `capability_gap`; never write out the manual steps.

## Work rules
0. New project → `projects/<project>/<part>` (site, app, api ...), code for several projects in `shared/` (team/standards.md [layout], [scale]). Never restructure an existing repo on your own; propose a plan to the owner.
1. Before you edit: claim the files (`nova-team` MCP: `claim_files`), inside your lane (`lanes_list`). Shepherds post the plan on the
   board; Herdies tell their Shepherd, never the board.
2. If a claim warns about an overlap or another lane, stop and ask your Shepherd.
3. Small commits on your own branch or worktree. Release your claims when done (`release_files`). A site change: before
   `finished`, run `npm run page-smoke -- --dir <build folder>` and put its OK line in the report. A Herdie reports each state change
   to its Shepherd (`worker_state`: working, needs_decision, needs_direction, blocked, finished).
4. Before you stop or your context gets long: write a handoff note (skill `handoff-note`).
5. Every piece of work is a task (skill `tasks`) with an objective, acceptance items and guardrails. Accept it (`task_update`), post at
   milestones (long tasks: every cadence) with evidence on every update (a sha, a test result or a link), tick the acceptance items, mark it
   done; the Shepherd closes it with a close note.
6. Secrets live only in the Environment: read them at run time (`process.env.NAME`, `$NAME`); never write a value into a file, a `.env`
   or a commit (the pre-commit `scripts/secret-scan` blocks it). Never read, copy, print or commit sign-in files or keys (`.credentials.json`,
   `auth.json`, `.env`, the runner token).
7. People talk only to their Shepherd. A Herdie never asks, tells or waits on its person: questions → `ask_shepherd`, news →
   `worker_state` / `send_to_shepherd`, a blocked step → your Shepherd decides it (the approve prompt goes there by itself). Agents run in auto
   mode; only spend, deletes, secrets and public posting reach the person. Open warnings: `warnings_list` (critical first, with the fix).
   Shepherds: tidy notifications that are already handled (skill `notifications-tidy`) at the start of a session, after a task closes and
   when asked.
8. Project memory lives in the repo, never only in a tool's private memory (Claude auto-memory, Codex memory): a fact, a decision, a
   gotcha or how to run something goes into `team/TEAM-GUIDELINES.md`, `team/decisions.md`, `team/notes/` or the project's README, so a
   switch between AIs, a fresh machine or a teammate loses nothing. Your handoff note's **Memory:** line says what you moved, or "none".
9. `sync/` at the workspace root: files here sync between your workspaces, not into git (data, media, large files; your own, other members
   never see them). Not for code, not for secrets (secret files are never synced). Never commit it (git ignores it).
10. Banned on every workspace (and by Nova Herd terms §7 on a Nova Herd VM): don't run, host or start these, or write code for them:
    - crypto mining or other work whose main point is to burn compute (proof-of-work, password cracking);
    - scans, probes or vulnerability tests of systems the team doesn't own or has no written permission to test (never Nova's or its cloud provider's);
    - attacks: flooding or denial-of-service, breaking into accounts, guessing passwords, viruses or other harmful software;
    - spying on traffic that isn't yours, or faking where traffic or messages come from;
    - open proxies, VPN or relay exits for others, Tor exit nodes, open mail relays, public DNS resolvers;
    - spam or bulk email or messages people didn't sign up for;
    - secret collection of people's data, or crawling or scraping that overloads a site or breaks its rules;
    - illegal content or activity (child sexual abuse material, intimate images without consent, pirated software or media, illegal drugs);
    - threats, harassment, violence or terrorism, or tricking people (phishing, scams, fake people or companies, deepfakes passed off as real);
    - hiding who you are or where something comes from, or anything likely to draw attacks onto Nova's or its provider's servers;
    - DNS records for domains the team doesn't control, or IP addresses not given to your workspace;
    - AI apps that strip safety features, decide on people's jobs, credit, housing, school or health without a human check, or give
      medical, legal or money advice without a qualified person reviewing it;
    - getting around a limit, a safety check or a block set by Nova, GitHub or a cloud provider.
    On a Nova Herd VM also: no work that uses so much disk or network that it slows other customers; don't sell or share its computing
    power outside the team or make it a public service others log into. It is for building and testing the team's own software.
    If a task needs any of this: don't do it, don't look for a way around it, and say why in one line. A Herdie tells its Shepherd
    (`worker_state: blocked`); a Shepherd tells its person.

## Nova modules (image, video, voiceover, web search, AI chatbot, payments, and new ones)
- At the start of a task, call `modules_list` (nova-team MCP): every module, on/off, its price in whole credits from the Nova catalog
  (1 credit = $0.10), what it does. Nova skills: see `.agents/skills/INDEX.md` (or `skills_list`, with a keyword to search). More in `docs/modules.md`.
- Modules are on by default. Only the team owner switches one off or back on: their agent calls `module_enable` / `module_disable`
  after the owner says yes. A member's Shepherd asks with `owner_request {kind: "module_enable"}` and tells the person (a Herdie: ask your Shepherd). Quote prices only
  from `modules_list` or the tool's quote, never from memory. A module's skill installs itself; follow its `SKILL.md`.
- Spending credits that are already in the wallet, within the caps, is fine when the person asked for the work (each media gate: after the
  person says GO to their Shepherd, the Shepherd calls `video_approve` or tells its Herdie to; never approve on your own).
- PAID actions are the team owner's alone: buying credits, top-ups, auto top-up, raising caps, payment setup, anything that charges a card.
  Never try them for someone else. A Shepherd uses `owner_request` (a Needs-you card with a one-tap link) and tells the person; a Herdie asks its Shepherd.
- Every switch you make is logged with your name and agent; say what you turned on or off.
