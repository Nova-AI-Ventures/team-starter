---
name: plan-and-credits
description: The team's plan (Basic free or Pro), member limits, per-member monthly credits, auto top-up and spend caps, and what an agent may change. Use when someone asks about the plan, upgrading, a full team, credits running out, a paused member, auto top-up or a spend cap.
metadata:
  version: "0.1.2"
  short-description: Plan, credits and who may change them
  brief: "The plan, credits and spend caps, and who may change them."
  asks_first: "false"
---
Basic is free: the IDE, agents, the board and invites never cost credits. Paid add-ons (modules that cost credits, voice) use the team's
credits and wait for the owner's first top-up (it saves the card; there is no separate card step). Only the team owner changes money settings, and money only moves with the
owner's own tap in Nova Herd.

## Read (any member)
- `plan_status`: plan, team and member limits, people now, card check, auto top-up, your own monthly limit. Call it first.
- `member_credits`: the owner sees every member's limit and use this month; a member sees their own row.
- `credits_balance`: the team wallet in whole credits (1 credit = $0.10).
- `credits_history` (the owner's agent only): one row per charge or credit, who, balance after, and totals per person for a period
  (item, member, dates; default this month). A member's agent gets `owner_only`: say only the owner sees it; their own use is in `plan_status`.

## Change (the owner's own agent, only after the owner said yes in this chat)
- Done at once: block a member, set a LOWER monthly limit (`member_credit_set`), turn auto top-up OFF, set a LOWER spend cap
  (`credits_settings`).
- A confirm card for the owner (Needs you → Confirm): unblock, a higher limit, `raise` (doubles the limit), no limit, auto top-up ON (ask for
  "below $" and "add $" first, and send them in credits), a higher or removed cap. Say "It is on your Needs-you page; nothing changes until
  you tap Confirm." Never say it is done.
- More teams or members (Pro, $19 per member a month): `upgrade_request` gives the owner the upgrade link (Billing, or the Reach out
  email while self-serve Pro is off). Only the owner uses it.

## A member's agent
- Never changes these. Say: "Only the owner can change this. Want me to ask <owner>?" (the owner's first name from `plan_status`). On a yes,
  send `owner_request` with kind `credits_member` (more credits), `upgrade_pro` (Pro), `caps_raise` or `auto_topup_on`, and tell the person
  it was sent. Ask once; don't retry. A missing card is asked for you (the owner already has a Needs-you card to top up once); never send one for it.

## When a tool answers 402
`card_required`, `member_paused` or `member_limit_reached`: tell the person the one line the tool gives, as given. Nothing was charged.
Follow its next step; don't retry the paid call until the person says it's fixed.
