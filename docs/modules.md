# Nova modules

Nova modules add paid abilities to your team's agents: Images, Video, Voiceover, Web search (powered by Brave), AI Chatbot and
Payments, with more to come. Every agent (Claude Code or Codex) reaches them through the `nova-team` MCP server that is already
set up in your workspace. No module keys ever enter this repo or a workspace.

## Credits
- One team wallet pays for every module. Prices are whole credits; 1 credit = $0.10. Tiny items are counted in bulk
  (for example "16 searches per credit").
- Redos: a valid result you ask to redo (request changes, override, a re-take) is charged again at the step price, shown first;
  a failed generation (provider error or failed quality check) is free.
- `credits_balance` shows the balance, what is reserved for running jobs, the caps and auto top-up.
- Buying credits, auto top-up, raising caps and payment setup are the **team owner's** alone, in Code with Nova.
  An agent or member asks with `owner_request`; the owner gets a Needs-you card with a one-tap link.

## Turning a module on or off
- `modules_list` lists every module, whether it is on, its price and what it does.
- An agent offers a module in one line with its price, and calls `module_enable` / `module_disable` only after the person
  says yes. Any member (or the owner) can switch a module; Payments is turned on by the owner. Every switch is logged with
  who did it and which agent.
- Turning a module off keeps the balance; running jobs finish.

## Module skills
- When a module is on, its skill installs into `.agents/skills/<module>/` in every workspace and worker worktree
  (Claude Code reads it through `.claude/skills`, Codex reads `.agents/skills`; `web_search` gets the folder `web-search`).
  It is removed when the module is turned off.
- Installed module files are git-ignored (they come back on enable). Write your team's own tips for a module in
  `.agents/skills/<module>/NOTES.md`: that file is yours, it is never overwritten or removed, and you can commit it.
- A skill of your own with the same folder name as a module is never overwritten.

## Tools (nova-team MCP)
| Area | Tools |
|---|---|
| Discovery | `modules_list`, `skills_list`, `module_enable`, `module_disable`, `owner_request`, `credits_balance` |
| AI Chatbot | `chatbot_get`, `chatbot_draft_update` (agents edit the draft; the owner publishes in the app) |
| Payments (test mode) | `payments_checkout_create`, `payments_link_create`, `payments_list`, `payments_refund_request` (refunds wait for the owner) |
| Images | `image_plan` (free), `image_create`, `image_edit`, `image_upload_asset` |
| Voiceover | `voice_list`, `voice_preview` (free), `voice_script_draft` (free), `voice_create` |
| Video | 15, 30 or 60 s; four steps: storyline (free) → storyboard → voiceover → final video, each GO covers only the next step at the price shown. `video_start`, `video_status`, `video_quote` (free price check), `video_approve` (with the price shown) + `video_request_changes` (only after the person says GO in chat), `video_cancel` (team head or the person who started the video), `video_override` (team head) |
| Any media | `media_job_status`, `media_upload_asset` |
| Web search | `web_search` (results say "Powered by Brave"; keep that line wherever you show them) |
| Cloudflare (storage + domains) | `cloudflare_status`, `storage_test`, `domain_status`, `attach_domain` (team head) |

## What agents never do
Paid and owner actions need the owner AND a tap in Code with Nova: buying credits, auto top-up on, raising caps, payment setup,
connecting Cloudflare, publishing the chatbot, approving refunds, raising a job cap. Agents (even the owner's own) get `human_only` /
`owner_only` and send `owner_request` instead. A media gate GO may come from an agent, but only after the person says GO in chat;
never on its own.

## Cloudflare (storage + domains)
Images, voiceovers and video are saved in your team's own Cloudflare R2, and your domains run on the same Cloudflare account.
There is ONE connection for both, and only the team head makes it: Settings → **Connect Cloudflare**. The head creates one
Cloudflare API token and pastes it once on that screen (never in a chat, never on the Environment page); Nova does the rest and
shows "Connected". `cloudflare_status` says whether it is connected and, when not, returns the permission lines and the
token link (`fix_url`) from Nova: pass them on exactly, never your own list.
A missing permission comes back as one line with its fix link. Anyone else sends `owner_request {kind: "storage_connect"}`.
