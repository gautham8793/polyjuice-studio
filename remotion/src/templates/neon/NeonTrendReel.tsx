// The Neon Stack, Reel 4: "This is your sign" (trend format; 1080x1920; length set by the voice-over).
// POV phone scroll that stops on "If you're seeing this…" → a big warm-white THIS IS YOUR SIGN flickers on
// (E1) → fast power-cut (E5) moments, each a custom sign in a real place (cafe, bedroom, a gift, a 2027
// party) with its line typed under it → premium end slide. Voice + music, no SFX.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, BrickWall, clamp, flickerOn, Haze, LogoContext, mix, NEON, NeonText, powerCut, pulse, SANS, TUBE } from "./NeonBrand";
import { BonusQuestion, BrandBug, Finish, outroPlan, PremiumEnd, TypeWrap } from "./NeonParts";
import type { BonusQ } from "./NeonParts";
import { QuoteSign } from "./NeonQuoteReel";

type Cue = { src: string; dur: number };
type Moment = { sign: string; color: string; line: string; vo: string; bg: "photo" | "gift" | "party" | "wedding" | "balcony"; photo?: string; photoPos?: string };

export type NeonTrendReelProps = {
  scrollText: string; // "If you're seeing this…"
  bigSign: string; // "THIS IS|YOUR SIGN"
  moments: Moment[];
  rehook?: string; // "Wait… the last one is for YOU 👀"
  rehookAfter?: number;
  comment?: { user: string; text: string; sign: string; color: string; label: string }; // comment → neon mock-up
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

const GAP = 6;

export const trendSchedule = (p: NeonTrendReelProps) => {
  const vo = p.vo ?? {};
  const cues: { src: string; at: number; dur: number }[] = [];
  const say = (k: string, at: number) => {
    const c = vo[k];
    if (c) cues.push({ src: c.src, at, dur: c.dur });
    return at + (c?.dur ?? 40);
  };
  const scrollEnd = Math.max(say("v1", 34) + 8, 70);
  let at = scrollEnd;
  const big = { start: at, len: 0 };
  big.len = Math.max(say("v2", at + 14) - at + 14, 54);
  at += big.len;
  let rehook: { start: number; len: number } | undefined;
  const moments = p.moments.map((m, i) => {
    if (p.rehook && p.rehookAfter === i) {
      const len = Math.max(say("rh", at + 6) - at + 16, 62);
      rehook = { start: at, len };
      at += len;
    }
    const start = at;
    const len = Math.max(say(m.vo, start + 8) - start + 30, 108);
    at += len;
    return { start, len };
  });
  let comment: { start: number; len: number; type: number; sign: number } | undefined;
  if (p.comment) {
    const start = at;
    const e1 = say("c1", start + 8) - start;
    const sign = Math.max(e1 + 6, 70);
    const e2 = say("c2", start + sign + 4) - start;
    const len = Math.max(e2 + 24, sign + 70);
    comment = { start, len, type: 10, sign };
    at += len;
  }
  const O = p.neonEnd || p.bonus ? outroPlan(p.bonus, (k) => vo[k], at, "v8") : undefined;
  O?.cues.forEach((c) => cues.push({ key: "outro", ...c } as never));
  const endStart = O ? O.endStart : at;
  let tag: number;
  let endLen: number;
  if (O) {
    tag = O.end.tag;
    endLen = O.end.len;
  } else {
    let et = say("v7", endStart + 10) - endStart;
    tag = Math.max(et + GAP + 4, 52);
    et = say("v8", endStart + tag) - endStart;
    endLen = Math.max(et + 40, 150);
  }
  return { scrollEnd, big, moments, rehook, comment, end: { start: endStart, len: endLen, ask: 12, tag, acts: O?.end.acts }, bonus: O?.bonus, total: endStart + endLen, cues };
};

export const NEON_TREND_FRAMES = 600;

// ---------- scene pieces ----------

const PhoneScroll: React.FC<{ text: string; len: number }> = ({ text, len }) => {
  const f = useCurrentFrame();
  // fast scroll that decelerates to a stop
  const t = interpolate(f, [0, 34], [0, 1], clamp);
  const ease = 1 - Math.pow(1 - t, 3);
  const offset = ease * 2600;
  const blur = interpolate(f, [0, 20, 34], [10, 6, 0], clamp);
  const cards = Array.from({ length: 9 }).map((_, i) => {
    const hue = (i * 47) % 360;
    return (
      <div key={i} style={{ height: 300, margin: "0 0 18px", borderRadius: 22, background: `linear-gradient(135deg, hsl(${hue}, 40%, 22%), hsl(${(hue + 40) % 360}, 45%, 14%))`, position: "relative" }}>
        <div style={{ position: "absolute", top: 18, left: 18, width: 48, height: 48, borderRadius: 24, background: "#ffffff33" }} />
        <div style={{ position: "absolute", top: 30, left: 80, width: 200, height: 14, borderRadius: 7, background: "#ffffff33" }} />
      </div>
    );
  });
  return (
    <AbsoluteFill style={{ backgroundColor: "#050508", alignItems: "center", justifyContent: "center" }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 40% at 50% 50%, ${BRAND.violet}22, transparent 70%)` }} />
      <div style={{ width: 760, height: 1540, borderRadius: 90, border: "14px solid #1a1a22", background: "#0a0a10", overflow: "hidden", position: "relative", boxShadow: "0 40px 120px rgba(0,0,0,0.8), inset 0 0 0 2px #2a2a34", transform: `scale(${interpolate(f, [34, len], [1, 1.06], clamp)})` }}>
        <div style={{ position: "absolute", top: 22, left: "50%", marginLeft: -70, width: 140, height: 36, borderRadius: 18, background: "#000", zIndex: 3 }} />
        <div style={{ position: "absolute", inset: "90px 24px 24px", filter: `blur(${blur}px)` }}>
          <div style={{ transform: `translateY(${-offset}px)` }}>
            {cards}
            {/* the card it stops on */}
            <div style={{ height: 1100, borderRadius: 26, background: "#0b0b12", border: `2px solid ${NEON.white}33`, display: "flex", alignItems: "center", justifyContent: "center", padding: 40 }}>
              <TypeWrap text={text} f={f} start={38} speed={0.8} caret={NEON.white} caretH={90} style={{ fontFamily: TUBE, fontSize: 104, lineHeight: 1.1, textAlign: "center", color: "#fff", textShadow: `0 0 10px #fff, 0 0 30px ${BRAND.violet}` }} />
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const BlurPhotoBg: React.FC<{ src: string; pos?: string; tint: string; f: number; len: number }> = ({ src, pos = "50% 50%", tint, f, len }) => (
  <AbsoluteFill style={{ backgroundColor: "#05050a", overflow: "hidden" }}>
    <Img src={staticFile(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${interpolate(f, [0, len], [1.14, 1.06])})`, filter: "blur(7px) brightness(0.55) saturate(0.9)" }} />
    <AbsoluteFill style={{ background: tint, mixBlendMode: "color", opacity: 0.18 }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, transparent 25%, transparent 62%, rgba(0,0,0,0.85) 100%)" }} />
  </AbsoluteFill>
);

const GiftBg: React.FC<{ f: number; color: string }> = ({ f, color }) => {
  const lid = interpolate(f, [4, 22], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#0d0710" }}>
      {/* warm bokeh fairy lights */}
      {Array.from({ length: 26 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: random(`gx${i}`) * 1080, top: random(`gy${i}`) * 1000, width: 40 + random(`gs${i}`) * 80, height: 40 + random(`gs${i}`) * 80, borderRadius: "50%", background: ["#FFD9A0", "#FFB86B", color][i % 3], opacity: 0.12 + 0.12 * Math.sin(f / 12 + i), filter: "blur(6px)" }} />
      ))}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <rect x={0} y={1670} width={1080} height={250} fill="#120a0c" />
        <g transform="translate(0 150)">
        {/* the box */}
        <rect x={330} y={1260} width={420} height={300} rx={12} fill="#2a0f2a" stroke={mix("#ffffff", color, 0.4)} strokeWidth={4} />
        <rect x={522} y={1260} width={36} height={300} fill={mix("#ffffff", color, 0.3)} opacity={0.85} />
        <g transform={`translate(${lid * -150} ${lid * 30}) rotate(${lid * -32} 330 1240)`}>
          <rect x={310} y={1200} width={460} height={70} rx={10} fill="#3a1438" stroke={mix("#ffffff", color, 0.4)} strokeWidth={4} />
          <rect x={522} y={1200} width={36} height={70} fill={mix("#ffffff", color, 0.3)} />
          <path d="M540 1200 q-70 -80 -110 -20 q40 30 110 20 q70 -80 110 -20 q-40 30 -110 20" fill="none" stroke={mix("#ffffff", color, 0.3)} strokeWidth={10} />
        </g>
        </g>
      </svg>
      {/* glow rising out of the open box */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 30% 22% at 50% 72%, ${color}${lid > 0.5 ? "66" : "00"}, transparent 70%)`, mixBlendMode: "screen" }} />
    </AbsoluteFill>
  );
};

const PartyBg: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill>
    <BrickWall spill="#FFD9A0" light={0.85} spillY={34} />
    {Array.from({ length: 6 }).map((_, i) => {
      const x = [90, 230, 860, 990, 160, 930][i];
      const y = [320, 230, 260, 360, 520, 540][i] + Math.sin(f / 20 + i) * 10;
      const c = [NEON.pink, "#FFD34D", BRAND.mint, BRAND.violet, NEON.blue, NEON.pink][i];
      return (
        <svg key={i} width={130} height={260} style={{ position: "absolute", left: x - 65, top: y }}>
          <ellipse cx={65} cy={70} rx={52} ry={64} fill={`${c}aa`} />
          <ellipse cx={48} cy={48} rx={12} ry={18} fill="#ffffff55" />
          <path d={`M65 134 q-10 40 6 80 q-14 30 0 46`} stroke="#ffffff66" strokeWidth={2} fill="none" />
        </svg>
      );
    })}
    {Array.from({ length: 40 }).map((_, i) => {
      const x = (i * 197) % 1080;
      const y = ((i * 311 + f * (2 + (i % 4))) % 2100) - 100;
      const c = [NEON.pink, BRAND.mint, "#FFD34D", BRAND.violet][i % 4];
      return <div key={i} style={{ position: "absolute", left: x, top: y, width: 12, height: 20, borderRadius: 3, background: c, opacity: 0.6, transform: `rotate(${(f * 5 + i * 40) % 360}deg)` }} />;
    })}
  </AbsoluteFill>
);

