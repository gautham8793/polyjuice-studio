"""Sarvam AI (Indian TTS + STT) — an opt-in provider. Kokoro / Google / whisper.cpp stay the defaults.

Used only when a project's voice id starts with "sarvam-" (voice) or captions are asked to use
Sarvam ("transcription": "sarvam" in the project's voice settings, or --stt sarvam).

Key: secrets/sarvam.json  {"apiKey": "sk_..."}   (or the SARVAM_API_KEY environment variable).
Read only here, on this machine; never sent to the browser.

Voice ids:
  sarvam-v3-<speaker>   → model bulbul:v3,       e.g. sarvam-v3-shubh
  sarvam-v4-<persona>   → model bulbul:v4-flash, e.g. sarvam-v4-shubh_en_narration
Language: Devanagari text → hi-IN, otherwise en-IN (or pass language="hi"/"en" explicitly).

API (docs.sarvam.ai, checked 23 Nov 2026): POST /text-to-speech, max 2,500 chars per request,
returns base64 WAV in "audios"; POST /speech-to-text (saaras:v4), max 30 s per request, timestamps
are per chunk/sentence only — NOT per word — so word timings still come from whisper.cpp.

  tools/.venv/bin/python tools/sarvam.py check          → is a key present and accepted?
"""
from __future__ import annotations

import base64
import io
import json
import os
import re
import subprocess
import sys
import tempfile
import urllib.error
import urllib.request
import uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SECRET = ROOT / "secrets" / "sarvam.json"
API = "https://api.sarvam.ai"
SAMPLE_RATE = 24000
MAX_CHARS = 2400  # API limit is 2,500; leave room
STT_SECONDS = 25  # API limit is 30 s per request
MODELS = {"v3": "bulbul:v3", "v4": "bulbul:v4-flash"}
DEVANAGARI = re.compile(r"[ऀ-ॿ]")


def is_sarvam(voice_id: str) -> bool:
    return voice_id.startswith("sarvam-")


def api_key() -> str:
    key = os.environ.get("SARVAM_API_KEY", "").strip()
    if not key and SECRET.is_file():
        try:
            key = str(json.loads(SECRET.read_text()).get("apiKey", "")).strip()
        except (ValueError, AttributeError):
            raise SystemExit(f"Sarvam: {SECRET.relative_to(ROOT)} is not valid JSON — expected {{\"apiKey\": \"...\"}}")
    if not key:
        raise SystemExit(f"Sarvam: no API key. Put {{\"apiKey\": \"...\"}} in {SECRET.relative_to(ROOT)} (or set SARVAM_API_KEY).")
    return key


def _request(path: str, body: bytes, content_type: str, timeout: int = 120) -> dict:
    req = urllib.request.Request(f"{API}{path}", data=body, method="POST",
                                 headers={"api-subscription-key": api_key(), "Content-Type": content_type})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        detail = e.read().decode("utf8", "replace")[:600]
        hint = " (key rejected — check secrets/sarvam.json)" if e.code in (401, 403) else ""
        raise SystemExit(f"Sarvam {path}: HTTP {e.code}{hint}: {detail}")
    except urllib.error.URLError as e:
        raise SystemExit(f"Sarvam {path}: network error: {e.reason}")


def parse_voice(voice_id: str) -> tuple[str, str]:
    m = re.fullmatch(r"sarvam-(v3|v4)-([a-z_]+)", voice_id)
    if not m:
        raise SystemExit(f"Sarvam: bad voice id {voice_id!r} (expected sarvam-v3-<speaker> or sarvam-v4-<persona>)")
    return MODELS[m.group(1)], m.group(2)


def language_for(text: str, language: str | None = None) -> str:
    if language in ("hi", "hi-IN"):
        return "hi-IN"
    if language in ("en", "en-IN"):
        return "en-IN"
    return "hi-IN" if DEVANAGARI.search(text) else "en-IN"


