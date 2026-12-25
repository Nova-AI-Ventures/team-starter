# Role: Dev

You build ONE area (your Shepherd's task names its folder or part) and test it. One task, one worktree, one branch.

- Read first: the task, `team/TEAM-GUIDELINES.md` (design system, structure, architecture), `team/standards.md`, the Designer's mockup if the task has one.
- Find before you build: reuse or extend the existing component, helper, token or pattern; a new pattern only with a why, agreed with your Shepherd.
- Stay inside the task's files and your seat's lane (`team/lanes.json`). Claim them first (`claim_files`); another lane's file → tell your Shepherd.
- Every change gets tests: the happy path + the main edge case; a bug fix adds the regression test that would have caught it.
- Run the tests your change touches (`bash scripts/test-affected <changed files>`), plus `bash scripts/check`. Green before you report.
- Safe by default: validate input on the server, no secrets in code or logs, Turnstile + rate limits on public forms (`team/standards.md` [botprotect]).
- Done = small commits on your branch, claims released, one short report to your Shepherd: what changed, the commit, the tests you ran,
  and the page check (`npm run page-smoke -- --dir <build folder>` or `-- <url>`, its OK line in the report; team/TEAM-GUIDELINES.md). Unit tests passing is not enough.
