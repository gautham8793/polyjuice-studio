// The Neon Stack teaser reels from the client's "Reel.pdf" (18 Dec 2026), v2: every reel now opens on a HOOK and closes
// on the like / comment / share / follow END SLIDE, around the reel itself (the body):
//   forecast = Reel 2 "100% Chance of Glow" (NeonGlowForecast)   doctor = Reel 4 "The Glow Doctor" (NeonGlowDoctor)
//   box      = Reel 5 "Something's in the Box" (NeonGiftBox)     fire   = Reel 6 "Made by Fire" (NeonMadeByFire)
// Hook + end follow the client's brand direction (BRAND_DIRECTION.md): one matte colour wall, the sign centred in the upper
// half as LED neon on clear acrylic with 4 silver screws, crisp tubes with a white-hot core, glow only on the wall.
// Timeline + Indian-English voice (Sarvam) come from make_voice_teasers.py (props: hookLen, bodyLen, endStart, total, vo, bodyVo).
import React from "react";
import { AbsoluteFill, Audio, Img, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { BRAND } from "./NeonBrand";
import { NeonGiftBox } from "./NeonGiftBox";
import { NeonGlowDoctor } from "./NeonGlowDoctor";
import { NeonGlowForecast } from "./NeonGlowForecast";
import { NeonMadeByFire } from "./NeonMadeByFire";
import { Acrylic, ActSign, ANTON, back, MONT, N, powerOn, smooth, TEXT_SHADOW, Tube, Wall, WALL, Wipe } from "./NeonRoom";

type Vo = { id: string; src: string; at: number; dur: number };
export type TeaserKind = "forecast" | "doctor" | "box" | "fire";
export type TeaserProps = {
  logoWordmark: string; logoMark: string; kind: TeaserKind;
  hookLen: number; bodyLen: number; endStart: number; total: number;
  vo: Vo[]; bodyVo: Vo[]; actOffs?: number[]; voiceVolume?: number;
  segs?: [number, number][] | null; cues?: Record<string, number>; // 20-25 s cut: the body plays only these [from, to) frame ranges, muted
};
export const TEASER_FRAMES = 1300;

const PINK = "#FF3EA5", TEAL = "#19F0E0";
type Icon = { d: string; c: string; w?: number };
type Look = {
  wall: string; glow: string; accent: string; icons: Icon[]; kicker: string;
  h1: string; h1Size?: number; h2: string; h2Accent: string; endTitle: string; endAccent: string; sample: string;
};
// icons are drawn in a 100 x 100 box
const LOOKS: Record<TeaserKind, Look> = {
  forecast: {
    wall: WALL.blue, glow: PINK, accent: TEAL, kicker: "TONIGHT'S FORECAST",
    icons: [
      { d: "M 22 60 H 74 A 15 15 0 0 0 73 30 A 22 22 0 0 0 31 31 A 14.5 14.5 0 0 0 22 60 Z", c: TEAL },
      { d: "M 54 52 L 42 72 H 54 L 46 92", c: PINK },
    ],
    h1: "FORGET THE RAIN.", h2: "SOMETHING BRIGHTER IS COMING", h2Accent: "BRIGHTER",
    endTitle: "WHICH ROOM NEEDS THE GLOW FIRST?", endAccent: "GLOW", sample: "My bedroom. 100%.",
  },
  doctor: {
    wall: WALL.slate, glow: BRAND.mint, accent: BRAND.mint, kicker: "CASE FILE: YOUR ROOM",
    icons: [
      { d: "M 27 18 H 73 Q 80 18 80 25 V 87 Q 80 94 73 94 H 27 Q 20 94 20 87 V 25 Q 20 18 27 18 Z", c: BRAND.mint },
      { d: "M 38 12 H 62 V 25 H 38 Z", c: N.warm },
      { d: "M 32 44 H 68 M 32 58 H 68 M 32 72 H 54", c: N.warm },
    ],
    h1: "YOUR ROOM HAS A PROBLEM.", h2: "THE DOCTOR IS IN.", h2Accent: "DOCTOR",
    endTitle: "WHAT'S YOUR ROOM'S PRESCRIPTION?", endAccent: "PRESCRIPTION?", sample: "Rx: one neon sign that says HOME",
  },
  box: {
    wall: WALL.green, glow: BRAND.mint, accent: TEAL, kicker: "CHRISTMAS NIGHT",
    icons: [
      { d: "M 18 46 H 82 V 90 H 18 Z", c: N.red },
      { d: "M 12 32 H 88 V 46 H 12 Z", c: N.red },
      { d: "M 50 32 V 90", c: TEAL },
      { d: "M 50 31 C 42 13 26 14 31 25 C 34 31 43 31 50 31 C 57 31 66 31 69 25 C 74 14 58 13 50 31", c: TEAL },
    ],
    h1: "WOULD YOU OPEN IT...", h1Size: 104, h2: "IF IT WAS GLOWING?", h2Accent: "GLOWING?",
    endTitle: "WHAT'S INSIDE THE BOX?", endAccent: "INSIDE", sample: "A neon sign with my name on it",
  },
  fire: {
    wall: WALL.terracotta, glow: N.yellow, accent: N.yellow, kicker: "BEHIND THE GLOW",
    icons: [
      { d: "M 50 93 C 29 93 20 76 25 60 C 29 48 38 43 38 27 C 49 35 54 45 53 55 C 58 49 60 42 58 33 C 72 45 81 60 77 74 C 73 86 63 93 50 93 Z", c: N.yellow },
      { d: "M 50 87 C 41 87 37 79 40 70 C 43 63 48 60 48 53 C 56 60 61 69 59 78 C 57 84 54 87 50 87 Z", c: N.red },
    ],
    h1: "EVERY SIGN HAS A SECRET.", h2: "WATCH HOW IT'S MADE.", h2Accent: "MADE.",
    endTitle: "WHAT WOULD YOURS SAY?", endAccent: "YOURS", sample: "Dream big",
  },
};

const punch = (f: number, cues: number[], k = 0.035) => cues.reduce((s, c) => (f >= c ? s + k * Math.exp(-(f - c) / 5) : s), 0);
const pop = (f: number, at: number, k = 0.5) => { const t = (f - at) / 7; return t > 0 ? 1 + k * Math.max(0, 1 - back(t)) : 0; };
const accentText = (text: string, word: string, color: string) => {
  const i = text.indexOf(word);
  if (i < 0) return text;
  return <>{text.slice(0, i)}<span style={{ color, textShadow: `0 0 18px ${color}aa, ${TEXT_SHADOW}` }}>{word}</span>{text.slice(i + word.length)}</>;
};

// the reel's icon as a neon sign on acrylic
const IconSign: React.FC<{ look: Look; cx: number; cy: number; size: number; on: (i: number) => number; bob?: number }> = ({ look, cx, cy, size, on, bob = 0 }) => {
  const pad = size * 0.16;
  return (
    <div style={{ position: "absolute", left: 0, top: bob, width: 1080, height: 1920 }}>
      <Acrylic x={cx - size / 2 - pad} y={cy - size / 2 - pad} w={size + 2 * pad} h={size + 2 * pad} r={size * 0.12} tint={look.glow} />
      <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: "absolute", left: cx - size / 2, top: cy - size / 2, overflow: "visible" }}>
        {look.icons.map((ic, i) => <Tube key={i} d={ic.d} color={ic.c} w={ic.w ?? 3.6} on={on(i)} />)}
      </svg>
    </div>
  );
};