const WeddingBg: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, #1a0a10 0%, #2a0f14 60%, #120608 100%)" }}>
    {/* drapes */}
    {Array.from({ length: 9 }).map((_, i) => (
      <div key={i} style={{ position: "absolute", left: i * 130 - 30, top: 0, width: 150, height: 1920, background: `linear-gradient(90deg, rgba(255,240,230,0.05), rgba(255,240,230,${0.1 + (i % 2) * 0.05}), rgba(255,240,230,0.04))` }} />
    ))}
    {/* marigold strings */}
    {Array.from({ length: 11 }).map((_, k) => (
      <div key={k} style={{ position: "absolute", left: 40 + k * 100, top: -20 + (k % 2) * 30, display: "flex", flexDirection: "column", gap: 6 }}>
        {Array.from({ length: 5 + (k % 3) * 2 }).map((__, j) => (
          <div key={j} style={{ width: 30, height: 30, borderRadius: 15, background: j % 5 === 4 ? "#ffffff" : j % 2 ? "#FF9A1F" : "#FFC21F", boxShadow: "0 0 10px #ff9a1f66", transform: `translateX(${Math.sin(f / 30 + k + j / 3) * 3}px)` }} />
        ))}
      </div>
    ))}
    {/* warm fairy lights */}
    {Array.from({ length: 40 }).map((_, i) => (
      <div key={`l${i}`} style={{ position: "absolute", left: random(`wl${i}`) * 1080, top: 900 + random(`wt${i}`) * 900, width: 10, height: 10, borderRadius: 5, background: "#FFE2A8", boxShadow: "0 0 14px #FFD27A, 0 0 30px #FFB84A", opacity: 0.5 + 0.5 * Math.sin(f / 8 + i) }} />
    ))}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 70% at 50% 40%, transparent 40%, rgba(0,0,0,0.6) 100%)" }} />
  </AbsoluteFill>
);

