"""Synthesize a cheerful, Indian-flavoured "dairy ad" jingle bed (own audio, royalty-free) for brand-story reels.

Usage:
  tools/.venv/bin/python -I tools/jingle_score.py library/music/<name>.mp3 [--seconds 66] [--bpm 112]

--mood cheerful (default): an original bouncy tune in D major: marimba bass and chords, a bansuri-style flute melody
(sine + vibrato + breath), light tabla (dha / tin / ge), finger-snaps and a short whistle hook.
--mood emotional: slow string pad, soft piano, bansuri melody, light tabla later.
Not based on any real ad jingle. Mixed quiet enough to sit under a voice (the video ducks it further).
"""
import argparse
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).resolve().parent))
from studio_paths import CONTENT_ROOT  # noqa: E402

SR = 44100
rng = np.random.default_rng(11)
NOTES = {"C": -9, "C#": -8, "D": -7, "D#": -6, "E": -5, "F": -4, "F#": -3, "G": -2, "G#": -1, "A": 0, "A#": 1, "B": 2}
# D - G - A - D  /  Bm - G - A - D
PROG = [("D", ["D3", "F#4", "A4"]), ("G", ["G2", "G4", "B4"]), ("A", ["A2", "A4", "C#5"]), ("D", ["D3", "F#4", "A4"]),
        ("Bm", ["B2", "F#4", "B4"]), ("G", ["G2", "G4", "B4"]), ("A", ["A2", "E4", "C#5"]), ("D", ["D3", "F#4", "D5"])]
# original 8-bar melody, (note or None, length in eighths)
MELODY = [
    [("A4", 1), ("B4", 1), ("D5", 2), ("F#5", 2), ("E5", 1), ("D5", 1)],
    [("B4", 2), ("D5", 1), ("B4", 1), ("G4", 4)],
    [("A4", 1), ("C#5", 1), ("E5", 2), ("G5", 1), ("F#5", 1), ("E5", 2)],
    [("F#5", 3), ("E5", 1), ("D5", 4)],
    [("F#5", 1), ("F#5", 1), ("E5", 1), ("D5", 1), ("B4", 2), ("D5", 2)],
    [("G5", 2), ("F#5", 1), ("E5", 1), ("D5", 2), ("B4", 2)],
    [("A4", 1), ("B4", 1), ("C#5", 1), ("E5", 1), ("A5", 2), ("G5", 1), ("E5", 1)],
    [("D5", 6), (None, 2)],
]


def hz(note: str) -> float:
    return 440.0 * 2 ** ((NOTES[note[:-1]] + 12 * (int(note[-1]) - 4)) / 12)


def t_(s: float) -> np.ndarray:
    return np.arange(int(s * SR)) / SR


def place(buf, x, at, gain):
    i = int(at * SR)
    if i >= len(buf):
        return
    n = min(len(x), len(buf) - i)
    buf[i : i + n] += gain * x[:n]


def marimba(f: float, length: float = 0.6) -> np.ndarray:
    t = t_(length)
    x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t / 0.03) + 0.12 * np.sin(2 * np.pi * f * 10 * t) * np.exp(-t / 0.01)
    return x * np.minimum(1, t / 0.002) * np.exp(-t / 0.22)


def flute(f: float, length: float) -> np.ndarray:
    t = t_(length)
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t / 0.25)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    x = np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.06 * np.sin(3 * ph)
    breath = rng.standard_normal(len(t))
    breath = np.convolve(breath, np.ones(8) / 8, mode="same") * 0.05
    env = np.minimum(1, t / 0.04) * np.minimum(1, (length - t) / 0.05).clip(0, 1)
    return (x + breath) * env


def tabla(kind: str) -> np.ndarray:
    if kind == "ge":  # low bayan with pitch bend
        t = t_(0.45)
        f = 70 + 60 * np.exp(-t / 0.08)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.18)
    t = t_(0.3)
    f = 420 if kind == "tin" else 330
    ring = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.03 * t)
    slap = rng.standard_normal(len(t)) * np.exp(-t / 0.006)
    x = ring * np.exp(-t / (0.09 if kind == "tin" else 0.14)) + 0.4 * slap
    if kind == "dha":
        x = x + tabla("ge")[: len(x)]
    return x


def snap() -> np.ndarray:
    t = t_(0.08)
    n = rng.standard_normal(len(t))
    n = n - np.convolve(n, np.ones(4) / 4, mode="same")
    return n * np.exp(-t / 0.012)


def strings(chord, length: float) -> np.ndarray:
    t = t_(length)
    x = np.zeros(len(t))
    for n in chord:
        for d in (-0.004, 0.004):  # two detuned voices per note
            ph = 2 * np.pi * hz(n) * (1 + d) * t
            x += np.sin(ph) + 0.3 * np.sin(2 * ph)
    env = np.minimum(1, t / 0.6) * np.minimum(1, (length - t) / 0.6).clip(0, 1)
    return x * env / (2 * len(chord))


