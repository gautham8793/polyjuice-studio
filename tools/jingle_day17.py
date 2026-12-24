"""Original 3.2 s jingle sting for the Day 17 reel (own melody, not based on any real ad jingle).
Bright F-major bell/marimba hook, plucked bass, hand-claps, a closing sparkle. Writes a mono 44.1 kHz wav."""
import sys
import numpy as np
import soundfile as sf

SR = 44100
BPM = 132
E = 60 / BPM / 2  # an eighth note
A4 = 440.0
SEMI = {"C": -9, "D": -7, "E": -5, "F": -4, "G": -2, "A": 0, "Bb": 1, "B": 2}


def hz(n):
    name, octv = n[:-1], int(n[-1])
    return A4 * 2 ** ((SEMI[name] + 12 * (octv - 4)) / 12)


def env(n, a=0.005, d=0.35):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)


def bell(f, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2.0 * t) + 0.15 * np.sin(2 * np.pi * f * 3.01 * t)
    return s * env(n, 0.003, 0.28)


def pluck(f, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = np.sign(np.sin(2 * np.pi * f * t)) * 0.4 + np.sin(2 * np.pi * f * t)
    return s * env(n, 0.004, 0.18) * 0.5


def clap(dur=0.12):
    n = int(dur * SR)
    rng = np.random.default_rng(3)
    s = rng.standard_normal(n)
    e = np.zeros(n)
    for o in (0, 0.008, 0.017):
        k = int(o * SR)
        e[k:] += np.exp(-np.arange(n - k) / SR / 0.025)
    return s * e * 0.25


total = 3.2
out = np.zeros(int(total * SR) + SR)


def put(sig, at, g=1.0):
    k = int(at * SR)
    out[k:k + len(sig)] += sig * g


# own melody: (note, eighths)
mel = [("C5", 1), ("F5", 1), ("A5", 1), ("G5", 1), ("F5", 2), ("A5", 1), ("C6", 1),
       ("Bb5", 1), ("A5", 1), ("G5", 1), ("E5", 1), ("F5", 4)]
t = 0.0
for n, l in mel:
    put(bell(hz(n), l * E + 0.3), t, 0.32)
    t += l * E
bass = [("F2", 4), ("Bb2", 4), ("C3", 4), ("F2", 4)]
t = 0.0
for n, l in bass:
    for i in range(l // 2):
        put(pluck(hz(n), E * 2), t + i * 2 * E, 0.5)
    t += l * E
for b in range(int(t / (2 * E))):
    if b % 2 == 1:
        put(clap(), b * 2 * E, 0.8)
# closing sparkle
for i, n in enumerate(["F6", "A6", "C6", "F6"]):
    put(bell(hz(n.replace("6", "5")) * 2, 0.4), t - 0.5 + i * 0.06, 0.12)
out = out[: int(total * SR)]
fade = int(0.25 * SR)
out[-fade:] *= np.linspace(1, 0, fade)
out /= np.max(np.abs(out)) / 0.85
sf.write(sys.argv[1], out.astype(np.float32), SR)
print("ok", len(out) / SR)
