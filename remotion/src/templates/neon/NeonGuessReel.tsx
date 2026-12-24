// The Neon Stack: "Guess the ___ by number" quiz reel (1080x1920 @ 30 fps; length set by the voice-over).
// Hook: typed "You call yourself an F1 fan?" → glitch "PROVE IT." → "Guess the driver by number".
// Three rounds: the number stroke-draws in lime, clues type out in glass chips, a 3-2-1 countdown,
// then the racer's photo fills the frame, the number drops into a badge, the name types out and the
// mystery helmet lights up; power-cut to black. An unrevealed bonus round (#33, answer in the
// comments), a score pull-back, then the premium end slide (NeonParts). Voice + music, no SFX.
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, random, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, BrickWall, clamp, flickerOn, Haze, LogoContext, mix, NEON, NeonText, powerCut, pulse, SANS, TUBE } from "./NeonBrand";
import { BrandBug, Caret, F1Sign, Finish, glitch, Photo, PremiumEnd, TypeNeon, typedCount } from "./NeonParts";

export type NeonRound = {
  number: string; // "44"
  clues: string[]; // 3 clues; wrap numbers/years in *stars* to light them lime
  answer: string; // "LEWIS HAMILTON"
  helmet: string; // photo path (content root)
  helmetPos?: string;
  racer: string; // full-bleed photo of the driver, shown on the reveal
  racerPos?: string;
  team: string; // small line under the name, e.g. "Ferrari"
};

export type NeonGuessReelProps = {
  hookLean: string[]; // "YOU CALL YOURSELF" / "AN F1 FAN?"
  hookPunch: string; // "PROVE IT."
  hook: string[]; // title sign lines (pink)
  sub: string; // line under the title
  hookImage: string;
  hookImagePos?: string;
  rounds: NeonRound[]; // exactly 3
  bonus?: NeonBonus; // unrevealed bonus round: viewers answer in the comments
  scorePrompt: string[]; // pull-back lines
  endKicker: string; // end slide, e.g. "THE 4TH DRIVER"
  endNumber: string; // big number on the end slide, e.g. "33"
  endAsk: string[]; // ["Who is it?", "Comment your answer"]
  tagline: string; // "Your words. In neon."
  handle: string; // "" hides it
  logoWordmark: string; // brand logo files (transparent PNGs, content root)
  logoMark: string;
  music: string;
  musicVolume?: number;
  musicSeconds?: number; // track length; the music fades out before it runs out instead of looping
  vo?: NeonVO; // voice-over lines (lengths in frames); the whole timeline is timed from these
  voiceVolume?: number;
};

export type NeonBonus = {
  label: string; // "BONUS ROUND"
  number: string; // "33"
  clues: string[]; // 3 clues, *stars* light lime
  ask: string[]; // ["WHO IS IT?", "Comment your answer 👇"]
};

type Cue = { src: string; dur: number };
export type NeonVO = {
  hook: Cue[]; // h1 lean, h2 punch, h3 title, h4 sub
  rounds: { n: Cue; clues: Cue[]; lock: Cue; a: Cue }[];
  bonus?: { n: Cue; clues: Cue[]; ask: Cue };
  score: Cue[];
  end: Cue[]; // e1 follow+send, e2 ask them, e3 tagline
};

type RoundT = { start: number; len: number; draw: number; drawEnd: number; clue: number[]; clueDur: number[]; count: number; reveal: number; cut: number };
type BonusT = { start: number; len: number; draw: number; drawEnd: number; clue: number[]; clueDur: number[]; ask: number; cut: number };
type Sched = {
  hook: { len: number; lean: number; punch: number; title: number; sub: number };
  rounds: RoundT[];
  bonus?: BonusT;
  pull: { start: number; len: number; prompt: number };
  card: { start: number; len: number; ask: number; tag: number };
  total: number;
  cues: { src: string; at: number; dur: number }[];
};

const GAP = 7; // frames of breath between voice lines
const z: Cue = { src: "", dur: 0 };