const LogoPill: React.FC<{ logo: string; kicker?: string; color: string; o?: number }> = ({ logo, kicker, color, o = 1 }) => (
  <div style={{ opacity: o }}>
    <div style={{ position: "absolute", top: 58, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ padding: "14px 30px", borderRadius: 40, background: "rgba(6,7,11,0.72)", boxShadow: "0 6px 18px rgba(0,0,0,0.3)" }}>
        <Img src={staticFile(logo)} style={{ width: 270, height: 45, display: "block" }} />
      </div>
    </div>
    {kicker ? (
      <div style={{ position: "absolute", top: 160, left: 0, right: 0, textAlign: "center", fontFamily: MONT, fontWeight: 900, fontSize: 36, letterSpacing: 5, color: "#fff", textShadow: TEXT_SHADOW }}>
        <span style={{ color }}>●</span>&nbsp; {kicker}
      </div>
    ) : null}
  </div>
);

// ---------- HOOK ----------
const HookScene: React.FC<{ look: Look; len: number; h1: number; h2: number; logo: string }> = ({ look, len, h1, h2, logo }) => {
  const f = useCurrentFrame();
  const off = f >= len - 5 ? [0.4, 1, 0.2, 0, 0][f - (len - 5)] : 1; // the sign flickers off, hard cut into the reel
  const zoom = 1 + 0.05 * (f / len) + punch(f, [h1, h2]);
  const sh = f >= h1 && f < h1 + 6 ? (random(`hk${f}`) - 0.5) * 16 * (1 - (f - h1) / 6) : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#000" }}>
      <AbsoluteFill style={{ opacity: off }}>
        <Wall color={look.wall} glow={look.glow} on={0.85} cy={600} />
        <AbsoluteFill style={{ transform: `translate(${sh}px, ${sh * 0.6}px) scale(${zoom})`, transformOrigin: "50% 40%" }}>
          <LogoPill logo={logo} kicker={look.kicker} color={look.accent} />
          <IconSign look={look} cx={540} cy={600} size={440} on={(i) => powerOn(f, 1 + i * 3)} bob={Math.sin(f / 20) * 4} />
          <div style={{ position: "absolute", top: 960, left: 60, right: 60, display: "flex", flexDirection: "column", alignItems: "center", gap: 34, textAlign: "center", fontFamily: ANTON, color: "#fff", textShadow: TEXT_SHADOW }}>
            <div style={{ fontSize: look.h1Size ?? 124, lineHeight: 1.02, opacity: f >= h1 ? 1 : 0, transform: `scale(${pop(f, h1) || 1})` }}>{look.h1}</div>
            <div style={{ fontSize: 112, lineHeight: 1.02, opacity: f >= h2 ? 1 : 0, transform: `scale(${pop(f, h2) || 1})` }}>{accentText(look.h2, look.h2Accent, look.accent)}</div>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- END SLIDE ----------
const EndScene: React.FC<{ look: Look; len: number; q1: number; q2: number; act: number; offs?: number[]; logo: string }> = ({ look, len, q1, q2, act, offs, logo }) => {
  const f = useCurrentFrame();
  const actsOn = f >= act - 4;
  const lowerOut = actsOn ? Math.max(0, 1 - (f - (act - 4)) / 4) : 1;
  const zoom = 1 + punch(f, [q1, q2, act], 0.025);
  const typed = look.sample.slice(0, Math.max(0, Math.floor((f - Math.min(q2, q1 + 10)) / 1.1)));
  const caret = Math.floor(f / 8) % 2 === 0;
  const arrowY = Math.abs(Math.sin(f / 6)) * -16;
  const boxIn = smooth(Math.min(1, Math.max(0, (f - q1 - 10) / 8)));
  const iconPop = (i: number) => powerOn(f, 4 + i * 3);
  return (
    <Wipe f={f} color={look.accent}>
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Wall color={look.wall} glow={look.glow} on={0.85} cy={430} />
        <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "50% 40%" }}>
          <LogoPill logo={logo} color={look.accent} />
          <IconSign look={look} cx={540} cy={420} size={290} on={iconPop} bob={Math.sin(f / 20) * 4} />
          <div style={{ position: "absolute", top: 690, left: 70, right: 70, textAlign: "center", fontFamily: ANTON, fontSize: 112, lineHeight: 1.04, color: "#fff", textShadow: TEXT_SHADOW, opacity: f >= q1 ? 1 : 0, transform: `scale(${pop(f, q1, 0.4) || 1})` }}>
            {accentText(look.endTitle, look.endAccent, look.accent)}
          </div>
          <div style={{ opacity: lowerOut }}>
            {/* comment box: the sample answer types in on "comment" */}
            <div style={{ position: "absolute", top: 1110, left: 110, width: 860, height: 240, borderRadius: 30, background: "rgba(8,9,14,0.8)", border: "3px solid rgba(255,255,255,0.5)", boxShadow: "0 14px 30px rgba(0,0,0,0.35)", opacity: boxIn, transform: `translateY(${(1 - boxIn) * 60}px)` }}>
              <div style={{ position: "absolute", top: 26, left: 30, display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ width: 54, height: 54, borderRadius: 27, background: `linear-gradient(135deg, ${BRAND.violet}, ${BRAND.mint})` }} />
                <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 30, color: "#ffffffaa" }}>Add a comment...</div>
              </div>
              <div style={{ position: "absolute", top: 112, left: 34, right: 150, fontFamily: MONT, fontWeight: 800, fontSize: 44, lineHeight: 1.2, color: "#fff" }}>
                {typed}<span style={{ opacity: caret ? 1 : 0, color: look.accent }}>|</span>
              </div>
              <div style={{ position: "absolute", right: 28, bottom: 30, padding: "10px 22px", borderRadius: 22, background: typed.length === look.sample.length ? look.accent : "rgba(255,255,255,0.15)", fontFamily: MONT, fontWeight: 900, fontSize: 28, color: typed.length === look.sample.length ? "#0b0c10" : "#ffffff88" }}>POST</div>
            </div>
            <div style={{ position: "absolute", top: 1420, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 22, opacity: f >= q2 ? 1 : 0, transform: `scale(${pop(f, q2, 0.4) || 1})` }}>
              <svg width={56} height={62} viewBox="0 0 70 70" style={{ transform: `translateY(${arrowY}px)` }}><path d="M 35 6 L 35 56 M 14 36 L 35 58 L 56 36" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></svg>
              <div style={{ fontFamily: ANTON, fontSize: 88, color: "#fff", textShadow: TEXT_SHADOW }}>COMMENT BELOW</div>
              <svg width={56} height={62} viewBox="0 0 70 70" style={{ transform: `translateY(${arrowY}px)` }}><path d="M 35 6 L 35 56 M 14 36 L 35 58 L 56 36" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
          </div>
          {actsOn ? <ActSign f={f} at={act} offs={offs} tag="SO YOU DON'T MISS THE LAUNCH" /> : null}
        </AbsoluteFill>
      </AbsoluteFill>
    </Wipe>
  );
};

