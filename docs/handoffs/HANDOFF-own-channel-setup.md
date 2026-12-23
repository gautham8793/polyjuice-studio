# Handoff: set up this studio for Harsh's own YouTube channel

You are Claude Code running on Harsh's Mac, in this folder (`polyjuice-studio-main`). This is a
copy of Polyjuice Video Studio (a local video pipeline: Claude Code writes research + scripts,
a React/Vite dashboard at http://localhost:3200 is for review/editing, Remotion renders). Read
`AGENTS.md`, `PLAN.md` and `PUBLISHING.md` first.

Harsh is NOT joining The Polyjuice Project. He's running this for **his own existing YouTube
channel**, alone. So: no team sync, no Cloudflare R2, no Google TTS key, and do not run
`setup.sh` (it clones Gautham's private content repo and will fail).

## Already done (by Claude in the Claude app)
- `setup-own.sh`: installs Homebrew (if missing), git, node, ffmpeg, whisper.cpp, python@3.12,
  espeak-ng, runs `npm ci`, creates `tools/.venv` + `tools/requirements.txt` + spaCy model,
  downloads `tools/models/ggml-base.en.bin`, creates `workspace/` folders + `secrets/`, and
  tests the Kokoro voice into `out/setup-test.wav`.
- `workspace/` is the content root (picked up automatically by `tools/studio_paths.py`,
  `dashboard/server/paths.ts`, `remotion/remotion.config.ts`):
  - `workspace/brand/brand.json`: placeholder "My Channel" / "@mychannel", one preset "main"
  - `workspace/members.json`: one member `harsh` with roles admin, publisher, editor, reviewer
  - `workspace/workspace.json`, `workspace/library/music/tags.json`
- `.studio/me.json`: `{ "member": "harsh" }`

## Your tasks, in order
1. Run `bash setup-own.sh`. It takes 20–40 min. If a step fails, fix it and re-run (it skips
   finished steps). Note: the folder path contains a space (`Video Studio`); if any tool
   breaks on that, tell Harsh and suggest moving the folder to a path without spaces.
2. Play or check `out/setup-test.wav`, then test captions:
   `tools/.venv/bin/python tools/captions.py out/setup-test.wav out/setup-test-captions`
3. Typecheck: `cd dashboard && npx tsc --noEmit -p .` and `cd remotion && npx tsc --noEmit`.
4. Start the dashboard (`npm run dashboard`) and confirm it loads at http://localhost:3200 with
   no errors (empty project list is expected).
5. Ask Harsh for his channel name, handle, topic/niche, and colour/font preferences. Update
   `workspace/brand/brand.json` (fonts must be ids from `remotion/src/theme.tsx`
   HEADLINE_FONT_OPTIONS / BODY_FONT_OPTIONS). Put his logo in `workspace/brand/logo/` if he
   has one.
6. Make his first video with the `/new-video` skill (`.claude/skills/new-video/SKILL.md`) and
   the hook skill (`.claude/skills/video-hook-writer/SKILL.md`). **Script first, then stop**
   (AGENTS.md step 2): write `research.md` + the script in `project.json`, run
   `python3 tools/validate_project.py <slug>`, and wait for Harsh to approve the script in the
   dashboard's Script tab before images, voice or renders.
7. Clean up names later: the rules files (`AGENTS.md`, `PUBLISHING.md`, the skills,
   `Tracker/`) mention "The Polyjuice Project" and "Gautham" as owner. Offer to rewrite them for
   Harsh's channel (Harsh is owner + publisher). Don't do it without asking.

## YouTube: important
Don't push Harsh to connect YouTube through the dashboard yet. That needs his own Google Cloud
project + OAuth client (`secrets/youtube-client.json`, see `dashboard/server/youtube.ts`), and
YouTube locks every video uploaded through an **unaudited** API project (created after 28 Jul
2020) as private permanently, with no appeal (see the YouTube Data API `videos.insert` docs).
Plan for now: **Export** in the dashboard (writes `out/<slug>/`: mp4, cover.png, youtube.txt,
tags.txt, pinned-comment.txt) and Harsh uploads by hand in YouTube Studio. If he wants one-click
uploads later, walk him through: Google Cloud project → enable YouTube Data API v3 → OAuth
consent screen (External, add his email as test user, then publish to Production so the
refresh token doesn't expire after 7 days) → OAuth client of type **Desktop app** → save the
JSON as `secrets/youtube-client.json` → Connections in the dashboard → apply for the YouTube API
Services audit, and only upload from the dashboard after it's approved.

## Rules
- Never run Export or upload without Harsh asking for it (AGENTS.md step 6).
- Every claim needs a real source link in `research.md`.
- Keys live only in `secrets/`; never print them.
