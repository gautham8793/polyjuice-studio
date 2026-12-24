---
name: daily-trends
description: Run the Trend Room's daily Ads / Organic / Marketing trend pipeline — 6 researcher agents in parallel (YouTube, Instagram, Google, X, Reddit/LinkedIn, marketing news), each finding 20 trending Ads, Organic or Marketing topics, then the analyst and the strategist — and leave the ideas waiting for the owner's approval in the Trend Room app (localhost:3300). Use for "/daily-trends", "run today's trend research", "what's trending in marketing today".
---

# Daily trends run

Spec and file formats: `docs/playbooks/trend-room.md`. Content root: `workspace/`. Date = today in IST
(`TZ=Asia/Kolkata date +%F`) unless the user names one.

1. `mkdir -p workspace/trends/<date>/research` and write `workspace/trends/<date>/run.json`:
   `{"startedAt": "<now IST>", "stage": "research"}`.
2. **Research — launch all six at once, in one message**, each as an Agent call whose prompt is
   "Follow .claude/agents/<name>.md exactly. Date: <date>." Use the named subagent type when it is listed,
   otherwise `general-purpose`:
   `trend-youtube`, `trend-instagram`, `trend-google`, `trend-x`, `trend-community`, `trend-news`.
3. When all six are back, check each file exists and parses. Re-run any missing one once; if it fails again,
   write a stub file with `"status": "failed"` and the reason so the dashboard shows it.
4. Set run.json stage `analysis`; run **trend-analyst** (same prompt pattern). Check `analysis.json` parses.
   Then look up search volume: `tools/.venv/bin/python tools/search_volume.py <date>` (writes `volumes.json`).
5. Set run.json stage `strategy`; run **trend-strategist**. Check `strategy.json` parses.
6. Set run.json `{"stage": "awaiting-approval", "finishedAt": "<now IST>"}`.
7. Report: top 5 topics, the ideas (id · title · urgency), and "approve them at http://localhost:3300".

Do not create any content in this run — the creator only runs on approved ideas (`/trend-create`).
