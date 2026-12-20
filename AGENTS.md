# Team brain

Every agent on this team (Claude Code, Codex, any other) starts here. This file is the single entry point
(`CLAUDE.md` only imports it, so Claude Code loads it reliably).

## Read first
- `team/standards.md`: how this team works (branches, tests, CI, ship checks). Then call `standards_get` (nova-team MCP):
  where your team head overrode a rule, follow the override, not the default.
- `team/goal.md`: what the team is building right now.
- `team/decisions.md`: decisions in force. Do not reopen them; ask your Shepherd.
- `team/shepherd.md`: how a Shepherd (one per person) runs its workers.
- `team/notes/`: handoff notes from earlier sessions.
- `.agents/skills/`: team skills (`.claude/skills` points to the same folder).

## Work rules
1. Before you edit: post a short plan on the team board and claim the files (`nova-team` MCP: `board_post`, `claim_files`).
2. If the board warns about an overlap, stop and ask your Shepherd.
3. Small commits on your own branch or worktree. Release your claims when done (`release_files`).
4. Before you stop or your context gets long: write a handoff note (skill `handoff-note`).
5. Never read, copy, print or commit sign-in files or keys (`.credentials.json`, `auth.json`, `.env`, the runner token).

## Nova modules (image, video, voiceover, web search, AI chatbot, payments, and new ones)
- At the start of a task, call `modules_list` (nova-team MCP): every module, on/off, price in whole credits (1 credit = $0.10),
  what it does. Nova skills: see `.agents/skills/INDEX.md` (or `skills_list`, with a keyword to search). More in `docs/modules.md`.
- When a task fits a module that is off, offer it in one line with the price from `modules_list`, e.g. "I can make that with the
  Images module, <price> credits per image. Turn it on?" Only after the person says yes: `module_enable` (member or team owner).
  `module_disable` the same way. The module's skill installs itself; follow its `SKILL.md`.
- Spending credits that are already in the wallet, within the caps, is fine when the person asked for the work (each media gate: after the
  person says GO in chat, call `video_approve`; never approve on your own).
- PAID actions are the team owner's alone: buying credits, top-ups, auto top-up, raising caps, payment setup, anything that charges a card.
  Never try them for someone else. Use `owner_request` to send the team owner a Needs-you card with a one-tap link, and tell the person.
- Every switch you make is logged with your name and agent; say what you turned on or off.
