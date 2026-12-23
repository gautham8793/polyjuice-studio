// KittenReel: 1080x1920 @ 30fps. Two newborn kittens, Ginger (little brother) and Snowy (big sister),
// drawn in code (Kitten.tsx). Dialogue voiced with Kokoro and pitched up (workspace/kitten-reel/
// make_voice.py), which also writes the per-frame mouth envelopes used here for lip-sync.
// Voice only: no music, no sound effects.
import { loadFont } from "@remotion/google-fonts/Fredoka";
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BowShape, GINGER, Kitten, KittenLook, SNOWY } from "./Kitten";
import { KITTEN_LINES, KITTEN_TOTAL, KLine } from "./voiceData";

const FONT = loadFont("normal", { weights: ["500", "600", "700"], subsets: ["latin"] }).fontFamily;

export const KITTEN_REEL_FRAMES = KITTEN_TOTAL;
const W = 1080;
const H = 1920;
const GROUND = 1250; // kitten body centre (world y)
const clampX = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const byId: Record<string, KLine> = Object.fromEntries(KITTEN_LINES.map((l) => [l.id, l]));
const S = (id: string) => byId[id].start;
const E = (id: string) => byId[id].start + byId[id].frames;
const wordAt = (id: string, word: string) => {
  const l = byId[id];
  const w = l.words.find((x) => x.w.toLowerCase().startsWith(word));
  return l.start + (w ? w.f : 0);
};

const inOut = Easing.inOut(Easing.cubic);
// keyframed value with eased segments
const track = (f: number, keys: [number, number][]) => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t0, v0] = keys[i - 1];
    const [t1, v1] = keys[i];
    if (f <= t1) return t1 === t0 ? v1 : v0 + (v1 - v0) * inOut((f - t0) / (t1 - t0));
  }
  return keys[keys.length - 1][1];
};

const mouthFor = (who: "ginger" | "snowy", f: number) => {
  for (const l of KITTEN_LINES) {
    if (l.who !== who) continue;
    const i = f - l.start;
    if (i >= 0 && i < l.env.length) {
      const a = l.env[Math.floor(i)] ?? 0;
      const b = l.env[Math.min(l.env.length - 1, Math.floor(i) + 1)] ?? 0;
      return a + (b - a) * (i - Math.floor(i));
    }
  }
  return 0;
};
const speaking = (who: string, f: number) => KITTEN_LINES.some((l) => l.who === who && f >= l.start && f < l.start + l.frames);

const blink = (f: number, seed: number) => {
  const cycle = 84 + seed * 17;
  const p = (f + seed * 41) % cycle;
  return p < 3 ? p / 3 : p < 6 ? (6 - p) / 3 : 0;
};

// ------------------------------------------------------------------ performances
const END = E("s4");
const HUG = END + 6;

