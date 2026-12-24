// The Neon Stack, Reel 3: "Name the show from one neon line" (1080x1920 @ 30 fps; length set by the voice-over).
// Five famous TV lines as neon quote signs, each on its own staged set drawn in code (frosted stone wall,
// café couch, chemistry flasks, atom model, office desk). No show clips, stills, character images or theme
// music (plan's legal note): the line is text only. Each sign swaps colour (E4) and flickers on (E1), a
// think ring runs, then the show's name types out in ice blue. Pull-back: all five signs on one wall,
// "Which one goes on your wall?", then the premium end slide. Voice + music, no SFX.
// v2: each sign can sit over a blurred, colour-graded photo of the show's real filming location (CC
// licensed, not a still from the show) with a location label on the answer, and each sign gets its own
// mood-matched copyright-free track that crossfades in over the quiz bed.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, BrickWall, clamp, flickerOn, Haze, LogoContext, mix, NEON, NeonText, pulse, SANS, TUBE } from "./NeonBrand";
import { BonusQuestion, BrandBug, Finish, outroPlan, PauseRing, PremiumEnd, TypeNeon, TypeWrap } from "./NeonParts";
import type { BonusQ, BonusT, BonusVo } from "./NeonParts";
import { ShowElements, type ShowIconSet } from "./NeonShowIcons";
import { ShapedSign, ShowRoom, SIGN_H, SIGN_W, type RoomTheme, type SignSpec } from "./NeonShowRoom";

type Cue = { src: string; dur: number };
export type QuoteSet = "frost" | "couch" | "lab" | "atom" | "office";

export type NeonQuote = {
  line: string; // sign text, "|" breaks lines: "WINTER IS|COMING"
  show: string; // answer
  color: string; // tube colour
  glow?: string; // glow colour (defaults to color)
  set: QuoteSet; // code-drawn set, used when there is no photo
  photo?: string; // filming-location photo (CC), shown blurred behind the sign
  photoPos?: string;
  place?: string; // location label, shown with the answer
  music?: string; // mood-matched track for this sign (plays instead of the quiz bed)
  icons?: ShowIconSet; // the show's iconic props as neon line art (hints while the viewer thinks)
  logo?: string; // the show's own logo (public-domain text logo from Commons, white on-dark version)
  logoAspect?: number; // width / height of the logo
  logoCard?: boolean; // show the logo in its original colours on a small white card (logos that can't go on dark)
  room?: RoomTheme; // v3: illustrated room (textured wall, string lights, props) instead of the set / photo
  sign?: SignSpec; // v3: shaped sign (slate banner, acrylic bubble, rusty plate, comic burst, clipboard)
  hint?: string; // v3: clue shown (and voiced) while the viewer thinks
};

export type NeonQuoteReelProps = {
  hookSign: string; // "NAME ALL 5|SHOWS"
  hookSub: string; // "Pause if you need more time"
  thinkHint: string; // "NAME THE SHOW"
  quotes: NeonQuote[]; // 5
  wallTitle: string; // "WHICH ONE GOES|ON YOUR WALL?"
  wallSub: string; // "We make any quote in neon. DM us."
  endKicker: string;
  endBig: string;
  endAsk: string[];
  tagline: string;
  handle: string;
  logoWordmark: string;
  logoMark: string;
  music: string;
  musicVolume?: number;
  musicSeconds?: number;
  quoteMusicVolume?: number;
  vo?: { hook: Cue[]; q: Cue[]; a: Cue[]; hint?: Cue[]; wall: Cue; end: Cue[]; bonus?: BonusVo; endCta?: Cue & { marks?: number[] }; endQ?: Cue };
  bonus?: BonusQ;
  actLabels?: string[];
  neonEnd?: boolean; // neon Save / Share / Follow end slide (with or without the bonus scene)
  noReveal?: boolean; // v3: never show the answers; they go in a pinned comment later
  commentChip?: string; // v3: chip after each think ring, "ANSWER IN THE COMMENTS"
  hookRoom?: { theme: RoomTheme; sign: SignSpec };
  wallRoom?: RoomTheme;
  noWall?: boolean; // skip the "which one goes on your wall" scene
  voiceVolume?: number;
};

type QT = { start: number; len: number; sign: number; think: number; ans: number; swap: number; hintAt: number };
type QSched = {
  hook: { len: number; h1: number; sub: number; subSpeed: number };
  quotes: QT[];
  wall: { start: number; len: number };
  bonus?: { start: number; T: BonusT };
  end: { start: number; len: number; ask: number; tag: number; acts?: number[] };
  total: number;
  cues: { src: string; at: number; dur: number }[];
};

const GAP = 7;
const THINK = 50;