// Lay the reel out from the voice: every beat starts when its line is spoken.
export const neonSchedule = (p: NeonGuessReelProps): Sched => {
  const vo = p.vo;
  const cues: Sched["cues"] = [];
  const say = (c: Cue | undefined, at: number) => {
    if (c && c.src) cues.push({ src: c.src, at, dur: c.dur });
    return at + (c?.dur ?? 0);
  };
  // hook
  const h = vo?.hook ?? [];
  const lean = 4;
  let t = say(h[0], lean);
  const punch = Math.max(t + GAP, 30);
  t = say(h[1], punch);
  const title = Math.max(t + GAP + 6, punch + 24);
  t = say(h[2], title);
  const sub = h[3] ? t + 4 : title + 30;
  t = Math.max(say(h[3], sub), sub + 34);
  const hookLen = Math.max(t + 12, vo ? 0 : 105);
  // rounds
  let at = hookLen;
  const rounds: RoundT[] = p.rounds.map((_, i) => {
    const v = vo?.rounds[i];
    const start = at;
    const draw = 6;
    const drawEnd = 34;
    let local = v ? say(v.n, start + draw) - start : 30;
    const clue: number[] = [];
    const clueDur: number[] = [];
    for (let j = 0; j < 3; j++) {
      const cAt = v ? Math.max(local + GAP, j === 0 ? drawEnd + 4 : 0) : [40, 62, 84][j];
      clue.push(cAt);
      clueDur.push(v ? v.clues[j].dur : 18);
      local = v ? say(v.clues[j], start + cAt) - start : cAt + 18;
    }
    const count = v ? local + GAP + 4 : 108;
    if (v) say(v.lock, start + count);
    const reveal = count + 45;
    const aEnd = v ? say(v.a, start + reveal + 3) - start : reveal;
    const cut = Math.max(aEnd + 22, reveal + 40);
    const len = cut + 6;
    at += len;
    return { start, len, draw, drawEnd, clue, clueDur, count, reveal, cut };
  });
  // bonus round: same build-up, no reveal, ask for comments
  let bonus: BonusT | undefined;
  if (p.bonus) {
    const v = vo?.bonus;
    const start = at;
    const draw = 14;
    const drawEnd = 42;
    let local = v ? say(v.n, start + 6) - start : 40;
    const clue: number[] = [];
    const clueDur: number[] = [];
    for (let j = 0; j < 3; j++) {
      const cAt = v ? Math.max(local + GAP, j === 0 ? drawEnd + 4 : 0) : [48, 70, 92][j];
      clue.push(cAt);
      clueDur.push(v ? v.clues[j].dur : 18);
      local = v ? say(v.clues[j], start + cAt) - start : cAt + 18;
    }
    const ask = local + GAP + 4;
    const askEnd = v ? say(v.ask, start + ask) - start : ask + 40;
    const cut = Math.max(askEnd + 40, ask + 75);
    const len = cut + 6;
    at += len;
    bonus = { start, len, draw, drawEnd, clue, clueDur, ask, cut };
  }
  // pull-back
  const pullStart = at;
  const pEnd = say(vo?.score[0], pullStart + 8) - pullStart;
  const pullLen = Math.max(pEnd + 16, 75);
  at += pullLen;
  // end slide
  const cardStart = at;
  const e = vo?.end ?? [];
  const e1 = 10;
  let ct = say(e[0], cardStart + e1) - cardStart; // "…number thirty-three. Who is it? Comment your answer."
  const ask = vo ? e1 + Math.round((e[0]?.dur ?? 90) * 0.55) : 50;
  const tag = vo ? Math.max(ct + GAP + 4, ask + 40) : 100;
  ct = say(e[1], cardStart + tag) - cardStart; // "The Neon Stack. Your words, in neon."
  const cardLen = Math.max(ct + 40, 150);
  const total = cardStart + cardLen;
  return {
    hook: { len: hookLen, lean, punch, title, sub },
    rounds,
    bonus,
    pull: { start: pullStart, len: pullLen, prompt: 12 },
    card: { start: cardStart, len: cardLen, ask, tag },
    total,
    cues,
  };
};

export const NEON_GUESS_FRAMES = 900; // default; the real length comes from neonSchedule()

// ---------- round pieces ----------