const gingerAt = (f: number, fps: number): { x: number; y: number; s: number; k: KittenLook } => {
  const hop = f < 26 ? Math.abs(Math.sin((f / 26) * Math.PI * 3)) * 46 : 0;
  const bowAt = wordAt("g5", "bow");
  const bow = spring({ frame: f - bowAt, fps, config: { damping: 9, stiffness: 160 } });
  const m = mouthFor("ginger", f);
  return {
    x: track(f, [[0, -220], [26, 300], [HUG, 300], [HUG + 20, 438]]),
    y: GROUND - hop,
    s: track(f, [[0, 1], [S("g6") - 2, 1], [S("g6") + 4, 0.93], [S("g7"), 0.93], [S("g7") + 10, 1]]),
    k: {
      look: track(f, [[0, 0.35], [S("g1"), 0.5], [S("g3"), 0.4], [S("g4"), 0.15], [S("g5"), 0.45], [S("s2"), 0.55], [S("g6") - 2, 0.55], [S("g6") + 4, 0.0], [S("g7"), 0.55], [HUG, 0.55], [HUG + 20, 0.65]]),
      tilt: track(f, [[0, 0], [S("g1"), -7], [S("g2"), 10], [S("g3"), -6], [S("g4"), 8], [S("g5"), -9], [S("s2"), 2], [S("g6"), -4], [S("g7"), 11], [HUG, 6], [HUG + 20, 16]]),
      mouth: m,
      lid: Math.max(blink(f, 1), track(f, [[0, 0], [S("g6"), 0], [S("g6") + 4, 0.15], [S("g7"), 0]])),
      lidSlant: track(f, [[0, 0.2], [S("g2"), 0.9], [S("s2"), 0.9], [S("s2") + 12, 0], [S("s3") + 6, 0], [S("s3") + 12, 1], [S("s4"), 1], [S("s4") + 10, 0]]),
      happy: track(f, [[0, 0], [S("s2") + 30, 0], [S("s2") + 38, 0.0], [HUG, 0], [HUG + 10, 1]]),
      eyeSize: track(f, [[0, 1.12], [S("g6"), 1.12], [S("g6") + 4, 1.2], [S("g7") + 20, 1.2], [S("g7") + 30, 1.15]]),
      pupil: track(f, [[0, 1.1], [S("s3") + 4, 1.1], [S("s3") + 8, 0.7], [S("g7"), 0.7], [S("g7") + 10, 1.32], [HUG, 1.32], [HUG + 8, 1.1]]),
      earDown: track(f, [[0, 0], [S("g2"), 0.3], [S("g3"), 0.15], [S("s2"), 0], [S("s3") + 6, 0], [S("s3") + 12, 1], [S("g7") + 20, 0.5], [S("s4"), 0.1]]),
      puff: 0,
      smile: track(f, [[0, 0.3], [S("s2") + 20, 0.3], [S("s2") + 30, 1], [S("s3"), 1], [S("s3") + 6, 0], [S("s4") + 10, 0], [S("s4") + 20, 1]]),
      bow: f >= bowAt ? bow : 0,
      sweat: track(f, [[S("g6") - 2, 0], [S("g6") + 6, 1], [S("g7") + 14, 1], [S("g7") + 26, 0]]),
      pawUp: track(f, [[0, 0], [S("g7") + 14, 0], [S("g7") + 26, 1], [E("g7") + 6, 1], [E("g7") + 16, 0]]),
      tailWag: f / (speaking("ginger", f) ? 5 : 9),
      breath: f,
      bob: -m * 6,
      puffBody: 1,
    },
  };
};