export const quoteSchedule = (p: NeonQuoteReelProps): QSched => {
  const vo = p.vo;
  const cues: QSched["cues"] = [];
  const say = (c: Cue | undefined, at: number) => {
    if (c && c.src) cues.push({ src: c.src, at, dur: c.dur });
    return at + (c?.dur ?? 0);
  };
  const h1 = 8;
  let t = say(vo?.hook[0], h1);
  const sub = vo ? t + GAP : 40;
  const subDur = vo?.hook[1]?.dur ?? 50;
  t = say(vo?.hook[1], sub);
  let at = Math.max(t + 14, sub + 50);
  const hookLen = at;
  const quotes: QT[] = p.quotes.map((_, i) => {
    const start = at;
    const sign = 6;
    const qEnd = vo ? say(vo.q[i], start + 12) - start : 40;
    if (p.noReveal) {
      // line, then the clue, then the think ring, then "answer in the comments"
      const hintAt = qEnd + 8;
      const hEnd = vo?.hint?.[i] ? say(vo.hint[i], start + hintAt) - start : hintAt + 40;
      const think = hEnd + 4;
      const ans = think + THINK;
      const swap = ans + 34;
      const len = swap + 8;
      at += len;
      return { start, len, sign, think, ans, swap, hintAt };
    }
    const think = qEnd + 6;
    const ans = think + THINK;
    const aEnd = vo ? say(vo.a[i], start + ans + 2) - start : ans + 30;
    const swap = Math.max(aEnd + 22, ans + 40);
    const len = swap + 8;
    at += len;
    return { start, len, sign, think, ans, swap, hintAt: think };
  });
  const wStart = at;
  const wEnd = p.noWall ? 0 : say(vo?.wall, wStart + 18) - wStart;
  const wLen = p.noWall ? 0 : Math.max(wEnd + 24, 110);
  at += wLen;
  const OV: Record<string, (Cue & { marks?: number[] }) | undefined> = { bq: vo?.bonus?.q, bo: vo?.bonus?.o, bc: vo?.bonus?.c, cta: vo?.endCta, eq: vo?.endQ, tag: vo?.end?.[1] };
  const O = p.neonEnd || p.bonus ? outroPlan(p.bonus, (k) => OV[k], at, "tag") : undefined;
  O?.cues.forEach((c) => cues.push(c));
  const eStart = O ? O.endStart : at;
  const ask = 12;
  let tag: number;
  let eLen: number;
  if (O) {
    tag = O.end.tag;
    eLen = O.end.len;
  } else {
    const e = vo?.end ?? [];
    let et = say(e[0], eStart + 10) - eStart;
    tag = vo ? Math.max(et + GAP + 4, ask + 40) : 100;
    et = say(e[1], eStart + tag) - eStart;
    eLen = Math.max(et + 40, 150);
  }
  return {
    hook: { len: hookLen, h1, sub, subSpeed: Math.max(0.8, Array.from(p.hookSub).length / Math.max(12, subDur * 0.85)) },
    quotes,
    wall: { start: wStart, len: wLen },
    bonus: O?.bonus,
    end: { start: eStart, len: eLen, ask, tag, acts: O?.end.acts },
    total: eStart + eLen,
    cues,
  };
};

export const NEON_QUOTE_FRAMES = 1400;
const SWAP = [NEON.pink, NEON.blue, NEON.lime, BRAND.violet, BRAND.mint];

// ---------- the product: a neon quote sign on clear acrylic ----------

export const QuoteSign: React.FC<{ text: string; color: string; glow?: string; on: number; width: number; size?: number; f: number; cable?: boolean }> = ({ text, color, glow, on, width, size, f, cable = true }) => {
  const lines = text.split("|");
  const longest = Math.max(...lines.map((l) => l.length));
  const fs = size ?? Math.min(150, Math.floor((width * 1.55) / Math.max(4, longest)));
  const g = glow ?? color;
  const k = on >= 1 ? pulse(f, 46, 0.12) : on;
  const screw = (x: string, y: string) => (
    <div key={x + y} style={{ position: "absolute", left: x, top: y, width: 18, height: 18, marginLeft: -9, marginTop: -9, borderRadius: 9, background: "radial-gradient(circle at 35% 35%, #f4f4f8, #8d8d99 60%, #3b3b44)", boxShadow: "0 2px 4px rgba(0,0,0,0.6)" }} />
  );
  return (
    <div style={{ position: "relative", width, padding: `${fs * 0.32}px ${fs * 0.3}px`, borderRadius: 26 }}>
      {/* acrylic backing */}
      <div style={{ position: "absolute", inset: 0, borderRadius: 26, background: "linear-gradient(150deg, rgba(255,255,255,0.07), rgba(255,255,255,0.02) 40%, rgba(255,255,255,0.05))", border: "1.5px solid rgba(255,255,255,0.16)", boxShadow: `0 30px 60px rgba(0,0,0,0.45), inset 0 0 40px ${g}${on > 0.5 ? "22" : "00"}` }} />
      {screw("5%", "10%")}
      {screw("95%", "10%")}
      {screw("5%", "90%")}
      {screw("95%", "90%")}
      {cable ? (
        <svg width={260} height={700} style={{ position: "absolute", right: 40, top: "100%", overflow: "visible" }}>
          <path d="M 200 0 C 200 120, 120 160, 150 320 S 230 560, 180 700" fill="none" stroke="#0a0a0d" strokeWidth={7} strokeLinecap="round" />
          <path d="M 200 0 C 200 120, 120 160, 150 320 S 230 560, 180 700" fill="none" stroke={`${g}33`} strokeWidth={2} />
        </svg>
      ) : null}
      <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center" }}>
        {lines.map((l, i) => (
          <NeonText key={i} color={color} size={fs} on={k} style={{ textShadow: on > 0.05 ? `0 0 4px #fff, 0 0 12px ${g}, 0 0 28px ${g}, 0 0 60px ${g}, 0 0 110px ${g}99` : "none", whiteSpace: "nowrap" }}>
            {l}
          </NeonText>
        ))}
      </div>
    </div>
  );
};

// ---------- staged sets, drawn in code ----------

