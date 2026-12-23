// The Neon Stack, Reel 9: "Guess the brand from its tagline" (Hinglish; 1080x1920; length from the voice-over).
// Hook → 5 rounds (tagline as an acrylic neon sign over a blurred real food photo, spoken hint, think ring; no
// answer yet) → re-hook → answer key (brands revealed one by one) → score card → premium end slide.
// Voice + sitar/tabla music only, no SFX. Brand names are shown as text only, never brand logos or packs.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, clamp, flickerOn, LogoContext, NEON, NeonText, SANS, TUBE } from "./NeonBrand";
import { BonusQuestion, BrandBug, Finish, outroPlan, PauseRing, PremiumEnd, TypeWrap } from "./NeonParts";
import type { BonusQ } from "./NeonParts";
import { QuoteSign } from "./NeonQuoteReel";

type Cue = { src: string; dur: number };
export type TaglineRound = { tagline: string; color: string; hint: string; answer: string; photo: string; pos?: string };
export type NeonTaglineReelProps = {
  hook: string;
  hookSub: string;
  hookPhoto: string;
  roundLabel: string; // "ROUND"
  hintLabel: string;
  think: string;
  rounds: TaglineRound[];
  rehook?: string;
  rehookAfter?: number;
  keyTitle: string;
  scoreTitle: string;
  scores: { range: string; text: string; color: string }[];
  endKicker: string;
  endBig: string;
  endAsk: string[];
  bonus?: BonusQ; // bonus question before the end slide
  actLabels?: string[]; // Save / Share / Follow
  neonEnd?: boolean; // neon Save / Share / Follow end slide (with or without the bonus scene)
  tagline: string;
  handle: string;
  logoWordmark: string;
  logoMark: string;
  music: string;
  musicVolume?: number;
  vo?: Record<string, Cue>;
};

const GAP = 8;
const THINK = 84;

export const taglineSchedule = (p: NeonTaglineReelProps) => {
  const vo = p.vo ?? {};
  const cues: { src: string; at: number; dur: number }[] = [];
  const say = (k: string, at: number) => {
    const c = vo[k];
    if (c) cues.push({ src: c.src, at, dur: c.dur });
    return at + (c?.dur ?? 45);
  };
  const hookLen = Math.max(say("h1", 8) + 18, 110);
  let at = hookLen;
  let rehook: { start: number; len: number } | undefined;
  const rounds = p.rounds.map((_, i) => {
    if (p.rehook && p.rehookAfter === i) {
      const len = Math.max(say("rh", at + 6) - at + 16, 66);
      rehook = { start: at, len };
      at += len;
    }
    const start = at;
    const vEnd = say(`t${i + 1}`, start + 16) - start;
    const ring = vEnd + 6;
    const len = ring + THINK + 12;
    at += len;
    return { start, len, ring };
  });
  const key = { start: at, len: 0, rowAt: [] as number[] };
  let t = say("k0", at + 8) + GAP;
  p.rounds.forEach((_, i) => {
    key.rowAt.push(t - at);
    t = say(`k${i + 1}`, t) + GAP;
  });
  key.len = t - at + 36;
  at += key.len;
  const score = { start: at, len: Math.max(say("s1", at + 10) - at + 40, 140) };
  at += score.len;
  const O = p.neonEnd || p.bonus ? outroPlan(p.bonus, (k) => vo[k], at, "e2") : undefined;
  O?.cues.forEach((c) => cues.push({ key: "outro", ...c } as never));
  const endStart = O ? O.endStart : at;
  let tag: number;
  let endLen: number;
  if (O) {
    tag = O.end.tag;
    endLen = O.end.len;
  } else {
    let et = say("e1", endStart + 10) - endStart;
    tag = Math.max(et + GAP, 52);
    et = say("e2", endStart + tag) - endStart;
    endLen = Math.max(et + 40, 150);
  }
  return { hookLen, rounds, rehook, key, score, end: { start: endStart, len: endLen, ask: 12, tag, acts: O?.end.acts }, bonus: O?.bonus, total: endStart + endLen, cues };
};

export const NEON_TAGLINE_FRAMES = 1800;

const Bg: React.FC<{ photo: string; pos?: string; blur?: number; bright?: number; zoom?: number }> = ({ photo, pos, blur = 12, bright = 0.34, zoom = 1.12 }) => (
  <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#000" }}>
    <Img src={staticFile(photo)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: pos ?? "50% 50%", transform: `scale(${zoom})`, filter: `blur(${blur}px) brightness(${bright}) saturate(0.9)` }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.5) 0%, transparent 28%, transparent 62%, rgba(0,0,0,0.8) 100%)" }} />
  </AbsoluteFill>
);