const snowyAt = (f: number, fps: number): { x: number; y: number; s: number; k: KittenLook } => {
  const m = mouthFor("snowy", f);
  // yawn between g5 and s2 (mouth wide, eyes shut)
  const yS = E("g5") + 6;
  const yawn = track(f, [[yS, 0], [yS + 10, 1], [yS + 22, 1], [yS + 30, 0]]);
  const shock = spring({ frame: f - S("s3"), fps, config: { damping: 7, stiffness: 220 } });
  const shockOn = f >= S("s3") && f < S("g7");
  const turnFrom = E("g5") + 30;
  return {
    x: track(f, [[0, 780], [HUG, 780], [HUG + 20, 642]]),
    y: GROUND,
    s: 1,
    k: {
      look: track(f, [
        [0, 0.78], [S("s1") - 2, 0.78], [S("s1") + 6, 0.92],
        [S("g3") + 26, 0.92], [S("g3") + 34, 0.42], [S("g3") + 54, 0.42], [S("g3") + 62, 0.9],
        [S("g4") + 50, 0.9], [S("g4") + 58, 0.55], [S("g4") + 72, 0.55], [S("g4") + 80, 0.9],
        [turnFrom, 0.9], [S("s2") + 4, -0.42], [S("s3"), -0.42], [S("s3") + 4, -0.3], [HUG, -0.45], [HUG + 20, -0.62],
      ]),
      tilt: track(f, [[0, 4], [S("s1"), 4], [S("s1") + 6, -12], [S("g3") + 26, -12], [S("g3") + 34, 2], [S("g3") + 62, -10], [turnFrom, -10], [S("s2") + 4, 9], [S("s3"), 9], [S("s3") + 4, 0], [S("s4"), -6], [HUG + 20, -15]]),
      mouth: Math.max(m, yawn * 0.95),
      lid: Math.max(
        blink(f, 2) * (f > S("s3") ? 1 : 0),
        yawn,
        track(f, [
          [0, 0.5], [S("s1") + 2, 0.5], [S("s1") + 6, 0.93], [E("s1") + 8, 0.93], [E("s1") + 18, 0.52],
          [S("g3") + 28, 0.52], [S("g3") + 34, 0.25], [S("g3") + 54, 0.25], [S("g3") + 60, 0.55],
          [S("g4") + 52, 0.55], [S("g4") + 58, 0.2], [S("g4") + 74, 0.2], [S("g4") + 80, 0.58],
          [S("s2") + 4, 0.6], [E("s2"), 0.6], [S("s3"), 0.6], [S("s3") + 3, 0], [S("s4"), 0], [S("s4") + 8, 0.12],
        ]),
      ),
      lidSlant: track(f, [[0, -0.2], [S("s1"), -0.2], [S("s1") + 6, -0.7], [S("s2"), -0.7], [S("s2") + 6, 0.3], [S("s3"), 0.3], [S("s3") + 3, -0.5], [S("s4") - 6, -0.5], [S("s4") + 4, 0.4]]),
      happy: track(f, [[0, 0], [HUG, 0], [HUG + 10, 1]]),
      eyeSize: shockOn ? 1.12 + shock * 0.2 : track(f, [[0, 1.1], [S("s4"), 1.1]]),
      pupil: shockOn ? track(f, [[S("s3"), 1], [S("s3") + 3, 0.5], [S("g6") + 20, 0.5], [S("g7") - 6, 1.1]]) : 1.1,
      earDown: track(f, [[0, 0.1], [S("s1"), 0.1], [S("s1") + 6, 0.25], [S("g4") + 30, 0.25], [S("g4") + 40, 0.55], [S("g5"), 0.55], [S("s2"), 0.15], [S("s3"), 0.15], [S("s3") + 4, 0], [S("s4"), 0]]),
      puff: track(f, [[0, 0.5], [S("s1") + 2, 0.5], [S("s1") + 6, 1], [S("g5") + 20, 1], [E("g5"), 0.6], [S("s2"), 0], [S("s3") + 3, 0], [S("s3") + 6, 0.6], [S("s4") - 4, 0.6], [S("s4") + 4, 0]]),
      smile: track(f, [[0, 0], [S("s4"), 0], [S("s4") + 10, 1]]),
      bow: 0,
      sweat: 0,
      pawUp: 0,
      tailWag: f / (shockOn ? 2.2 : 10),
      breath: f + 9,
      bob: -m * 6 + (f >= S("s1") && f < S("s1") + 8 ? -Math.sin(((f - S("s1")) / 8) * Math.PI) * 18 : 0),
      puffBody: shockOn ? 1 + shock * 0.06 - (f > S("g7") - 10 ? 0 : 0) : 1,
    },
  };
};