const Spill: React.FC<{ color: string; light: number; y?: number }> = ({ color, light, y = 30 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 34% at 50% ${y}%, ${color}55, transparent 72%)`, mixBlendMode: "screen", opacity: light }} />
);

const FrostSet: React.FC<{ f: number; light: number; color: string }> = ({ f, light, color }) => {
  const stones: React.ReactNode[] = [];
  let y = 0;
  let r = 0;
  while (y < 1920) {
    const h = 90 + random(`fh${r}`) * 70;
    let x = -random(`fo${r}`) * 120;
    let c = 0;
    while (x < 1080) {
      const w = 140 + random(`fw${r}-${c}`) * 160;
      const l = 9 + random(`fl${r}-${c}`) * 9;
      stones.push(<rect key={`${r}-${c}`} x={x + 4} y={y + 4} width={w - 8} height={h - 8} rx={14} fill={`hsl(212, 18%, ${l}%)`} />);
      x += w;
      c++;
    }
    y += h;
    r++;
  }
  return (
    <AbsoluteFill style={{ backgroundColor: "#04070b" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {stones}
      </svg>
      <Spill color={color} light={light} y={30} />
      {/* frost creeping in from the edges */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 40%, transparent 55%, rgba(190,225,255,0.20) 100%)" }} />
      {/* snow */}
      {Array.from({ length: 70 }).map((_, i) => {
        const sp = 1.2 + random(`ss${i}`) * 2.4;
        const yy = (random(`sy${i}`) * 2000 + f * sp) % 2000 - 40;
        const xx = random(`sx${i}`) * 1080 + Math.sin(f / 30 + i) * 18;
        const s = 3 + random(`sz${i}`) * 6;
        return <div key={i} style={{ position: "absolute", left: xx, top: yy, width: s, height: s, borderRadius: s, background: "#e9f6ff", opacity: 0.35 + random(`so${i}`) * 0.5, filter: s > 6 ? "blur(1.5px)" : undefined }} />;
      })}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.5) 0%, transparent 20%, transparent 70%, rgba(0,0,0,0.85) 100%)" }} />
    </AbsoluteFill>
  );
};

export const Couch: React.FC<{ rim: string; dim?: number; style?: React.CSSProperties }> = ({ rim, dim = 1, style }) => {
  const tufts: React.ReactNode[] = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) tufts.push(<circle key={`${r}${c}`} cx={150 + c * 95 + (r % 2) * 47} cy={95 + r * 62} r={6} fill="#2a130b" opacity={0.85} />);
  return (
    <svg width={1080} height={560} viewBox="0 0 1080 560" style={style}>
      <defs>
        <linearGradient id="leather" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix("#7a4128", rim, 0.18)} />
          <stop offset="1" stopColor="#2c140b" />
        </linearGradient>
      </defs>
      <g opacity={dim}>
        {/* back */}
        <rect x={90} y={40} width={900} height={250} rx={70} fill="url(#leather)" />
        {tufts}
        <path d="M 120 64 Q 540 20 960 64" fill="none" stroke={rim} strokeOpacity={0.55} strokeWidth={5} strokeLinecap="round" />
        {/* seat cushions */}
        <rect x={130} y={270} width={405} height={120} rx={36} fill="url(#leather)" />
        <rect x={545} y={270} width={405} height={120} rx={36} fill="url(#leather)" />
        <path d="M 150 278 L 515 278 M 565 278 L 930 278" stroke={rim} strokeOpacity={0.35} strokeWidth={4} strokeLinecap="round" />
        {/* arms */}
        <rect x={20} y={150} width={150} height={290} rx={60} fill="url(#leather)" />
        <rect x={910} y={150} width={150} height={290} rx={60} fill="url(#leather)" />
        <path d="M 40 170 Q 95 140 150 170 M 930 170 Q 985 140 1040 170" fill="none" stroke={rim} strokeOpacity={0.5} strokeWidth={5} strokeLinecap="round" />
        {/* base + legs */}
        <rect x={60} y={385} width={960} height={70} rx={22} fill="#24110a" />
        <rect x={110} y={450} width={26} height={60} rx={8} fill="#140906" />
        <rect x={944} y={450} width={26} height={60} rx={8} fill="#140906" />
      </g>
    </svg>
  );
};

const CouchSet: React.FC<{ f: number; light: number; color: string }> = ({ f, light, color }) => (
  <AbsoluteFill style={{ backgroundColor: "#12070f" }}>
    <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 26px, transparent 26px, transparent 52px)" }} />
    <Spill color={color} light={light} y={30} />
    <Couch rim={color} style={{ position: "absolute", left: 0, top: 1330 }} />
    {/* side table + mug */}
    <svg width={260} height={300} style={{ position: "absolute", left: 30, top: 1560 }}>
      <ellipse cx={130} cy={70} rx={120} ry={26} fill="#1d0d09" />
      <rect x={118} y={70} width={24} height={230} fill="#140906" />
      <rect x={95} y={0} width={64} height={66} rx={10} fill="#efe9e4" />
      <path d="M 159 16 Q 190 22 184 40 Q 178 58 159 52" fill="none" stroke="#efe9e4" strokeWidth={9} />
      {[0, 1].map((i) => (
        <path key={i} d={`M ${115 + i * 22} -6 q -14 -24 0 -44 q 14 -22 0 -46`} fill="none" stroke="#ffffff" strokeOpacity={0.18 + 0.1 * Math.sin(f / 9 + i)} strokeWidth={5} strokeLinecap="round" transform={`translate(0 ${-((f * 0.6 + i * 20) % 20)})`} />
      ))}
    </svg>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, transparent 20%, transparent 78%, rgba(0,0,0,0.6) 100%)" }} />
  </AbsoluteFill>
);

const LabSet: React.FC<{ f: number; light: number; color: string }> = ({ f, light, color }) => {
  const bubbles = (cx: number, top: number, w: number, n: number, seed: string) =>
    Array.from({ length: n }).map((_, i) => {
      const sp = 0.8 + random(`${seed}s${i}`) * 1.6;
      const yy = top + 200 - ((random(`${seed}y${i}`) * 200 + f * sp) % 200);
      const xx = cx + (random(`${seed}x${i}`) - 0.5) * w + Math.sin(f / 12 + i) * 4;
      const r = 3 + random(`${seed}r${i}`) * 6;
      return <circle key={i} cx={xx} cy={yy} r={r} fill="none" stroke="#ffffff" strokeOpacity={0.45} strokeWidth={1.6} />;
    });
  return (
    <AbsoluteFill style={{ backgroundColor: "#031012" }}>
      <Spill color={color} light={light} y={28} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="liq" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={mix("#ffffff", color, 0.6)} stopOpacity={0.9} />
            <stop offset="1" stopColor={color} stopOpacity={0.55} />
          </linearGradient>
        </defs>
        {/* shelf */}
        <rect x={0} y={1700} width={1080} height={30} fill="#0a1a1c" />
        <rect x={0} y={1730} width={1080} height={190} fill="#020809" />
        {/* Erlenmeyer flask */}
        <g style={{ filter: `drop-shadow(0 0 30px ${color}66)` }}>
          <path d="M 470 1230 L 470 1380 L 330 1690 Q 320 1700 340 1700 L 740 1700 Q 760 1700 750 1690 L 610 1380 L 610 1230 Z" fill="rgba(200,255,250,0.06)" stroke="rgba(220,255,250,0.45)" strokeWidth={5} />
          <path d="M 400 1540 L 680 1540 L 745 1692 L 335 1692 Z" fill="url(#liq)" />
          {bubbles(540, 1500, 280, 12, "e")}
          <rect x={455} y={1210} width={170} height={26} rx={8} fill="none" stroke="rgba(220,255,250,0.45)" strokeWidth={5} />
        </g>
        {/* round-bottom flask */}
        <g style={{ filter: `drop-shadow(0 0 22px ${color}55)` }}>
          <circle cx={190} cy={1590} r={110} fill="rgba(200,255,250,0.05)" stroke="rgba(220,255,250,0.4)" strokeWidth={5} />
          <rect x={168} y={1390} width={44} height={110} fill="rgba(200,255,250,0.05)" stroke="rgba(220,255,250,0.4)" strokeWidth={5} />
          <path d="M 86 1620 A 110 110 0 0 0 294 1620 Z" fill="url(#liq)" />
        </g>
        {/* test tubes */}
        {[860, 920, 980].map((x, i) => (
          <g key={x}>
            <rect x={x} y={1420 + i * 20} width={38} height={280 - i * 20} rx={19} fill="rgba(200,255,250,0.05)" stroke="rgba(220,255,250,0.4)" strokeWidth={4} />
            <rect x={x + 4} y={1560 + i * 10} width={30} height={136 - i * 10} rx={15} fill="url(#liq)" opacity={0.85 - i * 0.15} />
          </g>
        ))}
      </svg>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.5) 0%, transparent 22%, transparent 75%, rgba(0,0,0,0.5) 100%)" }} />
    </AbsoluteFill>
  );
};

const AtomSet: React.FC<{ f: number; light: number; color: string }> = ({ f, light, color }) => {
  const cx = 560;
  const cy = 1450;
  const orbit = (rot: number, i: number) => {
    const a = f / 14 + i * 2.1;
    const ex = 230 * Math.cos(a);
    const ey = 80 * Math.sin(a);
    const rr = (rot * Math.PI) / 180;
    const x = cx + ex * Math.cos(rr) - ey * Math.sin(rr);
    const y = cy + ex * Math.sin(rr) + ey * Math.cos(rr);
    return (
      <g key={rot}>
        <ellipse cx={cx} cy={cy} rx={230} ry={80} transform={`rotate(${rot} ${cx} ${cy})`} fill="none" stroke={mix("#ffffff", color, 0.5)} strokeOpacity={0.7} strokeWidth={4} />
        <circle cx={x} cy={y} r={14} fill={mix("#ffffff", color, 0.6)} style={{ filter: `drop-shadow(0 0 10px ${color})` }} />
      </g>
    );
  };
  return (
    <AbsoluteFill style={{ backgroundColor: "#040d06" }}>
      <Spill color={color} light={light} y={28} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {/* stand */}
        <rect x={cx - 8} y={cy} width={16} height={300} fill="#1a2a1c" />
        <ellipse cx={cx} cy={cy + 300} rx={150} ry={34} fill="#0d170e" />
        <g style={{ filter: `drop-shadow(0 0 18px ${color}66)` }}>
          {[0, 60, 120].map((r, i) => orbit(r, i))}
          {[[-14, -8], [12, -10], [0, 10], [-10, 14], [14, 12]].map(([dx, dy], i) => (
            <circle key={i} cx={cx + dx} cy={cy + dy} r={20} fill={i % 2 ? "#c8ff9a" : "#6fd34a"} />
          ))}
        </g>
        {/* leaves at the left edge */}
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M -20 ${1100 + i * 150} q 180 ${-60 - i * 10} 260 ${-10 + i * 6} q -120 ${70 + i * 6} -260 ${40}`} fill="#0b2410" stroke={`${color}44`} strokeWidth={2} transform={`rotate(${Math.sin(f / 40 + i) * 2} 0 ${1100 + i * 150})`} />
        ))}
      </svg>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.5) 0%, transparent 22%, transparent 75%, rgba(0,0,0,0.6) 100%)" }} />
    </AbsoluteFill>
  );
};

