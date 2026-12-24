# Instructions for AI agents working in this repo

This folder is a video pipeline for the YouTube channel "The Polyjuice Project". Read
`PLAN.md` for how it fits together, and the highest-numbered `Tracker/PROJECT_TRACKER_v*.md`
for what has been agreed, what exists and what's next. Record new agreed decisions there (§8)
and open questions in `Tracker/open-questions.md`.

**Before you create or edit a video project (`projects/<slug>/`):**
1. Follow `.claude/skills/new-video/SKILL.md` for research, script, scenes and visuals, and `.claude/skills/video-hook-writer/SKILL.md` for writing or auditing Scene 1 hooks (the 3-step Curiosity Loop: Context Lean → Scroll-Stop Interjection → Contrarian Snapback). Both apply to every agent, not only Claude.
2. **Script first, then stop.** For a new video, write only `research.md` and the script in
   `project.json` (narration, on-screen text, image prompts with `asset: null`), validate it, and
   stop. Don't make images, voice, music or renders until the owner has approved the script in
   the dashboard's Script tab (recorded in `projects/<slug>/review.json`). If the narration changes
   after approval, the changed scenes need approval again before you re-voice or render them.
3. Write the post text (`publish` in `project.json`) by the rules in **`PUBLISHING.md`**:
   titles up to 100 characters with the hook first, 1,500–3,000-character descriptions of real,
   sourced content, 5–8 hashtags (never `#cart` or `#Shorts`), plus `tags` and `pinnedComment`.
4. Every claim in the narration and the post text needs a source in `research.md`, linking to
   the page that actually says it.
5. Run `python3 tools/validate_project.py projects/<slug>` and fix every `ERROR`. The
   dashboard's Export refuses to run until it passes.
6. Never run Export or upload anything without the channel owner's review.

**Long-form (16:9, ~8 min):** follow `docs/playbooks/long-form-cinematic.md`, how "CAR-T: The
Living Drug" was made. If a project folder has a `HANDOFF.md`, read it before changing anything.

**Handoffs:** before changing an area, read the newest note in `docs/handoffs/` for it (e.g.
`docs/handoffs/2026-11-09_dashboard-ui-ux.md` for the dashboard UI).

**Sarvam AI voice / captions (opt-in only):** Kokoro (default), Google `en-IN-…` voices and
whisper.cpp captions stay the defaults. Use Sarvam only when the owner says so ("do the voice
through Sarvam", "transcribe with Sarvam"):
- *Voice:* set `"voice": { "source": "tts", "engine": "sarvam", "voiceId": "sarvam-v4-shubh_en_narration", "speed": 1.0 }`
  (`sarvam-v4-<persona>` = Bulbul v4-flash, `sarvam-v3-<speaker>` = Bulbul v3; Hindi personas `…_hi_…`, add
  `"language": "hi"` for a Hindi project). `ttsText` is voiced when present, like every other engine.
- *Captions:* `"transcription": "sarvam"` in `voice`, or `tools/prepare.py <slug> --stt sarvam`.
  Sarvam has no word timestamps: its words are laid on whisper.cpp's timings. To re-caption without
  re-voicing: `tools/prepare.py <slug> --captions-only --stt sarvam`.
- *Key:* `secrets/sarvam.json` = `{"apiKey": "..."}` (owner puts it there; never ask for it in chat).
  Check with `tools/.venv/bin/python tools/sarvam.py check`. Details: `docs/handoffs/2026-11-23_sarvam-voice.md`.
- Re-voicing an approved project with a new engine changes its audio: ask the owner first.