// ------------------------------------------------------------------ camera
type Cam = { at: number; dur: number; s: number; x: number; y: number };
const CAM: Cam[] = [
  { at: 0, dur: 1, s: 1.0, x: 540, y: 1000 },
  { at: S("g1") - 12, dur: 22, s: 1.3, x: 420, y: 1080 },
  { at: S("g2") - 4, dur: 14, s: 1.48, x: 380, y: 1090 },
  { at: S("s1") - 6, dur: 10, s: 1.58, x: 770, y: 1090 },
  { at: S("g3") - 6, dur: 14, s: 1.15, x: 540, y: 1075 },
  { at: S("g4") - 6, dur: 14, s: 1.42, x: 390, y: 1090 },
  { at: S("g5") - 6, dur: 14, s: 1.2, x: 520, y: 1075 },
  { at: E("g5") + 2, dur: 24, s: 1.5, x: 765, y: 1095 },
  { at: S("s3") - 2, dur: 5, s: 1.95, x: 770, y: 1075 },
  { at: S("g6") - 3, dur: 5, s: 1.8, x: 310, y: 1085 },
  { at: S("g7") - 6, dur: 14, s: 1.22, x: 540, y: 1090 },
  { at: S("s4") - 6, dur: 14, s: 1.35, x: 620, y: 1090 },
  { at: HUG, dur: 46, s: 1.25, x: 540, y: 1060 },
];
const camAt = (f: number) => {
  let c = { s: CAM[0].s, x: CAM[0].x, y: CAM[0].y };
  for (const k of CAM.slice(1)) {
    const t = inOut(Math.max(0, Math.min(1, (f - k.at) / k.dur)));
    c = { s: c.s + (k.s - c.s) * t, x: c.x + (k.x - c.x) * t, y: c.y + (k.y - c.y) * t };
  }
  // gentle drift + shake on the shock line
  const sh = f >= S("s3") && f < S("s3") + 14 ? (1 - (f - S("s3")) / 14) * 9 : 0;
  return { s: c.s + Math.sin(f / 50) * 0.008, x: c.x + Math.sin(f * 2.1) * sh, y: c.y + Math.cos(f * 2.7) * sh };
};
const toScreen = (c: { s: number; x: number; y: number }, wx: number, wy: number) => ({ x: (wx - c.x) * c.s + W / 2, y: (wy - c.y) * c.s + H / 2 });

// ------------------------------------------------------------------ scenery
const Heart: React.FC<{ s?: number; fill?: string }> = ({ s = 1, fill = "#ff6f91" }) => (
  <path transform={`scale(${s})`} d="M 0 30 C -44 2 -34 -32 0 -12 C 34 -32 44 2 0 30 Z" fill={fill} stroke="#e04a74" strokeWidth={3} />
);

