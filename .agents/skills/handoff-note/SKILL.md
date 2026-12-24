---
name: handoff-note
description: Write a short handoff note to team/notes so a fresh session can continue this work without the old conversation. Use before stopping, before a long context compacts, or when your Shepherd asks.
metadata:
  brief: "Write a handoff note so a fresh session can carry on."
  asks_first: "false"
---

Write `team/notes/<yyyy-mm-dd>-<your-agent-name>.md` (append if it exists) with:

- **Task:** one line.
- **Done:** what is finished, with file paths and commit ids.
- **Open:** what is left, in order, with owners.
- **Watch out:** anything surprising a fresh session must know.
- **Memory:** what you moved from your tool's private memory into the repo (project memory lives in the repo, AGENTS.md rule 8), with paths, or "none".

Keep it under 20 lines. Then say where it is: a worker tells its Shepherd (`worker_state` with the note path); a Shepherd posts one
line on the team board (`board_post`): "handoff: team/notes/<file>". Workers never post on the board.
