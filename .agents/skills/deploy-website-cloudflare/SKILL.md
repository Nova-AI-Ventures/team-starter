---
name: deploy-website-cloudflare
description: Deploy the team's website from GitHub to Cloudflare Workers with tests on every PR, a preview link per PR, zero-downtime deploys on merge and one-step rollback. Use when setting up hosting, deploying, shipping, previewing or rolling back a site.
metadata:
  version: "0.3.5"
  short-description: GitHub to Cloudflare deploys with previews and rollback
  brief: "Deploy the site from GitHub to Cloudflare with previews and rollback."
  asks_first: "false"
  needs: "cloudflare"
---
Cloudflare's own GitHub connection builds and deploys the site. No deploy token goes into GitHub, and you never deploy from your own
machine. Free: no credits. Start with `standards_get` and follow the owner's overrides for `deploy`, `main`, `botfriendly` and `botprotect`.

## Never
- Never put a Cloudflare token in GitHub secrets, the repo, the Environment page or chat.
- Never run `wrangler deploy` to production yourself (it skips CI and review). Production deploys happen only by merging to `main`.
- Never push straight to `main`; never merge red CI.
- Never put production secrets in the repo or on the Environment page (that page holds dev values only).

## One-time setup (once per site; you do the work, the owner does only the human-only steps)
Rule [doitself]: the owner does only what needs them. Here that is two things, each once: **connect the repo** (step A) and **the token paste** (step B).
A missing connection or permission is always ONE Connect card in the chat (the pre-ticked Create link, paste once, verified); then you carry on.
Every other step is yours. Where no tool can do it yet, it is marked **Gap**: call `capability_gap` with what the tool would need, then
ask for only the smallest step below, in one message (never the whole walkthrough). A member asking for this:
`owner_request {kind: "other", reason: "Set up Cloudflare deploys for <repo>"}` and tell the person.
1. **Repo ready (you, in a PR).**
   - `wrangler.jsonc` in `projects/<project>/<part>/` (team/standards.md [layout]): `name` = `<project>-<part>` (= the Worker name,
     or the build fails), `compatibility_date`, `assets.directory` (the build output). For a known framework, write it from Cloudflare's framework guide.
   - The part's `package.json`: `wrangler` ≥ 4.135.0 in devDependencies (pinned; one `package-lock.json` at the repo top, committed), scripts `test` and `build`.
   - Static files with content-hashed names (most frameworks do this), so a page mid-deploy never asks for a missing file.
2. **A. Connect (owner, human-only, once; Gap).** Check `cloudflare_status` first. Only the owner can approve the "Cloudflare Workers and
   Pages" GitHub app on their account, for this repo only. `capability_gap`, then `owner_request {kind: "other", reason: "Connect <repo>
   to Cloudflare Workers (GitHub app, this repo only)"}` with the repo name filled in.
3. **B. Token paste (owner, human-only, once).** If `cloudflare_status` says not connected or a permission is missing: call `storage_test`
   once; its refusal puts ONE Connect card in the chat with its link (the Create link with the permissions pre-ticked) + permission
   lines exactly as given. The owner creates the token and pastes it once there (never in chat); it is verified. A missing connection
   is never a `capability_gap`. Then carry on with every step below yourself.
4. **Build settings (you; Gap).** Values to set: **Root directory** `projects/<project>/<part>`, **Build watch paths** (see "Several projects
   or parts"), build variable `SKIP_DEPENDENCY_INSTALL=1`, build command `npm ci && npm test && npm run build` (`npm ci` in the part folder
   finds the repo-top lockfile and installs that part with its `shared/` packages; a red main never deploys), deploy command
   `npx wrangler deploy` (default), production branch `main`, **Enable Preview Builds** on (`npx wrangler preview`, default), API token
   **Create new token** (Cloudflare keeps it). Until a tool sets them: `capability_gap`, then give the owner this list as one paste-ready block.
5. **Secrets (you; Gap for production).** Values only the build needs and dev/preview values: set what your tools can. Production
   secrets (e.g. `TURNSTILE_SECRET_KEY`) **Gap**: `capability_gap`, then `owner_request {kind: "other", reason: "Set the secret <NAME>
   for <worker>"}`; the owner adds it in Cloudflare. Never ask for the value in chat, never put it in git. Previews use the Previews **Base configuration** with test keys.
6. **Protect `main` (you; Gap).** Rule: require a PR and the CI job check `pr` before merging (not the Cloudflare checks). Until a tool
   does it: `capability_gap`, then ask the owner for that one ruleset. On a free plan with a private repo GitHub can't enforce it; then it's
   the team rule [main] and everyone follows it (no ask).
7. **Domain (you).** Until then the site runs on its `workers.dev` URL. `domain_status`, then `attach_domain` (skill
   `domain-cloudflare-attach`); add it in `wrangler.jsonc` in a PR: `"routes": [{ "pattern": "www.<domain>", "custom_domain": true }]`.
   Cloudflare makes the DNS record and the certificate on the next deploy. Buying a domain is a spend: the owner's yes first.
8. **Protection, once (you; recipes in `web-build-standards`).**
   - SSL/TLS **Full (strict)** + Always Use HTTPS: `attach_domain` turns these on.
   - Turnstile (only when the build has a form, sign-in or sign-up) **Gap**: the Nova Herd token can't make widgets today. `capability_gap`,
     then `owner_request {kind: "other", reason: "Create a Turnstile widget for <domains>"}` with the domains filled in. The site key goes in the code
     (public); the secret as in step 5 (Gap, the owner sets it). Previews use Cloudflare's Turnstile test keys.
   - One **rate limiting rule** on sign-in, sign-up, reset and form paths; Bot Fight Mode only with verified bots allowed **Gap**:
     `capability_gap`, then give the owner the exact rule (paths, limit) as one paste-ready block.