const BalconyBg: React.FC<{ f: number; color: string }> = ({ f, color }) => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, #060818 0%, #0c1030 55%, #07070d 100%)" }}>
    {/* city bokeh */}
    {Array.from({ length: 34 }).map((_, i) => (
      <div key={i} style={{ position: "absolute", left: random(`cb${i}`) * 1080, top: 700 + random(`ct${i}`) * 500, width: 30 + random(`cs${i}`) * 60, height: 30 + random(`cs${i}`) * 60, borderRadius: "50%", background: ["#FFD27A", "#7FB8FF", "#FF8FB8"][i % 3], opacity: 0.18, filter: "blur(8px)" }} />
    ))}
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {/* string lights */}
      <path d="M0 260 Q540 420 1080 260" stroke="#2a2a34" strokeWidth={3} fill="none" />
      {Array.from({ length: 13 }).map((_, i) => {
        const x = i * 90;
        const y = 260 + Math.sin((i / 12) * Math.PI) * 160;
        return <circle key={i} cx={x} cy={y + 16} r={10} fill="#FFE2A8" opacity={0.6 + 0.4 * Math.sin(f / 7 + i)} style={{ filter: "drop-shadow(0 0 10px #FFD27A)" }} />;
      })}
      {/* railing + floor + plants */}
      <rect x={0} y={1320} width={1080} height={16} fill="#1e1e28" />
      {Array.from({ length: 19 }).map((_, i) => (
        <rect key={i} x={20 + i * 58} y={1336} width={10} height={300} fill="#17171f" />
      ))}
      <rect x={0} y={1636} width={1080} height={284} fill="#0b0b10" />
      <path d="M60 1636 L80 1540 H180 L200 1636 Z" fill="#141018" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M130 1540 q${-60 + i * 24} ${-90 - (i % 2) * 40} ${-40 + i * 18} ${-150 - (i % 3) * 20}`} fill="none" stroke="#1d3b26" strokeWidth={12} strokeLinecap="round" />
      ))}
    </svg>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 30% at 50% 34%, ${color}33, transparent 70%)`, mixBlendMode: "screen" }} />
  </AbsoluteFill>
);