const OfficeSet: React.FC<{ f: number; light: number; color: string }> = ({ f, light, color }) => {
  const keys: React.ReactNode[] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) keys.push(<rect key={`${r}${c}`} x={430 + c * 46 + r * 10} y={1640 + r * 40} width={38} height={32} rx={6} fill="#16121a" stroke="rgba(255,255,255,0.08)" />);
  return (
    <AbsoluteFill style={{ backgroundColor: "#120810" }}>
      <Spill color={color} light={light} y={30} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="desk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={mix("#3a2a24", color, 0.12)} />
            <stop offset="1" stopColor="#0d0907" />
          </linearGradient>
        </defs>
        {/* monitor edge with a cold screen glow */}
        <rect x={-60} y={1130} width={300} height={420} rx={18} fill="#0b0b10" stroke="rgba(255,255,255,0.08)" strokeWidth={3} />
        <rect x={-40} y={1150} width={260} height={380} rx={8} fill="#cfe6ff" opacity={0.18} />
        <rect x={60} y={1550} width={40} height={60} fill="#0b0b10" />
        {/* desk */}
        <path d="M 0 1590 L 1080 1560 L 1080 1920 L 0 1920 Z" fill="url(#desk)" />
        <path d="M 0 1590 L 1080 1560" stroke={color} strokeOpacity={0.35} strokeWidth={4} />
        <rect x={420} y={1630} width={590} height={190} rx={18} fill="#0e0b10" transform="rotate(-2 700 1720)" />
        <g transform="rotate(-2 700 1720)">{keys}</g>
        {/* mug */}
        <rect x={150} y={1450} width={150} height={170} rx={18} fill="#f3eeea" />
        <path d="M 300 1490 Q 360 1500 352 1545 Q 345 1590 300 1580" fill="none" stroke="#f3eeea" strokeWidth={16} />
        <rect x={150} y={1450} width={150} height={20} rx={10} fill="#d9d2cc" />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M ${190 + i * 30} 1430 q -16 -28 0 -54 q 16 -26 0 -54`} fill="none" stroke="#ffffff" strokeOpacity={0.16 + 0.1 * Math.sin(f / 9 + i)} strokeWidth={6} strokeLinecap="round" transform={`translate(0 ${-((f * 0.7 + i * 15) % 24)})`} />
        ))}
      </svg>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, transparent 22%, transparent 78%, rgba(0,0,0,0.5) 100%)" }} />
    </AbsoluteFill>
  );
};

// The show's real filming location, blurred and graded into the sign's colour.
const LocationBg: React.FC<{ src: string; pos?: string; f: number; light: number; color: string; len: number }> = ({ src, pos = "50% 50%", f, light, color, len }) => (
  <AbsoluteFill style={{ backgroundColor: "#05050a", overflow: "hidden" }}>
    <Img
      src={staticFile(src)}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        objectFit: "cover",
        objectPosition: pos,
        transform: `scale(${interpolate(f, [0, len], [1.22, 1.12])})`,
        filter: "blur(16px) brightness(0.5) saturate(0.75) contrast(1.1)",
      }}
    />
    <AbsoluteFill style={{ background: color, mixBlendMode: "color", opacity: 0.35 }} />
    <Spill color={color} light={light} y={30} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 70% at 50% 42%, transparent 40%, rgba(0,0,0,0.75) 100%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, transparent 22%, transparent 70%, rgba(0,0,0,0.7) 100%)" }} />
  </AbsoluteFill>
);

const SetFor: React.FC<{ set: QuoteSet; f: number; light: number; color: string }> = ({ set, ...r }) =>
  set === "frost" ? <FrostSet {...r} /> : set === "couch" ? <CouchSet {...r} /> : set === "lab" ? <LabSet {...r} /> : set === "atom" ? <AtomSet {...r} /> : <OfficeSet {...r} />;

// ---------- v3 room scenes (client reference, 14 Dec 2026) ----------

const SIGN_TOP = 540;
const LineTag: React.FC<{ idx: number; color: string }> = ({ idx, color }) => (
  <div style={{ position: "absolute", left: 56, top: 448, padding: "10px 22px", borderRadius: 12, background: "rgba(12,10,16,0.72)", border: `1.5px solid ${color}88`, fontFamily: SANS, fontWeight: 700, fontSize: 28, letterSpacing: 6, color: "#ffffffe6", boxShadow: "0 8px 18px rgba(0,0,0,0.35)" }}>{`LINE ${idx + 1} / 5`}</div>
);

// The chip under the sign: the clue (with the think ring), then "answer in the comments".
const ClueRow: React.FC<{ f: number; Q: QT; hint?: string; label: string; chip: string; color: string }> = ({ f, Q, hint, label, chip, color }) => {
  if (f < Q.hintAt) return null;
  const inn = interpolate(f, [Q.hintAt, Q.hintAt + 8], [0, 1], clamp);
  const after = f >= Q.ans;
  const r = 34;
  const c = 2 * Math.PI * r;
  const p = interpolate(f, [Q.think, Q.ans], [0, 1], clamp);
  const box: React.CSSProperties = { display: "flex", alignItems: "center", gap: 20, padding: "14px 30px 14px 18px", borderRadius: 999, background: "rgba(10,8,14,0.78)", border: `2px solid ${color}aa`, boxShadow: `0 0 26px ${color}55, 0 14px 26px rgba(0,0,0,0.45)` };
  if (after) {
    const a = interpolate(f, [Q.ans, Q.ans + 8], [0, 1], clamp);
    return (
      <div style={{ ...box, opacity: a, transform: `scale(${0.9 + 0.1 * a})` }}>
        <svg width={64} height={64} viewBox="0 0 64 64">
          <path d="M10 14 h44 q6 0 6 6 v22 q0 6 -6 6 h-24 l-12 10 v-10 h-8 q-6 0 -6 -6 v-22 q0 -6 6 -6 Z" fill="none" stroke={mix("#ffffff", color, 0.5)} strokeWidth={4} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 6px ${color})` }} />
          {[22, 32, 42].map((x) => <circle key={x} cx={x} cy={31} r={3.5} fill="#fff" />)}
        </svg>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 36, letterSpacing: 3, color: "#fff", whiteSpace: "nowrap" }}>{chip}</div>
      </div>
    );
  }
  return (
    <div style={{ ...box, opacity: inn }}>
      <div style={{ position: "relative", width: 84, height: 84, flex: "none" }}>
        <svg width={84} height={84} style={{ position: "absolute", inset: 0, transform: "rotate(-90deg)" }}>
          <circle cx={42} cy={42} r={r} fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.15)" strokeWidth={6} />
          <circle cx={42} cy={42} r={r} fill="none" stroke={mix("#ffffff", color, 0.5)} strokeWidth={6} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - p)} style={{ filter: `drop-shadow(0 0 6px ${color})` }} />
        </svg>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#fff" }}>?</AbsoluteFill>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 22, letterSpacing: 6, color: mix("#ffffff", color, 0.5) }}>{hint ? `HINT  ·  ${label}` : label}</div>
        {hint ? <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 36, color: "#fff", whiteSpace: "nowrap" }}>{hint}</div> : null}
      </div>
    </div>
  );
};