const HookScene: React.FC<{ p: NeonTaglineReelProps; len: number }> = ({ p, len }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Bg photo={p.hookPhoto} blur={4} bright={0.45} zoom={interpolate(f, [0, len], [1.05, 1.14])} />
      <div style={{ position: "absolute", top: 520, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        {p.hook.split("|").map((l, i) => (
          <NeonText key={i} color={i === 0 ? NEON.white : NEON.pink} size={128} on={flickerOn(f, 4 + i * 8)}>
            {l}
          </NeonText>
        ))}
      </div>
      <div style={{ position: "absolute", top: 960, left: 80, right: 80, display: "flex", justifyContent: "center" }}>
        <TypeWrap text={p.hookSub} f={f} start={22} speed={1.1} caret={BRAND.mint} caretH={58} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 60, lineHeight: 1.22, textAlign: "center", color: "#fff", textShadow: "0 4px 24px rgba(0,0,0,0.9)" }} />
      </div>
      <BrandBug />
    </AbsoluteFill>
  );
};

const RoundScene: React.FC<{ r: TaglineRound; p: NeonTaglineReelProps; idx: number; ring: number }> = ({ r, p, idx, ring }) => {
  const f = useCurrentFrame();
  const on = flickerOn(f, 8);
  const pill = interpolate(f, [0, 8], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Bg photo={r.photo} pos={r.pos} zoom={interpolate(f, [0, 300], [1.1, 1.18], clamp)} />
      <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: pill }}>
        <div style={{ padding: "12px 34px", borderRadius: 999, background: "rgba(0,0,0,0.6)", border: `2px solid ${r.color}`, boxShadow: `0 0 16px ${r.color}66`, fontFamily: SANS, fontWeight: 800, fontSize: 38, letterSpacing: 8, color: "#fff" }}>{`${p.roundLabel} ${idx + 1}/${p.rounds.length}`}</div>
      </div>
      <div style={{ position: "absolute", top: 420, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <QuoteSign text={r.tagline} color={r.color} on={on} width={920} f={f + idx * 11} cable={false} />
      </div>
      <div style={{ position: "absolute", top: 1130, left: 80, right: 80, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, letterSpacing: 10, color: r.color, opacity: interpolate(f, [30, 40], [0, 1], clamp) }}>{p.hintLabel}</div>
        <TypeWrap text={r.hint} f={f} start={40} speed={1.1} caret={r.color} caretH={56} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 58, lineHeight: 1.22, textAlign: "center", color: "#fff", textShadow: "0 4px 24px rgba(0,0,0,0.95)" }} />
      </div>
      <div style={{ position: "absolute", top: 1530, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <PauseRing f={f} at={ring} len={THINK} label={p.think} color={r.color} />
      </div>
      <BrandBug />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: interpolate(f, [0, 6], [1, 0], clamp) }} />
    </AbsoluteFill>
  );
};

const RehookScene: React.FC<{ text: string; photo: string }> = ({ text, photo }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Bg photo={photo} blur={16} bright={0.25} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: 80 }}>
        <div style={{ transform: `scale(${interpolate(f, [0, 10], [1.15, 1], clamp)})` }}>
          <TypeWrap text={text} f={f} start={2} speed={1.3} caret={BRAND.mint} caretH={90} style={{ fontFamily: TUBE, fontSize: 100, lineHeight: 1.12, textAlign: "center", color: "#fff", textShadow: `0 0 10px #fff, 0 0 30px ${BRAND.violet}, 0 0 60px ${BRAND.violet}` }} />
        </div>
      </AbsoluteFill>
      <BrandBug />
    </AbsoluteFill>
  );
};

