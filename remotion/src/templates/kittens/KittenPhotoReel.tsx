// KittenPhotoReel: the Snowy & Ginger reel with REAL kitten photos (CC0 / public domain, see
// workspace/kitten-reel/photo/CREDITS.md), cut out with macOS Vision (tools/subject_cutout.js).
// Same voices, script and timing as KittenReel (voiceData.ts).
// Talking: the chin area of each photo drops on a soft mask with a mouth opening behind it, driven
// by the voice envelope. Eyelids are soft fur-coloured shapes over the real eyes (blinks, sulky
// half-closed, sleepy). Snowy's turn-away is a small 3D turn plus a chin-up tilt.
// Voice only: no music, no sound effects.
import { loadFont } from "@remotion/google-fonts/Fredoka";
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BowShape } from "./Kitten";
import { Bubble, FishTreat, OutsideBadge, YarnBall } from "./KittenReel";
import { KITTEN_LINES, KITTEN_TOTAL, KLine } from "./voiceData";

const FONT = loadFont("normal", { weights: ["500", "600", "700"], subsets: ["latin"] }).fontFamily;
export const KITTEN_PHOTO_FRAMES = KITTEN_TOTAL;
const W = 1080;
const H = 1920;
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
const track = (f: number, keys: [number, number][]) => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t0, v0] = keys[i - 1];
    const [t1, v1] = keys[i];
    if (f <= t1) return t1 === t0 ? v1 : v0 + (v1 - v0) * inOut((f - t0) / (t1 - t0));
  }
  return keys[keys.length - 1][1];
};
const mouthFor = (who: string, f: number) => {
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
const blink = (f: number, seed: number) => {
  const cycle = 88 + seed * 19;
  const p = (f + seed * 37) % cycle;
  return p < 3 ? p / 3 : p < 6 ? (6 - p) / 3 : 0;
};

// ------------------------------------------------------------------ the photos (crop pixel coords)
type Eye = { x: number; y: number; rx: number; ry: number; c: string; lash: string };
type Photo = {
  src: string; w: number; h: number; scale: number; x: number; bottom: number;
  mouth: { x: number; y: number; hw: number }; chin: { rx: number; ry: number }; drop: number;
  eyes: Eye[]; paw?: { x: number; y: number; rx: number; ry: number; px: number; py: number };
  headTop: number; face: { x: number; y: number };
};
const GINGER: Photo = {
  src: "kitten-reel/photo/ginger.png", w: 529, h: 663, scale: 1.08, x: 760, bottom: 1668,
  mouth: { x: 244, y: 226, hw: 25 }, chin: { rx: 42, ry: 17 }, drop: 15,
  eyes: [
    { x: 215, y: 145, rx: 23, ry: 17, c: "#ead2c4", lash: "#5a3a2c" },
    { x: 308, y: 167, rx: 23, ry: 17, c: "#d8b09a", lash: "#5a3a2c" },
  ],
  paw: { x: 72, y: 205, rx: 64, ry: 104, px: 108, py: 300 },
  headTop: 16, face: { x: 255, y: 180 },
};
const SNOWY: Photo = {
  src: "kitten-reel/photo/snowy.png", w: 595, h: 1178, scale: 0.78, x: 300, bottom: 1606,
  mouth: { x: 278, y: 413, hw: 23 }, chin: { rx: 38, ry: 16 }, drop: 13,
  eyes: [
    { x: 235, y: 288, rx: 29, ry: 26, c: "#ddd8d3", lash: "#4b3d3a" },
    { x: 377, y: 321, rx: 29, ry: 26, c: "#d6ccc3", lash: "#4b3d3a" },
  ],
  headTop: 18, face: { x: 300, y: 300 },
};
// world position of a point in the crop
const worldOf = (p: Photo, px: number, py: number, dx = 0) => ({
  x: p.x + dx + (px - p.w / 2) * p.scale,
  y: p.bottom - (p.h - py) * p.scale,
});

type Pose = { dx: number; tilt: number; turn: number; open: number; lid: number; slant: number; paw: number; shrink: number; breath: number; hidden?: boolean };

const softEllipse = (cx: number, cy: number, rx: number, ry: number, hard = 55) =>
  `radial-gradient(ellipse ${rx}px ${ry}px at ${cx}px ${cy}px, #000 ${hard}%, transparent 100%)`;

const PhotoKitten: React.FC<{ p: Photo; pose: Pose; children?: React.ReactNode }> = ({ p, pose, children }) => {
  const drop = pose.open * p.drop;
  const m = p.mouth;
  const chinCy = m.y + p.chin.ry;
  const chinMask = softEllipse(m.x, chinCy, p.chin.rx, p.chin.ry);
  const pawMask = p.paw ? softEllipse(p.paw.x, p.paw.y, p.paw.rx, p.paw.ry, 70) : null;
  const full = "linear-gradient(#000, #000)";
  const layer: React.CSSProperties = { position: "absolute", left: 0, top: 0, width: p.w, height: p.h, maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat" };
  const exclude = (masks: string[]): React.CSSProperties => ({
    maskImage: [...masks, full].join(", "),
    WebkitMaskImage: [...masks, full].join(", "),
    maskComposite: masks.map(() => "exclude").join(", "),
    WebkitMaskComposite: masks.map(() => "xor").join(", "),
  });
  const breathe = Math.sin(pose.breath / 16) * 0.009;
  return (
    <div
      style={{
        position: "absolute",
        left: p.x + pose.dx - p.w / 2,
        top: p.bottom - p.h,
        width: p.w,
        height: p.h,
        transformOrigin: "50% 100%",
        transform: `perspective(1500px) rotateY(${pose.turn}deg) rotate(${pose.tilt}deg) scale(${p.scale * pose.shrink * (1 - breathe * 0.4)}, ${p.scale * pose.shrink * (1 + breathe)})`,
        filter: "brightness(1.1) contrast(1.06) saturate(1.08) drop-shadow(0 18px 22px rgba(40,18,4,0.45))",
      }}
    >
      {/* filler: whole photo (minus the moving paw), nudged with the jaw so the corners of the mouth stretch */}
      <Img src={staticFile(p.src)} style={{ ...layer, transform: `translateY(${drop * 0.35}px)`, ...(pawMask ? exclude([pawMask]) : {}) }} />
      {/* mouth opening */}
      {drop > 0.6 && (
        <div
          style={{
            position: "absolute",
            left: m.x - m.hw * 0.82,
            top: m.y - 1,
            width: m.hw * 1.64,
            height: drop + 4,
            borderRadius: "45% 45% 50% 50%",
            background: "radial-gradient(ellipse at 50% 20%, #1c0306 35%, #4d1219 75%, #7a2a2e 100%)",
            overflow: "hidden",
            filter: "blur(0.8px)",
          }}
        >
          <div style={{ position: "absolute", left: "18%", width: "64%", bottom: -drop * 0.18, height: drop * 0.62, borderRadius: "50%", background: "radial-gradient(ellipse at 50% 35%, #f59aa3, #c85566)" }} />
        </div>
      )}
      {/* lower jaw drops */}
      <Img src={staticFile(p.src)} style={{ ...layer, transform: `translateY(${drop}px)`, maskImage: chinMask, WebkitMaskImage: chinMask }} />
      {/* moving paw */}
      {p.paw && pawMask && (
        <Img
          src={staticFile(p.src)}
          style={{ ...layer, transformOrigin: `${p.paw.px}px ${p.paw.py}px`, transform: `rotate(${pose.paw}deg)`, maskImage: pawMask, WebkitMaskImage: pawMask }}
        />
      )}
      {/* everything else, with soft holes where the jaw and paw are */}
      <Img src={staticFile(p.src)} style={{ ...layer, ...exclude(pawMask ? [chinMask, pawMask] : [chinMask]) }} />
      {/* eyelids: soft-edged fur lids with a dark crease along the lid edge */}
      {pose.lid > 0.02 &&
        p.eyes.map((e, i) => {
          const lid = Math.min(1, pose.lid);
          const feather = `radial-gradient(ellipse ${e.rx}px ${e.ry}px at 50% 50%, #000 72%, transparent 100%)`;
          const edgeY = -e.ry * 0.15 + lid * e.ry * 2.05; // lid edge, from the top of the eye
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: e.x - e.rx * 1.2,
                top: e.y - e.ry * 1.2,
                width: e.rx * 2.4,
                height: e.ry * 2.4,
                transform: `rotate(${(i === 0 ? 1 : -1) * pose.slant * 14}deg)`,
                maskImage: feather,
                WebkitMaskImage: feather,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: 0,
                  height: e.ry * 0.2 + edgeY,
                  background: `linear-gradient(to bottom, ${e.c} 0%, ${e.c} 80%, ${e.lash}55 100%)`,
                  borderRadius: "0 0 50% 50% / 0 0 30% 30%",
                  filter: "blur(1.2px)",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: "14%",
                  right: "14%",
                  top: e.ry * 0.2 + edgeY - 5,
                  height: 7,
                  borderRadius: "0 0 50% 50% / 0 0 100% 100%",
                  borderBottom: `5px solid ${e.lash}`,
                  filter: "blur(0.8px)",
                  opacity: Math.min(1, lid * 2.5),
                }}
              />
            </div>
          );
        })}
      {children}
    </div>
  );
};

