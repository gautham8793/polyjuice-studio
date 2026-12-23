// The Neon Stack reel 13: "Avengers: Doomsday, guess 5 characters" (client script, AIDA, 18 Dec 2026). 1080x1920 @ 30 fps.
// Follows the client's brand direction (BRAND_DIRECTION.md, 18 Dec 2026), which applies to every Neon Stack reel:
//  - one bold, matte, lightly grained wall per scene (royal blue, slate grey, forest green, terracotta, mustard), cosy and clean,
//  - the hero is always an LED neon sign on a clear acrylic backboard with 4 silver corner screws, centred in the upper half,
//  - crisp, sharp tubes with a white-hot core and vivid colour; only the spill on the wall is soft. Nothing blurs the sign.
// Quiz mechanics from the client's cards: "CHARACTER 0N", three numbered clue rows that slam open on the word, "WHO AM I?",
// a think countdown, a 5-step progress rail. Fast cuts = diagonal wall-colour wipes with a neon edge; signs power on with a
// flicker, dip on every clue word, power off as the next wall wipes in. The end slide drives comments (score roll, comment box
// "1. ___ … 5. ___", "COMMENT ALL 5 NAMES") and its last frame matches the first so the reel loops.
// No names, faces, logos or film images of the characters (copyright): line icons only.
// Voice only (Kokoro am_puck 1.1): no music, no SFX. Timeline follows the voice ids written by make_voice_r13.py.
// v1 (dark HUD cards, before the brand direction arrived) is kept as renders/reel-13-doomsday-quiz-v1-hud.mp4.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { BRAND, clamp } from "./NeonBrand";
import { Acrylic, ActSign, ANTON, back, hex, lerpHex, MONT, N, powerOn, smooth, TEXT_SHADOW, Tube, Wall, WALL } from "./NeonRoom";


type Vo = { id: string; src: string; at: number; dur: number };
export type DoomQuizProps = { logoWordmark: string; logoMark: string; vo?: Vo[]; total?: number; voiceVolume?: number };
export const DOOM_QUIZ_FRAMES = 1538;



type Char = { n: number; color: string; color2: string; wall: string; title: string; clues: [string, string, string] };
const CHARS: Char[] = [
  { n: 1, color: N.yellow, color2: N.warm, wall: WALL.blue, title: "CHARACTER 01", clues: ["ASGARD", "THUNDER", "STORMBREAKER"] },
  { n: 2, color: N.lime, color2: N.yellow, wall: WALL.slate, title: "CHARACTER 02", clues: ["MISCHIEF", "ILLUSIONS", "THOR'S BROTHER"] },
  { n: 3, color: N.red, color2: N.warm, wall: WALL.green, title: "CHARACTER 03", clues: ["MUTANT", "CONTROLS METAL", "PROFESSOR X"] },
  { n: 4, color: N.cyan, color2: N.warm, wall: WALL.terracotta, title: "CHARACTER 04", clues: ["GENIUS", "STRETCHES HIS BODY", "FANTASTIC FOUR"] },
  { n: 5, color: N.lime, color2: N.red, wall: WALL.blue, title: "CHARACTER 05", clues: ["SCIENCE + MAGIC", "METAL MASK", "IRON MAN ACTOR"] },
];
const Q_COLORS = [N.yellow, N.lime, N.red, N.cyan, N.warm];

// ---------- schedule from the voice ids ----------
type Sched = { total: number; at: (id: string) => number; end: (id: string) => number; text: (id: string) => string; starts: number[] };
const LINE_TEXT: Record<string, string> = {
  c1a: "LET'S START EASY", c2a: "NUMBER TWO LOVES CHAOS", c3a: "TWO DOWN!", c4a: "STILL GETTING EVERYTHING RIGHT?", c5a: "FINALLY!",
  c1q: "WHO IS HE?", c2q: "REMEMBER HIS NAME!", c3q: "WHO IS HE?", c4q: "TOO EASY, RIGHT?", c5q: "YOU KNOW THIS ONE!",
};
const LEAD = 6;
const WIPE = 8;
export const doomSchedule = (p: DoomQuizProps): Sched => {
  const vo = p.vo ?? [];
  const get = (id: string) => vo.find((v) => v.id === id);
  const fallback: Record<string, number> = {};
  ["h1", "c1a", "c2a", "c3a", "c4a", "c5a", "e1"].forEach((id, i) => (fallback[id] = 10 + i * 220));
  const at = (id: string) => get(id)?.at ?? fallback[id] ?? fallback[id.slice(0, 2) + "a"] + 40 * (Number(id.slice(-1)) || 4);
  const end = (id: string) => { const v = get(id); return v ? v.at + v.dur : at(id) + 30; };
  const starts = [0, ...["c1a", "c2a", "c3a", "c4a", "c5a", "e1"].map((id) => at(id) - LEAD)];
  return { total: p.total ?? DOOM_QUIZ_FRAMES, at, end, text: (id) => LINE_TEXT[id] ?? "", starts };
};

