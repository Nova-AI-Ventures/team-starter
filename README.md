# Team starter for Code with Nova

A shared brain for your team's AI agents (Claude Code or Codex), each person on their own AI plan.

1. Click **Use this template** to make your team's own private repo.
2. In Code with Nova, copy your workspace pairing token (Settings → Workspace).
3. Add the token as the Codespaces secret `CWN_PAIRING_TOKEN`, then open the repo in a Codespace.
4. In the Codespace terminal run `claude` (or `codex login --device-auth`) once to sign in with your own plan.

`AGENTS.md` is where every agent starts. `team/` holds the team brain, `.agents/skills/` the team skills.
`team/standards.md` is how the team works (your team head can override any rule in Code with Nova Settings).
`.github/workflows/ci.yml` runs one short check per PR and the full suite on main; fill in `scripts/check`, `scripts/test-affected` and `scripts/test-all` for your stack.
No keys or sign-in files belong in this repo; they stay in each person's workspace.