// ------------------------------------------------------------------ performances
const END = E("s4");
const HUG = END + 6;

const gingerPose = (f: number): Pose => {
  const m = mouthFor("ginger", f);
  const wave = f > 26 && f < 100 ? Math.sin((f - 26) / 3.6) * 11 * interpolate(f, [26, 34, 84, 100], [0, 1, 1, 0], clampX) : 0;
  const push = track(f, [[S("g7") + 10, 0], [S("g7") + 22, -16], [E("g7") + 6, -16], [E("g7") + 18, 0]]);
  const shake = f >= S("g6") && f < S("g6") + 16 ? Math.sin(f * 2.4) * 1.6 : 0;
  return {
    dx: track(f, [[0, 0], [HUG, 0], [HUG + 22, -90]]),
    tilt: track(f, [[0, -3], [S("g1"), -5], [S("g2"), 4], [S("g3"), -4], [S("g4"), 3], [S("g5"), -5], [S("s2"), -2], [S("g6"), 0], [S("g7"), -6], [HUG, -4], [HUG + 22, -11]]) + m * 1.8 + shake,
    turn: track(f, [[0, 6], [S("g6"), 6], [S("g6") + 4, 0], [S("g7"), 8], [HUG + 22, 12]]),
    open: m,
    lid: Math.max(blink(f, 1), track(f, [[0, 0], [S("g6"), 0], [S("g6") + 4, 0.22], [S("g7") + 6, 0.22], [S("g7") + 14, 0], [HUG, 0], [HUG + 12, 0.78]])),
    slant: track(f, [[0, 0], [S("g6"), 0], [S("g6") + 4, 0.8], [S("g7") + 14, 0]]),
    paw: wave + push,
    shrink: track(f, [[0, 1], [S("g6") - 2, 1], [S("g6") + 5, 0.95], [S("g7") + 4, 0.95], [S("g7") + 14, 1]]),
    breath: f,
  };
};