// ---------- camera ----------
const punch = (f: number, cues: number[], k = 0.03) => cues.reduce((s, c) => (f >= c ? s + k * Math.exp(-(f - c) / 5) : s), 0);
const shake = (f: number, cues: number[], amp = 10) => {
  let x = 0, y = 0;
  for (const c of cues) {
    if (f >= c && f < c + 7) {
      const a = amp * (1 - (f - c) / 7);
      x += (random(`sx${c}${f}`) - 0.5) * 2 * a;
      y += (random(`sy${c}${f}`) - 0.5) * 2 * a;
    }
  }
  return { x, y };
};

// a short dip on each clue word, like the sign reacting
const dip = (f: number, cues: number[]) => cues.reduce((m, c) => (f >= c && f < c + 3 ? Math.min(m, [0.25, 0.6, 1][f - c]) : m), 1);


// the sign group: icon space is centred on (540, 850); placed so the sign sits centred in the upper half
const SIGN_SC = 0.86, SIGN_CY = 640;
const SignStage: React.FC<{ tint: string; children: React.ReactNode; panel?: [number, number, number, number]; bob?: number }> = ({ tint, children, panel = [200, 510, 680, 680], bob = 0 }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "540px 850px", transform: `translateY(${SIGN_CY - 850 + bob}px) scale(${SIGN_SC})` }}>
    <Acrylic x={panel[0]} y={panel[1]} w={panel[2]} h={panel[3]} tint={tint} />
    {children}
  </div>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>{children}</svg>;

// ---------- the five signs ----------
const BOLT = "M 607 565 L 345 905 L 515 905 L 465 1160 L 765 795 L 580 795 Z";
const SignThor: React.FC<{ f: number; c: Char; on: number }> = ({ f, c, on }) => (
  <Svg>
    <Tube d={BOLT} color={c.color} w={15} on={on} />
    {/* a spark that runs along the tube */}
    {on > 0.9 ? <path d={BOLT} fill="none" stroke="#ffffff" strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray="0.05 0.95" strokeDashoffset={-(f % 45) / 45} /> : null}
  </Svg>
);

