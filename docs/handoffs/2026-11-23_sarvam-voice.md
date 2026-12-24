# Handoff: Sarvam AI voice + captions (opt-in)

> Written 23 Nov 2026 by Claude Code. Sarvam is an **extra** provider. Kokoro (default), Google
> `en-IN-Chirp3-HD-…` and whisper.cpp captions are unchanged and stay the defaults.

## When it's used

Only when a project asks for it:

| Want | Set in `project.json` → `voice` | Or on the command line |
| --- | --- | --- |
| Sarvam voice | `"engine": "sarvam", "voiceId": "sarvam-v4-<persona>"` or `"sarvam-v3-<speaker>"` | — |
| Sarvam caption text | `"transcription": "sarvam"` | `tools/prepare.py <slug> --stt sarvam` |
| Re-caption only (keep audio) | — | `tools/prepare.py <slug> --captions-only [--stt sarvam]` |

Agents switch to it only when the owner says "do the voice / transcription through Sarvam" (AGENTS.md,
new-video skill). In the dashboard: Sound panel → voice picker groups **Sarvam Bulbul v4** and
**Sarvam Bulbul v3**, **Hear it** makes a cached sample in `library/voice-samples/`, and a
**Captions text** select (Whisper / Sarvam text + Whisper timing).

## Key

`secrets/sarvam.json` (gitignored, like every file in `secrets/`):

```json
{ "apiKey": "sk_..." }
```

`SARVAM_API_KEY` in the environment also works. Read only by `tools/sarvam.py`; the dashboard
server only reports yes/no (`GET /api/sarvam-status`). Check: `tools/.venv/bin/python tools/sarvam.py check`.
With no key: the picker labels Sarvam groups "(no key)", a notice appears when a Sarvam option is
chosen, `validate_project.py` warns, and Generate voice / Hear it fail with "Sarvam: no API key …".
Nothing else changes.

## API facts (docs.sarvam.ai, checked 23 Nov 2026)

- TTS `POST https://api.sarvam.ai/text-to-speech`, header `api-subscription-key`. Models `bulbul:v3`
  (API default, 37 speakers like `shubh`, `ritu`) and `bulbul:v4-flash` (recommended, persona ids
  `name_lang_style`, e.g. `shubh_en_narration`, `anand_hi_documentary`; `enhi` = Hinglish). Speakers
  don't cross models. 2,500 chars per request → `tools/sarvam.py` splits on sentence ends at 2,400.
  We ask for WAV at 24 kHz (same as Kokoro/Google), `pace` = project speed (0.5–2),
  `enable_preprocessing: true`. Language: `hi-IN` if the text has Devanagari or `voice.language` is
  `hi`, else `en-IN`.
- STT `POST /speech-to-text`, `saaras:v4`, multipart `file`, `model`, `mode=transcribe`, `language_code`.
  **30 s per request** (we send 25 s pieces) and **no word-level timestamps** (only chunk-level). So
  caption *timings* always come from whisper.cpp; with `transcription: "sarvam"` Sarvam's words
  replace whisper's where they line up (`align_to_script`), then the usual narration / `ttsText`
  alignment runs. For TTS scenes the script still wins on screen, so Sarvam STT mostly helps
  **uploaded recordings** (off-script, Indian accents, Hindi).
- Not used: saarika (gone from the docs), bulbul:v2 (undocumented), streaming/batch endpoints.

## Files

| File | Change |
| --- | --- |
| `tools/sarvam.py` | New. Key loading, TTS (chunking), STT text, `check` |
| `tools/tts.py` | `sarvam-…` ids go to Sarvam; `--language en|hi` |
| `tools/prepare.py` | Sarvam voices, `--stt`, `--captions-only`, `caption_words()` (same alignment as before) |
| `tools/captions.py` | `--stt sarvam` also writes `<out>.sarvam.txt` |
| `tools/validate_project.py` | Sarvam voice id / missing key / long-scene warnings |
| `remotion/src/types.ts` | `Voice.engine` adds `"sarvam"`; optional `language`, `transcription` |
| `dashboard/server/api.ts` | Voice-id regex accepts `sarvam-v[34]-…`; `GET /api/sarvam-status`; Hindi sample text for `_hi_` personas; Sarvam's error message surfaced |
| `dashboard/src/SoundPanel.tsx`, `dashboard/src/api.ts` | Sarvam speakers in the picker, key notice, captions select |

## Notes

- The voice key (`voiceId@speed`) is unchanged in format, so switching to a Sarvam voice marks scenes
  "Needs voice" as any voice change does. Switching only `transcription` doesn't: run
  `--captions-only`.
- Sarvam bills per character; samples are cached, unchanged scenes are skipped.

## Tested with the real key (23 Nov 2026)

- `tts.py` samples: `sarvam-v4-shubh_en_narration` (English, 24 kHz mono WAV) and `sarvam-v3-shubh`
  with Devanagari text (picked `hi-IN` itself). Saaras v4 transcribed both; it writes numbers as digits
  ("1 lakh", "₹"), which the narration alignment then replaces with the script's words.
- Scratch project `projects/zz-sarvam-test` (first three scenes of The Story of Amul, no images):
  `prepare.py` with a Sarvam voice + `transcription: "sarvam"` voiced 3 scenes in ~27 s; captions
  match the script word for word. A `ttsText` scene ("sixty-rupees" spoken, `₹60` shown) took the
  forced-alignment path correctly. `--captions-only` re-captioned without re-voicing. The dashboard
  shows the scratch project with 0 scenes needing voice (voice keys match).
- Dashboard: `/api/sarvam-status` → configured; **Hear it** for `sarvam-v4-anand_hi_documentary`
  made a 6.6 s Hindi sample in ~5 s.