const YAWN = E("g5") + 6;
const snowyPose = (f: number): Pose => {
  const m = mouthFor("snowy", f);
  const yawn = track(f, [[YAWN, 0], [YAWN + 12, 1], [YAWN + 26, 1], [YAWN + 36, 0]]);
  const away = -24; // 3D turn away from Ginger
  const jolt = f >= S("s1") && f < S("s1") + 10 ? Math.sin(((f - S("s1")) / 10) * Math.PI) * -4 : 0;
  const shock = f >= S("s3") && f < S("s3") + 14 ? Math.sin((f - S("s3")) * 2.2) * (1 - (f - S("s3")) / 14) * 2.5 : 0;
  const back = YAWN + 30;
  return {
    dx: track(f, [[0, 0], [HUG, 0], [HUG + 22, 92]]),
    tilt: track(f, [
      [0, -6], [S("s1"), -6], [S("s1") + 6, -10], [S("g3") + 28, -10], [S("g3") + 36, -3], [S("g3") + 56, -3], [S("g3") + 64, -9],
      [S("g4") + 50, -9], [S("g4") + 58, -3], [S("g4") + 74, -3], [S("g4") + 82, -9], [YAWN, -9], [YAWN + 14, -12], [back, 5], [S("s3"), 5], [S("s3") + 4, 0], [S("s4"), 3], [HUG + 22, 9],
    ]) + jolt + shock + m * 1.5,
    turn: track(f, [
      [0, away], [S("s1"), away], [S("s1") + 6, away * 1.25], [S("g3") + 28, away * 1.25], [S("g3") + 36, away * 0.35], [S("g3") + 56, away * 0.35], [S("g3") + 64, away * 1.2],
      [S("g4") + 50, away * 1.2], [S("g4") + 58, away * 0.4], [S("g4") + 74, away * 0.4], [S("g4") + 82, away * 1.2], [back, away * 1.2], [S("s2") + 4, 10], [S("s3"), 10], [S("s3") + 3, 4], [HUG + 22, 14],
    ]),
    open: Math.max(m, yawn * 2.2),
    lid: Math.max(
      blink(f, 2) * (f > S("s3") + 10 ? 1 : 0),
      Math.min(0.64, Math.max(yawn, track(f, [
        [0, 0.42], [S("s1") + 2, 0.42], [S("s1") + 6, 0.88], [E("s1") + 8, 0.88], [E("s1") + 18, 0.48],
        [S("g3") + 30, 0.48], [S("g3") + 36, 0.2], [S("g3") + 56, 0.2], [S("g3") + 62, 0.5],
        [S("g4") + 52, 0.5], [S("g4") + 58, 0.22], [S("g4") + 74, 0.22], [S("g4") + 80, 0.52],
        [S("s2") + 4, 0.5], [E("s2"), 0.5], [S("s3"), 0.5], [S("s3") + 3, 0], [S("s4"), 0], [S("s4") + 8, 0.14], [HUG, 0.14], [HUG + 12, 0.9],
      ]))),
    ),
    slant: track(f, [[0, -0.6], [S("s2"), -0.6], [S("s2") + 6, 0.2], [S("s3"), 0.2], [S("s3") + 3, -0.4], [S("s4") - 4, -0.4], [S("s4") + 6, 0.3]]),
    paw: 0,
    shrink: f >= S("s3") ? 1 + spring({ frame: f - S("s3"), fps: 30, config: { damping: 8, stiffness: 200 } }) * 0.03 * (f < S("g7") ? 1 : 0) : 1,
    breath: f + 11,
  };
};