const HORN_L = "M 470 980 C 400 920 330 800 318 600 C 360 700 420 790 505 860 Z";
const BAND = "M 420 1005 Q 540 1070 660 1005 L 640 955 Q 540 1005 440 955 Z";
const QMARK = (cx: number, cy: number, s: number) => `M ${cx - 40 * s} ${cy - 60 * s} C ${cx - 40 * s} ${cy - 112 * s}, ${cx + 42 * s} ${cy - 112 * s}, ${cx + 42 * s} ${cy - 62 * s} C ${cx + 42 * s} ${cy - 26 * s}, ${cx} ${cy - 22 * s}, ${cx} ${cy + 16 * s} M ${cx} ${cy + 58 * s} L ${cx} ${cy + 59 * s}`;
const mirror = (d: string) => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${1080 - Number(x)} ${y}`);
const SignLoki: React.FC<{ f: number; c: Char; on: number; cues: number[] }> = ({ f, c, on, cues }) => {
  // illusion: two faint copies of the sign drift apart, then snap back into the real one on each clue
  const last = [...cues].reverse().find((q) => f >= q);
  const snap = last === undefined ? 1 : Math.min(1, (f - last) / 14);
  const spread = (36 + 26 * Math.sin(f / 14)) * smooth(snap);
  const set = () => (
    <>
      <Tube d={HORN_L} color={c.color} w={12} on={on} />
      <Tube d={mirror(HORN_L)} color={c.color} w={12} on={on} />
      <Tube d={BAND} color={c.color2} w={10} on={on} />
      <Tube d={QMARK(540, 820, 1.15)} color={c.color2} w={12} on={on} />
    </>
  );
  return (
    <Svg>
      <g transform={`translate(${-spread} 0)`} opacity={0.22 * on}>{set()}</g>
      <g transform={`translate(${spread} 0)`} opacity={0.22 * on}>{set()}</g>
      {set()}
    </Svg>
  );
};

const SignMagneto: React.FC<{ f: number; c: Char; on: number; cues: number[] }> = ({ f, c, on, cues }) => {
  const pull = cues.reduce((s, q) => (f >= q ? s + Math.exp(-(f - q) / 10) : s), 0);
  return (
    <>
      <Svg>
        <Tube d="M 390 600 L 390 850 A 150 150 0 0 0 690 850 L 690 600" color={c.color} w={13} on={on} />
        <Tube d="M 470 600 L 470 850 A 70 70 0 0 0 610 850 L 610 600" color={c.color} w={13} on={on} />
        <Tube d="M 390 600 L 470 600 M 610 600 L 690 600 M 390 680 L 470 680 M 610 680 L 690 680" color={c.color2} w={13} on={on} />
      </Svg>
      {/* steel shards float around the sign, pulled to the poles on every clue */}
      <Svg>
        <defs>
          <linearGradient id="steel0" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f4f6f9" /><stop offset="0.5" stopColor="#9aa1ab" /><stop offset="1" stopColor="#4c525b" /></linearGradient>
          <linearGradient id="steel1" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e2e6eb" /><stop offset="0.6" stopColor="#7f8690" /><stop offset="1" stopColor="#3e434b" /></linearGradient>
        </defs>
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2 + f / 45;
          const r = 380 + 30 * Math.sin(i * 1.7 + f / 20);
          const tx = i % 2 ? 430 : 650, ty = 560;
          const k = Math.min(0.55, pull * 0.45);
          const x = (540 + r * Math.cos(a)) * (1 - k) + tx * k;
          const y = (850 + r * Math.sin(a) * 0.9) * (1 - k) + ty * k;
          const s = 16 + random(`ms${i}`) * 14;
          return (
            <g key={i} transform={`rotate(${f * 2.5 + i * 40} ${x} ${y})`}>
              <ellipse cx={x + 6} cy={y + 14} rx={s * 0.8} ry={s * 0.3} fill="rgba(0,0,0,0.3)" />
              <polygon points={`${x},${y - s} ${x + s * 0.8},${y - s * 0.1} ${x + s * 0.1},${y + s * 0.7} ${x - s * 0.7},${y + s * 0.1}`} fill={`url(#steel${i % 2})`} stroke="#eef1f5" strokeWidth={1.5} />
            </g>
          );
        })}
      </Svg>
    </>
  );
};

const SignFantastic: React.FC<{ f: number; c: Char; on: number; cues: number[] }> = ({ f, c, on, cues }) => {
  const last = [...cues].reverse().find((q) => f >= q);
  const t = last === undefined ? 1 : (f - last) / 18;
  const stretch = last === undefined ? 0 : Math.exp(-t * 2.2) * Math.cos(t * 9) * 0.3; // elastic overshoot
  const lam = 160 * (1 + stretch);
  const amp = 140 * (1 - stretch * 0.8);
  const pts: string[] = [];
  for (let x = 300; x <= 780; x += 6) pts.push(`${x === 300 ? "M" : "L"} ${540 + (x - 540) * (1 + stretch * 0.35)} ${850 + amp * Math.sin(((x - 300) / lam) * Math.PI * 2 + f / 8)}`);
  return (
    <Svg>
      {[[300, 620], [780, 620], [300, 1080], [780, 1080]].map(([x, y], i) => (
        <Tube key={i} d={`M ${x - 22} ${y} A 22 22 0 1 0 ${x + 22} ${y} A 22 22 0 1 0 ${x - 22} ${y} M ${x - 40} ${y} L ${x - 26} ${y} M ${x + 26} ${y} L ${x + 40} ${y}`} color={c.color2} w={6} on={on} />
      ))}
      <Tube d={pts.join(" ")} color={c.color} w={14} on={on} />
    </Svg>
  );
};

const SignDoom: React.FC<{ f: number; c: Char; on: number; color: string }> = ({ f, on, color, c }) => {
  const rot = f * 1.2;
  const hexagon = Array.from({ length: 6 }).map((_, i) => { const a = (i / 6) * Math.PI * 2 - Math.PI / 2; return `${i ? "L" : "M"} ${540 + 262 * Math.cos(a)} ${850 + 262 * Math.sin(a)}`; }).join(" ") + " Z";
  return (
    <Svg>
      {/* magic: rune ring (a second neon colour) */}
      <g transform={`rotate(${-rot * 0.4} 540 850)`}>
        <Tube d="M 245 850 A 295 295 0 1 0 835 850 A 295 295 0 1 0 245 850" color={c.color2} w={7} on={on} />
        <Tube d={hexagon} color={c.color2} w={5} on={on} o={0.85} />
      </g>
      {/* science: atom */}
      <g transform={`rotate(${rot} 540 850)`}>
        {[0, 60, 120].map((a) => (
          <g key={a} transform={`rotate(${a} 540 850)`}>
            <Tube d="M 320 850 A 220 82 0 1 0 760 850 A 220 82 0 1 0 320 850" color={color} w={10} on={on} />
          </g>
        ))}
      </g>
      <Tube d="M 516 850 A 24 24 0 1 0 564 850 A 24 24 0 1 0 516 850" color={color} w={12} on={on} fill={on > 0.5 ? "#FFFDF4" : "none"} />
    </Svg>
  );
};

