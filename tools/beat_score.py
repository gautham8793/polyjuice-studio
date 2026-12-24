"""Synthesize an upbeat, royalty-free music bed (own audio, no license needed) for Shorts / Reels.

Usage:
  tools/.venv/bin/python -I tools/beat_score.py library/music/<name>.mp3 [--seconds 64] [--bpm 104]

Four-chord pop loop (C - G - Am - F): kick, clap, hats, plucked bass and a bright arpeggio,
with a short intro and a fade-out. Paths are relative to the content root. Mixed quiet enough
to sit under a voice (the video ducks it further while someone speaks).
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
rng = np.random.default_rng(7)
NOTES = {"C": -9, "C#": -8, "D": -7, "D#": -6, "E": -5, "F": -4, "F#": -3, "G": -2, "G#": -1, "A": 0, "A#": 1, "B": 2}
CHORDS = [["C3", "E4", "G4", "C5"], ["G2", "D4", "G4", "B4"], ["A2", "E4", "A4", "C5"], ["F2", "C4", "F4", "A4"]]


def hz(note: str) -> float:
    return 440.0 * 2 ** ((NOTES[note[:-1]] + 12 * (int(note[-1]) - 4)) / 12)


def t_(seconds: float) -> np.ndarray:
    return np.arange(int(seconds * SR)) / SR


def kick() -> np.ndarray:
    t = t_(0.35)
    f = 50 + 110 * np.exp(-t / 0.03)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.12)


def clap() -> np.ndarray:
    t = t_(0.22)
    n = rng.standard_normal(len(t))
    n = n - np.convolve(n, np.ones(6) / 6, mode="same")  # high-passed noise
    return 0.5 * n * np.exp(-t / 0.06)


def hat(open_: bool = False) -> np.ndarray:
    t = t_(0.18 if open_ else 0.05)
    n = rng.standard_normal(len(t))
    n = n - np.convolve(n, np.ones(3) / 3, mode="same")
    return 0.22 * n * np.exp(-t / (0.06 if open_ else 0.012))


def pluck(freq: float, length: float, decay: float, bright: float = 0.4) -> np.ndarray:
    t = t_(length)
    x = np.sin(2 * np.pi * freq * t) + bright * np.sin(4 * np.pi * freq * t) + 0.15 * bright * np.sin(6 * np.pi * freq * t)
    return x * np.minimum(1, t / 0.004) * np.exp(-t / decay)


def place(buf: np.ndarray, x: np.ndarray, at: float, gain: float) -> None:
    i = int(at * SR)
    if i >= len(buf):
        return
    n = min(len(x), len(buf) - i)
    buf[i : i + n] += gain * x[:n]


def build(seconds: float, bpm: float) -> np.ndarray:
    beat = 60 / bpm
    bar = 4 * beat
    out = np.zeros(int((seconds + 1) * SR))
    k, c, h, ho = kick(), clap(), hat(), hat(True)
    n_bars = int(np.ceil(seconds / bar))
    for b in range(n_bars):
        t0 = b * bar
        chord = CHORDS[b % 4]
        intro = b < 2  # first two bars: arpeggio + hats only
        for s in range(16):  # sixteenth notes
            at = t0 + s * beat / 4
            if not intro:
                if s in (0, 8, 10):
                    place(out, k, at, 0.9)
                if s in (4, 12):
                    place(out, c, at, 0.55)
            if s % 2 == 0:
                place(out, ho if s % 4 == 2 else h, at, 0.6)
            # arpeggio: up-down through the chord's upper notes, an octave up
            arp = chord[1:] + chord[2:3]
            note = arp[s % len(arp)]
            place(out, pluck(hz(note) * 2, 0.3, 0.09, 0.5), at, 0.13)
        if not intro:
            root = hz(chord[0])
            for e in range(8):  # driving eighth-note bass
                place(out, pluck(root, beat / 2, 0.12, 0.8), t0 + e * beat / 2, 0.32)
        # soft pad under it all
        t = t_(bar)
        pad = sum(np.sin(2 * np.pi * hz(n) * t) for n in chord[1:]) / 3
        place(out, pad * np.minimum(1, t / 0.3) * np.minimum(1, (bar - t) / 0.3), t0, 0.06)
    out = out[: int(seconds * SR)]
    fade = int(2.5 * SR)
    out[-fade:] *= np.linspace(1, 0, fade)
    return 0.8 * out / np.max(np.abs(out))


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("out")
    ap.add_argument("--seconds", type=float, default=64)
    ap.add_argument("--bpm", type=float, default=104)
    a = ap.parse_args()
    dest = CONTENT_ROOT / a.out
    dest.parent.mkdir(parents=True, exist_ok=True)
    audio = build(a.seconds, a.bpm)
    with tempfile.TemporaryDirectory() as tmp:
        wav = Path(tmp) / "beat.wav"
        sf.write(wav, np.stack([audio, audio], axis=1), SR)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(wav), "-b:a", "192k", str(dest)], check=True)
    print(f"{a.out}  {a.seconds:.0f}s at {a.bpm:.0f} bpm")


if __name__ == "__main__":
    main()
