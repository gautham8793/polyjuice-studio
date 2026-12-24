---
name: trend-create
description: Make the marketing-tip reels the owner approved in the Trend Room app (localhost:3300). Runs the trend-creator agent on approved ideas that haven't been made yet. Use for "/trend-create", "make the approved trend reels", "create the approved ideas".
---

# Create approved trend content

1. Dates: the ones the user names, else today and yesterday (IST, `TZ=Asia/Kolkata date +%F`).
2. For each date, list ideas in `workspace/trends/<date>/approvals.json` with `decision: "approved"` and no
   non-failed entry in `created.json`. If there are none, say "nothing approved is waiting" and stop.
3. Run the **trend-creator** agent (named type if listed, otherwise `general-purpose` with
   "Follow .claude/agents/trend-creator.md exactly. Dates: …. Ideas: …"). One agent per idea, at most 2 at a time
   (renders are heavy).
4. Report each idea → project slug → status, and that the reels are in the dashboard for review. Never export or upload.
