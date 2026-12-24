// The Neon Stack: "The Glow Doctor" (client script, 14 Dec 2026). 1080x1920 @ 30 fps, 25 s.
// A moody doctor's desk: a white coat sleeve, a stethoscope and a blank prescription pad. A real hand (CC0
// photo, cut out) writes "Patient: Your room." / "Problem: Too boring.", a grey dull room "getting worse every
// day", a big Rx, then the cure starts to glow pink like a real neon tube until the glow hides it. "Stay tuned
// for the cure." The logo as a wall-mounted neon sign: "Doctor's orders. Coming soon."
// Playful only: a prescription for a ROOM. No real doctor, clinic, registration number, medicine, pills or
// syringes; no health claims. Voice only (no music, no sound effects). The brand mint glow is the only bright colour.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";
import { BrandMark, BrandWordmark, BRAND, clamp, LogoContext, mix, SANS, TUBE } from "./NeonBrand";

const HAND = loadCaveat("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;
const GLOW = BRAND.mint; // brand mint (harsh: "use different colour other than pink")
const INK = "#1b2a6b";
const TEX = "projects/2026-12-neon-stack-reels/images/r3/tex/";
const HAND_IMG = "projects/2026-12-neon-stack-reels/images/r11/hand-pen.png";
const tex = (n: string) => staticFile(`${TEX}${n}.jpg`);
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

export type GlowDoctorProps = { logoWordmark: string; logoMark: string; vo?: { src: string; at: number; dur: number }[]; voiceVolume?: number };

export const GD = {
  desk: [0, 60],
  pad: [60, 550], // one continuous close-up on the pad (frames 2, 3, 5, 6, 7), interrupted by the grey room
  room: [215, 315],
  pink: [550, 630],
  logo: [630, 750],
} as const;
export const GLOW_DOCTOR_FRAMES = 750;

// writing cues (absolute frames)
const W = {
  patient: { at: 72, len: 40 },
  problem: { at: 150, len: 44 },
  rx: { at: 322, len: 40 },
  cure: { at: 392, len: 70 },
  glow: [400, 470, 545] as const, // glow starts, words lit, glow fills
  away: [480, 540] as const, // hand sets the pen down and leaves
};

// ---------- shared pieces ----------
const Desk: React.FC<{ light?: number }> = ({ light = 1 }) => (
  <AbsoluteFill style={{ backgroundColor: "#0a0806", overflow: "hidden" }}>
    <Img src={tex("walnut_veneer")} style={{ position: "absolute", left: -420, top: 0, width: 1920, height: 1920, objectFit: "cover", filter: `brightness(${0.34 * light}) saturate(0.85)` }} />
    {/* warm desk-lamp pool from the top left, the rest falls off into the dark */}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 55% at 35% 38%, rgba(255,214,160,0.32), rgba(255,200,140,0.08) 55%, transparent 75%)", mixBlendMode: "screen", opacity: light }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 75% at 45% 45%, transparent 45%, rgba(0,0,0,0.75) 100%)" }} />
  </AbsoluteFill>
);

const PaperNoise: React.FC<{ id: string }> = ({ id }) => (
  <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.18, mixBlendMode: "multiply" }}>
    <filter id={id}>
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={3} seed={4} />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width="100%" height="100%" filter={`url(#${id})`} />
  </svg>
);

// Lying stethoscope, drawn in code (tubing, Y-split, ear tips, metal chest piece).
const Stethoscope: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <svg width={520 * s} height={760 * s} viewBox="0 0 520 760" style={{ overflow: "visible" }}>
    <defs>
      <radialGradient id="steel" cx="0.35" cy="0.3" r="0.8">
        <stop offset="0" stopColor="#f2f4f7" />
        <stop offset="0.45" stopColor="#a9b0ba" />
        <stop offset="1" stopColor="#4a4f57" />
      </radialGradient>
    </defs>
    <g filter="drop-shadow(0 10px 8px rgba(0,0,0,0.55))">
      <path d="M140 40 C 60 120 70 260 200 300 M330 30 C 420 110 400 250 260 300" fill="none" stroke="#c5ccd6" strokeWidth={10} strokeLinecap="round" />
      <circle cx={140} cy={40} r={14} fill="#1c1c22" />
      <circle cx={330} cy={30} r={14} fill="#1c1c22" />
      <path d="M200 300 Q 230 320 260 300" fill="none" stroke="#c5ccd6" strokeWidth={10} />
      <path d="M230 312 C 240 420 120 470 150 560 C 180 650 330 620 360 680" fill="none" stroke="#17171c" strokeWidth={24} strokeLinecap="round" />
      <path d="M230 312 C 240 420 120 470 150 560 C 180 650 330 620 360 680" fill="none" stroke="#ffffff" strokeOpacity={0.12} strokeWidth={6} strokeLinecap="round" transform="translate(-5 -4)" />
      <circle cx={390} cy={700} r={58} fill="url(#steel)" />
      <circle cx={390} cy={700} r={40} fill="#2a2d33" />
      <circle cx={390} cy={700} r={34} fill="#3c4048" />
      <rect x={350} y={668} width={24} height={14} rx={6} fill="url(#steel)" transform="rotate(-35 362 675)" />
    </g>
  </svg>
);

