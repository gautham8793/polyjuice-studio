---
name: trend-queue
description: Run the jobs waiting in the Trend Room queue — topics typed into the dashboard, framework drafts and Create reel clicks — when the dashboard couldn't start them itself (Claude Code CLI not signed in). Use for "/trend-queue", "run the trend queue", "do the queued trend jobs".
---

# Run queued Trend Room jobs

1. Dates: today and yesterday in IST (`TZ=Asia/Kolkata date +%F`) unless the user names one.
2. Read `workspace/trends/<date>/jobs.json`. Work list = jobs with `status: "queued"`.
   If none, say "the queue is empty" and stop.
3. For each job, set `status: "running"` and `startedAt` in jobs.json, then run it as an agent
   (named subagent type if listed, otherwise `general-purpose` with "Follow .claude/agents/<file> exactly"):
   - `research` → **trend-custom** with `input.query` and `input.customId` (date = the job's date folder).
   - `drafts` → **trend-writer** with `input.ideaId` and `input.frameworks`.
   - `create` → **trend-creator** for `input.ideaId` only (at most 2 creates at a time; renders are heavy).
   Research and drafts jobs can run in parallel.
4. When each finishes, set `status` to `done` or `failed` (+ `error`) and `finishedAt`. The dashboard refreshes itself.
5. Report one line per job. Never export or upload anything.
