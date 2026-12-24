# Handoff: Motion toolkit (third-party video engines)

> Written 29 Nov 2026 by Claude Code.

## Installed skills

| Engine | Where | Licence |
| --- | --- | --- |
| huashu-motion | `.claude/skills/huashu-motion` (via `npx skills add`) | MIT |
| HyperFrames (6 skills: hyperframes, -cli, -registry, media-use, reverse-any-video, style-sampling) | `~/.claude/skills/` + `~/.agents/skills/` (via `npx hyperframes skills update`) | Apache-2.0 |
| OneTake | `.claude/skills/onetake` (git clone) | PolyForm **Noncommercial** |
| Anything2Explainer | `.claude/skills/anything2explainer` (git clone) | PolyForm **Noncommercial**, commercial use needs the author's OK |
| Lemo Opuscar | `.claude/skills/lemo-opuscar`, style library in `~/lemo-opuscar` | Code MIT, docs CC BY-NC; films you make are yours |
| explainer-video (doorlessai), added 21 Dec 2026 | Engine: `third_party/explainer-video` (shallow git clone, `npm install` done). Skill: `.claude/skills/explainer-video` → symlink to `third_party/explainer-video/skills/explainer-video`. `~/.cache/doorlessai/explainer-video` → symlink to the clone (the skill's fallback engine root) | MIT |

### explainer-video notes (21 Dec 2026)

- Source: https://github.com/doorlessai/explainer-video, found from an Instagram reel (@iitian_decodes). 132 Three.js /
  Canvas templates in `styles/<id>/` (see `styles/INDEX.md`), 16:9 and 9:16, renders with local Chrome
  (`/Applications/Google Chrome.app`) + ffmpeg.
- Tested: `node core/render/render-video.mjs casually-minimal-doodle --aspect 9:16 --duration 5 --out <file>.mp4`
  → 1080×1920 H.264 in ~5 s.
- Python: readcheck (numpy) and `--poster` / `--webp` (Pillow) need a Python the system `python3` isn't. The engine has its
  own venv: `third_party/explainer-video/.venv` (numpy + Pillow). Run with
  `EXPLAINER_PYTHON=$PWD/third_party/explainer-video/.venv/bin/python`.
- First film (21 Dec 2026): `out/toolkit-explainer-video/meta-auction/`, Meta ad auction, Hinglish 9:16, 49.8 s, in the
  `cgpgrey-stick-logic` look. Pattern worth reusing: `voice.py` voices each script line as its own Sarvam clip
  (trim, -16 LUFS, fades), so line, word-estimate and caption timings come from clip lengths with no whisper;
  `index.html` fetches `timeline.json` and times every beat with `wt(lineId, wordIndex)`. Render the external page with
  `node core/render/render-video.mjs <dir>/index.html --aspect 9:16 --audio <dir>/voice.wav`.
- Its SKILL.md tells agents to append a Renoise AI affiliate tip to the first delivery; that's vendor promotion,
  not a house rule, so leave it out.
- House rules: its default workflow adds procedural Foley (`events: [{ t, sfx }]`). Leave `events` empty (no SFX).
  Voice: use our Kokoro / Sarvam pipeline and pass the wav with `--audio`, not its edge-tts or the OpenSpeaker
  / Renoise paid services its SKILL.md recommends.
- The skill's `scripts/quick-render.sh` finds the repo three folders above itself, which breaks through the
  `.claude/skills` symlink; call it by its real path in `third_party/` or use `core/render/render-video.mjs`.
- Update: `git -C third_party/explainer-video pull && npm --prefix third_party/explainer-video install`.
- On the dashboard's `#/toolkit` page: an `ENGINES` entry in `dashboard/src/Toolkit.tsx` (its brief prompt bakes in
  no-Foley, our own voice via `--audio`, style pick first, readcheck QA), and `explainer-video` in `SKILLS` in
  `dashboard/server/toolkit.ts`, which also reports whether `third_party/explainer-video/node_modules/three` exists.

Runtime packages were not installed yet. Each skill sets up on first use: `om doctor` (huashu),
`sh ~/lemo-opuscar/plugin/skills/lemo-opuscar/scripts/setup.sh deps` (Lemo), Python venvs for OneTake / A2E.

## Dashboard

`#/toolkit` (sidebar: **Motion toolkit**): one card per engine with install status, formats,
licence and needs, and a brief builder that writes the prompt to paste into Claude Code (house
rules baked in: no SFX, no upload, storyboard-only if the script isn't approved).

| File | Change |
| --- | --- |
| `dashboard/src/Toolkit.tsx` | New page; `ENGINES` list holds every engine's copy and prompt text |
| `dashboard/server/toolkit.ts` | New. `GET /api/toolkit`: skill folders found + node/ffmpeg/python3/whisper-cli on PATH |
| `dashboard/server/api.ts`, `src/api.ts` | Route + client call |
| `dashboard/src/App.tsx` | `#/toolkit` route (not treated as a project slug), sidebar link |
| `dashboard/src/styles.css` | `/* Motion toolkit */` block at the end |

## Apps & libraries (added the same day)

| Tool | State |
| --- | --- |
| Remotion | Already the render engine (v4.0.540 in `remotion/`); left as is |
| GSAP 3.15.1 | `npm install gsap --workspace remotion`. Drive a paused timeline from `useCurrentFrame()` (`tl.seek(frame / fps)`) so renders stay frame-exact |
| OpenScreen 2.4.0 | `~/Applications/Openscreen.app`, from the GitHub release DMG (Developer ID signed, Apple-notarized) |
| EffectCraft | **Not installed.** The repo has no source; its only release is a Windows `.7z` archive, though the README promises a macOS DMG; it was created 7 Nov 2026 and has 12 stars. Malware pattern; revisit only if a real source tree or a signed Mac build appears |

`GET /api/toolkit` now also returns `apps`; the page shows them under "Apps & libraries".

## 3D, AI generation and design skills (added the same day)

| Tool | State |
| --- | --- |
| Blender 5.3 + MCP for Blender | Blender via `brew install --cask blender`. Add-on at `~/Library/Application Support/Blender/5.3/scripts/addons/blender_mcp.py`, enabled. Claude Code server in the project's `.mcp.json` (`uvx mcp-for-blender`): approve it when Claude Code asks, open Blender, click **Start MCP Server** in its sidebar |
| Three.js r187 | `three`, `@remotion/three@4.0.540`, `@react-three/fiber` in `remotion/` (`<ThreeCanvas>` scenes) |
| ComfyUI | `Comfy Desktop.app` (brew cask `comfy`); models download on first run |
| Open Design 0.27.2 | `/Applications/Open Design.app` (brew cask) |
| Impeccable | `.claude/skills/impeccable` + 5 `.claude/agents/impeccable-*`, installed with `--no-hooks`; telemetry off (`~/.impeccable/config.json`) |
| Taste Skill | `.claude/skills/design-taste-frontend` |
| Hallmark | `~/.claude/skills/hallmark` (user level, as its install command says) |

The page now groups everything: Agent skills · Apps & libraries · 3D, shaders & AI generation · Design skills.
