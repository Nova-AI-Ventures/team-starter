---
name: deploy-website-cloudflare
description: Deploy the team's website from GitHub to Cloudflare Workers with tests on every PR, a preview link per PR, zero-downtime deploys on merge and one-step rollback. Use when setting up hosting, deploying, shipping, previewing or rolling back a site.
metadata:
  version: "0.1.0"
  short-description: GitHub to Cloudflare deploys with previews and rollback
---
Cloudflare's own GitHub connection builds and deploys the site. No deploy token goes into GitHub, and you never deploy from your own
machine. Free: no credits. Start with `standards_get` and follow the head's overrides for `deploy`, `main`, `botfriendly` and `botprotect`.

## Never
- Never put a Cloudflare token in GitHub secrets, the repo, the Environment page or chat.
- Never run `wrangler deploy` to production yourself (it skips CI and review). Production deploys happen only by merging to `main`.
- Never push straight to `main`; never merge red CI.
- Never put production secrets in the repo or on the Environment page (that page holds dev values only).

## One-time setup (once per site; the team head does the clicks, you prepare the repo and guide)
Only the team head can do steps 2–5 (their Cloudflare and GitHub accounts). Walk them through one step at a time. A member asking for
this: `owner_request {kind: "other", reason: "Set up Cloudflare deploys for <repo>"}` and tell the person.
1. **Repo ready (you, in a PR).**
   - `wrangler.jsonc` at the site root: `name` (= the Worker name in step 2, or the build fails), `compatibility_date`, `assets.directory`
     (the build output). For a known framework, `npx wrangler setup` writes it (Cloudflare's framework guides).
   - `package.json`: `wrangler` ≥ 4.135.0 in devDependencies (pinned, lockfile committed), scripts `test` and `build`.
   - Static files with content-hashed names (most frameworks do this), so a page mid-deploy never asks for a missing file.
2. **Connect the repo (head, Cloudflare dashboard).** Workers & Pages → **Create application** → **GitHub** → install the
   "Cloudflare Workers and Pages" app on the GitHub account or org, choose **Only select repositories** → pick the repo.
3. **Build settings (head).** Settings → Build:
   - Build command `npm test && npm run build` (a red main never deploys). Deploy command `npx wrangler deploy` (default).
   - Branch control: production branch `main`, **Enable Preview Builds** on (Preview command `npx wrangler preview`, default).
   - API token: **Create new token** (Cloudflare keeps it for builds; nothing to copy anywhere).
4. **Secrets (head, Cloudflare).** Production: the Worker → Settings → **Variables and Secrets** (e.g. `TURNSTILE_SECRET_KEY`).
   Previews: the Previews **Base configuration**, with test keys (previews don't get production settings). Values that only the build
   needs: Settings → Build → Build variables and secrets.
5. **Protect `main` (head, GitHub).** Settings → Rules → Rulesets (or Branches): require a PR and the `ci` check before merging. On a free plan with a private repo
   GitHub can't enforce it; then it's the team rule [main] and everyone follows it.
6. **Domain.** Until then the site runs on its `workers.dev` URL. Get the domain onto Cloudflare with the `domain-cloudflare-attach` skill,
   then add it in `wrangler.jsonc` (in a PR): `"routes": [{ "pattern": "www.<domain>", "custom_domain": true }]`. Cloudflare makes the DNS
   record and the certificate on the next deploy.
7. **Protection, once (head, Cloudflare dashboard; recipes in `web-build-standards`).**
   - Turnstile widget (invisible) with the site's domains; site key in the code, secret in step 4.
   - Security → Security rules → one **rate limiting rule** on sign-in, sign-up, reset and form paths.
   - SSL/TLS **Full (strict)** + Always Use HTTPS (attach_domain turns these on); Bot Fight Mode only with verified bots allowed.

## Every change (you)
1. Branch + small PR (team/standards.md). CI must go green.
2. Cloudflare comments a **Preview URL** on the PR. Share it and check the change on a phone and a desktop. A preview link is public
   (not indexed); don't put real customer data in it.
3. Self-check (below), then the team head approves and merges. Cloudflare builds and swaps to the new version with no downtime.
4. Watch the Cloudflare check on the merge commit, open the live URL and say "live" with the link.

## Rollback (something broke after a merge)
1. Right away: Cloudflare dashboard → the Worker → **Deployments** → ⋯ on the last good version → **Rollback**, or
   `npx wrangler rollback --message "<why>"` (the version before the latest; a head with Cloudflare access runs it).
2. Then `git revert` the squash commit in a PR, so the next merge doesn't bring the bug back.
3. Data (KV, D1, R2, databases) is not rolled back. Say so if the bad version changed data.

## When it fails
- **Build failed:** Worker → Deployments → View build history → the log. Fix it in a PR. Nothing was deployed.
- **"Worker name" error:** `name` in `wrangler.jsonc` must equal the Worker's name in Cloudflare.
- **No Preview URL in the PR comment:** Enable Preview Builds is off, or `wrangler` is older than 4.135.0 in package.json.
- **Missing file / 404 on assets right after a deploy:** names aren't content-hashed, or the new build dropped files old pages still use.
- **Custom domain error "existing CNAME":** a DNS record already sits on that name. Ask the head; don't delete DNS records yourself.

## Self-check before you say "done" (all must be yes)
1. CI green, preview checked on phone and desktop, the head approved.
2. No secret in the diff, the repo, GitHub or the build log; production secrets are in Cloudflare only.
3. `web-build-standards` self-check passes: real HTML, one h1, title + meta + canonical + OG, robots.txt + sitemap, private and preview
   pages noindex, Turnstile verified on the server, rate limit on, the same answer for known and unknown emails.
4. The live URL loads over HTTPS on the primary domain; the other names 301 to it.
5. You know the last good version for a rollback.

## Team notes
<!-- The team head may add notes here. -->