const Room: React.FC<{ f: number }> = ({ f }) => {
  const flags = ["#ff9eb5", "#ffd36e", "#8fd3c9", "#b9a6ff", "#ffb37a"];
  return (
    <g>
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff1e4" />
          <stop offset="100%" stopColor="#ffd9cc" />
        </linearGradient>
        <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e9b789" />
          <stop offset="100%" stopColor="#d39a6a" />
        </linearGradient>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8fd0ff" />
          <stop offset="100%" stopColor="#dff3ff" />
        </linearGradient>
        <radialGradient id="glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff8e6" stopOpacity={0.9} />
          <stop offset="100%" stopColor="#fff8e6" stopOpacity={0} />
        </radialGradient>
        <pattern id="dots" width="70" height="70" patternUnits="userSpaceOnUse">
          <circle cx="12" cy="12" r="6" fill="#ffc7b8" opacity={0.55} />
          <circle cx="47" cy="47" r="4" fill="#ffe3a8" opacity={0.7} />
        </pattern>
      </defs>
      <rect x={-600} y={-200} width={2280} height={1400} fill="url(#wall)" />
      <rect x={-600} y={-200} width={2280} height={1400} fill="url(#dots)" />
      {/* bunting */}
      <path d="M -200 330 Q 540 470 1280 330" stroke="#c98a6a" strokeWidth={4} fill="none" />
      {Array.from({ length: 13 }).map((_, i) => {
        const t = i / 12;
        const x = -200 + t * 1480;
        const y = 330 + Math.sin(t * Math.PI) * 140 * 0.5 * 2 * (1 - 0) * 0.5 + 0;
        const sw = Math.sin(f / 22 + i) * 4;
        return <path key={i} d={`M ${x - 34} ${y} L ${x + 34} ${y} L ${x} ${y + 70} Z`} fill={flags[i % flags.length]} transform={`rotate(${sw} ${x} ${y})`} />;
      })}
      {/* window */}
      <g transform="translate(70 470)">
        <rect x={-14} y={-14} width={388} height={448} rx={26} fill="#fffaf3" />
        <rect x={0} y={0} width={360} height={420} rx={16} fill="url(#sky)" />
        <circle cx={270} cy={90} r={44} fill="#fff3b0" />
        <circle cx={270} cy={90} r={70} fill="#fff3b0" opacity={0.35} />
        <g fill="#fff" opacity={0.95}>
          <ellipse cx={90 + ((f * 0.4) % 420) - 60} cy={140} rx={60} ry={24} />
          <ellipse cx={120 + ((f * 0.4) % 420) - 60} cy={124} rx={36} ry={26} />
        </g>
        <path d="M0 330 Q 90 280 180 320 T 360 300 V 420 H 0 Z" fill="#9ad88a" />
        <rect x={172} y={0} width={16} height={420} fill="#fffaf3" />
        <rect x={0} y={202} width={360} height={16} fill="#fffaf3" />
        <path d="M -30 -30 Q 40 200 -10 460 L -60 460 L -60 -30 Z" fill="#ffaec2" />
        <path d="M 390 -30 Q 320 200 370 460 L 420 460 L 420 -30 Z" fill="#ffaec2" />
      </g>
      {/* frame with a fish drawing */}
      <g transform="translate(800 560) rotate(4)">
        <rect x={-110} y={-90} width={220} height={180} rx={14} fill="#c98a6a" />
        <rect x={-92} y={-72} width={184} height={144} rx={8} fill="#fffaf0" />
        <ellipse cx={-6} cy={0} rx={52} ry={30} fill="#7cc4f2" />
        <path d="M 40 0 L 78 -26 L 78 26 Z" fill="#7cc4f2" />
        <circle cx={-34} cy={-6} r={6} fill="#2b3a55" />
      </g>
      {/* light beams */}
      <path d="M 250 520 L 760 1400 L 1080 1400 L 430 520 Z" fill="#fff6dc" opacity={0.28} />
      <circle cx={250} cy={700} r={420} fill="url(#glow)" opacity={0.5} />
      {/* floor */}
      <rect x={-600} y={1190} width={2280} height={1000} fill="url(#floor)" />
      {Array.from({ length: 10 }).map((_, i) => (
        <line key={i} x1={-600} x2={1680} y1={1240 + i * 80 + i * i * 6} y2={1240 + i * 80 + i * i * 6} stroke="#c68b5b" strokeWidth={3} opacity={0.5} />
      ))}
      <rect x={-600} y={1180} width={2280} height={22} fill="#f6dcc4" />
      {/* rug */}
      <ellipse cx={540} cy={1470} rx={620} ry={170} fill="#ffd4de" />
      <ellipse cx={540} cy={1470} rx={580} ry={148} fill="none" stroke="#fff" strokeWidth={8} strokeDasharray="4 22" strokeLinecap="round" />
      {/* bed cushion */}
      <ellipse cx={540} cy={1430} rx={500} ry={120} fill="#5fb3ac" />
      <ellipse cx={540} cy={1412} rx={470} ry={100} fill="#8fd3c9" />
      <ellipse cx={540} cy={1420} rx={400} ry={70} fill="#a9e0d8" />
      {Array.from({ length: 22 }).map((_, i) => {
        const a = (i / 22) * Math.PI * 2;
        return <circle key={i} cx={540 + Math.cos(a) * 486} cy={1424 + Math.sin(a) * 112} r={7} fill="#4f9d97" opacity={0.6} />;
      })}
    </g>
  );
};

const Dust: React.FC<{ f: number }> = ({ f }) => (
  <g>
    {Array.from({ length: 26 }).map((_, i) => {
      const x = 180 + random(`dx${i}`) * 700 + Math.sin(f / 40 + i) * 20;
      const y = 520 + ((random(`dy${i}`) * 900 - f * (0.3 + random(`ds${i}`) * 0.5)) % 900 + 900) % 900;
      return <circle key={i} cx={x} cy={y} r={2 + random(`dr${i}`) * 4} fill="#fff" opacity={0.25 + random(`do${i}`) * 0.4} />;
    })}
  </g>
);