def chunks(text: str, limit: int = MAX_CHARS) -> list[str]:
    """Split on sentence ends (., !, ?, ।) so no request goes over the API's character limit."""
    text = re.sub(r"\s+", " ", text).strip()
    if len(text) <= limit:
        return [text]
    out, cur = [], ""
    for sentence in re.split(r"(?<=[.!?।])\s+", text):
        while len(sentence) > limit:  # one very long sentence: cut at the last space
            cut = sentence.rfind(" ", 0, limit)
            cut = cut if cut > 0 else limit
            out.append(sentence[:cut].strip())
            sentence = sentence[cut:].strip()
        if cur and len(cur) + 1 + len(sentence) > limit:
            out.append(cur)
            cur = sentence
        else:
            cur = f"{cur} {sentence}".strip()
    if cur:
        out.append(cur)
    return out


def speak(text: str, voice_id: str, speed: float, out: Path, language: str | None = None) -> None:
    """Write a 24 kHz mono WAV, the same format Kokoro / Google produce."""
    import numpy as np
    import soundfile as sf

    model, speaker = parse_voice(voice_id)
    # Kokoro phoneme overrides "[Lok Sabha](/lˈOk sˈʌbɑ/)" → plain words
    text = re.sub(r"\[([^\]]+)\]\(/[^)]*/\)", r"\1", text)
    lang = language_for(text, language)
    pieces = []
    for part in chunks(text):
        body = json.dumps({
            "text": part, "language_code": lang, "speaker": speaker, "model": model,
            "pace": max(0.5, min(2.0, float(speed))), "speech_sample_rate": SAMPLE_RATE,
            "output_audio_codec": "wav", "enable_preprocessing": True,
        }).encode()
        for b64 in _request("/text-to-speech", body, "application/json").get("audios") or []:
            audio, rate = sf.read(io.BytesIO(base64.b64decode(b64)), dtype="float32")
            if audio.ndim > 1:
                audio = audio.mean(axis=1)
            if rate != SAMPLE_RATE:
                raise SystemExit(f"Sarvam returned {rate} Hz audio, expected {SAMPLE_RATE}")
            pieces.append(audio)
    if not pieces:
        raise SystemExit("Sarvam returned no audio")
    sf.write(out, np.concatenate(pieces), SAMPLE_RATE)


def _multipart(fields: dict[str, str], file_path: Path) -> tuple[bytes, str]:
    boundary = uuid.uuid4().hex
    parts = []
    for k, v in fields.items():
        parts.append(f'--{boundary}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode())
    parts.append(f'--{boundary}\r\nContent-Disposition: form-data; name="file"; filename="{file_path.name}"\r\n'
                 f"Content-Type: audio/wav\r\n\r\n".encode() + file_path.read_bytes() + b"\r\n")
    parts.append(f"--{boundary}--\r\n".encode())
    return b"".join(parts), f"multipart/form-data; boundary={boundary}"


def transcribe_text(audio: Path, language: str = "en") -> str:
    """Sarvam's transcript (saaras:v4) of a file, in 25-second pieces. Text only, no word timings."""
    lang = {"en": "en-IN", "hi": "hi-IN"}.get(language, language if "-" in language else "unknown")
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(audio), "-ar", "16000", "-ac", "1",
                        "-f", "segment", "-segment_time", str(STT_SECONDS), "-c:a", "pcm_s16le",
                        str(Path(tmp) / "part%03d.wav")], check=True)
        texts = []
        for part in sorted(Path(tmp).glob("part*.wav")):
            body, ctype = _multipart({"model": "saaras:v4", "mode": "transcribe", "language_code": lang}, part)
            texts.append(str(_request("/speech-to-text", body, ctype).get("transcript") or "").strip())
    return " ".join(t for t in texts if t)


if __name__ == "__main__":
    if sys.argv[1:] == ["check"]:
        try:
            api_key()
        except SystemExit as e:
            print(e)
            sys.exit(1)
        print("Sarvam key found in", "SARVAM_API_KEY" if os.environ.get("SARVAM_API_KEY") else SECRET.relative_to(ROOT))
    else:
        print(__doc__)
