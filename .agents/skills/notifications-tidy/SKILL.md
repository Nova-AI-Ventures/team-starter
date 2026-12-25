---
name: notifications-tidy
description: Shepherds only. Clear Needs-you notifications that are already handled, with a reason. Run at the start of a session, after a task closes, when a "Some notifications may be handled now" message comes, or when your person asks ("tidy my notifications").
metadata:
  brief: "Clear notifications that are already handled."
  asks_first: "false"
---

1. Call `notifications_list` (nova-team). Look only at rows with `clearable: true`. The server already left out money, sign-in, security,
   misuse, critical ones and asks waiting on a person; never try to clear those.
2. For each clearable row, check that it is really handled now:
   - `ws_offline`: the workspace is back online (the server checks this too).
   - `disk`: the disk is back under the line (it was cleaned up or made bigger).
   - `env_push` / `skills_push`: a later push reached that workspace.
   - `runner_old`: that workspace runs the updated version.
   - `sync`: a later sync of that workspace went through.
3. Handled → `notification_clear {id, reason}`. The reason is one plain line people read: how you know (e.g. "Workspace mia-ws is back
   online since 10:42"). If the cause is still there, the card opens again by itself.
4. If unsure, leave it. A refusal: leave that card and never retry it.
5. `not_allowed` = your person turned this off: stop for this run. Say it only if your person asked you to tidy:
   "I can't clear notifications: that's turned off in Settings → Agents → My Shepherd may decide."
6. Don't report a tidy that cleared nothing. If you cleared some and your person asked, one line: how many and why.
   The team owner can undo any clear for 24 hours in Needs you.