// ---------- one clue row: empty slot, then slams open on the word ----------
const ClueRow: React.FC<{ f: number; cue: number; i: number; text: string; color: string; y: number }> = ({ f, cue, i, text, color, y }) => {
  const t = (f - cue) / 7;
  const on = f >= cue;
  const slide = on ? 1 - back(t) : 0;
  const flash = on ? Math.max(0, 1 - (f - cue) / 8) : 0;
  const chars = on ? Math.min(text.length, Math.floor((f - cue) * 2.2) + 1) : 0;
  const from = i % 2 ? -1 : 1;
  return (
    <div style={{ position: "absolute", left: 120, top: y, width: 840, height: 82, transform: `translateX(${from * slide * 900}px)` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 16, border: `3px ${on ? "solid" : "dashed"} ${on ? color : "rgba(255,255,255,0.35)"}`, background: on ? "rgba(8,9,14,0.72)" : "rgba(8,9,14,0.32)", boxShadow: on ? `0 8px 22px rgba(0,0,0,0.35), 0 0 ${10 + 24 * flash}px ${color}${hex(0.35 + 0.4 * flash)}` : "none" }} />
      <div style={{ position: "absolute", left: 36, top: 0, height: 82, display: "flex", alignItems: "center", fontFamily: ANTON, fontSize: 42, color: on ? color : "rgba(255,255,255,0.55)" }}>{`0${i + 1}`}</div>
      <div style={{ position: "absolute", left: 112, top: 20, width: 3, height: 42, background: on ? color : "rgba(255,255,255,0.35)" }} />
      <div style={{ position: "absolute", left: 120, right: 20, top: 0, height: 82, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ANTON, fontSize: 52, letterSpacing: 1, color: "#fff" }}>
        {on ? text.slice(0, chars) : <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 40, letterSpacing: 10 }}>? ? ?</span>}
      </div>
      {flash > 0 ? <div style={{ position: "absolute", inset: 0, borderRadius: 16, background: "#fff", opacity: flash * 0.5 }} /> : null}
    </div>
  );
};

