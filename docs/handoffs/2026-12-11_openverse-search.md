# Handoff: Openverse in the scene image search

> Written 11 Dec 2026 by Claude Code.

The dashboard's **Find an image** dialog (scene card → Search) now has three tabs: Wikimedia Commons ·
**Openverse** · Pexels.

| File | Change |
| --- | --- |
| `dashboard/server/openverse.ts` | New. `searchOpenverse` (`GET api.openverse.org/v1/images/`, 20 results, `license=cc0,pdm,by,by-sa`, `mature=false`) and `openverseImage` (lookup by id) |
| `dashboard/server/api.ts` | `GET /api/search/openverse?q=`; `from-url` downloads accept `openverseId`: the server looks the image up by id and downloads only the URL Openverse returns, with Openverse's licence/credit/source (images live on many hosts, so no host allow-list) |
| `dashboard/src/api.ts`, `SearchModal.tsx` | `openverseId` on `SearchResult`; Openverse tab + licence note |

- **Licences:** CC0, Public Domain Mark, CC BY, CC BY-SA only. NC is out (monetised channel), ND is out
  (a video edit is a derivative). CC BY / BY-SA need the credit in the post text: it's saved in
  `visual.credit` / `visual.source` like the other providers.
- **Key:** none needed (anonymous, rate-limited; a burst can return 429 for a minute). For higher limits put
  `{"clientId": "...", "clientSecret": "..."}` in `secrets/openverse.json`; the token is fetched and cached
  server-side.
- **Verified:** live search (20 results, only BY / BY-SA / CC0 / PD), thumbnails load, a download into a
  throwaway project saved the image with Openverse's licence and source; a forged URL was replaced, a bad
  id refused, non-Openverse hosts still blocked. The test project was deleted.

## Part 2: real sound effects from Openverse audio (same day)

Owner asked for "real sfx and earshot". No SFX site called Earshot turned up; the owner chose
**Openverse audio** (mostly Freesound) as the source, as a **library + per-scene picker**. No-SFX stays
the default: nothing plays unless a scene lists a sound.

| File | Change |
| --- | --- |
| `dashboard/server/sfx.ts` | New. `searchSfx` (`/v1/audio/`, `license=cc0,pdm,by,by-sa`, `length=shortest,short`), `addSfx` (looks the sound up by id, downloads, ffmpeg → mono 44.1 kHz WAV, max 20 s, saves `library/sfx/ov-<slug>.wav` + entry in `library/sfx/sfx.json`), `listSfx` (own synthesized + saved), `removeSfx` (only `ov-…`) |
| `dashboard/server/api.ts` | `GET /api/sfx`, `GET /api/sfx/search?q=`, `POST /api/sfx {openverseId}`, `DELETE /api/sfx/:id`; export texts get SFX credits |
| `dashboard/src/SfxLibrary.tsx` + `App.tsx` | New **#/sfx** page (sidebar "Sound effects"): search, quick words, ▶ preview, Add to library, library list with filter and remove |
| `dashboard/src/SceneCard.tsx` | Image details → "Sound effects (none = voice only)": + Add sound, pick sound, `at` seconds, volume, ▶, ✕ |
| `remotion/src/types.ts`, `templates/SceneVideo.tsx` | `scene.sfx?: {sound, at?, cue?, volume?}[]` played by `SceneSfx` in every scene template (cinematic `shot.sfx` unchanged) |
| `dashboard/src/publish.ts`, `PublishPanel.tsx` | Description credits: `Sound effect: "<title>" by <creator / freesound> — <licence> — <source>` for each Openverse sound a scene uses |
| `tools/validate_project.py` | Error when a scene's `sfx` sound is not in `library/sfx/` |

- **Verified:** search returns real Freesound recordings (CC0 / CC BY only); saved CC0 "Deep Whoosh #1"
  (Kinoton / freesound) as `ov-deep-whoosh-1` (3.16 s); a 4 s test render of a throwaway copy of the Jio
  project with `sfx: [{sound: "ov-deep-whoosh-1", at: 0.5}]` differs from the same render without it only
  from 0.5 s on (peak −8 dB, fading by 2.5 s). Test project and renders deleted. Picker shows on scene cards.
- `ov-deep-whoosh-1.wav` stays in the library as a starter sound.