// Clue in a glass chip, typed out; *stars* light lime.
const ClueChip: React.FC<{ text: string; f: number; at: number; out: number; speed?: number }> = ({ text, f, at, out, speed = 1.4 }) => {
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at, fps, config: { damping: 14, stiffness: 220 } });
  const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);
  const plain = parts.map((p) => (p.startsWith("*") ? p.slice(1, -1) : p)).join("");
  let left = typedCount(f, at + 2, speed);
  const done = left >= plain.length;
  return (
    <div
      style={{
        opacity: s * (1 - out),
        transform: `translateX(${(1 - s) * -60}px)`,
        display: "flex",
        alignItems: "center",
        gap: 18,
        padding: "16px 34px 16px 22px",
        borderRadius: 22,
        background: "rgba(12,12,22,0.62)",
        border: "1.5px solid rgba(255,255,255,0.12)",
        boxShadow: "0 10px 30px rgba(0,0,0,0.45)",
        backdropFilter: "blur(10px)",
        minWidth: 620,
      }}
    >
      <div style={{ width: 8, height: 44, borderRadius: 4, background: mix("#ffffff", NEON.lime, 0.5), boxShadow: `0 0 10px ${NEON.lime}, 0 0 20px ${NEON.lime}` }} />
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 48, color: "#F4F1FF", whiteSpace: "pre" }}>
        {parts.map((p, i) => {
          const hl = p.startsWith("*");
          const t = hl ? p.slice(1, -1) : p;
          const show = t.slice(0, Math.max(0, left));
          left -= t.length;
          return (
            <span key={i} style={hl ? { color: mix("#ffffff", NEON.lime, 0.7), textShadow: `0 0 10px ${NEON.lime}, 0 0 24px ${NEON.lime}` } : undefined}>
              {show}
            </span>
          );
        })}
        <Caret f={f} color={NEON.lime} h={48} show={!done} />
      </div>
    </div>
  );
};

// Stroke-drawn number (E2).
const DrawnNumber: React.FC<{ text: string; f: number; size: number; R: { draw: number; drawEnd: number } }> = ({ text, f, size, R }) => {
  const d = interpolate(f, [R.draw, R.drawEnd], [0, 1], clamp);
  const fill = interpolate(f, [R.drawEnd - 4, R.drawEnd + 6], [0, 1], clamp);
  const len = 2600;
  const w = size * 0.62 * text.length + 80;
  return (
    <svg width={w} height={size * 1.02} viewBox={`0 0 ${w} ${size * 1.02}`} style={{ overflow: "visible" }}>
      <text
        x={w / 2}
        y={size * 0.86}
        textAnchor="middle"
        fontFamily={TUBE}
        fontSize={size}
        fill={fill > 0 ? mix("#ffffff", NEON.lime, 0.6) : "none"}
        fillOpacity={fill}
        stroke={mix("#ffffff", NEON.lime, 0.4)}
        strokeWidth={6}
        strokeOpacity={1 - 0.95 * fill}
        strokeLinejoin="round"
        style={{
          strokeDasharray: len,
          strokeDashoffset: len * (1 - d),
          filter: `drop-shadow(0 0 6px #fff) drop-shadow(0 0 18px ${NEON.lime}) drop-shadow(0 0 50px ${NEON.lime}) drop-shadow(0 0 110px ${NEON.lime})`,
        }}
      >
        {text}
      </text>
    </svg>
  );
};

const Countdown: React.FC<{ f: number; R: RoundT; label: string }> = ({ f, R, label }) => {
  const t = f - R.count;
  if (t < 0 || f >= R.reveal) return null;
  const n = 3 - Math.floor(t / 15);
  const p = (t % 15) / 15;
  const r = 58;
  const c = 2 * Math.PI * r;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
      <div style={{ position: "relative", width: 150, height: 150 }}>
        <svg width={150} height={150} style={{ position: "absolute", inset: 0, transform: "rotate(-90deg)" }}>
          <circle cx={75} cy={75} r={r} fill="rgba(0,0,0,0.55)" stroke={`${NEON.pink}33`} strokeWidth={7} />
          <circle cx={75} cy={75} r={r} fill="none" stroke={mix("#ffffff", NEON.pink, 0.6)} strokeWidth={7} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * p} style={{ filter: `drop-shadow(0 0 8px ${NEON.pink}) drop-shadow(0 0 18px ${NEON.pink})` }} />
        </svg>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <NeonText color={NEON.pink} size={80} on={1} glowK={0.7}>
            {Math.max(1, n)}
          </NeonText>
        </AbsoluteFill>
      </div>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: "#ffffffcc", letterSpacing: 3 }}>{label}</div>
    </div>
  );
};