const signGlow = (s: SignSpec) => s.lines[s.lines.length - 1].c;

const RoomQuoteScene: React.FC<{ q: NeonQuote; Q: QT; idx: number; hint: string; chip: string }> = ({ q, Q, idx, hint, chip }) => {
  const f = useCurrentFrame();
  const spec = q.sign!;
  const g = q.glow ?? signGlow(spec);
  const swapIn = f >= Q.sign && f < Q.sign + 12;
  const on = f < Q.sign ? 0 : f < Q.sign + 12 ? 1 : flickerOn(f, Q.sign + 12);
  const push = interpolate(f, [0, Q.len], [1.0, 1.035]);
  const drop = interpolate(f, [0, 14], [-70, 0], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  const blackIn = interpolate(f, [0, 6], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 40%" }}>
        <ShowRoom theme={q.room!} f={f} glow={g} on={interpolate(f, [Q.sign, Q.sign + 16], [0.2, 1], clamp)} />
        <div style={{ position: "absolute", left: (1080 - SIGN_W) / 2, top: SIGN_TOP + drop }}>
          <ShapedSign spec={spec} on={on} f={f} swapColor={swapIn ? SWAP[(Math.floor((f - Q.sign) / 3) + idx) % SWAP.length] : undefined} />
        </div>
      </AbsoluteFill>
      <LineTag idx={idx} color={g} />
      <div style={{ position: "absolute", top: SIGN_TOP + SIGN_H + 26, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <ClueRow f={f} Q={Q} hint={q.hint} label={hint} chip={chip} color={g} />
      </div>
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: blackIn }} />
    </AbsoluteFill>
  );
};

const RoomHookScene: React.FC<{ p: NeonQuoteReelProps; H: QSched["hook"] }> = ({ p, H }) => {
  const f = useCurrentFrame();
  const R = p.hookRoom!;
  const on = flickerOn(f, 4);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <ShowRoom theme={R.theme} f={f} glow={signGlow(R.sign)} on={on} />
      <div style={{ position: "absolute", left: (1080 - SIGN_W) / 2, top: SIGN_TOP }}>
        <ShapedSign spec={R.sign} on={on} f={f} />
      </div>
      <div style={{ position: "absolute", top: SIGN_TOP + SIGN_H + 30, left: 60, right: 60, display: "flex", justifyContent: "center", opacity: interpolate(f, [H.sub - 4, H.sub + 2], [0, 1], clamp) }}>
        <div style={{ padding: "16px 36px", borderRadius: 999, background: "rgba(10,8,14,0.7)", border: "1.5px solid rgba(255,255,255,0.2)" }}>
          <TypeWrap text={p.hookSub} f={f} start={H.sub} speed={H.subSpeed} caret="#ffffff" caretH={50} style={{ fontFamily: TUBE, fontSize: 56, lineHeight: 1.15, textAlign: "center", color: "#fff", textShadow: `0 0 10px #fff8, 0 0 26px ${NEON.pink}88` }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const RoomWallScene: React.FC<{ p: NeonQuoteReelProps; len: number }> = ({ p }) => {
  const f = useCurrentFrame();
  const sc = 0.42;
  const pos: [number, number][] = [
    [290, 600],
    [790, 600],
    [540, 880],
    [290, 1160],
    [790, 1160],
  ];
  const titleOn = flickerOn(f, 26);
  const zoom = interpolate(f, [0, 40], [1.1, 1], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        <ShowRoom theme={p.wallRoom ?? "wall"} f={f} glow={BRAND.violet} on={0.8} props={false} />
        {p.quotes.map((q, i) =>
          q.sign ? (
            <div key={i} style={{ position: "absolute", left: pos[i][0] - SIGN_W / 2, top: pos[i][1] }}>
              <ShapedSign spec={q.sign} on={flickerOn(f, 4 + i * 5)} f={f + i * 9} scale={sc} />
            </div>
          ) : null,
        )}
      </AbsoluteFill>
      <div style={{ position: "absolute", top: 400, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        {p.wallTitle.split("|").map((l, i) => (
          <NeonText key={i} color="#ffffff" size={70} on={titleOn} glowK={0.7} style={{ whiteSpace: "nowrap", textShadow: titleOn > 0.05 ? `0 0 4px #fff, 0 0 16px ${BRAND.violet}, 0 0 40px ${BRAND.violet}` : "none" }}>
            {l}
          </NeonText>
        ))}
      </div>
      <div style={{ position: "absolute", top: 1450, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: interpolate(f, [44, 58], [0, 1], clamp) }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: "#fff", padding: "16px 36px", borderRadius: 999, background: "rgba(10,8,20,0.8)", border: `2px solid ${BRAND.mint}88`, boxShadow: `0 0 24px ${BRAND.mint}44` }}>{p.wallSub}</div>
      </div>
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: interpolate(f, [0, 6], [1, 0], clamp) }} />
    </AbsoluteFill>
  );
};

// ---------- scenes ----------

const HookScene: React.FC<{ p: NeonQuoteReelProps; H: QSched["hook"] }> = ({ p, H }) => {
  const f = useCurrentFrame();
  const on = flickerOn(f, 4);
  const seats: React.ReactNode[] = [];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 7; c++) seats.push(<rect key={`${r}${c}`} x={-40 + c * 170 + r * 85} y={1540 + r * 150} width={150} height={200} rx={40} fill={r ? "#0b0309" : "#140612"} stroke={`${NEON.pink}${r ? "18" : "30"}`} strokeWidth={3} />);
  return (
    <AbsoluteFill style={{ backgroundColor: "#07030a" }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #1a0716 0%, #0a0309 70%)" }} />
      <Spill color={NEON.pink} light={on} y={30} />
      <Haze f={f} tint={NEON.pink} amount={on * 0.7} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {seats}
      </svg>
      <div style={{ position: "absolute", top: 380, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <QuoteSign text={p.hookSign} color={NEON.pink} on={on} width={880} f={f} cable={false} />
      </div>
      <div style={{ position: "absolute", top: 980, left: 80, right: 80, display: "flex", justifyContent: "center" }}>
        <TypeWrap text={p.hookSub} f={f} start={H.sub} speed={H.subSpeed} caret="#ffffff" caretH={64} style={{ fontFamily: TUBE, fontSize: 70, lineHeight: 1.15, textAlign: "center", color: "#fff", textShadow: `0 0 10px #fff8, 0 0 30px ${NEON.pink}88` }} />
      </div>
      <BrandBug on={on} />
    </AbsoluteFill>
  );
};

const QuoteScene: React.FC<{ q: NeonQuote; Q: QT; idx: number; hint: string }> = ({ q, Q, idx, hint }) => {
  const f = useCurrentFrame();
  // E4 colour swap into the sign, then E1 flicker settles on its own colour
  const swapIn = f >= Q.sign && f < Q.sign + 12;
  const swapOut = f >= Q.swap;
  const col = swapIn ? SWAP[(Math.floor((f - Q.sign) / 3) + idx) % SWAP.length] : swapOut ? SWAP[(Math.floor((f - Q.swap) / 2) + idx + 2) % SWAP.length] : q.color;
  const on = f < Q.sign ? 0 : f < Q.sign + 12 ? 1 : flickerOn(f, Q.sign + 12); // swap colours, then a short buzz before it holds
  const light = interpolate(f, [Q.sign, Q.sign + 16], [0.2, 1], clamp);
  const push = interpolate(f, [0, Q.len], [1, 1.06]);
  const blackIn = interpolate(f, [0, 6], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        {q.photo ? <LocationBg src={q.photo} pos={q.photoPos} f={f} light={light} color={q.glow ?? q.color} len={Q.len} /> : <SetFor set={q.set} f={f} light={light} color={q.glow ?? q.color} />}
      </AbsoluteFill>
      <div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: 12, color: "#ffffff99" }}>{`LINE ${idx + 1} / 5`}</div>
      </div>
      <div style={{ position: "absolute", top: 380, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <QuoteSign text={q.line} color={col} glow={swapIn || swapOut ? col : q.glow ?? q.color} on={on} width={900} f={f} />
      </div>
      {/* think, then the answer */}
      <div style={{ position: "absolute", top: 1010, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        {f < Q.ans ? (
          <PauseRing f={f} at={Q.think} len={THINK} label={hint} color={q.glow ?? q.color} />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "20px 48px", borderRadius: 30, background: "rgba(6,10,18,0.72)", border: `1.5px solid ${NEON.blue}66`, boxShadow: `0 0 30px ${NEON.blue}33`, backdropFilter: "blur(10px)" }}>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: 10, color: mix("#ffffff", NEON.blue, 0.4) }}>IT'S…</div>
            {q.logo ? (
              (() => {
                const a = q.logoAspect ?? 4;
                const w = Math.min(680, (a < 3 ? 190 : 150) * a);
                const wipe = interpolate(f, [Q.ans + 4, Q.ans + 18], [0, 1], clamp);
                return (
                  <div style={{ marginTop: 14, clipPath: `inset(-40px ${(1 - wipe) * 100}% -40px -40px)` }}>
                    <div
                      style={
                        q.logoCard
                          ? { padding: "10px 22px", borderRadius: 16, background: "#ffffff", boxShadow: `0 0 0 3px ${q.glow ?? q.color}, 0 0 30px ${q.glow ?? q.color}88` }
                          : { filter: `drop-shadow(0 0 6px rgba(255,255,255,0.55)) drop-shadow(0 0 22px ${q.glow ?? q.color}88)` }
                      }
                    >
                      <Img src={staticFile(q.logo)} style={{ width: w, height: w / a, display: "block" }} />
                    </div>
                  </div>
                );
              })()
            ) : (
              <TypeNeon text={q.show} f={f} start={Q.ans + 4} color={NEON.blue} size={q.show.length > 16 ? 72 : 86} speed={0.9} />
            )}
          </div>
        )}
      </div>
      {q.icons ? (
        <div style={{ position: "absolute", top: 1335, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <ShowElements set={q.icons} f={f} start={Q.think} color={q.glow ?? q.color} size={q.icons === "bbt" ? 230 : 210} />
        </div>
      ) : null}
      {q.place && f >= Q.ans + 10 ? (
        <div style={{ position: "absolute", top: 1700, left: 60, right: 60, display: "flex", justifyContent: "center", opacity: interpolate(f, [Q.ans + 10, Q.ans + 22], [0, 1], clamp) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 28px", borderRadius: 999, background: "rgba(8,8,14,0.66)", border: "1.5px solid rgba(255,255,255,0.16)", backdropFilter: "blur(8px)" }}>
            <svg width={30} height={30} viewBox="0 0 24 24">
              <path d="M12 22s7-7.2 7-12.2A7 7 0 0 0 5 9.8C5 14.8 12 22 12 22z" fill={q.glow ?? q.color} />
              <circle cx={12} cy={9.8} r={2.6} fill="#0b0b10" />
            </svg>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, color: "#ffffffe0", whiteSpace: "nowrap" }}>{q.place}</div>
          </div>
        </div>
      ) : null}
      <BrandBug />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: blackIn }} />
    </AbsoluteFill>
  );
};

const WallScene: React.FC<{ p: NeonQuoteReelProps; len: number }> = ({ p, len }) => {
  const f = useCurrentFrame();
  const pos: [number, number][] = [
    [290, 560],
    [790, 560],
    [540, 860],
    [290, 1160],
    [790, 1160],
  ];
  const titleOn = flickerOn(f, 30);
  const zoom = interpolate(f, [0, 40], [1.12, 1], { ...clamp });
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        <BrickWall spill={BRAND.violet} light={0.7} spillY={40} />
        <Haze f={f} tint={BRAND.violet} amount={0.5} />
        <Couch rim={NEON.pink} dim={0.9} style={{ position: "absolute", left: 0, top: 1420 }} />
      </AbsoluteFill>
      {p.quotes.map((q, i) => (
        <div key={i} style={{ position: "absolute", left: pos[i][0], top: pos[i][1], transform: "translate(-50%, -50%)" }}>
          <QuoteSign text={q.line} color={q.color} glow={q.glow} on={flickerOn(f, 4 + i * 5)} width={440} size={54} f={f + i * 9} cable={false} />
        </div>
      ))}
      <div style={{ position: "absolute", top: 190, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        {p.wallTitle.split("|").map((l, i) => (
          <NeonText key={i} color="#ffffff" size={78} on={titleOn} glowK={0.7} style={{ textShadow: titleOn > 0.05 ? `0 0 4px #fff, 0 0 16px ${BRAND.violet}, 0 0 40px ${BRAND.violet}` : "none" }}>
            {l}
          </NeonText>
        ))}
      </div>
      <div style={{ position: "absolute", top: 1330, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: interpolate(f, [44, 58], [0, 1], clamp) }}>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 38, color: "#fff", padding: "14px 34px", borderRadius: 999, background: "rgba(10,8,20,0.7)", border: `1.5px solid ${BRAND.mint}66`, boxShadow: `0 0 24px ${BRAND.mint}33` }}>{p.wallSub}</div>
      </div>
      <BrandBug />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: interpolate(f, [0, 6], [1, 0], clamp) }} />
    </AbsoluteFill>
  );
};