## Several projects or parts in the repo
Each deployable part (`projects/<project>/<part>`) is its own Worker, connected to the same repo (repeat setup steps 2–7 per part):
- **Root directory** = `projects/<project>/<part>` (build and deploy commands run there).
- **Build watch paths**: include `projects/<project>/<part>/*`, the project's own shared folder if any, `shared/*`, `package-lock.json`; exclude empty.
  (Cloudflare's wildcard is `*`, at the start or end of a path, and matches any characters; not `**`.) A push touching none of them skips that Worker's build.
  Pushes with 20+ commits or 3,000+ files build everything anyway.
- Each Worker posts its own Preview URL on the PR for every branch push (Enable Preview Builds on), and has its own domain (step 7) and secrets (step 5).
- GitHub's required check stays the CI job (`pr`) only; never require the Cloudflare check runs (a skipped build posts none), and never put a
  `paths:` filter on a required workflow (a skipped one stays "Pending" and blocks the merge).
- One lockfile at the repo top: `SKIP_DEPENDENCY_INSTALL=1` + `npm ci && …` as in step 4 (checked: a fresh clone builds and bundles its `shared/`
  imports from the part folder). Never `npm install` in a build: it rewrites `package-lock.json`.

## Built to scale ([scale])
- Workers are already stateless and zero-downtime (each deploy is a new version; traffic switches in seconds). Don't keep data in global variables:
  Cloudflare may evict an isolate any time and requests can hit different instances.
- Data: D1 (managed, 30-day point-in-time restore on paid; 500 MB per database Free, 10 GB paid) or managed Postgres through a Hyperdrive binding
  (pooled connections) when data can outgrow 10 GB or another backend shares it. Never files.
- D1 in a PR: the `d1_databases` binding in `wrangler.jsonc` + SQL files in `migrations/`, tested locally with an npm script
  (`wrangler d1 migrations apply <db> --local`). Never run wrangler against the remote account: creating the remote database is a
  **Gap** (`capability_gap`); it is applied on deploy.
- Before launch: load test the PR's Preview URL with fictional data and test keys only, then the Worker's error rate, CPU time P99 and request duration P99.
  No tool reads them yet (**Gap**): `capability_gap`, then ask the owner for the 3 numbers.
  Keep it small: Free plan = 100,000 requests/day per account, 10 ms CPU per request (errors 1102 above it).
- Start on Workers Free. Upgrade (Workers Paid, from $5/month) only when a metric nears a limit; it's a PAID action: `owner_request {kind: "other"}`. The owner can set a Workers spending limit.

## Every change (you)
1. Small change on a work branch (team/standards.md). Before it is mergeable: run the tests and the build, then
   `npm run page-smoke -- --dir <build folder>` (no server needed; `-- <url>` on a running site): every page and every
   script/module/asset it loads returns 200 (no 404s). Unit
   tests passing is not enough. This local page check is the gate before `merge_branch`.
2. A **Preview URL** exists only when the branch has a PR (Cloudflare comments it there). If there is one, run page-smoke on it too and
   check it on a phone and a desktop. A preview link is public (not indexed); don't put real customer data in it.
3. Self-check (below), then merge: your Shepherd's `merge_branch` while Push to main or deploy is on; off, the owner merges or OKs it.
   Cloudflare builds and swaps to the new version with no downtime.
4. Run page-smoke on the live URL, then say "live" with the link.

## Rollback (something broke after a merge)
1. Right away: `git revert` the bad commit on a work branch and push it; your Shepherd merges it with `merge_branch`. Cloudflare
   deploys the reverted `main` with no downtime. It is a production deploy: it runs without asking while Push to main or deploy is on; off, it asks first.
2. The revert stays in `main`, so the next merge doesn't bring the bug back.
3. Data (KV, D1, R2, databases) is not rolled back. Say so if the bad version changed data.

## When it fails
- **Build failed:** `merge_branch` refuses with `checks_failing` and names the red checks: fix it on the branch. A Cloudflare build that
  fails after a merge gives you no reason yet (**Gap**): `capability_gap`, then ask the owner for the build log. Fix it in a PR. Nothing was deployed.
- **"Cannot find module" in the build:** dependencies weren't installed for the part: set `SKIP_DEPENDENCY_INSTALL=1` and start the build command with `npm ci` (step 4).
- **"Worker name" error:** `name` in `wrangler.jsonc` must equal the Worker's name in Cloudflare.
- **No Preview URL in the PR comment:** Enable Preview Builds is off, or `wrangler` is older than 4.135.0 in package.json.
- **Blank page, tests green:** a page loads a file that 404s (e.g. an import without `.js`). `npm run page-smoke -- --dir <build folder>` names it.
- **Missing file / 404 on assets right after a deploy:** names aren't content-hashed, or the new build dropped files old pages still use.
- **Custom domain error "existing CNAME":** a DNS record already sits on that name. Ask the owner; don't delete DNS records yourself.

## Self-check before you say "done" (all must be yes)
1. `npm run page-smoke` passed on the build, its OK line in your report (and on the Preview URL if there is a PR, checked on phone and desktop), and the
   merge was `merge_branch` with Push to main or deploy on, or the owner merged or OK'd it.
2. No secret in the diff, the repo, GitHub or the build log; production secrets are in Cloudflare only.
3. `web-build-standards` self-check passes: real HTML, one h1, title + meta + canonical + OG, robots.txt + sitemap, private and preview
   pages noindex, Turnstile verified on the server, rate limit on, the same answer for known and unknown emails.
4. The live URL loads over HTTPS on the primary domain; the other names 301 to it.
5. You know the last good version for a rollback.

## Team notes
<!-- The team owner may add notes here. -->
