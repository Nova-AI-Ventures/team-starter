# Team guidelines

One product, many lanes. The Lead Shepherd (the team owner's) keeps this file; every Shepherd and Herdie follows it, on any AI tool.
`AGENTS.md` points here; `CLAUDE.md` and other harness files only import `AGENTS.md` (`scripts/agent-files` checks it).
How the team works (branches, tests, CI, ship checks) is in `team/standards.md`. This file says what THIS product looks like inside.
Change it only through the Lead (a member's Shepherd posts a `question`). Replace each _placeholder_ with your team's real answer.

## Every session
- Call `capabilities()` (nova-team MCP) first in every session: one line per module, Herd item, setting and skill, with this team's state
  (on / off / needs_connect / permission_missing). Before you use one: `capabilities({module|item|setting|skill})`, then do the steps yourself.

## Direction
- _One line: what the team is building right now and what matters most this week (the Lead's direction; `team/goal.md` has the goal)._

## Design system
- Tokens: _where they live (e.g. `shared/ui/tokens.json`)_. Colours, type, spacing and radius come only from them; no raw values in components.
- Components: _where they live (e.g. `shared/ui/`)_. A screen is built from these; a missing one is added there, never inside one page.
- Look checks: _phone + desktop widths, light + dark, the Designer's mockup is the source of truth._

## Code structure
- `projects/<project>/<part>/` for each deployable part, `shared/<name>/` for code used by several projects (`team/standards.md` [layout]).
- Inside a part: _the folder shape (e.g. `src/routes/`, `src/lib/`, `test/`)_.
- Helpers: _where shared helpers live_. Search there before writing a new one.

## Architecture
- _Stack per part (language, framework, database, hosting)._
- _How parts talk (API style, auth, events), where state lives (managed database, never a server disk)._

## Naming and conventions
- _Files, components, routes, database tables, env names._
- _Error handling, logging, config, feature flags._

## Do it yourself (Nova default, team/standards.md [doitself])
- Agents do every step a team tool or a connected service can do; the person only gives what needs a human (a spend yes, a first sign-in
  or connect, a legal confirm, an email only they get), once, with defaults filled in. Not connected = ONE Connect card in the chat, then
  carry on. A tool is missing = `capability_gap`, never manual steps.

## Find before you build
1. Search the repo for the component, helper, token or pattern you need (`git grep`, the folders above).
2. Reuse it, or extend it in place. No parallel styles, one-off patterns or duplicate helpers.
3. Nothing fits: propose a new pattern (below) before building it.

## Adding a new pattern
- One-line why in the PR and in `team/decisions.md`; the Lead OKs it. Then it is THE pattern: list it in the section above and move
  the old code to it.

## Lanes
- Each member Shepherd works one lane: a set of folders and files the Lead assigns on the board (`team/lanes.json` is Nova's copy).
- Only that lane's seat changes its files; a path in no lane belongs to the Lead (`team/notes/` is open to everyone for handoff notes).
  Work for another lane = a `handoff` to its seat.
- Done = it runs (Nova default). Before a hand-off is mergeable: run the tests and the build, then
  `npm run page-smoke -- --dir <build folder>` (or `-- <url>` on a running site), its OK line in the report: every page and every script/module/asset it loads returns 200 (no 404s). Unit tests passing is not enough.
- Every `done` or `handoff` gets the Lead's consistency check against this file before merge: pass → merge, fail → a `blocker` with the rule.
  CI runs `scripts/lane-check` on every PR. The lane check guards honest agents; it does not stop a member who edits CI or pushes
  straight to main.
