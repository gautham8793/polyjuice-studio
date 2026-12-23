"""Slow, soft background version of the Day 17 original jingle (own melody, not based on any real ad jingle).
72 BPM, F major: warm pad chords, a soft electric-piano melody (the same original motif as jingle_day17.py, played
slowly), a gentle plucked bass. No drums. Fades in and out. Writes a stereo 44.1 kHz wav of the given length.

Usage: tools/.venv/bin/python -I tools/jingle_day17_slow.py <out.wav> [seconds]
"""
import sys

import numpy as np
import soundfile as sf

SR = 44100
BPM = 72
E = 60 / BPM / 2  # an eighth note
SEMI = {"C": -9, "Db": -8, "D": -7, "Eb": -6, "E": -5, "F": -4, "G": -2, "A": 0, "Bb": 1, "B": 2}


def hz(n):
    return 440.0 * 2 ** ((SEMI[n[:-1]] + 12 * (int(n[-1]) - 4)) / 12)


def epiano(f, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t / 0.4)
    s *= 1 + 0.12 * np.sin(2 * np.pi * 4.5 * t)
    return s * np.minimum(1, t / 0.01) * np.exp(-t / 1.1)


def pad(freqs, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.003 * t) for f in freqs) / len(freqs)
    a = np.minimum(1, t / 0.8) * np.minimum(1, (dur - t) / 0.8)
    return s * a


def bass(f, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * f * t) * np.minimum(1, t / 0.01) * np.exp(-t / 0.9)


seconds = float(sys.argv[2]) if len(sys.argv) > 2 else 72
out = np.zeros((int((seconds + 4) * SR), 2))


def put(sig, at, g=1.0, pan=0.0):
    k = int(at * SR)
    m = min(len(sig), len(out) - k)
    if m <= 0:
        return
    out[k:k + m, 0] += sig[:m] * g * (1 - pan) * 0.5
    out[k:k + m, 1] += sig[:m] * g * (1 + pan) * 0.5


# original motif from jingle_day17.py, slowed
MEL_A = [("C5", 1), ("F5", 1), ("A5", 1), ("G5", 1), ("F5", 2), ("A5", 1), ("C5", 1),
         ("Bb4", 1), ("A4", 1), ("G4", 1), ("E4", 1), ("F4", 4)]
MEL_B = [("A4", 2), ("C5", 2), ("D5", 2), ("C5", 2), ("Bb4", 2), ("A4", 2), ("G4", 4)]
CH = {"F": ["F3", "A3", "C4"], "Bb": ["Bb2", "D3", "F3"], "C": ["C3", "E3", "G3"], "Dm": ["D3", "F3", "A3"]}
PROG = ["F", "Bb", "C", "F", "Dm", "Bb", "C", "F"]
bar = 8 * E  # a 4/4 bar
t = 0.0
phrase = 0
while t < seconds:
    for i, c in enumerate(PROG):
        put(pad([hz(x) for x in CH[c]], bar + 0.6), t + i * bar, 0.22, -0.2)
        put(bass(hz(CH[c][0].replace("3", "2").replace("2", "2")), bar), t + i * bar, 0.28)
    mel = (MEL_A if phrase % 2 == 0 else MEL_B)
    m = t + bar * (0 if phrase % 2 == 0 else 4)
    for rep in range(2):
        mt = t + rep * 4 * bar
        for n, l in (MEL_A if rep == 0 else MEL_B):
            put(epiano(hz(n), l * E + 0.8), mt, 0.16, 0.25)
            mt += l * E
    t += len(PROG) * bar
    phrase += 1
out = out[: int(seconds * SR)]
fi, fo = int(1.5 * SR), int(3.0 * SR)
out[:fi] *= np.linspace(0, 1, fi)[:, None]
out[-fo:] *= np.linspace(1, 0, fo)[:, None]
out /= np.max(np.abs(out)) / 0.8
sf.write(sys.argv[1], out.astype(np.float32), SR)
print("ok", seconds)