// Real helmet photo in a neon display case. lit 0 = dark mystery with "?", 1 = fully lit.
const HelmetCase: React.FC<{ src?: string; pos?: string; lit: number; tint: string; w: number; h: number; style?: React.CSSProperties }> = ({ src, pos, lit, tint, w, h, style }) => (
  <div
    style={{
      position: "relative",
      width: w,
      height: h,
      borderRadius: Math.min(36, h * 0.12),
      border: `4px solid ${mix("#ffffff", tint, 0.55)}`,
      boxShadow: `0 0 10px ${tint}, 0 0 34px ${tint}, inset 0 0 24px ${tint}88, 0 20px 50px rgba(0,0,0,0.6)`,
      overflow: "hidden",
      background: "#050507",
      ...style,
    }}
  >
    {src ? <Photo src={src} pos={pos} style={{ inset: 0 }} imgStyle={{ filter: `brightness(${0.1 + 0.95 * lit}) saturate(${lit}) contrast(${1.25 - 0.15 * lit})`, transform: `scale(${1.08 - 0.06 * lit})` }} /> : null}
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: 1 - lit }}>
      <NeonText color={NEON.pink} size={h * 0.55} on={0.9}>
        ?
      </NeonText>
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(160deg, rgba(255,255,255,0.14) 0%, transparent 35%)" }} />
  </div>
);

// ---------- scenes ----------

const HookScene: React.FC<{ p: NeonGuessReelProps; H: Sched["hook"] }> = ({ p, H }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sign = flickerOn(f, 4);
  const g = glitch(f, H.punch, 12);
  const punchS = spring({ frame: f - H.punch, fps, config: { damping: 9, stiffness: 260 } });
  const phase = f < H.punch ? 0 : f < H.title ? 1 : 2;
  const push = interpolate(f, [0, H.len], [1.18, 1.04]);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {/* full-bleed real car, close and dark, graded pink */}
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        <Photo src={p.hookImage} pos={p.hookImagePos} style={{ inset: 0 }} imgStyle={{ filter: "brightness(0.5) saturate(0.7) contrast(1.3) blur(12px)" }} />
        <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(8,6,14,0.92) 0%, rgba(8,6,14,0.55) 45%, ${NEON.pink}30 75%, rgba(8,6,14,0.95) 100%)` }} />
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 35% at 50% 22%, ${NEON.pink}55, transparent 70%)`, mixBlendMode: "screen", opacity: sign }} />
        <Haze f={f} tint={NEON.pink} amount={sign} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 250, opacity: phase === 1 ? 0.3 : 1 }}>
        <F1Sign on={sign} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 650 }}>
        {phase === 0 && (
          <>
            <TypeNeon text={p.hookLean[0]} f={f} start={H.lean} color={NEON.white} size={76} speed={1.0} glowK={0.6} caretFor={0} />
            <TypeNeon text={p.hookLean[1]} f={f} start={H.lean + 18} color={NEON.pink} size={150} speed={0.6} />
          </>
        )}
        {phase === 1 && (
          <div style={{ transform: `translate(${g.x}px, ${g.y}px) scale(${0.6 + 0.4 * punchS})`, marginTop: 40 }}>
            <NeonText color={NEON.lime} size={230} on={1} style={{ textShadow: `${g.split}px 0 0 ${NEON.pink}, ${-g.split}px 0 0 ${NEON.blue}, 0 0 20px ${NEON.lime}, 0 0 60px ${NEON.lime}, 0 0 120px ${NEON.lime}` }}>
              {p.hookPunch}
            </NeonText>
          </div>
        )}
        {phase === 2 && (
          <>
            <NeonText color={NEON.pink} size={124} on={flickerOn(f, H.title)}>
              {p.hook[0]}
            </NeonText>
            <NeonText color={NEON.pink} size={112} on={flickerOn(f, H.title + 3)}>
              {p.hook[1]}
            </NeonText>
            <div style={{ height: 40 }} />
            <TypeNeon text={p.sub} f={f} start={H.sub} color={NEON.white} size={58} speed={0.9} glowK={0.5} />
          </>
        )}
      </AbsoluteFill>
      <BrandBug on={sign} />
    </AbsoluteFill>
  );
};