const Progress: React.FC<{ cur: number; f: number }> = ({ cur, f }) => (
  <div style={{ position: "absolute", top: 1784, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 14 }}>
    {CHARS.map((ch, i) => {
      const done = i < cur, now = i === cur;
      return (
        <React.Fragment key={i}>
          <div style={{ width: now ? 92 : 64, height: 54, borderRadius: 12, border: `3px solid ${done || now ? ch.color : "rgba(255,255,255,0.3)"}`, background: "rgba(8,9,14,0.6)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ANTON, fontSize: 28, color: done || now ? "#fff" : "rgba(255,255,255,0.5)", boxShadow: now ? `0 0 ${12 + 6 * Math.sin(f / 6)}px ${ch.color}` : "none" }}>
            {done ? <svg width={26} height={26}><path d="M 4 14 L 10 20 L 22 6" fill="none" stroke={ch.color} strokeWidth={4} strokeLinecap="round" /></svg> : `0${i + 1}`}
          </div>
          {i < 4 ? <div style={{ width: 20, height: 3, background: i < cur ? CHARS[i].color : "rgba(255,255,255,0.25)" }} /> : null}
        </React.Fragment>
      );
    })}
  </div>
);


const TopBar: React.FC<{ logo: string; color: string }> = ({ logo, color }) => (
  <>
    <div style={{ position: "absolute", top: 58, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ padding: "14px 30px", borderRadius: 40, background: "rgba(6,7,11,0.72)", boxShadow: "0 6px 18px rgba(0,0,0,0.3)" }}>
        <Img src={staticFile(logo)} style={{ width: 270, height: 45, display: "block" }} />
      </div>
    </div>
    <div style={{ position: "absolute", top: 160, left: 0, right: 0, textAlign: "center", fontFamily: MONT, fontWeight: 900, fontSize: 36, letterSpacing: 4, color: "#fff", textShadow: TEXT_SHADOW }}>
      DOOMSDAY <span style={{ color, margin: "0 12px" }}>/</span> FAN QUIZ
    </div>
  </>
);

// the next scene wipes in diagonally over the previous one, with a crisp neon edge in its own colour
const Wipe: React.FC<{ f: number; color: string; children: React.ReactNode }> = ({ f, color, children }) => {
  const t = smooth(Math.min(1, f / WIPE));
  const x = 130 - 170 * t; // % of width
  const done = f >= WIPE;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: done ? undefined : `polygon(${x + 22}% 0, 140% 0, 140% 100%, ${x}% 100%)` }}>{children}</AbsoluteFill>
      {!done ? (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <line x1={(x / 100) * 1080} y1={1920} x2={((x + 22) / 100) * 1080} y2={0} stroke={color} strokeWidth={22} opacity={0.35} />
          <line x1={(x / 100) * 1080} y1={1920} x2={((x + 22) / 100) * 1080} y2={0} stroke={color} strokeWidth={9} />
          <line x1={(x / 100) * 1080} y1={1920} x2={((x + 22) / 100) * 1080} y2={0} stroke="#FFFDF4" strokeWidth={3} />
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------- one character round ----------
const Round: React.FC<{ c: Char; s: Sched; start: number; len: number; logo: string }> = ({ c, s, start, len, logo }) => {
  const f = useCurrentFrame();
  const k = `c${c.n}`;
  const cues = [1, 2, 3].map((i) => s.at(`${k}c${i}`) - start);
  const q = s.at(`${k}q`) - start;
  const qEnd = s.end(`${k}q`) - start;
  const offAt = len - WIPE; // the next wall wipes in from here: power off
  const on = powerOn(f, 3) * dip(f, cues) * (f >= offAt ? Math.max(0, 1 - (f - offAt) / 4) : 1);
  const thinkLen = offAt - qEnd;
  const step = Math.max(8, Math.floor(thinkLen / 3));
  const tc = f - qEnd;
  const count = tc >= 0 && tc < step * 3 ? 3 - Math.floor(tc / step) : 0;
  const timer = tc >= 0 ? Math.max(0, 1 - tc / (step * 3)) : 1;
  const zoom = 1 + 0.04 * (f / len) + punch(f, [...cues, q]);
  const sh = shake(f, cues, c.n === 5 ? 14 : 8);
  // Doom: the atom glows red first and turns lime by the last clue
  const atom = c.n === 5 ? lerpHex(N.red, N.lime, smooth(interpolate(f, [cues[0], cues[2] + 10], [0, 1], clamp))) : c.color;
  const glow = c.n === 5 ? atom : c.color;
  const qOn = f >= q;
  const qs = qOn ? 1 + 0.5 * Math.max(0, 1 - back((f - q) / 7)) : 1;
  const kicker = s.text(`${k}a`);
  const kAt = s.at(`${k}a`) - start;
  const kc = f >= kAt ? Math.min(kicker.length, Math.floor((f - kAt) * 1.6) + 1) : 0;
  const tIn = (f - WIPE + 2) / 7;
  return (
    <Wipe f={f} color={c.color}>
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Wall color={c.wall} glow={glow} on={on} />
        <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px) scale(${zoom})`, transformOrigin: "50% 40%" }}>
          <TopBar logo={logo} color={c.color} />
          <SignStage tint={glow} bob={Math.sin(f / 22) * 4}>
            {c.n === 1 ? <SignThor f={f} c={c} on={on} /> : null}
            {c.n === 2 ? <SignLoki f={f} c={c} on={on} cues={cues} /> : null}
            {c.n === 3 ? <SignMagneto f={f} c={c} on={on} cues={cues} /> : null}
            {c.n === 4 ? <SignFantastic f={f} c={c} on={on} cues={cues} /> : null}
            {c.n === 5 ? <SignDoom f={f} c={c} on={on} color={atom} /> : null}
          </SignStage>
          <div style={{ position: "absolute", top: 960, left: 0, right: 0, textAlign: "center", fontFamily: ANTON, fontSize: 118, lineHeight: 1.05, color: "#fff", textShadow: TEXT_SHADOW, transform: `scale(${tIn > 0 ? 1 + 0.35 * Math.max(0, 1 - back(tIn)) : 1.35})`, opacity: tIn > 0 ? 1 : 0 }}>{c.title}</div>
          <div style={{ position: "absolute", top: 1100, left: 60, right: 60, textAlign: "center", fontFamily: MONT, fontWeight: 900, fontSize: 36, letterSpacing: 2, color: c.color, textShadow: TEXT_SHADOW, minHeight: 44 }}>{kicker.slice(0, kc)}</div>
          {c.clues.map((t, i) => <ClueRow key={i} f={f} cue={cues[i]} i={i} text={t} color={c.n === 5 ? atom : c.color} y={1176 + i * 100} />)}
          <div style={{ position: "absolute", top: 1490, left: 0, right: 0, textAlign: "center", fontFamily: MONT, fontWeight: 900, fontSize: 66, letterSpacing: 2, color: qOn ? "#fff" : "rgba(255,255,255,0.4)", textShadow: TEXT_SHADOW, transform: `scale(${qs})` }}>
            {qOn ? s.text(`${k}q`) : "WHO AM I?"}
          </div>
          <div style={{ position: "absolute", top: 1592, left: 540 - 170 * timer, width: 340 * timer, height: 6, borderRadius: 3, background: c.color, boxShadow: `0 0 10px ${c.color}` }} />
          <div style={{ position: "absolute", top: 1616, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 18, fontFamily: MONT, fontWeight: 900, fontSize: 30, letterSpacing: 4, color: "#ffffffdd", textShadow: TEXT_SHADOW }}>
            {count > 0 ? (
              <>
                LOCK YOUR ANSWER
                <span style={{ fontFamily: ANTON, fontSize: 84, lineHeight: 1, letterSpacing: 0, color: c.color, display: "inline-block", transform: `scale(${1 + 0.5 * Math.max(0, 1 - (tc % step) / 6)})` }}>{count}</span>
              </>
            ) : "GUESS THE CHARACTER"}
          </div>
        </AbsoluteFill>
        <Progress cur={c.n - 1} f={f} />
      </AbsoluteFill>
    </Wipe>
  );
};

// ---------- hook + end share one sign: five "?" in five colours on acrylic (so the end loops into the start) ----------
const QSign: React.FC<{ f: number; on: (i: number) => number; pop?: (i: number) => number }> = ({ f, on, pop = () => 0 }) => (
  <SignStage tint={N.warm} panel={[150, 650, 780, 400]} bob={Math.sin(f / 22) * 4}>
    <Svg>
      {Q_COLORS.map((col, i) => {
        const cx = 540 + (i - 2) * 140, cy = 865;
        const p = pop(i);
        return (
          <g key={i} transform={`translate(${cx} ${cy}) scale(${1 + 0.25 * p}) translate(${-cx} ${-cy})`}>
            <Tube d={QMARK(cx, cy, 1.05)} color={col} w={16} on={on(i)} />
          </g>
        );
      })}
    </Svg>
  </SignStage>
);

const HookScene: React.FC<{ s: Sched; len: number; logo: string }> = ({ s, len, logo }) => {
  const f = useCurrentFrame();
  const h1 = s.at("h1"), h2 = s.at("h2"), h3 = s.at("h3");
  const zoom = 1 + 0.06 * (f / len) + punch(f, [h1, h2, h3], 0.04);
  const sh = shake(f, [h1, h3], 10);
  const big = (d: number) => { const t = (f - d) / 7; return t > 0 ? 1 + 0.6 * Math.max(0, 1 - back(t)) : 0; };
  const offAt = len - WIPE;
  const off = f >= offAt ? Math.max(0, 1 - (f - offAt) / 4) : 1;
  const qPop = (i: number) => { const t = f - (h2 + i * 4); return t >= 0 && t < 8 ? 1 - t / 8 : 0; };
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Wall color={WALL.mustard} glow={N.warm} on={0.8 * off} />
      <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px) scale(${zoom})`, transformOrigin: "50% 40%" }}>
        <TopBar logo={logo} color={N.warm} />
        <QSign f={f} on={() => off} pop={qPop} />
        <div style={{ position: "absolute", top: 940, left: 0, right: 0, textAlign: "center", fontFamily: ANTON, fontSize: 190, lineHeight: 1.05, color: "#fff", textShadow: TEXT_SHADOW, transform: `scale(${big(h1) || 1})`, opacity: f >= h1 ? 1 : 0 }}>GUESS ALL 5</div>
        <div style={{ position: "absolute", top: 1160, left: 0, right: 0, textAlign: "center", fontFamily: MONT, fontWeight: 900, fontSize: 42, letterSpacing: 6, color: N.warm, textShadow: TEXT_SHADOW, opacity: f >= h1 + 4 ? 1 : 0 }}>MARVEL FAN CHALLENGE</div>
        <div style={{ position: "absolute", top: 1290, left: 0, right: 0, textAlign: "center", fontFamily: ANTON, fontSize: 96, lineHeight: 1.1, color: "#fff", textShadow: TEXT_SHADOW, transform: `scale(${big(h2) || 1})`, opacity: f >= h2 ? 1 : 0 }}>
          5 CHARACTERS · <span style={{ color: N.yellow }}>15 CLUES</span>
        </div>
        <div style={{ position: "absolute", top: 1430, left: 0, right: 0, textAlign: "center", fontFamily: MONT, fontWeight: 900, fontSize: 62, color: "#fff", textShadow: TEXT_SHADOW, transform: `scale(${big(h3) || 1})`, opacity: f >= h3 ? 1 : 0 }}>
          CAN YOU SCORE <span style={{ fontFamily: ANTON, fontSize: 92, color: N.lime }}>5/5?</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};


const EndScene: React.FC<{ s: Sched; start: number; len: number; logo: string }> = ({ s, start, len, logo }) => {
  const f = useCurrentFrame();
  const e = (id: string) => s.at(id) - start;
  const e1 = e("e1"), e2 = e("e2"), e3 = e("e3"), e4 = e("e4"), e5 = e("e5");
  const actsOn = f >= e5 - 4;
  const lowerOut = actsOn ? Math.max(0, 1 - (f - (e5 - 4)) / 4) : 1;
  const loopT = smooth(interpolate(f, [len - 22, len - 6], [0, 1], clamp)); // back to the hook's first frame
  const keep = 1 - loopT;
  const zoom = 1 + punch(f, [e1, e2, e3, e4], 0.03) * keep;
  const big = (d: number) => { const t = (f - d) / 7; return t > 0 ? 1 + 0.5 * Math.max(0, 1 - back(t)) : 0; };
  const strike = interpolate(f, [e2 + 18, e2 + 26], [0, 1], clamp);
  const typedN = Math.max(0, Math.floor((f - e3) / 4));
  const arrowY = Math.abs(Math.sin(f / 6)) * -18;
  const qPop = (i: number) => { const t = f - (e1 + 4 + i * 4); return t >= 0 && t < 8 ? 1 - t / 8 : 0; };
  const slot = f < e2 ? "score" : f < e3 - 2 ? "strike" : "box";
  return (
    <Wipe f={f} color={N.warm}>
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Wall color={WALL.mustard} glow={N.warm} on={0.8} />
        <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "50% 40%" }}>
          <TopBar logo={logo} color={N.warm} />
          <QSign f={f} on={(i) => powerOn(f, 3 + i * 2)} pop={qPop} />
          <div style={{ opacity: keep }}>
            <div style={{ position: "absolute", top: 950, left: 0, right: 0, textAlign: "center", fontFamily: ANTON, fontSize: 140, lineHeight: 1.05, color: "#fff", textShadow: TEXT_SHADOW, transform: `scale(${big(e1) || 1})`, opacity: f >= e1 ? 1 : 0 }}>WHO ARE THEY?</div>
            <div style={{ opacity: lowerOut }}>
            {slot === "score" ? (
              <div style={{ position: "absolute", top: 1120, left: 0, right: 0, textAlign: "center", opacity: f >= e1 + 4 ? 1 : 0, transform: `scale(${big(e1 + 4) || 1})` }}>
                <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 40, letterSpacing: 6, color: N.warm, textShadow: TEXT_SHADOW }}>YOUR SCORE</div>
                <div style={{ fontFamily: ANTON, fontSize: 220, lineHeight: 1.05, color: "#fff", textShadow: TEXT_SHADOW }}>
                  <span style={{ color: N.lime }}>{f >= e1 + 4 && f < e1 + 28 ? `${Math.floor((f - e1 - 4) / 2) % 6}` : "?"}</span>/5
                </div>
              </div>
            ) : null}
            {slot === "strike" ? (
              <div style={{ position: "absolute", top: 1170, left: 60, right: 60, textAlign: "center", fontFamily: ANTON, fontSize: 104, lineHeight: 1.1, color: "#fff", textShadow: TEXT_SHADOW, transform: `scale(${big(e2) || 1})` }}>
                DON'T JUST COMMENT YOUR{" "}
                <span style={{ position: "relative", color: N.red }}>
                  SCORE
                  <span style={{ position: "absolute", left: -8, top: "50%", width: `${strike * 112}%`, height: 12, background: "#fff", borderRadius: 6, boxShadow: "0 3px 8px rgba(0,0,0,0.4)" }} />
                </span>
              </div>
            ) : null}
            {slot === "box" ? (
              <div style={{ position: "absolute", top: 1120, left: 150, width: 780, height: 370, borderRadius: 30, background: "rgba(8,9,14,0.78)", border: "3px solid rgba(255,255,255,0.5)", boxShadow: "0 14px 30px rgba(0,0,0,0.35)", transform: `translateY(${(1 - Math.min(1, Math.max(0, (f - e3 + 2) / 7))) * 50}px)` }}>
                <div style={{ position: "absolute", top: 22, left: 30, display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ width: 46, height: 46, borderRadius: 23, background: `linear-gradient(135deg, ${BRAND.violet}, ${BRAND.mint})` }} />
                  <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 28, color: "#ffffffcc" }}>Add a comment...</div>
                </div>
                <div style={{ position: "absolute", top: 84, left: 56, fontFamily: MONT, fontWeight: 900, fontSize: 40, lineHeight: 1.4, color: "#fff" }}>
                  {Q_COLORS.map((col, i) => (
                    <div key={i} style={{ opacity: i < typedN ? 1 : 0.15 }}><span style={{ color: col }}>{i + 1}.</span> ____________</div>
                  ))}
                </div>
              </div>
            ) : null}
            <div style={{ position: "absolute", top: 1510, left: 0, right: 0, textAlign: "center", fontFamily: ANTON, fontSize: 100, color: "#fff", textShadow: TEXT_SHADOW, opacity: f >= e3 ? 1 : 0, transform: `scale(${big(e3) || 1})` }}>COMMENT ALL 5 NAMES</div>
            <div style={{ position: "absolute", top: 1638, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 20, opacity: f >= e4 ? 1 : 0, transform: `scale(${big(e4) || 1})` }}>
              <svg width={54} height={60} viewBox="0 0 70 70" style={{ transform: `translateY(${arrowY}px)` }}><path d="M 35 6 L 35 56 M 14 36 L 35 58 L 56 36" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></svg>
              <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 40, letterSpacing: 1, color: N.warm, textShadow: TEXT_SHADOW }}>KNOW JUST ONE? COMMENT IT TOO</div>
              <svg width={54} height={60} viewBox="0 0 70 70" style={{ transform: `translateY(${arrowY}px)` }}><path d="M 35 6 L 35 56 M 14 36 L 35 58 L 56 36" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
            <div style={{ position: "absolute", top: 1730, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: f >= e4 + 22 ? 1 : 0 }}>
              <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 32, letterSpacing: 3, color: "#fff", padding: "10px 22px", background: N.red, borderRadius: 10, transform: `rotate(-3deg) scale(${f >= e4 + 22 ? 1 + 0.4 * Math.max(0, 1 - (f - e4 - 22) / 6) : 1})`, boxShadow: "0 8px 18px rgba(0,0,0,0.35)" }}>NO GOOGLE. NO CHEATING.</div>
            </div>
            </div>
            {actsOn ? <ActSign f={f} at={e5} /> : null}
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </Wipe>
  );
};

