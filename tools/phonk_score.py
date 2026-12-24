"""Synthesize a dark, phonk-style music bed (own audio, no license needed) for quiz / neon reels.

Usage:
  tools/.venv/bin/python -I tools/phonk_score.py library/music/<name>.mp3 [--seconds 20] [--bpm 120]
      [--drop-out 17]

F-minor cowbell riff over an 808 with glides, a hard kick, a snare on beat 3 and hats with
triplet rolls. Bar 1 is cowbell + pad only (the hook), the drums come in on bar 2, and from
--drop-out seconds only the pad is left (for a "beat drops out" pull-back and the end card).
Paths are relative to the content root. Music only: no sound effects.
"""
import argparse
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).resolve().parent))  # -I leaves the script folder off sys.path
from studio_paths import CONTENT_ROOT  # noqa: E402

SR = 44100
rng = np.random.default_rng(11)


def t_(seconds: float) -> np.ndarray:
    return np.arange(int(seconds * SR)) / SR


def midi(n: int) -> float:
    return 440.0 * 2 ** ((n - 69) / 12)


def place(buf: np.ndarray, x: np.ndarray, at: float, gain: float) -> None:
    i = int(at * SR)
    if i >= len(buf):
        return
    n = min(len(x), len(buf) - i)
    buf[i : i + n] += gain * x[:n]


def kick() -> np.ndarray:
    t = t_(0.3)
    f = 45 + 160 * np.exp(-t / 0.02)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.1)
    return np.tanh(2.5 * x)


def snare() -> np.ndarray:
    t = t_(0.25)
    n = rng.standard_normal(len(t))
    n = n - np.convolve(n, np.ones(5) / 5, mode="same")
    body = np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.04)
    return 0.55 * n * np.exp(-t / 0.07) + 0.5 * body


def hat() -> np.ndarray:
    t = t_(0.04)
    n = rng.standard_normal(len(t))
    n = n - np.convolve(n, np.ones(3) / 3, mode="same")
    return 0.2 * n * np.exp(-t / 0.01)


def cowbell(freq: float) -> np.ndarray:
    # Two detuned square-ish partials, band-limited with tanh: the classic phonk cowbell.
    t = t_(0.35)
    a = np.tanh(3 * np.sin(2 * np.pi * freq * t))
    b = np.tanh(3 * np.sin(2 * np.pi * freq * 1.48 * t))
    return 0.5 * (a + 0.7 * b) * np.minimum(1, t / 0.002) * np.exp(-t / 0.09)


def bass808(f0: float, f1: float, length: float) -> np.ndarray:
    t = t_(length)
    glide = f1 + (f0 - f1) * np.exp(-t / 0.06) if f0 != f1 else np.full_like(t, f0)
    x = np.sin(2 * np.pi * np.cumsum(glide) / SR)
    env = np.minimum(1, t / 0.005) * np.exp(-t / (length * 0.8))
    return np.tanh(1.8 * x) * env


def pad(notes: list[int], length: float) -> np.ndarray:
    t = t_(length)
    x = sum(np.sin(2 * np.pi * midi(n) * t + 0.3 * np.sin(2 * np.pi * 0.25 * t)) for n in notes) / len(notes)
    return x * np.minimum(1, t / 0.4) * np.minimum(1, (length - t) / 0.4)


# F minor riff, one bar of sixteenths (None = rest). MIDI notes, cowbell plays them an octave up.
RIFF = [77, None, 80, None, 77, None, 84, None, 82, None, 80, None, 77, None, 75, 77]
ROOTS = [41, 41, 37, 39]  # F1, F1, Db1, Eb1 (808 roots per bar)
PADS = [[65, 68, 72], [65, 68, 72], [61, 65, 68], [63, 67, 70]]


def build(seconds: float, bpm: float, drop_out: float) -> np.ndarray:
    beat = 60 / bpm
    bar = 4 * beat
    six = beat / 4
    out = np.zeros(int((seconds + 1) * SR))
    k, s, h = kick(), snare(), hat()
    for b in range(int(np.ceil(seconds / bar))):
        t0 = b * bar
        place(out, pad(PADS[b % 4], bar), t0, 0.10)
        if t0 >= drop_out:
            continue
        intro = b == 0
        for i, n in enumerate(RIFF):
            if n is not None:
                place(out, cowbell(midi(n)), t0 + i * six, 0.16 if intro else 0.13)
        if intro:
            continue
        for i in range(16):
            at = t0 + i * six
            if i in (0, 7, 10):
                place(out, k, at, 0.85)
            if i == 8:
                place(out, s, at, 0.6)
            if i % 2 == 0:
                place(out, h, at, 0.55)
        # triplet hat roll into the next bar
        for j in range(6):
            place(out, h, t0 + 3 * beat + j * beat / 6, 0.45)
        root = midi(ROOTS[b % 4])
        place(out, bass808(root * 1.5, root, beat * 1.5), t0, 0.5)
        place(out, bass808(root, root, beat), t0 + 7 * six, 0.4)
        place(out, bass808(root * 1.12, root, beat * 1.2), t0 + 10 * six, 0.45)
    out = out[: int(seconds * SR)]
    fade = int(1.5 * SR)
    out[-fade:] *= np.linspace(1, 0, fade)
    return 0.85 * out / np.max(np.abs(out))


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("out")
    ap.add_argument("--seconds", type=float, default=20)
    ap.add_argument("--bpm", type=float, default=120)
    ap.add_argument("--drop-out", type=float, default=1e9, help="seconds after which only the pad plays")
    a = ap.parse_args()
    dest = CONTENT_ROOT / a.out
    dest.parent.mkdir(parents=True, exist_ok=True)
    audio = build(a.seconds, a.bpm, a.drop_out)
    with tempfile.TemporaryDirectory() as tmp:
        wav = Path(tmp) / "phonk.wav"
        sf.write(wav, np.stack([audio, audio], axis=1), SR)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(wav), "-b:a", "192k", str(dest)], check=True)
    print(f"{a.out}  {a.seconds:.0f}s at {a.bpm:.0f} bpm")


if __name__ == "__main__":
    main()