// ---------- frame 1: the desk ----------
const DeskScene: React.FC = () => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, 60], [1, 1.08]);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "50% 48%" }}>
        <Desk />
        <div style={{ position: "absolute", left: 250, top: 560, width: 560, height: 760, transform: "rotate(-4deg)", background: "#efebe2", borderRadius: 6, boxShadow: "0 24px 40px rgba(0,0,0,0.6)", overflow: "hidden" }}>
          <PaperNoise id="pn1" />
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 26, background: "#2a3557" }} />
          <div style={{ position: "absolute", left: 40, top: 70, fontFamily: SANS, fontWeight: 700, fontSize: 20, letterSpacing: 8, color: "#6b7a99" }}>PRESCRIPTION</div>
          {[220, 330, 520, 640].map((y) => <div key={y} style={{ position: "absolute", left: 40, right: 40, top: y, height: 2, background: "#c9cfdb" }} />)}
          <AbsoluteFill style={{ background: "linear-gradient(160deg, rgba(255,220,170,0.12), rgba(0,0,0,0.12))" }} />
        </div>
        <div style={{ position: "absolute", left: 640, top: 300, transform: "rotate(12deg)" }}>
          <Stethoscope s={0.9} />
        </div>
        <WritingHand x={760} y={1270} lift={-6} rot={-14} />
      </AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: interpolate(f, [0, 10], [1, 0], clamp) }} />
    </AbsoluteFill>
  );
};

// ---------- the pad close-up with the writing hand ----------
const PAD = { x: 70, y: 300, w: 940, h: 1470 };
const LINE = { patient: 560, problem: 720, rx: 880, cure: 1220 }; // baselines, pad coords
const TEXT_X = 300;
const FS = 112;
const charW = 0.4 * FS; // Caveat bold, average advance

const written = (f: number, at: number, len: number) => interpolate(f, [at, at + len], [0, 1], clamp);

const Script: React.FC<{ text: string; x: number; base: number; p: number; color?: string; style?: React.CSSProperties }> = ({ text, x, base, p, color = INK, style }) => (
  <div style={{ position: "absolute", left: x, top: base - FS * 0.95, fontFamily: HAND, fontWeight: 700, fontSize: FS, lineHeight: 1.2, color, whiteSpace: "nowrap", clipPath: `inset(-30% ${(1 - p) * 100}% -30% -5%)`, ...style }}>{text}</div>
);

// Rx strokes in pad coords (pen lifts between strokes)
const RX: [number, number][][] = [
  [[120, 760], [118, 1000]],
  [[120, 765], [190, 752], [235, 790], [228, 840], [180, 872], [124, 878]],
  [[150, 878], [215, 940], [290, 1010]],
  [[300, 905], [262, 960], [225, 1015]],
];
const segLen = (a: [number, number], b: [number, number]) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const RX_LENS = RX.map((s) => s.slice(1).reduce((t, pt, i) => t + segLen(s[i], pt), 0));
const RX_TOTAL = RX_LENS.reduce((a, b) => a + b, 0);
const rxPoint = (p: number): [number, number] => {
  let d = p * RX_TOTAL;
  for (let k = 0; k < RX.length; k++) {
    if (d <= RX_LENS[k] || k === RX.length - 1) {
      const s = RX[k];
      for (let i = 1; i < s.length; i++) {
        const L = segLen(s[i - 1], s[i]);
        if (d <= L || i === s.length - 1) {
          const t = Math.min(1, d / L);
          return [s[i - 1][0] + (s[i][0] - s[i - 1][0]) * t, s[i - 1][1] + (s[i][1] - s[i - 1][1]) * t];
        }
        d -= L;
      }
    }
    d -= RX_LENS[k];
  }
  return RX[RX.length - 1][RX[RX.length - 1].length - 1];
};