const MomentScene: React.FC<{ m: Moment; len: number; idx: number }> = ({ m, len, idx }) => {
  const f = useCurrentFrame();
  const on = flickerOn(f, 3);
  const cut = powerCut(f, len - 4);
  const push = interpolate(f, [0, len], [1, m.bg === "party" ? 1.12 : 1.05]);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ opacity: Math.min(1, cut), filter: cut > 1 ? `brightness(${cut})` : undefined }}>
        <AbsoluteFill style={{ transform: `scale(${push})` }}>
          {m.bg === "photo" && m.photo ? <BlurPhotoBg src={m.photo} pos={m.photoPos} tint={m.color} f={f} len={len} /> : null}
          {m.bg === "gift" ? <GiftBg f={f} color={m.color} /> : null}
          {m.bg === "party" ? <PartyBg f={f} /> : null}
          {m.bg === "wedding" ? <WeddingBg f={f} /> : null}
          {m.bg === "balcony" ? <BalconyBg f={f} color={m.color} /> : null}
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 30% at 50% 32%, ${m.color}44, transparent 70%)`, mixBlendMode: "screen", opacity: on }} />
          <div style={{ position: "absolute", top: m.bg === "gift" ? 360 : 440, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <QuoteSign text={m.sign} color={m.color} on={on} width={m.sign.length < 6 ? 760 : 900} size={m.sign.length < 6 ? 260 : undefined} f={f + idx * 11} cable={false} />
          </div>
        </AbsoluteFill>
        <div style={{ position: "absolute", top: 1180, left: 70, right: 70, display: "flex", justifyContent: "center" }}>
          <TypeWrap text={m.line} f={f} start={6} speed={1.3} caret="#ffffff" caretH={70} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 70, lineHeight: 1.15, textAlign: "center", color: "#fff", textShadow: "0 4px 24px rgba(0,0,0,0.9)" }} />
        </div>
        <BrandBug />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const RehookScene: React.FC<{ text: string }> = ({ text }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: "#050508", alignItems: "center", justifyContent: "center", padding: 80 }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 40% at 50% 50%, ${BRAND.violet}33, transparent 70%)` }} />
      <div style={{ transform: `scale(${interpolate(f, [0, 10], [1.15, 1], clamp)})` }}>
        <TypeWrap text={text} f={f} start={2} speed={1.3} caret={BRAND.mint} caretH={90} style={{ fontFamily: TUBE, fontSize: 104, lineHeight: 1.12, textAlign: "center", color: "#fff", textShadow: `0 0 10px #fff, 0 0 30px ${BRAND.violet}, 0 0 60px ${BRAND.violet}` }} />
      </div>
    </AbsoluteFill>
  );
};