const KeyScene: React.FC<{ p: NeonTaglineReelProps; rowAt: number[] }> = ({ p, rowAt }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Bg photo={p.hookPhoto} blur={18} bright={0.2} />
      <div style={{ position: "absolute", top: 230, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <NeonText color={NEON.lime} size={110} on={flickerOn(f, 2)}>
          {p.keyTitle}
        </NeonText>
      </div>
      <div style={{ position: "absolute", top: 470, left: 60, right: 60, display: "flex", flexDirection: "column", gap: 26 }}>
        {p.rounds.map((r, i) => {
          const shown = f >= rowAt[i] - 2;
          const pop = interpolate(f, [rowAt[i] - 2, rowAt[i] + 8], [0.6, 1], clamp);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 26, padding: "22px 30px", borderRadius: 28, background: "rgba(8,8,16,0.78)", border: `3px solid ${shown ? r.color : "#ffffff22"}`, boxShadow: shown ? `0 0 22px ${r.color}55` : "none" }}>
              <div style={{ flexShrink: 0, width: 80, height: 80, borderRadius: 40, display: "flex", alignItems: "center", justifyContent: "center", background: shown ? r.color : "#1b1b26", fontFamily: SANS, fontWeight: 800, fontSize: 44, color: "#0b0b12" }}>{i + 1}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 32, color: "#ffffffaa", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{`“${r.tagline.replace(/\|/g, " ")}”`}</div>
                <div style={{ fontFamily: TUBE, fontSize: 72, lineHeight: 1.1, color: "#fff", textShadow: shown ? `0 0 10px ${r.color}, 0 0 26px ${r.color}` : "none", opacity: shown ? 1 : 0.35, transform: `scale(${shown ? pop : 1})`, transformOrigin: "left center" }}>{shown ? r.answer : "? ? ?"}</div>
              </div>
            </div>
          );
        })}
      </div>
      <BrandBug />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: interpolate(f, [0, 6], [1, 0], clamp) }} />
    </AbsoluteFill>
  );
};

const ScoreScene: React.FC<{ p: NeonTaglineReelProps }> = ({ p }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: "#07070d" }}>
      <div style={{ position: "absolute", top: 330, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <NeonText color={NEON.pink} size={110} on={flickerOn(f, 2)}>
          {p.scoreTitle}
        </NeonText>
      </div>
      <div style={{ position: "absolute", top: 620, left: 90, right: 90, display: "flex", flexDirection: "column", gap: 40 }}>
        {p.scores.map((s, i) => {
          const on = interpolate(f, [12 + i * 10, 22 + i * 10], [0, 1], clamp);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 36, padding: "30px 40px", borderRadius: 30, border: `3px solid ${s.color}`, boxShadow: `0 0 24px ${s.color}55`, background: "rgba(255,255,255,0.03)", opacity: on, transform: `translateY(${(1 - on) * 40}px)` }}>
              <div style={{ fontFamily: TUBE, fontSize: 96, color: "#fff", textShadow: `0 0 12px ${s.color}, 0 0 30px ${s.color}`, minWidth: 220 }}>{s.range}</div>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 54, color: "#fff" }}>{s.text}</div>
            </div>
          );
        })}
      </div>
      <BrandBug />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: interpolate(f, [0, 6], [1, 0], clamp) }} />
    </AbsoluteFill>
  );
};

export const NeonTaglineReel: React.FC<NeonTaglineReelProps> = (p) => {
  const { fps } = useVideoConfig();
  const S = taglineSchedule(p);
  const vol = p.musicVolume ?? 0.45;
  const duck = (fr: number) => S.cues.reduce((m, v) => Math.max(m, interpolate(fr, [v.at - 8, v.at, v.at + v.dur, v.at + v.dur + 8], [0, 1, 1, 0], clamp)), 0);
  return (
    <LogoContext.Provider value={{ wordmark: p.logoWordmark, mark: p.logoMark }}>
      <AbsoluteFill style={{ backgroundColor: NEON.night }}>
        <Sequence durationInFrames={S.hookLen}>
          <HookScene p={p} len={S.hookLen} />
        </Sequence>
        {S.rehook && p.rehook ? (
          <Sequence from={S.rehook.start} durationInFrames={S.rehook.len}>
            <RehookScene text={p.rehook} photo={p.rounds[p.rehookAfter ?? 0].photo} />
          </Sequence>
        ) : null}
        {p.rounds.map((r, i) => (
          <Sequence key={i} from={S.rounds[i].start} durationInFrames={S.rounds[i].len}>
            <RoundScene r={r} p={p} idx={i} ring={S.rounds[i].ring} />
          </Sequence>
        ))}
        <Sequence from={S.key.start} durationInFrames={S.key.len}>
          <KeyScene p={p} rowAt={S.key.rowAt} />
        </Sequence>
        <Sequence from={S.score.start} durationInFrames={S.score.len}>
          <ScoreScene p={p} />
        </Sequence>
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
            <Audio src={staticFile(v.src)} />
          </Sequence>
        ))}
        {p.music ? <Audio src={staticFile(p.music)} volume={(fr) => vol * (1 - 0.68 * duck(fr)) * interpolate(fr, [0, 6, S.total - 2 * fps, S.total], [0, 1, 1, 0], clamp)} /> : null}
      </AbsoluteFill>
    </LogoContext.Provider>
  );
};