// The cure: a cursive scrawl that lights up as a neon tube (unreadable on purpose: "stay tuned for the cure").
const SCRIB: [number, number][] = (() => {
  const pts: [number, number][] = [];
  const N = 9;
  const T = N * Math.PI * 2;
  const a = 500 / T;
  for (let i = 0; i <= 360; i++) {
    const t = (i / 360) * T;
    const k = Math.floor(t / (Math.PI * 2));
    const b = 16 + 14 * random(`sb${k}`) + (random(`tall${k}`) > 0.7 ? 14 : 0);
    pts.push([TEXT_X + a * t - b * 0.9 * Math.sin(t), LINE.cure - 34 - b * Math.cos(t) + 6 * Math.sin(t * 0.21)]);
  }
  return pts;
})();
const SCRIB_D = `M ${SCRIB.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L ")}`;
const scribPoint = (p: number): [number, number] => SCRIB[Math.min(SCRIB.length - 1, Math.round(p * (SCRIB.length - 1)))];

// The hand: a real CC0 photo cut-out (pen nib at 488,333 in the 1024x681 image) + a white coat cuff.
const HAND_TIP = [488, 333];
const HAND_SC = 1.15;
const WritingHand: React.FC<{ x: number; y: number; lift?: number; rot?: number; o?: number }> = ({ x, y, lift = 0, rot = 0, o = 1 }) => {
  const left = x - HAND_TIP[0] * HAND_SC;
  const top = y - HAND_TIP[1] * HAND_SC - lift;
  return (
    <div style={{ position: "absolute", left, top, width: 1024 * HAND_SC, height: 681 * HAND_SC, transform: `rotate(${rot}deg) scale(${1 + lift / 600})`, transformOrigin: `${HAND_TIP[0] * HAND_SC}px ${HAND_TIP[1] * HAND_SC}px`, opacity: o }}>
      {/* pen end above the fingers */}
      <svg width={1024 * HAND_SC} height={681 * HAND_SC} viewBox="0 0 1024 681" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d="M862 8 L 945 -75" stroke="#121216" strokeWidth={34} strokeLinecap="round" />
        <path d="M915 -45 L 928 -58" stroke="#c9a24a" strokeWidth={36} />
      </svg>
      <Img src={staticFile(HAND_IMG)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", filter: `drop-shadow(${18 + lift / 3}px ${26 + lift / 2}px ${14 + lift / 4}px rgba(0,0,0,0.45)) brightness(0.95) sepia(0.08)` }} />
      {/* white coat cuff covering the wrist (the arm leaves the frame to the top right) */}
      <svg width={1024 * HAND_SC} height={681 * HAND_SC} viewBox="0 0 1024 681" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id="cuff" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#d9dcde" />
            <stop offset="0.3" stopColor="#ffffff" />
            <stop offset="0.7" stopColor="#e3e5e6" />
            <stop offset="1" stopColor="#9da2a6" />
          </linearGradient>
        </defs>
        <filter id="cuffShade"><feGaussianBlur stdDeviation={16} /></filter>
        {/* the forearm leaves up-right: cuff edge runs along the photo's cut (690,0) -> (1024,648) */}
        <g transform="translate(825 344) rotate(-28)">
          <path d="M-40 -440 Q -90 0 -40 440 L 30 440 Q -20 0 30 -440 Z" fill="#000" opacity={0.45} filter="url(#cuffShade)" />
          <g filter="drop-shadow(-10px 14px 14px rgba(0,0,0,0.45))">
            <path d="M0 -430 Q -44 0 0 430 L 1900 470 L 1900 -470 Z" fill="url(#cuff)" />
            <path d="M0 -430 Q -44 0 0 430" stroke="#b8bcbf" strokeWidth={8} fill="none" />
            <path d="M120 -436 Q 76 0 120 436" stroke="#c3c7ca" strokeWidth={6} fill="none" />
            <path d="M136 -436 Q 92 0 136 436" stroke="#d3d6d8" strokeWidth={3} strokeDasharray="12 9" fill="none" />
            <path d="M260 -300 C 420 -260 560 -320 760 -280" stroke="#c2c6c9" strokeWidth={8} fill="none" opacity={0.6} />
            <path d="M300 180 C 480 140 640 220 860 170" stroke="#aeb2b6" strokeWidth={9} fill="none" opacity={0.55} />
            <circle cx={64} cy={300} r={15} fill="#f4f4f2" stroke="#9da1a5" strokeWidth={3} />
          </g>
        </g>
      </svg>
    </div>
  );
};

const PadScene: React.FC = () => {
  const f = useCurrentFrame() + GD.pad[0]; // absolute frame
  const pP = written(f, W.patient.at, W.patient.len);
  const pB = written(f, W.problem.at, W.problem.len);
  const pR = written(f, W.rx.at, W.rx.len);
  const pC = written(f, W.cure.at, W.cure.len);
  const glow = interpolate(f, [W.glow[0], W.glow[1]], [0, 1], { ...clamp, easing: ease });
  const fill = interpolate(f, [W.glow[1], W.glow[2]], [0, 1], { ...clamp, easing: (t) => t * t });
  const cam = interpolate(f, [60, 300, 340, 545], [1.0, 1.04, 1.06, 1.16]);
  const camY = interpolate(f, [60, 300, 340, 545], [0, -20, -60, -280]);
  // where the nib is
  const wob = (k: number) => Math.sin(f * 1.9 + k) * 9 + Math.sin(f * 3.3) * 4;
  const textTip = (txt: string, p: number, base: number): [number, number] => [PAD.x + TEXT_X + txt.length * charW * p, PAD.y + base - 26 + wob(p * 10)];
  let tip: [number, number];
  let lift = 0;
  if (f < W.patient.at) {
    const t = ease(interpolate(f, [60, W.patient.at], [0, 1], clamp));
    tip = [PAD.x + TEXT_X + 700 * (1 - t), PAD.y + LINE.patient - 26 + 500 * (1 - t)];
    lift = 40 * (1 - t);
  } else if (f < W.problem.at) {
    if (f <= W.patient.at + W.patient.len) tip = textTip("Your room.", pP, LINE.patient);
    else {
      const t = interpolate(f, [W.patient.at + W.patient.len, W.problem.at], [0, 1], clamp);
      const a = textTip("Your room.", 1, LINE.patient);
      const b = textTip("", 0, LINE.problem);
      tip = [a[0] + (b[0] - a[0]) * ease(t), a[1] + (b[1] - a[1]) * ease(t)];
      lift = Math.sin(t * Math.PI) * 30;
    }
  } else if (f < W.rx.at) {
    if (f <= W.problem.at + W.problem.len) tip = textTip("Too boring.", pB, LINE.problem);
    else {
      const t = interpolate(f, [W.problem.at + W.problem.len, W.rx.at], [0, 1], clamp);
      const a = textTip("Too boring.", 1, LINE.problem);
      const b: [number, number] = [PAD.x + RX[0][0][0], PAD.y + RX[0][0][1]];
      tip = [a[0] + (b[0] - a[0]) * ease(t), a[1] + (b[1] - a[1]) * ease(t)];
      lift = Math.sin(t * Math.PI) * 40;
    }
  } else if (f < W.cure.at) {
    if (f <= W.rx.at + W.rx.len) {
      const q = rxPoint(pR);
      tip = [PAD.x + q[0], PAD.y + q[1]];
    } else {
      const t = interpolate(f, [W.rx.at + W.rx.len, W.cure.at], [0, 1], clamp);
      const a: [number, number] = [PAD.x + RX[3][2][0], PAD.y + RX[3][2][1]];
      const b = textTip("", 0, LINE.cure);
      tip = [a[0] + (b[0] - a[0]) * ease(t), a[1] + (b[1] - a[1]) * ease(t)];
      lift = Math.sin(t * Math.PI) * 30;
    }
  } else {
    const q = scribPoint(pC);
    tip = [PAD.x + q[0], PAD.y + q[1]];
  }
  // frame 7: the hand slowly sets the pen down and slides away
  const away = interpolate(f, [W.away[0], W.away[1]], [0, 1], { ...clamp, easing: (t) => t * t * (3 - 2 * t) });
  tip = [tip[0] + away * 520, tip[1] + away * 260];
  lift += away * 10;
  const handO = interpolate(away, [0.7, 1], [1, 0], clamp);
  // Rx drawn so far
  let left = pR * RX_TOTAL;
  const rxPaths = RX.map((s, k) => {
    const L = RX_LENS[k];
    const part = Math.max(0, Math.min(1, left / L));
    left -= L;
    return { d: `M ${s.map((p) => p.join(" ")).join(" L ")}`, part };
  });
  const lum = interpolate(f, [W.glow[0], W.glow[1]], [0.75, 1], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translateY(${camY}px) scale(${cam})`, transformOrigin: "50% 62%" }}>
        <Desk light={lum} />
        <div style={{ position: "absolute", left: PAD.x, top: PAD.y, width: PAD.w, height: PAD.h, transform: "rotate(-1.2deg)", background: "#f1ede4", borderRadius: 8, boxShadow: "0 30px 50px rgba(0,0,0,0.65)", overflow: "hidden" }}>
          <PaperNoise id="pn2" />
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 40, background: "#2a3557" }} />
          <div style={{ position: "absolute", left: 60, top: 110, fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: 12, color: "#6b7a99" }}>PRESCRIPTION</div>
          <div style={{ position: "absolute", right: 60, top: 110, fontFamily: SANS, fontWeight: 600, fontSize: 26, color: "#8a96b0" }}>Date ________</div>
          <div style={{ position: "absolute", left: 60, right: 60, top: 170, height: 3, background: "#2a3557", opacity: 0.6 }} />
          {[
            ["Patient:", LINE.patient],
            ["Problem:", LINE.problem],
            ["Cure:", LINE.cure],
          ].map(([l, y]) => (
            <div key={String(l)}>
              <div style={{ position: "absolute", left: 60, top: Number(y) - 44, fontFamily: SANS, fontWeight: 600, fontSize: 36, color: "#6b7a99" }}>{l}</div>
              <div style={{ position: "absolute", left: 60, right: 60, top: Number(y) + 14, height: 2, background: "#c9cfdb" }} />
            </div>
          ))}
          {[1360, 1440].map((y) => <div key={y} style={{ position: "absolute", left: 60, right: 60, top: y, height: 2, background: "#c9cfdb" }} />)}
          <Script text="Your room." x={TEXT_X} base={LINE.patient} p={pP} />
          <Script text="Too boring." x={TEXT_X} base={LINE.problem} p={pB} />
          <svg width={PAD.w} height={PAD.h} style={{ position: "absolute", inset: 0 }}>
            {rxPaths.map((r, i) => <path key={i} d={r.d} pathLength={1} fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1} strokeDashoffset={1 - r.part} />)}
          </svg>
          {/* the cure glows pink from inside the letters: sharp core, soft spill on the paper */}
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 55% 16% at 48% ${((LINE.cure - 40) / PAD.h) * 100}%, ${GLOW}${Math.round(150 * glow).toString(16).padStart(2, "0")}, ${GLOW}${Math.round(34 * glow).toString(16).padStart(2, "0")} 55%, transparent 80%)` }} />
          <svg width={PAD.w} height={PAD.h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <defs>
              <filter id="tubeGlow" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation={9} /></filter>
            </defs>
            <path d={SCRIB_D} pathLength={1} fill="none" stroke={GLOW} strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1} strokeDashoffset={1 - pC} filter="url(#tubeGlow)" opacity={0.9 * glow} />
            <path d={SCRIB_D} pathLength={1} fill="none" stroke={glow > 0.05 ? GLOW : INK} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1} strokeDashoffset={1 - pC} />
            <path d={SCRIB_D} pathLength={1} fill="none" stroke={mix("#ffffff", GLOW, 0.25)} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1} strokeDashoffset={1 - pC} opacity={glow} />
          </svg>
        </div>
        {f < W.away[1] + 4 ? <WritingHand x={tip[0]} y={tip[1]} lift={lift} rot={away * -8} o={handO} /> : null}
      </AbsoluteFill>
      {/* frame 7-8: the glow grows smoothly until it hides the cure (no strobing) */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse ${40 + 120 * fill}% ${14 + 110 * fill}% at 48% ${((PAD.y + LINE.cure - 60) / 1920) * 100 + 4 * fill}%, ${mix("#ffffff", GLOW, 0.25)}, ${GLOW} 35%, ${GLOW}00 100%)`, opacity: fill }} />
    </AbsoluteFill>
  );
};

// ---------- frame 4: the dull grey room ----------
const GreyRoom: React.FC = () => {
  const f = useCurrentFrame();
  const worse = interpolate(f, [0, 100], [0, 1], clamp);
  const lamp = 0.5 - 0.25 * worse + 0.04 * Math.sin(f / 5);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${interpolate(f, [0, 100], [1.06, 1])})`, filter: `saturate(${0.25 - 0.2 * worse}) brightness(${1 - 0.3 * worse})` }}>
        <AbsoluteFill style={{ overflow: "hidden" }}>
          <Img src={tex("painted_plaster_wall")} style={{ position: "absolute", left: -420, top: 0, width: 1920, height: 1920, objectFit: "cover", filter: "brightness(0.55) saturate(0.2)" }} />
        </AbsoluteFill>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1380, height: 22, background: "#8b8d8e" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1400, bottom: 0, overflow: "hidden" }}>
          <Img src={tex("wood_table")} style={{ position: "absolute", left: -200, top: -300, width: 1500, height: 1500, objectFit: "cover", filter: "brightness(0.45) saturate(0.1)" }} />
        </div>
        {/* plain grey sofa */}
        <svg width={1080} height={600} style={{ position: "absolute", left: 0, top: 1000 }}>
          <rect x={210} y={120} width={660} height={220} rx={40} fill="#6e7174" />
          <rect x={230} y={300} width={620} height={110} rx={28} fill="#7d8083" />
          <rect x={160} y={220} width={110} height={220} rx={40} fill="#666a6d" />
          <rect x={810} y={220} width={110} height={220} rx={40} fill="#666a6d" />
          <rect x={200} y={430} width={20} height={50} fill="#3a3c3e" />
          <rect x={860} y={430} width={20} height={50} fill="#3a3c3e" />
        </svg>
        {/* a dull floor lamp */}
        <svg width={300} height={1000} style={{ position: "absolute", left: 40, top: 560 }}>
          <path d="M80 60 L 220 60 L 250 200 L 50 200 Z" fill="#9a9c94" />
          <rect x={146} y={200} width={8} height={700} fill="#4a4c4e" />
          <ellipse cx={150} cy={900} rx={70} ry={14} fill="#3a3c3e" />
        </svg>
        <div style={{ position: "absolute", left: -60, top: 640, width: 420, height: 420, borderRadius: "50%", background: `radial-gradient(circle, rgba(220,215,190,${lamp * 0.5}), transparent 65%)` }} />
        {/* dust drifting */}
        {Array.from({ length: 30 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: random(`d${i}`) * 1080, top: ((random(`dy${i}`) * 1900 + f * (0.3 + random(`ds${i}`) * 0.5)) % 1900), width: 3, height: 3, borderRadius: 2, background: "#d8d8d0", opacity: 0.25 }} />
        ))}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 50%, transparent 40%, rgba(0,0,0,0.6) 100%)" }} />
      <Caption f={f} at={8} text="Getting worse every day." />
    </AbsoluteFill>
  );
};