// ------------------------------------------------------------------ camera
// close-ups put the speaker's head top at ~ screen y 830, leaving the top for the bubble
const gTop = worldOf(GINGER, GINGER.face.x, GINGER.headTop).y;
const sTop = worldOf(SNOWY, SNOWY.face.x, SNOWY.headTop).y;
const on = (top: number, s: number) => top + 130 / s;
type Cam = { at: number; dur: number; s: number; x: number; y: number };
const CAM: Cam[] = [
  { at: 0, dur: 1, s: 1.02, x: 540, y: on(sTop, 1.02) + 40 },
  { at: S("g1") - 12, dur: 24, s: 1.22, x: 560, y: on(sTop, 1.22) },
  { at: S("g2") - 4, dur: 14, s: 1.6, x: 720, y: on(gTop, 1.6) },
  { at: S("s1") - 6, dur: 10, s: 1.62, x: 330, y: on(sTop, 1.62) },
  { at: S("g3") - 6, dur: 14, s: 1.18, x: 540, y: on(sTop, 1.18) },
  { at: S("g4") - 6, dur: 14, s: 1.5, x: 700, y: on(gTop, 1.5) },
  { at: S("g5") - 6, dur: 14, s: 1.3, x: 620, y: on(gTop, 1.3) },
  { at: E("g5") + 2, dur: 22, s: 1.6, x: 330, y: on(sTop, 1.6) },
  { at: S("s3") - 2, dur: 5, s: 2.05, x: 315, y: on(sTop, 2.05) + 30 },
  { at: S("g6") - 3, dur: 5, s: 1.95, x: 735, y: on(gTop, 1.95) + 20 },
  { at: S("g7") - 6, dur: 14, s: 1.2, x: 540, y: on(sTop, 1.2) },
  { at: S("s4") - 6, dur: 14, s: 1.42, x: 400, y: on(sTop, 1.42) },
  { at: HUG, dur: 46, s: 1.28, x: 540, y: on(sTop, 1.28) },
];
const camAt = (f: number) => {
  let c = { s: CAM[0].s, x: CAM[0].x, y: CAM[0].y };
  for (const k of CAM.slice(1)) {
    const t = inOut(Math.max(0, Math.min(1, (f - k.at) / k.dur)));
    c = { s: c.s + (k.s - c.s) * t, x: c.x + (k.x - c.x) * t, y: c.y + (k.y - c.y) * t };
  }
  const sh = f >= S("s3") && f < S("s3") + 14 ? (1 - (f - S("s3")) / 14) * 10 : 0;
  // handheld drift
  return { s: c.s * (1 + Math.sin(f / 47) * 0.006), x: c.x + Math.sin(f / 61) * 4 + Math.sin(f * 2.1) * sh, y: c.y + Math.cos(f / 53) * 3 + Math.cos(f * 2.7) * sh };
};
const toScreen = (c: { s: number; x: number; y: number }, wx: number, wy: number) => ({ x: (wx - c.x) * c.s + W / 2, y: (wy - c.y) * c.s + H / 2 });