export const NeonQuoteReel: React.FC<NeonQuoteReelProps> = (p) => {
  const { fps } = useVideoConfig();
  const S = quoteSchedule(p);
  const vol = p.musicVolume ?? 0.5;
  const end = Math.min(S.total, p.musicSeconds ? Math.floor(p.musicSeconds * fps) - 3 : S.total);
  const qFirst = S.quotes[0]?.start ?? 0;
  const qLast = (S.quotes[S.quotes.length - 1]?.start ?? 0) + (S.quotes[S.quotes.length - 1]?.len ?? 0);
  const qVol = p.quoteMusicVolume ?? 0.45;
  return (
    <LogoContext.Provider value={{ wordmark: p.logoWordmark, mark: p.logoMark }}>
      <AbsoluteFill style={{ backgroundColor: NEON.night }}>
        <Sequence durationInFrames={S.hook.len}>
          {p.hookRoom ? <RoomHookScene p={p} H={S.hook} /> : <HookScene p={p} H={S.hook} />}
        </Sequence>
        {p.quotes.map((q, i) => (
          <Sequence key={i} from={S.quotes[i].start} durationInFrames={S.quotes[i].len}>
            {q.room && q.sign ? <RoomQuoteScene q={q} Q={{ ...S.quotes[i] }} idx={i} hint={p.thinkHint} chip={p.commentChip ?? "ANSWER IN THE COMMENTS"} /> : <QuoteScene q={q} Q={{ ...S.quotes[i] }} idx={i} hint={p.thinkHint} />}
          </Sequence>
        ))}
        {S.wall.len > 0 ? (
          <Sequence from={S.wall.start} durationInFrames={S.wall.len}>
            {p.quotes.every((q) => q.sign) ? <RoomWallScene p={p} len={S.wall.len} /> : <WallScene p={p} len={S.wall.len} />}
          </Sequence>
        ) : null}
        {p.bonus && S.bonus ? (
          <Sequence from={S.bonus.start} durationInFrames={S.bonus.T.len}>
            <BonusQuestion b={p.bonus} T={S.bonus.T} />
          </Sequence>
        ) : null}
        <Sequence from={S.end.start} durationInFrames={S.end.len}>
          <PremiumEnd kicker={p.endKicker} big={p.endBig} bigPrefix="" ask={p.endAsk} tagline={p.tagline} handle={p.handle} askAt={S.end.ask} tagAt={S.end.tag} acts={S.end.acts} actLabels={p.actLabels} />
        </Sequence>
        <Finish />
        {S.cues.map((v, i) => (
          <Sequence key={i} from={v.at} durationInFrames={v.dur + 6}>
            <Audio src={staticFile(v.src)} volume={p.voiceVolume ?? 1} />
          </Sequence>
        ))}
        {p.music ? (
          <Audio
            src={staticFile(p.music)}
            volume={(fr) => {
              const duck = S.cues.reduce((m, v) => Math.max(m, interpolate(fr, [v.at - 8, v.at, v.at + v.dur, v.at + v.dur + 8], [0, 1, 1, 0], clamp)), 0);
              // step aside while the signs have their own music
              const away = p.quotes.some((q) => q.music) ? interpolate(fr, [qFirst - 10, qFirst, qLast, qLast + 10], [0, 1, 1, 0], clamp) : 0;
              return vol * (1 - 0.65 * duck) * (1 - away) * interpolate(fr, [0, 6, end - 2 * fps, end], [0, 1, 1, 0], clamp);
            }}
          />
        ) : null}
        {p.quotes.map((q, i) =>
          q.music ? (
            <Sequence key={`m${i}`} from={S.quotes[i].start - 6} durationInFrames={S.quotes[i].len + 12}>
              <Audio
                src={staticFile(q.music)}
                volume={(fr) => {
                  const g = fr + S.quotes[i].start - 6;
                  const duck = S.cues.reduce((m, v) => Math.max(m, interpolate(g, [v.at - 8, v.at, v.at + v.dur, v.at + v.dur + 8], [0, 1, 1, 0], clamp)), 0);
                  return qVol * (1 - 0.65 * duck) * interpolate(fr, [0, 12, S.quotes[i].len, S.quotes[i].len + 12], [0, 1, 1, 0], clamp);
                }}
              />
            </Sequence>
          ) : null,
        )}
      </AbsoluteFill>
    </LogoContext.Provider>
  );
};
