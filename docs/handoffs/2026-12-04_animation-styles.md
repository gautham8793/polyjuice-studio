# Handoff: 10 animation styles (prompt library + compilation reel)

> Written 4 Dec 2026 by Claude Code, from the owner's pasted guide "Claude 10 Viral Animation Styles".

The workflow: (1) a Claymation base image (young office worker, strict side view, centred full body,
9:16) → (2) restyle it with one of 9 "Turn this image into…" prompts → (3) image-to-video (Veo/Flow,
Kling, Runway), start frame, 9:16, 8 s, with that style's motion prompt → (4) a Remotion compilation.
The studio only prepares the prompts and edits the clips. **No paid image/video API is called.**

## Files

| File | What |
| --- | --- |
| `docs/animation-styles/source.md` | The guide as pasted, verbatim. Styles 2–10 are stored as per-style parts + a shared KEEP sentence + a shared motion structure (that's how the guide reached this session) |
| `tools/build_animation_styles.py` | Reassembles every full prompt from `source.md` and writes the library JSON. Re-run after editing `source.md`; never hand-edit the JSON |
| `workspace/library/animation-styles/styles.json` | 10 styles: `id`, `n`, `name`, `role` (base / restyle), `imagePrompt`, `motionPrompt` (owner's text exactly), `colors` (placeholder card), `scene` (derived parts for other projects' scenes) |
| `workspace/library/animation-styles/clips/` | Owner drops the 8 s clips here as `<id>.mp4` (ids: claymation, pixar-3d, crayon, needle-felt, cinematic-3d, neon-lines, tin-toy, sand, rubber-hose, fairytale-anime) |
| `dashboard/src/AnimStyles.tsx` | `#/styles` page (sidebar: **Animation styles**) |
| `dashboard/src/animPrompts.ts` | Custom character/place template, Claude rewrite request, scene restyle/motion prompts. (Not `animStyles.ts`: macOS is case-insensitive and that clashes with `AnimStyles.tsx`) |
| `dashboard/server/api.ts`, `src/api.ts` | `GET /api/animation-styles` + types `AnimStyle`, `AnimStyleLibrary` |
| `dashboard/src/App.tsx` | `#/styles` route (not a project slug), sidebar link, loads the library for scene cards |
| `dashboard/src/SceneCard.tsx` | Per-scene **Animation style** select (in "Show image details") + Copy restyle / Copy motion prompt |
| `remotion/src/types.ts` | `Visual.animStyle?: string` |
| `tools/validate_project.py` | Warns on an unknown `visual.animStyle` |
| `remotion/src/templates/animstyles/AnimStyleCompilation.tsx`, `Root.tsx` | `AnimStyleCompilation` composition |

## Dashboard page (`#/styles`)

- The 4-step how-to + tip from the guide.
- 10 cards: Copy image prompt / Copy motion prompt / Read (full text).
- **Original (verbatim)** vs **My character / place** toggle. Custom mode rebuilds the base prompt from
  fields (who, outfit, hair, skin, held prop, place, props, foreground, palette, pronoun) with the POSE and
  FRAMING lines kept word for word, swaps the KEEP sentence and the walk-cycle paragraph in all 10, and
  (for Claymation) the parallax and material paragraphs. Fields persist in localStorage.
- **Copy Claude rewrite request**: the studio has no LLM route, so this is the guide's tip as a paste-ready
  request for a hand-polished rewrite of all 10.

## Per-scene option

Fits cleanly: `visual.animStyle` sits beside `aiPrompt`. "Copy AI prompt" is unchanged (it makes the
scene's own image); with a style picked, "Copy restyle prompt" = the style's look sentence + a generic keep
line (same subject, pose, framing, no text), and "Copy motion prompt" = the style line + the scene's
`aiPrompt` as the action + the style's "Preserve…" rule. Templates don't read `animStyle`; it only drives
the copy buttons.

## Compilation (`AnimStyleCompilation`, 1080x1920 @ 30)

Black, title "10 Claude Animation styles" (first word in accent), numbered list left, 9:16 card right:
1 s intro, 36 frames (1.2 s) per clip with a left-to-right wipe, then a 3x2 grid of 6 (default:
pixar-3d, crayon, needle-felt, neon-lines, tin-toy, fairytale-anime) for 4 s, 0.5 s fade. 525 frames, 17.5 s.
`items: null` (default) loads `styles.json` and HEAD-checks `clips/<id>.mp4`; missing ones are gradient
placeholder cards. Clips are always muted; optional `music` prop. No SFX.

```bash
cd remotion && npx remotion render src/index.ts AnimStyleCompilation ../out/anim-styles.mp4
```

Props: `title`, `items`, `grid` (6 ids), `clipSeconds` (1.2), `clipOffset` (1 s into each clip), `music`, `accent`.

## Verified

- `dashboard` and `remotion` `tsc --noEmit` pass.
- `#/styles` loads with no console errors; custom mode output checked; the scene select lists all 10.
- Stills (placeholders) at frames 60 / 175 / 460, a still with a real test clip (ffmpeg testsrc, deleted
  after), and a half-scale placeholder render: `out/anim-styles-placeholder.mp4`.

## Not done / open

- No real AI clips yet: the owner makes them in their own tools.
- No project folder / post text: this is a library + template, not a video. A reel from it needs the usual
  script-first flow and PUBLISHING.md post text.
- Custom-mode prompts are a template, not a rewrite: the restyle worlds still describe office props
  (desks, lamps), which is what the guide does for every style.

## Ten 30 s reels, one per style (added the same day)

Harsh asked for "one reel with animation", "30 sec each", then chose **ten 30 s reels** with
**code-drawn animation** (no AI clips existed yet).

| File | What |
| --- | --- |
| `remotion/src/templates/animstyles/StyledWalk.tsx` | Code-drawn stand-in: the same office worker walks in strict side view (head 22% Y, soles 80% Y, torso ~48% X) while one of 10 worlds scrolls in parallax. Per-look palette, frame rate (stop-motion on twos, crayon boil at 10 fps, anime character on twos over a smooth pan), SVG filters (clay, puffy 3D lighting, felt fuzz, neon glow, sand grain), overlays (grain, scratches, iris). Planted foot doesn't slide: floor speed comes from the leg kinematics (`WALK_SPEED`) |
| `remotion/src/templates/animstyles/StyleReel.tsx` + `Root.tsx` | `StyleReel` composition, 900 frames: hook → style walking + captions → "How to make it" (3 steps + the prompt's first words) → "Next: style N+1" CTA. Uses `clip` (the owner's AI clip) instead of the drawing when present |
| `workspace/projects/2026-12-animation-style-reels/reels.json` | Scripts (hook / body / how / cta narration), titles, pinned comments, hashtags |
| `tools/style_reel_props.py` | Voices each part with Kokoro `am_fenrir` 1.0, fits them into 30 s, writes `props/NN-id.json`, `publish/NN-id.md` (title, pinned comment, hashtags, YouTube description with the full restyle prompt, ≤2,200-char Instagram caption). `--revoice` re-voices; picks up `library/animation-styles/clips/<id>.mp4` automatically |
| `…/renders/NN-<id>.mp4` | The 10 renders. Music: `library/music/upbeat-roadmap.mp3` at 0.13. Voice + music only |

Re-render one: `cd remotion && npx remotion render src/index.ts StyleReel ../workspace/projects/2026-12-animation-style-reels/renders/03-crayon.mp4 --props=../workspace/projects/2026-12-animation-style-reels/props/03-crayon.json`

Not done: no Export/upload (owner reviews first); these aren't SceneVideo `project.json` projects, so they
don't show in the dashboard's project list or run through `validate_project.py`. When the owner makes the
real AI clips, drop them in `library/animation-styles/clips/` and re-run the props script + renders.

## Reels in the dashboard

`#/styles` now opens with **"The 10 reels · 30 s each"**: a player per render plus copy buttons for the
title, YouTube text, IG caption and pinned comment, a download link, and a Script toggle (narration and
hashtags). Data: `GET /api/animation-styles/reels` (`loadStyleReels` in `dashboard/server/api.ts`) reads
`projects/2026-12-animation-style-reels/props/*.json`, `publish/*.md` and `renders/*.mp4`. A re-render
shows up on the next page load.