// ------------------------------------------------------------------ cozy room (soft, out of focus)
const Fur: React.FC<{ id: string; w: number; h: number; c1: string; c2: string; freq: string; seed: number }> = ({ id, w, h, c1, c2, freq, seed }) => (
  <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <filter id={id} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves={4} seed={seed} />
        <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.4 -0.25" />
      </filter>
      <linearGradient id={`${id}-g`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={c1} />
        <stop offset="100%" stopColor={c2} />
      </linearGradient>
    </defs>
    <rect width={w} height={h} fill={`url(#${id}-g)`} />
    <rect width={w} height={h} filter={`url(#${id})`} fill="#000" opacity={0.18} style={{ mixBlendMode: "multiply" }} />
  </svg>
);

const Room: React.FC = () => (
  <>
    {/* wall: warm lamp-lit evening */}
    <div style={{ position: "absolute", left: -500, top: -300, width: 2080, height: 1500, background: "linear-gradient(180deg, #5a3218 0%, #8a5428 45%, #b77a45 100%)" }} />
    <div style={{ position: "absolute", left: -500, top: -300, width: 1300, height: 1300, background: "radial-gradient(circle at 40% 40%, rgba(255,190,110,0.95) 0%, rgba(255,160,70,0.55) 25%, rgba(255,140,60,0) 60%)" }} />
    {/* lamp, out of focus */}
    <div style={{ position: "absolute", left: -40, top: 60, width: 420, height: 520, filter: "blur(14px)" }}>
      <div style={{ position: "absolute", left: 40, top: 40, width: 340, height: 230, background: "linear-gradient(180deg,#ffc27a,#f08a32)", clipPath: "polygon(18% 0, 82% 0, 100% 100%, 0 100%)", opacity: 0.95 }} />
      <div style={{ position: "absolute", left: 190, top: 270, width: 34, height: 220, background: "#3a1f0e", opacity: 0.8 }} />
    </div>
    {/* bokeh */}
    {Array.from({ length: 14 }).map((_, i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: -300 + random(`bx${i}`) * 1700,
          top: 120 + random(`by${i}`) * 520,
          width: 50 + random(`bs${i}`) * 90,
          height: 50 + random(`bs${i}`) * 90,
          borderRadius: "50%",
          background: "rgba(255,210,140,0.35)",
          filter: "blur(6px)",
        }}
      />
    ))}
    {/* shaggy blanket mound behind the kittens */}
    <div style={{ position: "absolute", left: -500, top: 560, width: 2080, height: 1300, borderRadius: "48% 52% 0 0 / 22% 26% 0 0", overflow: "hidden", filter: "blur(7px)" }}>
      <Fur id="furback" w={2080} h={1300} c1="#d9c3a8" c2="#b99c7e" freq="0.006 0.05" seed={3} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 30% 10%, rgba(255,200,130,0.45), rgba(0,0,0,0) 60%)" }} />
    </div>
    {/* carpet the kittens sit on */}
    <div style={{ position: "absolute", left: -500, top: 1460, width: 2080, height: 1000, overflow: "hidden", filter: "blur(2.5px)" }}>
      <Fur id="carpet" w={2080} h={1000} c1="#cdb79e" c2="#a88b70" freq="0.03 0.09" seed={8} />
    </div>
  </>
);
const ContactShadow: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - 30, width: w, height: 70, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(50,25,8,0.55), rgba(50,25,8,0) 70%)" }} />
);
// soft blanket fold in front (hides where the photos end)
const FrontFold: React.FC = () => (
  <div style={{ position: "absolute", left: -500, top: 1540, width: 2080, height: 900, borderRadius: "40% 60% 0 0 / 14% 10% 0 0", overflow: "hidden", filter: "blur(5px)" }}>
    <Fur id="fold" w={2080} h={900} c1="#e4d2bc" c2="#b89c80" freq="0.008 0.06" seed={14} />
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(255,215,160,0.35), rgba(0,0,0,0) 30%)" }} />
  </div>
);