def build_emotional(seconds: float, bpm: float) -> np.ndarray:
    """Slow, warm instrumental: string pad, soft piano arpeggio, bansuri melody, light tabla in the second half."""
    beat = 60 / bpm
    bar = 4 * beat
    e8 = beat / 2
    out = np.zeros(int((seconds + 3) * SR))
    n_bars = int(np.ceil(seconds / bar))
    prog = [["D3", "F#4", "A4"], ["B2", "F#4", "D5"], ["G2", "B4", "D5"], ["A2", "C#5", "E5"],
            ["F#2", "A4", "C#5"], ["B2", "D5", "F#5"], ["G2", "B4", "D5"], ["A2", "C#5", "E5"]]
    for b in range(n_bars):
        t0 = b * bar
        chord = prog[b % 8]
        place(out, strings(chord[1:], bar + 0.6), t0, 0.22)
        place(out, strings([chord[0]], bar + 0.6), t0, 0.18)
        for k, n in enumerate([chord[0], chord[1], chord[2], chord[1]] * 2):  # soft piano arpeggio
            f = hz(n) * (2 if k % 4 else 1)
            t = t_(1.6)
            x = (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)) * np.minimum(1, t / 0.004) * np.exp(-t / 0.7)
            place(out, x, t0 + k * e8, 0.1)
        if b >= 2:
            at = t0
            for note, ln in MELODY[b % 8]:
                if note:
                    place(out, flute(hz(note), ln * e8 * 1.0), at, 0.16 if b < 10 else 0.2)
                at += ln * e8
        if b >= n_bars // 2:  # gentle tabla lift for the second half
            for k, stroke in enumerate(["ge", None, "tin", None, "ge", "tin", None, "tin"]):
                if stroke:
                    place(out, tabla(stroke), t0 + k * e8, 0.12)
    out = out[: int(seconds * SR)]
    fade = int(4 * SR)
    out[-fade:] *= np.linspace(1, 0, fade)
    out = np.convolve(out, np.ones(5) / 5, mode="same")
    return 0.8 * out / np.max(np.abs(out))


def build(seconds: float, bpm: float) -> np.ndarray:
    beat = 60 / bpm
    bar = 4 * beat
    e8 = beat / 2
    out = np.zeros(int((seconds + 2) * SR))
    n_bars = int(np.ceil(seconds / bar))
    # tabla theka over 8 eighths: dha dhin dhin dha | dha tin tin ta(ge)
    theka = ["dha", "tin", "tin", "dha", "dha", "tin", "tin", "ge"]
    for b in range(n_bars):
        t0 = b * bar
        name, chord = PROG[b % 8]
        intro = b < 2
        section = (b // 8) % 2  # alternate: flute melody / marimba-only answer
        # marimba bass on 1 and the "and" of 2, chord stabs on the offbeats
        place(out, marimba(hz(chord[0]), 0.5), t0, 0.5)
        place(out, marimba(hz(chord[0]) * 1.5, 0.4), t0 + 3 * e8, 0.3)
        for k in (1, 3, 5, 7):
            for n in chord[1:]:
                place(out, marimba(hz(n), 0.25), t0 + k * e8, 0.14)
        if not intro:
            for k, stroke in enumerate(theka):
                place(out, tabla(stroke), t0 + k * e8, 0.32 if stroke in ("dha", "ge") else 0.22)
            place(out, snap(), t0 + beat, 0.25)
            place(out, snap(), t0 + 3 * beat, 0.25)
        # melody
        if not intro:
            at = t0
            for note, ln in MELODY[b % 8]:
                if note:
                    f = hz(note)
                    if section == 1:
                        place(out, marimba(f * 2, 0.4), at, 0.2)
                    else:
                        place(out, flute(f, ln * e8 * 0.95), at, 0.22)
                at += ln * e8
        # little whistle hook every 8 bars
        if b % 8 == 7 and not intro:
            for i, n in enumerate(["D6", "F#6", "A6"]):
                place(out, flute(hz(n), e8 * 0.8), t0 + (5 + i) * e8 * 0.66 + 2 * beat, 0.08)
    out = out[: int(seconds * SR)]
    fade = int(3 * SR)
    out[-fade:] *= np.linspace(1, 0, fade)
    # gentle low-pass to keep it warm under the voice
    out = np.convolve(out, np.ones(3) / 3, mode="same")
    return 0.8 * out / np.max(np.abs(out))


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("out")
    ap.add_argument("--seconds", type=float, default=66)
    ap.add_argument("--bpm", type=float, default=None)
    ap.add_argument("--mood", choices=["cheerful", "emotional"], default="cheerful")
    a = ap.parse_args()
    a.bpm = a.bpm or (76 if a.mood == "emotional" else 112)
    dest = CONTENT_ROOT / a.out
    dest.parent.mkdir(parents=True, exist_ok=True)
    audio = (build_emotional if a.mood == "emotional" else build)(a.seconds, a.bpm)
    with tempfile.TemporaryDirectory() as tmp:
        wav = Path(tmp) / "jingle.wav"
        sf.write(wav, np.stack([audio, audio], axis=1), SR)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(wav), "-b:a", "192k", str(dest)], check=True)
    print(f"{a.out}  {a.seconds:.0f}s at {a.bpm:.0f} bpm")


if __name__ == "__main__":
    main()
