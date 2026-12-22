---
name: deploy-website-cloudflare
description: Deploy the team's website from GitHub to Cloudflare Workers with tests on every PR, a preview link per PR, zero-downtime deploys on merge and one-step rollback. Use when setting up hosting, deploying, shipping, previewing or rolling back a site.
metadata:
  version: "0.2.2"
  short-description: GitHub to Cloudflare deploys with previews and rollback
---
Cloudflare's own GitHub connection builds and deploys the site. No deploy token goes into GitHub, and you never deploy from your own
machine. Free: no credits. Start with `standards_get` and follow the owner's overrides for `deploy`, `main`, `botfriendly` and `botprotect`.

## Never
- Never put a Cloudflare token in GitHub secrets, the repo, the Environment page or chat.
- Never run `wrangler deploy` to production yourself (it skips CI and review). Production deploys happen only by merging to `main`.
- Never push straight to `main`; never merge red CI.
- Never put production secrets in the repo or on the Environment page (that page holds dev values only).

## One-time setup (once per site; the team owner does the clicks, you prepare the repo and guide)
Only the team owner can do steps 2–5 (their Cloudflare and GitHub accounts). Walk them through one step at a time. A member asking for
this: `owner_request {kind: "other", reason: "Set up Cloudflare deploys for <repo>"}` and tell the person.
1. **Repo ready (you, in a PR).**
   - `wrangler.jsonc` in `projects/<project>/<part>/` (team/standards.md [layout]): `name` = `<project>-<part>` (= the Worker name in step 2,
     or the build fails), `compatibility_date`, `assets.directory` (the build output). For a known framework, `npx wrangler setup` writes it (Cloudflare's framework guides).
   - The part's `package.json`: `wrangler` ≥ 4.135.0 in devDependencies (pinned; one `package-lock.json` at the repo top, committed), scripts `test` and `build`.
   - Static files with content-hashed names (most frameworks do this), so a page mid-deploy never asks for a missing file.
2. **Connect the repo (owner, Cloudflare dashboard).** Workers & Pages → **Create application** → **GitHub** → install the
   "Cloudflare Workers and Pages" app on the GitHub account or org, choose **Only select repositories** → pick the repo.
3. **Build settings (owner).** Settings → Build:
   - **Root directory** `projects/<project>/<part>` (where its `wrangler.jsonc` is) and **Build watch paths** (see "Several projects or parts").
   - Build variable `SKIP_DEPENDENCY_INSTALL=1` and build command `npm ci && npm test && npm run build` (`npm ci` run in the part folder finds
     the repo-top lockfile and installs that part with its `shared/` packages; a red main never deploys). Deploy command `npx wrangler deploy` (default).
   - Branch control: production branch `main`, **Enable Preview Builds** on (Preview command `npx wrangler preview`, default).
   - API token: **Create new token** (Cloudflare keeps it for builds; nothing to copy anywhere).
4. **Secrets (owner, Cloudflare).** Production: the Worker → Settings → **Variables and Secrets** (e.g. `TURNSTILE_SECRET_KEY`).
   Previews: the Previews **Base configuration**, with test keys (previews don't get production settings). Values that only the build
   needs: Settings → Build → Build variables and secrets.
5. **Protect `main` (owner, GitHub).** Settings → Rules → Rulesets (or Branches): require a PR and the CI job check `pr` before merging (not the Cloudflare checks). On a free plan with a private repo
   GitHub can't enforce it; then it's the team rule [main] and everyone follows it.
6. **Domain.** Until then the site runs on its `workers.dev` URL. Get the domain onto Cloudflare with the `domain-cloudflare-attach` skill,
   then add it in `wrangler.jsonc` (in a PR): `"routes": [{ "pattern": "www.<domain>", "custom_domain": true }]`. Cloudflare makes the DNS
   record and the certificate on the next deploy.
7. **Protection, once (owner, Cloudflare dashboard; recipes in `web-build-standards`).**
   - Only when the build needs Turnstile (a form, sign-in or sign-up): the person creates the invisible widget once in the dashboard
     (Turnstile → **Add widget**, the site's domains). The Code with Nova token can't make widgets (a Cloudflare limit). The site key goes
     in the code (it's public). For the secret you run `npx wrangler secret put TURNSTILE_SECRET_KEY` and the person pastes it at that
     hidden prompt (or the Worker → Settings → **Variables and Secrets**, step 4). Never ask for it in chat; never put it in git.
     Previews use Cloudflare's Turnstile test keys.
   - Security → Security rules → one **rate limiting rule** on sign-in, sign-up, reset and form paths.
   - SSL/TLS **Full (strict)** + Always Use HTTPS (attach_domain turns these on); Bot Fight Mode only with verified bots allowed.

## Several projects or parts in the repo
Each deployable part (`projects/<project>/<part>`) is its own Worker, connected to the same repo (repeat setup steps 2–6 per part):
- Settings → Build → **Root directory** = `projects/<project>/<part>` (build and deploy commands run there).
- Settings → Build → **Build watch paths**: include `projects/<project>/<part>/*`, the project's own shared folder if any, `shared/*`, `package-lock.json`; exclude empty.
  (Cloudflare's wildcard is `*`, at the start or end of a path, and matches any characters; not `**`.) A push touching none of them skips that Worker's build.
  Pushes with 20+ commits or 3,000+ files build everything anyway.
- Each Worker posts its own Preview URL on the PR for every branch push (Enable Preview Builds on), and has its own domain (step 6) and secrets (step 4).
- GitHub's required check stays the CI job (`pr`) only; never require the Cloudflare check runs (a skipped build posts none), and never put a
  `paths:` filter on a required workflow (a skipped one stays "Pending" and blocks the merge).
- One lockfile at the repo top: `SKIP_DEPENDENCY_INSTALL=1` + `npm ci && …` as in step 3 (checked: a fresh clone builds and bundles its `shared/`
  imports from the part folder). Never `npm install` in a build: it rewrites `package-lock.json`.

## Built to scale ([scale])
- Workers are already stateless and zero-downtime (each deploy is a new version; traffic switches in seconds). Don't keep data in global variables:
  Cloudflare may evict an isolate any time and requests can hit different instances.
- Data: D1 (managed, 30-day point-in-time restore on paid; 500 MB per database Free, 10 GB paid) or managed Postgres through a Hyperdrive binding
  (pooled connections) when data can outgrow 10 GB or another backend shares it. Never files.
- Before launch: load test the PR's Preview URL with fictional data and test keys only, then read Worker → Metrics: error rate, CPU time P99, request duration P99.
  Keep it small: Free plan = 100,000 requests/day per account, 10 ms CPU per request (errors 1102 above it).
- Start on Workers Free. Upgrade (Workers Paid, from $5/month) only when a metric nears a limit; it's a PAID action → `owner_request {kind: "other"}`. The owner can set a Workers spending limit.

## Every change (you)
1. Branch + small PR (team/standards.md). CI must go green.
2. Cloudflare comments a **Preview URL** on the PR. Share it and check the change on a phone and a desktop. A preview link is public
   (not indexed); don't put real customer data in it.
3. Self-check (below), then the team owner approves and merges. Cloudflare builds and swaps to the new version with no downtime.
4. Watch the Cloudflare check on the merge commit, open the live URL and say "live" with the link.

## Rollback (something broke after a merge)
1. Right away: Cloudflare dashboard → the Worker → **Deployments** → ⋯ on the last good version → **Rollback**, or
   `npx wrangler rollback --message "<why>"` (the version before the latest; an owner with Cloudflare access runs it).
2. Then `git revert` the squash commit in a PR, so the next merge doesn't bring the bug back.
3. Data (KV, D1, R2, databases) is not rolled back. Say so if the bad version changed data.

## When it fails
- **Build failed:** Worker → Deployments → View build history → the log. Fix it in a PR. Nothing was deployed.
- **"Cannot find module" in the build:** dependencies weren't installed for the part: set `SKIP_DEPENDENCY_INSTALL=1` and start the build command with `npm ci` (step 3).
- **"Worker name" error:** `name` in `wrangler.jsonc` must equal the Worker's name in Cloudflare.
- **No Preview URL in the PR comment:** Enable Preview Builds is off, or `wrangler` is older than 4.135.0 in package.json.
- **Missing file / 404 on assets right after a deploy:** names aren't content-hashed, or the new build dropped files old pages still use.
- **Custom domain error "existing CNAME":** a DNS record already sits on that name. Ask the owner; don't delete DNS records yourself.

## Self-check before you say "done" (all must be yes)
1. CI green, preview checked on phone and desktop, the owner approved.
2. No secret in the diff, the repo, GitHub or the build log; production secrets are in Cloudflare only.
3. `web-build-standards` self-check passes: real HTML, one h1, title + meta + canonical + OG, robots.txt + sitemap, private and preview
   pages noindex, Turnstile verified on the server, rate limit on, the same answer for known and unknown emails.
4. The live URL loads over HTTPS on the primary domain; the other names 301 to it.
5. You know the last good version for a rollback.

## Team notes
<!-- The team owner may add notes here. -->