const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.05, mixBlendMode: "overlay", pointerEvents: "none" }}>
      <filter id={`dq${f % 5}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 5} /><feColorMatrix type="saturate" values="0" /></filter>
      <rect width="100%" height="100%" filter={`url(#dq${f % 5})`} />
    </svg>
  );
};

export const NeonDoomQuiz: React.FC<DoomQuizProps> = (p) => {
  const s = doomSchedule(p);
  const st = s.starts; // [hook, c1..c5, end]
  const end = (i: number) => (i + 1 < st.length ? st[i + 1] : s.total);
  // every scene after the hook starts WIPE frames early and wipes in over the one before
  const from = (i: number) => (i === 0 ? 0 : st[i] - WIPE);
  const len = (i: number) => end(i) - from(i);
  return (
    <AbsoluteFill style={{ backgroundColor: WALL.mustard }}>
      <Sequence from={0} durationInFrames={len(0)}><HookScene s={s} len={len(0)} logo={p.logoWordmark} /></Sequence>
      {CHARS.map((c, i) => (
        <Sequence key={c.n} from={from(i + 1)} durationInFrames={len(i + 1)}>
          <Round c={c} s={s} start={from(i + 1)} len={len(i + 1)} logo={p.logoWordmark} />
        </Sequence>
      ))}
      <Sequence from={from(6)} durationInFrames={len(6)}><EndScene s={s} start={from(6)} len={len(6)} logo={p.logoWordmark} /></Sequence>
      <Grain />
      {(p.vo ?? []).map((v, i) => (
        <Sequence key={i} from={v.at} durationInFrames={v.dur + 6}>
          <Audio src={staticFile(v.src)} volume={p.voiceVolume ?? 1} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
