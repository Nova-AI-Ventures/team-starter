# Team starter for Code with Nova

A shared brain for your team's AI agents (Claude Code or Codex), each person on their own AI plan.

1. Click **Use this template** to make your team's own private repo.
2. In Code with Nova, open Setup and tap **Connect GitHub**. Your Codespace pairs itself; no token or secret to add.
3. In the Codespace terminal run `claude` (or `codex login --device-auth`) once to sign in with your own plan.

Code goes in `projects/<project>/<part>/` (one folder per project, one per deployable part), code shared by projects in `shared/`.
`AGENTS.md` is where every agent starts. `team/` holds the team brain, `.agents/skills/` the team skills.
`team/standards.md` is how the team works (your team owner can override any rule in Code with Nova Settings).
`.github/workflows/ci.yml` runs one short check per PR and the full suite on main; fill in `scripts/check`, `scripts/test-affected` and `scripts/test-all` for your stack.
No keys or sign-in files belong in this repo; they stay in each person's workspace.