const Caption: React.FC<{ f: number; at: number; text: string; dark?: boolean }> = ({ f, at, text, dark }) => {
  const a = interpolate(f, [at, at + 8], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", top: 240, left: 50, right: 50, display: "flex", justifyContent: "center", opacity: a, transform: `translateY(${(1 - a) * 16}px)` }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 70, color: dark ? "#2a0a1c" : "#fff", textAlign: "center", textShadow: dark ? "none" : "0 4px 22px rgba(0,0,0,0.85)" }}>{text}</div>
    </div>
  );
};

// ---------- frame 8: pink fills the screen, "Stay tuned for the cure.", cut to black ----------
const PinkScene: React.FC = () => {
  const f = useCurrentFrame();
  const black = f >= 74;
  return (
    <AbsoluteFill style={{ backgroundColor: black ? "#000" : mix("#ffffff", GLOW, 0.82) }}>
      {!black ? (
        <>
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 50% at 50% 50%, ${mix("#ffffff", GLOW, 0.45)}, ${GLOW} 80%)` }} />
          <div style={{ position: "absolute", top: 820, left: 60, right: 60, display: "flex", justifyContent: "center", opacity: interpolate(f, [10, 20], [0, 1], clamp) }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 104, color: "#01261e", textAlign: "center", lineHeight: 1.1 }}>Stay tuned<br />for the cure.</div>
          </div>
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------- frame 9: the logo as a wall-mounted neon sign ----------
const Word: React.FC<{ text: string; color: string; on: number; size: number }> = ({ text, color, on, size }) => {
  const lit = on > 0.05;
  const base: React.CSSProperties = { fontFamily: TUBE, fontSize: size, lineHeight: 1, whiteSpace: "nowrap", letterSpacing: size * 0.04 };
  return (
    <div style={{ position: "relative" }}>
      <div style={{ ...base, position: "absolute", inset: 0, color, filter: "blur(14px)", opacity: lit ? 0.95 * Math.min(1, on) : 0 }}>{text}</div>
      <div style={{ ...base, position: "relative", color: lit ? mix("#ffffff", color, 0.3) : mix("#2a2a30", color, 0.2), WebkitTextStroke: lit ? `2px ${mix("#ffffff", color, 0.65)}` : `2px ${mix("#1a1a20", color, 0.25)}`, textShadow: lit ? `0 0 1px #fff, 0 0 3px ${color}, 0 0 8px ${color}` : "0 3px 3px rgba(0,0,0,0.5)", opacity: lit ? 0.4 + 0.6 * Math.min(1, on) : 1 }}>{text}</div>
    </div>
  );
};

const LogoScene: React.FC = () => {
  const f = useCurrentFrame();
  const seq = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.8, 0.25, 0.25, 0.9, 0.9, 0.35, 0.35, 0.35, 1];
  const on = f < seq.length ? seq[f] : 1;
  const orders = interpolate(f, [2, 12], [0, 1], clamp);
  const soon = f < 50 ? 0 : f < 52 ? 0.8 : f < 54 ? 0.3 : interpolate(f, [54, 57], [0.7, 1], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Img src={tex("painted_plaster_wall")} style={{ position: "absolute", left: -420, top: 0, width: 1920, height: 1920, objectFit: "cover", filter: "brightness(0.16) saturate(0.4)" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 22% at 50% 50%, ${BRAND.violet}88, ${BRAND.mint}22 55%, transparent 80%)`, mixBlendMode: "screen", opacity: on }} />
      <div style={{ position: "absolute", top: 330, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: orders }}>
        <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 104, color: "#ffffff", textShadow: `0 0 18px ${GLOW}88` }}>Doctor's orders.</div>
      </div>
      <div style={{ position: "absolute", left: 50, top: 590, width: 980, height: 860, borderRadius: 34, background: "linear-gradient(150deg, rgba(255,255,255,0.07), rgba(255,255,255,0.02) 45%, rgba(255,255,255,0.05))", border: "2px solid rgba(255,255,255,0.18)", boxShadow: "0 30px 60px rgba(0,0,0,0.45)" }} />
      {[[86, 626], [994, 626], [86, 1414], [994, 1414]].map(([x, y], i) => (
        <div key={i} style={{ position: "absolute", left: x - 12, top: y - 12, width: 24, height: 24, borderRadius: 12, background: "radial-gradient(circle at 35% 35%, #f4f4f8, #8d8d99 60%, #3b3b44)", boxShadow: "0 3px 5px rgba(0,0,0,0.6)" }} />
      ))}
      <div style={{ position: "absolute", top: 660, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
        <BrandMark height={300} on={on} glowK={0.6} />
        <div style={{ position: "relative", width: 900, height: 150 }}>
          <BrandWordmark width={900} neon={on} stack={on >= 0.8 ? 1 : 0} the={on >= 0.8 ? 1 : 0} glowK={0.55} />
        </div>
        <div style={{ marginTop: 30 }}>
          <Word text="COMING SOON" color={GLOW} on={soon} size={96} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const S: React.FC<{ r: readonly [number, number]; children: React.ReactNode }> = ({ r, children }) => (
  <Sequence from={r[0]} durationInFrames={r[1] - r[0]}>
    {children}
  </Sequence>
);

export const NeonGlowDoctor: React.FC<GlowDoctorProps> = (p) => (
  <LogoContext.Provider value={{ wordmark: p.logoWordmark, mark: p.logoMark }}>
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <S r={GD.desk}><DeskScene /></S>
      <S r={GD.pad}><PadScene /></S>
      <S r={GD.room}><GreyRoom /></S>
      <S r={GD.pink}><PinkScene /></S>
      <S r={GD.logo}><LogoScene /></S>
      {(p.vo ?? []).map((v, i) => (
        <Sequence key={i} from={v.at} durationInFrames={v.dur + 6}>
          <Audio src={staticFile(v.src)} volume={p.voiceVolume ?? 1} />
        </Sequence>
      ))}
    </AbsoluteFill>
  </LogoContext.Provider>
);