const Body: React.FC<{ p: TeaserProps }> = ({ p }) => {
  const common = { logoWordmark: p.logoWordmark, logoMark: p.logoMark, vo: p.bodyVo, voiceVolume: p.voiceVolume };
  if (p.kind === "forecast") return <NeonGlowForecast {...common} sfx={false} jingleVolume={0} />;
  if (p.kind === "doctor") return <NeonGlowDoctor {...common} />;
  if (p.kind === "box") return <NeonGiftBox {...common} />;
  return <NeonMadeByFire {...common} len={p.bodyLen} />;
};

export const NeonTeaser: React.FC<TeaserProps> = (p) => {
  const look = LOOKS[p.kind];
  const at = (id: string) => p.vo.find((v) => v.id === id)?.at ?? p.cues?.[id] ?? 0;
  const endLen = p.total - p.endStart;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Sequence from={0} durationInFrames={p.hookLen}><HookScene look={look} len={p.hookLen} h1={at("h1")} h2={at("h2")} logo={p.logoWordmark} /></Sequence>
      {p.segs && p.kind !== "fire" ? (
        p.segs.map(([a, b], i) => {
          const out = p.hookLen + p.segs!.slice(0, i).reduce((n, [x, y]) => n + y - x, 0);
          return (
            <Sequence key={`s${i}`} from={out} durationInFrames={b - a}>
              <Sequence from={-a}><Body p={{ ...p, bodyVo: [] }} /></Sequence>
            </Sequence>
          );
        })
      ) : (
        <Sequence from={p.hookLen} durationInFrames={p.bodyLen}><Body p={p} /></Sequence>
      )}
      <Sequence from={p.endStart} durationInFrames={endLen}>
        <EndScene look={look} len={endLen} q1={at("q1") - p.endStart} q2={at("q2") - p.endStart} act={at("act") - p.endStart} offs={p.actOffs} logo={p.logoWordmark} />
      </Sequence>
      {p.vo.map((v, i) => (
        <Sequence key={i} from={v.at} durationInFrames={v.dur + 6}>
          <Audio src={staticFile(v.src)} volume={p.voiceVolume ?? 1} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
export const teaserTotal = (p: TeaserProps) => p.total ?? TEASER_FRAMES;
