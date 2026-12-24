---
name: capabilities
description: Look up what you can do with a Nova module, a Herd item (VM, Sign-in disk, workspaces, team tools) or a team setting before you use it, so you do the work yourself and ask the customer only what only they can give. Use before any module call, any setting change, and whenever a task needs something you have not used yet.
metadata:
  brief: "Look up what each module, item and setting lets you do."
  asks_first: "false"
---

Before you use a module or change a setting, call `capabilities` (nova-team MCP, read-only):

1. Call `capabilities()` for the index, then `capabilities({module})`, `({setting})` or `({item})` for the one you need.
2. Do every step yourself. For each input, use the default it gives unless `who` is `customer` or `owner`.
3. Ask the customer **once**, in one message, for every `who: customer` input. Include the defaults you filled in, so they can change them.
4. Before any spend, tell them what `tell_customer` says: the price in $ from the entry, never a number from memory. Then get a yes in this chat.
5. If `roles` says owner only, or `spends` needs the owner, send `owner_request` and tell the person. Don't retry the call.
6. If an entry says "not described yet", don't use it: ask the team owner first.