const RoundScene: React.FC<{ r: NeonRound; idx: number; R: RoundT; lockLabel: string }> = ({ r, idx, R, lockLabel }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lit = interpolate(f, [R.draw, R.drawEnd], [0.15, 1], clamp);
  const rv = spring({ frame: f - R.reveal, fps, config: { damping: 16, stiffness: 120 } });
  const reveal = f >= R.reveal ? rv : 0;
  const photoIn = interpolate(f, [R.reveal - 2, R.reveal + 8], [0, 1], clamp);
  const cut = powerCut(f, R.cut);
  const blackIn = interpolate(f, [0, 5], [1, 0], clamp);
  const push = interpolate(f, [0, R.len], [1.0, 1.06]);
  const racerZoom = interpolate(f, [R.reveal, R.len], [1.14, 1.02], clamp);
  // mystery helmet: big in the clue phase, small lit card on the reveal
  const hw = interpolate(reveal, [0, 1], [600, 330]);
  const hh = interpolate(reveal, [0, 1], [430, 240]);
  const hTop = interpolate(reveal, [0, 1], [1290, 1610]);
  const hLeft = interpolate(reveal, [0, 1], [540 - 300, 1080 - 64 - 330]);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ opacity: Math.min(1, cut), filter: cut > 1 ? `brightness(${cut})` : undefined }}>
        {/* clue phase: the brand's neon wall */}
        <AbsoluteFill style={{ transform: `scale(${push})` }}>
          <BrickWall spill={NEON.lime} light={lit} spillY={24} />
          <Haze f={f + idx * 200} tint={NEON.lime} amount={lit} />
        </AbsoluteFill>
        {/* reveal: the racer fills the frame */}
        <AbsoluteFill style={{ opacity: photoIn }}>
          <Photo src={r.racer} pos={r.racerPos} style={{ inset: 0 }} imgStyle={{ transform: `scale(${racerZoom})`, filter: "brightness(0.9) contrast(1.08) saturate(1.05)" }} />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,6,12,0.75) 0%, rgba(6,6,12,0.0) 22%, rgba(6,6,12,0.0) 48%, rgba(6,6,12,0.88) 72%, rgba(6,6,12,0.98) 100%)" }} />
          <AbsoluteFill style={{ background: `linear-gradient(0deg, ${NEON.blue}30, transparent 45%)`, mixBlendMode: "screen" }} />
          {/* flash on the cut-in */}
          <AbsoluteFill style={{ backgroundColor: "#fff", opacity: interpolate(f, [R.reveal, R.reveal + 4], [0.55, 0], clamp) }} />
        </AbsoluteFill>
        {/* number: big at the top, drops into a badge on the reveal */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 210,
            display: "flex",
            justifyContent: "center",
            transformOrigin: "50% 0%",
            transform: `translate(${interpolate(reveal, [0, 1], [0, -330])}px, ${interpolate(reveal, [0, 1], [0, 1100])}px) scale(${interpolate(reveal, [0, 1], [1, 0.36])})`,
          }}
        >
          <DrawnNumber text={r.number} f={f} size={420} R={R} />
        </div>
        {/* clue chips */}
        <div style={{ position: "absolute", top: 690, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
          {r.clues.map((c, i) => (f >= R.clue[i] ? <ClueChip key={i} text={c} f={f} at={R.clue[i]} speed={Math.max(0.6, c.replace(/\*/g, "").length / Math.max(8, R.clueDur[i] * 0.85))} out={interpolate(f, [R.reveal - 4, R.reveal + 2], [0, 1], clamp)} /> : <div key={i} style={{ height: 76 }} />))}
        </div>
        <div style={{ position: "absolute", top: 1060, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <Countdown f={f} R={R} label={lockLabel} />
        </div>
        {/* name types out over the racer */}
        {f >= R.reveal && (
          <div style={{ position: "absolute", left: 64, right: 64, top: 1340, display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 34, letterSpacing: 8, color: mix("#ffffff", NEON.blue, 0.4), opacity: photoIn, marginBottom: 6, marginLeft: 260 }}>IT'S…</div>
            <div style={{ marginLeft: 250 }}>
              <TypeNeon text={r.answer.split(" ")[0]} f={f} start={R.reveal + 4} color={NEON.blue} size={84} speed={0.8} glowK={0.8} caretFor={0} style={{ textAlign: "left" }} />
              <TypeNeon text={r.answer.split(" ").slice(1).join(" ")} f={f} start={R.reveal + 14} color={NEON.blue} size={108} speed={0.8} style={{ textAlign: "left" }} />
            </div>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 36, color: "#ffffffbb", marginLeft: 254, marginTop: 6, opacity: interpolate(f, [R.reveal + 18, R.reveal + 26], [0, 1], clamp) }}>{r.team}</div>
          </div>
        )}
        <div style={{ position: "absolute", left: hLeft, top: hTop }}>
          <HelmetCase src={r.helmet} pos={r.helmetPos} lit={reveal} tint={reveal > 0.5 ? NEON.blue : NEON.lime} w={hw} h={hh} />
        </div>
        <BrandBug />
      </AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: blackIn }} />
    </AbsoluteFill>
  );
};

