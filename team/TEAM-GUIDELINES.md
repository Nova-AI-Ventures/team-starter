# Team guidelines

One product, many lanes. The Lead Shepherd (the team owner's) keeps this file; every Shepherd and worker follows it, on any AI tool.
`AGENTS.md` points here; `CLAUDE.md` and other harness files only import `AGENTS.md` (`scripts/agent-files` checks it).
How the team works (branches, tests, CI, ship checks) is in `team/standards.md`. This file says what THIS product looks like inside.
Change it only through the Lead (a member's Shepherd posts a `question`). Replace each _placeholder_ with your team's real answer.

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
- Every `done` or `handoff` gets the Lead's consistency check against this file before merge: pass → merge, fail → a `blocker` with the rule.
  CI runs `scripts/lane-check` on every PR. The lane check guards honest agents; it does not stop a member who edits CI or pushes
  straight to main.