const Heart: React.FC<{ s?: number; fill?: string }> = ({ s = 1, fill = "#ff6f91" }) => (
  <svg width={90} height={80} viewBox="-45 -40 90 80" style={{ transform: `scale(${s})`, filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.25))" }}>
    <path d="M 0 30 C -44 2 -34 -32 0 -12 C 34 -32 44 2 0 30 Z" fill={fill} />
    <ellipse cx={-14} cy={-10} rx={8} ry={5} fill="#fff" opacity={0.5} />
  </svg>
);

// ------------------------------------------------------------------ main
export const KittenPhotoReel: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cam = camAt(f);
  const gp = gingerPose(f);
  const sp = snowyPose(f);

  const gHeadW = worldOf(GINGER, GINGER.face.x, GINGER.headTop, gp.dx);
  const sHeadW = worldOf(SNOWY, SNOWY.face.x, SNOWY.headTop, sp.dx);
  const gHead = toScreen(cam, gHeadW.x, gHeadW.y);
  const sHead = toScreen(cam, sHeadW.x, sHeadW.y);

  // pink bow on Ginger's head from the word "bow"
  const bowS = spring({ frame: f - wordAt("g5", "bow"), fps, config: { damping: 9, stiffness: 160 } });
  // fish treat slides to Snowy on "fishy"
  const fishIn = spring({ frame: f - (S("g7") + 8), fps, config: { damping: 11 } });
  const fishX = track(f, [[S("g7") + 12, 600], [wordAt("g7", "fishy") + 4, 420], [HUG, 420], [HUG + 22, 520]]);
  const flash = interpolate(f, [S("s3"), S("s3") + 2, S("s3") + 8], [0, 0.55, 0], clampX);

  const badges: Record<string, React.ReactNode> = {
    g3: <FishTreat bite />,
    g4: (
      <g transform="translate(-30 -6) scale(0.85)">
        <YarnBall />
      </g>
    ),
    g5: <OutsideBadge />,
  };

  const endT = f - (HUG + 18);
  const endIn = spring({ frame: endT, fps, config: { damping: 12 } });
  const povOut = interpolate(endT, [0, 8], [1, 0], clampX);

  const hearts = Array.from({ length: 6 }).map((_, i) => {
    const t = (f - (HUG + 12 + i * 7)) / 70;
    if (t < 0 || t > 1) return null;
    const x = 540 + (random(`hx${i}`) - 0.5) * 520 + Math.sin(t * 6 + i) * 30;
    const y = 860 - t * 420;
    return (
      <div key={i} style={{ position: "absolute", left: x - 45, top: y - 40, opacity: 1 - Math.max(0, t - 0.7) / 0.3, transform: `scale(${(0.6 + random(`hs${i}`) * 0.7) * Math.min(1, t * 6)})` }}>
        <Heart fill={i % 3 === 0 ? "#ff9fbc" : "#ff5f86"} />
      </div>
    );
  });

  return (
    <AbsoluteFill style={{ background: "#2a160a", overflow: "hidden" }}>
      <Audio src={staticFile("kitten-reel/audio/dialogue.wav")} />
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: `translate(${W / 2}px, ${H / 2}px) scale(${cam.s}) translate(${-cam.x}px, ${-cam.y}px)` }}>
        <Room />
        <ContactShadow x={SNOWY.x + sp.dx} y={SNOWY.bottom - 40} w={300} />
        <ContactShadow x={GINGER.x + gp.dx} y={1560} w={420} />
        <PhotoKitten p={SNOWY} pose={sp} />
        {f >= S("g7") + 6 && (
          <svg width={200} height={140} viewBox="-100 -70 200 140" style={{ position: "absolute", left: fishX - 100, top: 1520 - 70 - fishIn * 8, transform: `scale(${fishIn * 1.15})`, filter: "drop-shadow(0 8px 8px rgba(40,18,4,0.5)) saturate(0.9)" }}>
            <FishTreat />
          </svg>
        )}
        <PhotoKitten p={GINGER} pose={gp}>
          {f >= wordAt("g5", "bow") && (
            <svg width={180} height={120} viewBox="-90 -60 180 120" style={{ position: "absolute", left: 365 - 90, top: 70 - 60, transform: `rotate(22deg) scale(${bowS * 0.82})`, filter: "drop-shadow(0 5px 5px rgba(60,10,30,0.4))" }}>
              <BowShape />
            </svg>
          )}
        </PhotoKitten>
        <FrontFold />
        {hearts}
      </div>

      {/* warm grade, vignette, grain */}
      <AbsoluteFill style={{ background: "linear-gradient(160deg, rgba(255,170,80,0.22), rgba(255,140,60,0) 55%)", mixBlendMode: "soft-light" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 52%, rgba(30,12,2,0.55) 100%)" }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.07, mixBlendMode: "overlay" }}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 12} />
        </filter>
        <rect width={W} height={H} filter="url(#grain)" />
      </svg>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />

      {KITTEN_LINES.map((line, i) => {
        const next = KITTEN_LINES[i + 1];
        const until = next ? Math.min(next.start, line.start + line.frames + 16) : line.start + line.frames + 24;
        if (f < line.start - 4 || f > until) return null;
        const head = line.who === "ginger" ? gHead : sHead;
        return <Bubble key={line.id} line={line} f={f} fps={fps} head={head} badge={badges[line.id]} until={until} bottomY={Math.max(640, Math.min(800, head.y - 40))} />;
      })}

      {povOut > 0 && (
        <div style={{ position: "absolute", top: 200, left: 70, right: 70, display: "flex", justifyContent: "center", opacity: povOut, transform: `translateY(${(1 - spring({ frame: f, fps, config: { damping: 12 } })) * -60}px)` }}>
          <div style={{ background: "rgba(43,24,14,0.92)", color: "#fff", fontFamily: FONT, fontWeight: 600, fontSize: 50, lineHeight: 1.15, padding: "20px 38px", borderRadius: 36, textAlign: "center" }}>
            POV: you think your <span style={{ color: "#ffb36b" }}>big sister</span> is mad at you
          </div>
        </div>
      )}
      {endT >= 0 && (
        <div style={{ position: "absolute", top: 250, left: 60, right: 60, display: "flex", justifyContent: "center" }}>
          <div style={{ transform: `scale(${endIn}) rotate(${(1 - endIn) * -6}deg)`, background: "#fff", border: "7px solid #3b2730", borderRadius: 48, padding: "34px 44px", textAlign: "center", fontFamily: FONT, color: "#3b2730", boxShadow: "0 14px 0 rgba(59,39,48,0.18)" }}>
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