const BonusScene: React.FC<{ b: NeonBonus; B: BonusT }> = ({ b, B }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lit = interpolate(f, [B.draw, B.drawEnd], [0.15, 1], clamp);
  const cut = powerCut(f, B.cut);
  const blackIn = interpolate(f, [0, 5], [1, 0], clamp);
  const push = interpolate(f, [0, B.len], [1.0, 1.06]);
  const label = flickerOn(f, 4);
  const g = glitch(f, 4, 10);
  const askIn = spring({ frame: f - B.ask, fps, config: { damping: 12, stiffness: 180 } });
  const q = glitch(f, B.ask, 8);
  const boxPulse = f >= B.ask ? pulse(f, 24, 0.5) : 0.6;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ opacity: Math.min(1, cut), filter: cut > 1 ? `brightness(${cut})` : undefined }}>
        <AbsoluteFill style={{ transform: `scale(${push})` }}>
          <BrickWall spill={NEON.pink} light={Math.max(label, lit)} spillY={26} />
          <Haze f={f + 999} tint={NEON.pink} amount={lit} />
        </AbsoluteFill>
        {/* BONUS ROUND sign */}
        <div style={{ position: "absolute", top: 190, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <div
            style={{
              padding: "10px 34px",
              borderRadius: 18,
              border: `4px solid ${mix("#ffffff", NEON.pink, 0.55)}`,
              boxShadow: label > 0.05 ? `0 0 10px ${NEON.pink}, 0 0 30px ${NEON.pink}, inset 0 0 16px ${NEON.pink}88` : "none",
              opacity: 0.25 + 0.75 * label,
              transform: `translate(${g.x}px, ${g.y}px) rotate(-3deg)`,
            }}
          >
            <NeonText color={NEON.pink} size={78} on={label} style={{ letterSpacing: 6, textShadow: g.split ? `${g.split}px 0 0 ${NEON.blue}, ${-g.split}px 0 0 ${NEON.lime}, 0 0 20px ${NEON.pink}` : undefined }}>
              {b.label}
            </NeonText>
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", justifyContent: "center" }}>
          <DrawnNumber text={b.number} f={f} size={370} R={B} />
        </div>
        <div style={{ position: "absolute", top: 730, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
          {b.clues.map((c, i) => (f >= B.clue[i] ? <ClueChip key={i} text={c} f={f} at={B.clue[i]} speed={Math.max(0.6, c.replace(/\*/g, "").length / Math.max(8, B.clueDur[i] * 0.85))} out={0} /> : <div key={i} style={{ height: 76 }} />))}
        </div>
        {/* the ask: no reveal, answer in the comments */}
        {f >= B.ask && (
          <div style={{ position: "absolute", top: 1100, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, transform: `scale(${0.85 + 0.15 * askIn})`, opacity: askIn }}>
            <TypeNeon text={b.ask[0]} f={f} start={B.ask} color={NEON.pink} size={120} speed={0.9} caretFor={0} style={{ textShadow: q.split ? `${q.split}px 0 0 ${NEON.blue}, 0 0 20px ${NEON.pink}, 0 0 60px ${NEON.pink}` : undefined }} />
            <TypeNeon text={b.ask[1]} f={f} start={B.ask + 14} color={NEON.white} size={60} speed={0.8} glowK={0.5} />
          </div>
        )}
        <div style={{ position: "absolute", left: 540 - 240, top: 1390, transform: `scale(${f >= B.ask ? 0.96 + 0.04 * boxPulse : 1})` }}>
          <HelmetCase lit={0} tint={f >= B.ask ? NEON.pink : NEON.lime} w={480} h={340} />
        </div>
        <BrandBug />
      </AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: blackIn }} />
    </AbsoluteFill>
  );
};

