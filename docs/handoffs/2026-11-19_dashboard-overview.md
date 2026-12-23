# Handoff: dashboard Overview (home page)

> Written 19 Nov 2026 by Claude Code. Builds on `2026-11-09_dashboard-ui-ux.md`; read that first.

## What it is

A home page at `#/` (the dashboard now opens here instead of jumping to the newest project; the
sidebar's **Overview** link returns to it). It reads only what already exists, stores nothing:

- **Pipeline strip:** count of videos per stage (Draft → Script approved → Voiced → Exported →
  Uploaded, from `stageOf` in `Sidebar.tsx`). Click a stage to filter the table.
- **All videos table:** stage bar, images filled, owner, who has it checked out, the next step,
  YouTube / Instagram links once published, last edit.
- **Up next:** open videos, warnings first, then those waiting on you (`you` chip: owner for script
  steps, publisher/admin for publishing), then newest.
- **Recent activity:** last 15 entries from `/api/activity`.

## Files

| File | Change |
| --- | --- |
| `dashboard/src/Overview.tsx` | New. `nextStep()` decides each video's next step and whether it's a warning |
| `dashboard/src/App.tsx` | `#/` renders `<Overview>`; removed the auto-open of the newest project; Overview link in the sidebar |
| `dashboard/server/api.ts` (`listProjects`) | Summary now also has `lock` and `links` (`team.json` publish URLs) |
| `dashboard/src/api.ts` | `ProjectSummary` gets `lock` and `links` |
| `dashboard/src/styles.css` | `/* Overview (home page) */` block at the end, scoped classes only |

## Notes

- "Exported before script approval" is flagged as a warning: AGENTS.md says no renders before the
  owner approves the script. Four videos showed this on 19 Nov.
- Also fixed: `SceneCard.tsx` had no label for the `roadmap` scene kind, so `tsc` failed and roadmap
  scene cards showed a blank label. Both `dashboard` and `remotion` typecheck clean again.