const Burst: React.FC<{ cx: number; cy: number; o: number; f: number }> = ({ cx, cy, o, f }) =>
  o <= 0 ? null : (
    <g opacity={o} transform={`translate(${cx} ${cy}) rotate(${f * 0.6})`}>
      {Array.from({ length: 30 }).map((_, i) => {
        const a0 = (i / 30) * Math.PI * 2;
        const a1 = a0 + Math.PI / 30;
        const R = 1400;
        return (
          <path
            key={i}
            d={`M ${Math.cos(a0) * 170} ${Math.sin(a0) * 170} L ${Math.cos(a0) * R} ${Math.sin(a0) * R} L ${Math.cos(a1) * R} ${Math.sin(a1) * R} L ${Math.cos(a1) * 170} ${Math.sin(a1) * 170} Z`}
            fill={i % 2 ? "#ffb36b" : "#ff8a7a"}
            opacity={0.85}
          />
        );
      })}
    </g>
  );

// fish cookie Ginger slides over on "You can have my fishy"
export const FishTreat: React.FC<{ bite?: boolean; s?: number }> = ({ bite, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={0} rx={46} ry={28} fill="#ffb16b" stroke="#c86f2f" strokeWidth={4} />
    <path d="M 40 0 L 74 -24 L 70 0 L 74 24 Z" fill="#ffb16b" stroke="#c86f2f" strokeWidth={4} strokeLinejoin="round" />
    <circle cx={-24} cy={-6} r={6} fill="#5a2e14" />
    <path d="M -2 -16 q 8 16 0 32 M 14 -14 q 8 14 0 28" stroke="#e08a45" strokeWidth={4} fill="none" strokeLinecap="round" />
    {bite && (
      <g fill="#fff6ec">
        <circle cx={20} cy={-30} r={16} />
        <circle cx={38} cy={-22} r={14} />
        <circle cx={6} cy={-32} r={12} />
      </g>
    )}
  </g>
);

export const YarnBall: React.FC = () => (
  <g>
    <path d="M 40 30 C 80 60 100 10 130 40 S 170 70 190 40" stroke="#7aa7ff" strokeWidth={6} fill="none" strokeLinecap="round" />
    <circle cx={0} cy={0} r={52} fill="#9cc0ff" stroke="#4f7fd9" strokeWidth={5} />
    <g stroke="#4f7fd9" strokeWidth={4} fill="none" strokeLinecap="round">
      <path d="M -44 -20 Q 0 -60 40 -30" />
      <path d="M -50 6 Q 0 -30 50 0" />
      <path d="M -40 30 Q 6 0 44 30" />
      <path d="M -10 -50 Q 30 0 -6 50" />
    </g>
  </g>
);

export const OutsideBadge: React.FC = () => (
  <g>
    <circle cx={-26} cy={-22} r={24} fill="#ffd35c" stroke="#e8a92a" strokeWidth={4} />
    <path d="M -70 40 Q -20 10 20 34 T 72 30 L 72 52 L -70 52 Z" fill="#8fd17e" stroke="#5aa64a" strokeWidth={4} strokeLinejoin="round" />
    <g transform="translate(26 -10) rotate(-12)">
      <BowShape s={0.55} />
    </g>
  </g>
);

// ------------------------------------------------------------------ speech bubble (screen space)
export const Bubble: React.FC<{ line: KLine; f: number; fps: number; head: { x: number; y: number }; badge?: React.ReactNode; until: number; bottomY?: number }> = ({ line, f, fps, head, badge, until, bottomY }) => {
  const local = f - line.start;
  const inS = spring({ frame: local + 3, fps, config: { damping: 12, stiffness: 190 } });
  const out = interpolate(f, [until - 6, until], [1, 0], clampX);
  const o = Math.min(inS, out);
  if (o <= 0.01) return null;
  const isG = line.who === "ginger";
  const accent = isG ? "#f08a2c" : "#8e7ae6";
  const bottom = bottomY ?? 770;
  // width from the text (Fredoka 66px ~ 33px per letter), centred over the speaker, kept on screen
  const textW = line.words.reduce((a, w) => a + w.w.length * 36 + 16, 0);
  const padB = badge ? 120 : 0; // room for the confession badge
  const bw = Math.min(900, Math.max(340, textW + 130 + padB));
  const cx = Math.max(50 + bw / 2, Math.min(W - 50 - bw / 2, head.x));
  const bx = Math.max(cx - bw / 2 + 70, Math.min(cx + bw / 2 - 70, head.x));
  const tip = { x: bx + (head.x - bx) * 0.6, y: bottom + Math.max(40, (head.y - bottom) * 0.55) };
  const cur = line.words.findIndex((w, i) => local >= w.f - 1 && (i === line.words.length - 1 || local < line.words[i + 1].f - 1));
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <path d={`M ${bx - 40} ${bottom - 30} L ${tip.x} ${tip.y} L ${bx + 34} ${bottom - 30} Z`} fill="#fff" stroke="#3b2730" strokeWidth={6} strokeLinejoin="round" />
      </svg>
      <div
        style={{
          position: "absolute",
          left: cx - bw / 2,
          width: bw,
          bottom: H - bottom,
        }}
      >
        <div
          style={{
            position: "relative",
            background: "#fff",
            border: "6px solid #3b2730",
            borderRadius: 54,
            padding: isG ? `40px ${46 + padB}px 38px 46px` : `40px 46px 38px ${46 + padB}px`,
            boxShadow: "0 12px 0 rgba(59,39,48,0.18)",
            transform: `scale(${0.6 + inS * 0.4})`,
            transformOrigin: `${((bx - (cx - bw / 2)) / bw) * 100}% 100%`,
            fontFamily: FONT,
            fontWeight: 600,
            fontSize: 66,
            lineHeight: 1.12,
            color: "#3b2730",
            boxSizing: "border-box",
            width: bw,
            textAlign: "center",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: -34,
              [isG ? "left" : "right"]: 34,
              background: accent,
              color: "#fff",
              fontWeight: 700,
              fontSize: 36,
              letterSpacing: 3,
              padding: "6px 22px",
              borderRadius: 30,
              border: "5px solid #3b2730",
            }}
          >
            {isG ? "GINGER" : "SNOWY"}
          </div>
          {line.words.map((w, i) => {
            const shown = local >= w.f - 2;
            const pop = spring({ frame: local - w.f + 2, fps, config: { damping: 10, stiffness: 260 } });
            return (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  margin: "0 8px",
                  opacity: shown ? 1 : 0.18,
                  transform: `scale(${shown ? 0.7 + pop * 0.3 : 1})`,
                  color: i === cur ? accent : "#3b2730",
                }}
              >
                {w.w}
              </span>
            );
          })}
          {badge && (
            <div style={{ position: "absolute", [isG ? "right" : "left"]: -36, top: -70 }}>
              <svg width={180} height={180} viewBox="-100 -100 200 200" style={{ transform: `rotate(${Math.sin(f / 9) * 6}deg) scale(${spring({ frame: local - 6, fps, config: { damping: 9 } })})` }}>
                <circle r={88} fill="#fff6ec" stroke="#3b2730" strokeWidth={6} />
                {badge}
              </svg>
            </div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ main
export const KittenReel: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cam = camAt(f);
  const g = gingerAt(f, fps);
  const sn = snowyAt(f, fps);
  const burstO = track(f, [[S("s3") - 1, 0], [S("s3") + 2, 1], [E("s3") + 4, 1], [E("s3") + 12, 0]]);
  const gHead = toScreen(cam, g.x + g.k.look * 20, g.y - 250 * g.s);
  const sHead = toScreen(cam, sn.x + sn.k.look * 20, sn.y - 250 * sn.s);

  // fish treat: appears with g7, slides to Snowy on "fishy"
  const fishIn = spring({ frame: f - (S("g7") + 10), fps, config: { damping: 11 } });
  const fishX = track(f, [[S("g7") + 14, 380], [wordAt("g7", "fishy") + 4, 560], [HUG, 560], [HUG + 20, 540]]);

  // hearts after the hug
  const hearts = Array.from({ length: 9 }).map((_, i) => {
    const t0 = HUG + 10 + i * 7;
    const t = (f - t0) / 70;
    if (t < 0 || t > 1) return null;
    const x = 540 + (random(`hx${i}`) - 0.5) * 360 + Math.sin(t * 6 + i) * 30;
    const y = 960 - t * 520;
    return (
      <g key={i} transform={`translate(${x} ${y}) scale(${(0.7 + random(`hs${i}`) * 0.8) * Math.min(1, t * 6)})`} opacity={1 - Math.max(0, t - 0.7) / 0.3}>
        <Heart fill={i % 3 === 0 ? "#ff9fbc" : "#ff6f91"} />
      </g>
    );
  });

  // which bubble is on screen
  const order = KITTEN_LINES;
  const badges: Record<string, React.ReactNode> = {
    g3: <FishTreat bite s={1} />,
    g4: (
      <g transform="translate(-30 -6) scale(0.85)">
        <YarnBall />
      </g>
    ),
    g5: <OutsideBadge />,
  };

  const endT = f - (HUG + 14);
  const endIn = spring({ frame: endT, fps, config: { damping: 12 } });
  const povOut = interpolate(endT, [0, 8], [1, 0], clampX);

  return (
    <AbsoluteFill style={{ background: "#ffe9dc", overflow: "hidden" }}>
      <Audio src={staticFile("kitten-reel/audio/dialogue.wav")} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${W / 2} ${H / 2}) scale(${cam.s}) translate(${-cam.x} ${-cam.y})`}>
          <Room f={f} />
          <Burst cx={sn.x - 20} cy={sn.y - 120} o={burstO} f={f} />
          <Dust f={f} />
          <g transform={`translate(${sn.x} ${sn.y}) scale(${sn.s})`}>
            <Kitten id="snowy" p={SNOWY} k={sn.k} tailSide={1} />
          </g>
          {f >= S("g7") + 8 && (
            <g transform={`translate(${fishX} ${1400 - fishIn * 10}) scale(${fishIn * 0.9})`}>
              <FishTreat />
            </g>
          )}
          <g transform={`translate(${g.x} ${g.y}) scale(${g.s})`}>
            <Kitten id="ginger" p={GINGER} k={g.k} tailSide={-1} />
          </g>
          {hearts}
        </g>
      </svg>

      {order.map((line, i) => {
        const next = order[i + 1];
        const until = next ? Math.min(next.start, line.start + line.frames + 40) : line.start + line.frames + 24;
        if (f < line.start - 4 || f > until) return null;
        return (
          <Bubble key={line.id} line={line} f={f} fps={fps} head={line.who === "ginger" ? gHead : sHead} badge={badges[line.id]} until={until} />
        );
      })}

      {/* top hook caption */}
      {povOut > 0 && (
        <div
          style={{
            position: "absolute",
            top: 200,
            left: 70,
            right: 70,
            display: "flex",
            justifyContent: "center",
            opacity: povOut,
            transform: `translateY(${(1 - spring({ frame: f, fps, config: { damping: 12 } })) * -60}px)`,
          }}
        >
          <div
            style={{
              background: "#3b2730",
              color: "#fff",
              fontFamily: FONT,
              fontWeight: 600,
              fontSize: 50,
              lineHeight: 1.15,
              padding: "20px 38px",
              borderRadius: 36,
              textAlign: "center",
            }}
          >
            POV: you think your <span style={{ color: "#ffb36b" }}>big sister</span> is mad at you
          </div>
        </div>
      )}

      {/* end card */}
      {endT >= 0 && (
        <div style={{ position: "absolute", top: 250, left: 60, right: 60, display: "flex", justifyContent: "center" }}>
          <div
            style={{
              transform: `scale(${endIn}) rotate(${(1 - endIn) * -6}deg)`,
              background: "#fff",
              border: "7px solid #3b2730",
              borderRadius: 48,
              padding: "34px 44px",
              textAlign: "center",
              fontFamily: FONT,
              color: "#3b2730",
              boxShadow: "0 14px 0 rgba(59,39,48,0.18)",
            }}
          >
            <div style={{ fontSize: 70, fontWeight: 700, lineHeight: 1.08 }}>
              Tag your sibling who
              <br />
              <span style={{ color: "#f08a2c" }}>confesses everything</span>
            </div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