const PullBack: React.FC<{ p: NeonGuessReelProps; P: Sched["pull"] }> = ({ p, P }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zoom = spring({ frame: f, fps, config: { damping: 18, stiffness: 90 } });
  const k = pulse(f, 30, 0.35);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${interpolate(zoom, [0, 1], [1.15, 1])})` }}>
        <BrickWall spill={NEON.lime} light={k} spillY={38} />
        <Haze f={f + 600} tint={NEON.lime} amount={0.8} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ display: "flex", gap: 24 }}>
          {p.rounds.map((r, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
              <NeonText color={NEON.lime} size={150} on={k * flickerOn(f, i * 4)}>
                {r.number}
              </NeonText>
              <HelmetCase src={r.helmet} pos={r.helmetPos} lit={1} tint={NEON.lime} w={300} h={240} style={{ opacity: flickerOn(f, 4 + i * 4) }} />
            </div>
          ))}
        </div>
        <div style={{ height: 90 }} />
        <TypeNeon text={p.scorePrompt[0]} f={f} start={P.prompt} color={NEON.pink} size={112} speed={0.9} caretFor={0} />
        <TypeNeon text={p.scorePrompt[1]} f={f} start={P.prompt + 40} color={NEON.white} size={62} speed={0.9} glowK={0.5} />
      </AbsoluteFill>
      <BrandBug />
    </AbsoluteFill>
  );
};

const EndCard: React.FC<{ p: NeonGuessReelProps; C: Sched["card"] }> = ({ p, C }) => (
  <PremiumEnd kicker={p.endKicker} big={p.endNumber} bigPrefix="#" ask={p.endAsk} tagline={p.tagline} handle={p.handle} askAt={C.ask} tagAt={C.tag} />
);

export const NeonGuessReel: React.FC<NeonGuessReelProps> = (p) => {
  const { fps } = useVideoConfig();
  const S = neonSchedule(p);
  const vol = p.musicVolume ?? 0.9;
  const locks = (p.vo?.rounds ?? []).map((_, i) => (i === 2 ? "FINAL ANSWER?" : "LOCK IT IN…"));
  return (
    <LogoContext.Provider value={{ wordmark: p.logoWordmark, mark: p.logoMark }}>
    <AbsoluteFill style={{ backgroundColor: NEON.night }}>
      <Sequence durationInFrames={S.hook.len}>
        <HookScene p={p} H={S.hook} />
      </Sequence>
      {p.rounds.map((r, i) => (
        <Sequence key={i} from={S.rounds[i].start} durationInFrames={S.rounds[i].len}>
          <RoundScene r={r} idx={i} R={S.rounds[i]} lockLabel={locks[i] ?? "LOCK IT IN…"} />
        </Sequence>
      ))}
      {p.bonus && S.bonus ? (
        <Sequence from={S.bonus.start} durationInFrames={S.bonus.len}>
          <BonusScene b={p.bonus} B={S.bonus} />
        </Sequence>
      ) : null}
      <Sequence from={S.pull.start} durationInFrames={S.pull.len}>
        <PullBack p={p} P={S.pull} />
      </Sequence>
      <Sequence from={S.card.start} durationInFrames={S.card.len}>
        <EndCard p={p} C={S.card} />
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
            // duck the music well under the voice so every word is clear (soft 8-frame ramps)
            const duck = S.cues.reduce((m, v) => Math.max(m, interpolate(fr, [v.at - 8, v.at, v.at + v.dur, v.at + v.dur + 8], [0, 1, 1, 0], clamp)), 0);
            const end = Math.min(S.total, p.musicSeconds ? Math.floor(p.musicSeconds * fps) - 3 : S.total);
            return vol * (1 - 0.72 * duck) * interpolate(fr, [0, 6, end - 2 * fps, end], [0, 1, 1, 0], clamp);
          }}
        />
      ) : null}
    </AbsoluteFill>
    </LogoContext.Provider>
  );
};