// A follower's comment types out, then becomes a neon sign: shows what "we'll mock it up" means.
const CommentScene: React.FC<{ c: NonNullable<NeonTrendReelProps["comment"]>; T: { type: number; sign: number; len: number } }> = ({ c, T }) => {
  const f = useCurrentFrame();
  const signOn = flickerOn(f, T.sign);
  const rise = interpolate(f, [T.sign - 6, T.sign + 10], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <BrickWall spill={c.color} light={0.4 + 0.6 * signOn} spillY={36} />
      <Haze f={f} tint={c.color} amount={0.4} />
      <div style={{ position: "absolute", top: 260, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 36, letterSpacing: 8, color: "#ffffffb0" }}>{c.label}</div>
      </div>
      {/* the sign it becomes */}
      <div style={{ position: "absolute", top: 420, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: rise, transform: `translateY(${(1 - rise) * 40}px)` }}>
        <QuoteSign text={c.sign} color={c.color} on={signOn} width={900} f={f} cable={false} />
      </div>
      {/* the comment */}
      <div style={{ position: "absolute", top: 1120, left: 60, right: 60, display: "flex", alignItems: "flex-start", gap: 20, padding: "26px 30px", borderRadius: 32, background: "rgba(12,12,22,0.82)", border: "1.5px solid rgba(255,255,255,0.14)", boxShadow: "0 20px 60px rgba(0,0,0,0.5)" }}>
        <div style={{ width: 76, height: 76, flexShrink: 0, borderRadius: 38, background: `linear-gradient(135deg, ${BRAND.violet}, ${BRAND.mint})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 34, color: "#fff" }}>{c.user.slice(1, 2).toUpperCase()}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 32, color: "#ffffffcc" }}>{c.user}</div>
          <TypeWrap text={c.text} f={f} start={T.type} speed={1.1} caret="#ffffff" caretH={46} style={{ fontFamily: SANS, fontWeight: 600, fontSize: 46, lineHeight: 1.25, color: "#fff", marginTop: 6 }} />
        </div>
      </div>
      <BrandBug />
    </AbsoluteFill>
  );
};

const BigSignScene: React.FC<{ text: string; len: number }> = ({ text, len }) => {
  const f = useCurrentFrame();
  const cut = powerCut(f, len - 4);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ opacity: Math.min(1, cut), filter: cut > 1 ? `brightness(${cut})` : undefined, transform: `scale(${interpolate(f, [0, len], [1, 1.06])})` }}>
        <BrickWall spill="#FFD9A0" light={flickerOn(f, 4)} spillY={42} />
        <Haze f={f} tint="#FFB86B" amount={0.5} />
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          {text.split("|").map((l, i) => (
            <NeonText key={i} color={NEON.white} size={170} on={flickerOn(f, 4) * pulse(f, 36, 0.12)} style={{ textShadow: `0 0 6px #fff, 0 0 20px #FFD9A0, 0 0 54px #FFB86B, 0 0 120px #FFB86B99` }}>
              {l}
            </NeonText>
          ))}
        </AbsoluteFill>
      </AbsoluteFill>
      <BrandBug />
    </AbsoluteFill>
  );
};

export const NeonTrendReel: React.FC<NeonTrendReelProps> = (p) => {
  const { fps } = useVideoConfig();
  const S = trendSchedule(p);
  const vol = p.musicVolume ?? 0.5;
  const duck = (fr: number) => S.cues.reduce((m, v) => Math.max(m, interpolate(fr, [v.at - 8, v.at, v.at + v.dur, v.at + v.dur + 8], [0, 1, 1, 0], clamp)), 0);
  return (
    <LogoContext.Provider value={{ wordmark: p.logoWordmark, mark: p.logoMark }}>
      <AbsoluteFill style={{ backgroundColor: NEON.night }}>
        <Sequence durationInFrames={S.scrollEnd}>
          <PhoneScroll text={p.scrollText} len={S.scrollEnd} />
        </Sequence>
        <Sequence from={S.big.start} durationInFrames={S.big.len}>
          <BigSignScene text={p.bigSign} len={S.big.len} />
        </Sequence>
        {p.moments.map((m, i) => (
          <Sequence key={i} from={S.moments[i].start} durationInFrames={S.moments[i].len}>
            <MomentScene m={m} len={S.moments[i].len} idx={i} />
          </Sequence>
        ))}
        {S.rehook && p.rehook ? (
          <Sequence from={S.rehook.start} durationInFrames={S.rehook.len}>
            <RehookScene text={p.rehook} />
          </Sequence>
        ) : null}
        {S.comment && p.comment ? (
          <Sequence from={S.comment.start} durationInFrames={S.comment.len}>
            <CommentScene c={p.comment} T={S.comment} />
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
            <Audio src={staticFile(v.src)} />
          </Sequence>
        ))}
        {p.music ? <Audio src={staticFile(p.music)} volume={(fr) => vol * (1 - 0.65 * duck(fr)) * interpolate(fr, [0, 6, S.total - 2 * fps, S.total], [0, 1, 1, 0], clamp)} /> : null}
      </AbsoluteFill>
    </LogoContext.Provider>
  );
};
