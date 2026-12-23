// The Neon Stack, Reel 7: "Same room, one sign" glow-up (Hinglish; 1080x1920; length from the voice-over).
// Each room: the whole photo, zoomed out on sharp stacked cards over its own blurred copy. BEFORE (daylight) on top,
// and the AFTER slot below fills with a neon-line wipe: the same room after dark, one neon sign glowing on its wall. Re-hook mid-way, a "which glow-up was best? 1-4" vote grid,
// then the premium end slide. Voice + future-bass music with a drop on each reveal, no SFX.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, clamp, flickerOn, LogoContext, mix, NEON, NeonText, pulse, SANS, TUBE } from "./NeonBrand";
import { BonusQuestion, BrandBug, Finish, outroPlan, PremiumEnd, TypeWrap } from "./NeonParts";
import type { BonusQ } from "./NeonParts";
import { QuoteSign } from "./NeonQuoteReel";

type Cue = { src: string; dur: number };
export type GlowRoom = {
  photo: string;
  pos?: string;
  aspect?: number; // photo width / height (default 1.5); the whole photo is shown, zoomed out
  at?: [number, number]; // sign centre on the wall, % of the photo (x, y)
  signW?: number; // sign width as a share of the photo width
  sign: string;
  color: string;
  name: string;
  before: string;
  after: string;
  brighten?: number;
};

export type NeonGlowUpReelProps = {
  hook: string; // "SAME ROOM.|ONE SIGN."
  hookSub: string;
  hookPhoto: string;
  hookAspect?: number;
  rooms: GlowRoom[];
  beforeLabel: string;
  afterLabel: string;
  rehook?: string;
  rehookAfter?: number;
  voteTitle: string;
  voteSub: string;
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

const GAP = 7;

export const glowSchedule = (p: NeonGlowUpReelProps) => {
  const vo = p.vo ?? {};
  const cues: { src: string; at: number; dur: number }[] = [];
  const say = (k: string, at: number) => {
    const c = vo[k];
    if (c) cues.push({ src: c.src, at, dur: c.dur });
    return at + (c?.dur ?? 40);
  };
  const hookLen = Math.max(say("h1", 10) + 20, 100);
  let at = hookLen;
  let rehook: { start: number; len: number } | undefined;
  const rooms = p.rooms.map((_, i) => {
    if (p.rehook && p.rehookAfter === i) {
      const len = Math.max(say("rh", at + 6) - at + 16, 66);
      rehook = { start: at, len };
      at += len;
    }
    const start = at;
    const bEnd = say(`r${i + 1}b`, start + 8) - start;
    const snap = Math.max(bEnd + 14, 80);
    const aEnd = say(`r${i + 1}a`, start + snap + 8) - start;
    const len = Math.max(aEnd + 60, snap + 140);
    at += len;
    return { start, len, snap };
  });
  const vote = { start: at, len: 0 };
  vote.len = Math.max(say("v1", at + 10) - at + 30, 150);
  at += vote.len;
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
    tag = Math.max(et + GAP + 4, 52);
    et = say("e2", endStart + tag) - endStart;
    endLen = Math.max(et + 40, 150);
  }
  return { hookLen, rooms, rehook, vote, end: { start: endStart, len: endLen, ask: 12, tag, acts: O?.end.acts }, bonus: O?.bonus, total: endStart + endLen, cues };
};

export const NEON_GLOW_FRAMES = 1600;

const CARD_W = 1000;
const cardH = (r: { aspect?: number }) => Math.round(CARD_W / (r.aspect ?? 1.5));

// The room photo, whole and sharp, with the neon sign on its wall. `dark` = the after-dark look.
const RoomPhoto: React.FC<{ r: GlowRoom; w: number; dark: boolean; on: number; f: number; idx: number; fit?: "cover" }> = ({ r, w, dark, on, f, idx }) => {
  const [sx, sy] = r.at ?? [50, 25];
  const sc = ((r.signW ?? 0.4) * w) / 900;
  return (
    <AbsoluteFill>
      <Img
        src={staticFile(r.photo)}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: r.pos ?? "50% 50%",
          filter: dark ? "brightness(0.4) saturate(0.85) contrast(1.12)" : `brightness(${r.brighten ?? 1}) saturate(0.82) contrast(0.96)`,
        }}
      />
      {dark ? (
        <>
          <AbsoluteFill style={{ background: "#0a1030", mixBlendMode: "multiply", opacity: 0.45 }} />
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 55% at ${sx}% ${sy}%, ${r.color}99, ${r.color}22 55%, transparent 80%)`, mixBlendMode: "screen", opacity: on }} />
          <div style={{ position: "absolute", left: `${sx}%`, top: `${sy}%`, transform: `translate(-50%, -50%) scale(${sc})` }}>
            <QuoteSign text={r.sign} color={r.color} on={on} width={900} f={f + idx * 9} cable={false} />
          </div>
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// Blurred copy of the photo behind the card, so the vertical frame is full.
const Backdrop: React.FC<{ photo: string; dark: number; color?: string; on?: number }> = ({ photo, dark, color, on = 0 }) => (
  <AbsoluteFill style={{ overflow: "hidden" }}>
    <Img src={staticFile(photo)} style={{ position: "absolute", inset: -80, width: "calc(100% + 160px)", height: "calc(100% + 160px)", objectFit: "cover", filter: `blur(38px) brightness(${mix2(0.42, 0.16, dark)}) saturate(0.8)` }} />
    {color ? <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 40% at 50% 45%, ${color}55, transparent 75%)`, opacity: on * dark }} /> : null}
  </AbsoluteFill>
);
const mix2 = (a: number, b: number, k: number) => a + (b - a) * k;

// Stacked before / after: BEFORE on top, the AFTER slot below fills with a neon wipe at the snap.
const SW = 960;
const Pill: React.FC<{ text: string; color: string }> = ({ text, color }) => (
  <div style={{ position: "absolute", top: 18, left: 18, padding: "8px 22px", borderRadius: 999, background: "rgba(0,0,0,0.6)", border: `2px solid ${color}`, boxShadow: `0 0 14px ${color}66`, fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: 7, color: "#fff" }}>{text}</div>
);
const CardCaption: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "70px 30px 22px", background: "linear-gradient(180deg, transparent, rgba(0,0,0,0.78))", display: "flex", justifyContent: "center" }}>{children}</div>
);

const RoomScene: React.FC<{ r: GlowRoom; p: NeonGlowUpReelProps; snap: number; len: number; idx: number }> = ({ r, p, snap, len, idx }) => {
  const f = useCurrentFrame();
  const w = interpolate(f, [snap - 10, snap + 3], [0, 1], { ...clamp, easing: (t) => t * t * (3 - 2 * t) });
  const after = f >= snap - 2;
  const on = f >= snap ? flickerOn(f, snap + 2) * pulse(f, 40, 0.1) : 0;
  const zoom = interpolate(f, [0, len], [1, 1.045], clamp);
  const h = Math.round(SW / (r.aspect ?? 1.5));
  const t1 = Math.round((1920 - (2 * h + 28)) / 2) - 40;
  const t2 = t1 + h + 28;
  const [sx, sy] = r.at ?? [50, 25];
  const ease = (t: number) => 1 - Math.pow(1 - t, 3);
  const in1 = interpolate(f, [0, 10], [0, 1], { ...clamp, easing: ease });
  const in2 = interpolate(f, [6, 16], [0, 1], { ...clamp, easing: ease });
  const card = (top: number, k: number, border: string, glow: string): React.CSSProperties => ({
    position: "absolute",
    left: (1080 - SW) / 2,
    top,
    width: SW,
    height: h,
    borderRadius: 26,
    overflow: "hidden",
    border: `3px solid ${border}`,
    boxShadow: `${glow}0 24px 60px rgba(0,0,0,0.7)`,
    opacity: k,
    transform: `translateY(${(1 - k) * 40}px)`,
  });
  const capStyle: React.CSSProperties = { fontFamily: SANS, fontWeight: 800, fontSize: 52, lineHeight: 1.15, textAlign: "center", color: "#fff", textShadow: "0 3px 16px rgba(0,0,0,0.95)" };
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Backdrop photo={r.photo} dark={0.35 + 0.5 * w} color={r.color} on={on} />
      {/* BEFORE */}
      <div style={card(t1, in1, "rgba(255,255,255,0.45)", "")}>
        <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `${sx}% ${sy}%` }}>
          <RoomPhoto r={r} w={SW} dark={false} on={0} f={f} idx={idx} />
        </AbsoluteFill>
        <Pill text={p.beforeLabel} color="#ffffff" />
        <CardCaption>
          <TypeWrap text={r.before} f={f} start={8} speed={1.2} caret="#ffffff" caretH={50} style={capStyle} />
        </CardCaption>
      </div>
      {/* AFTER slot: empty, then the neon wipe */}
      <div style={card(t2, in2, after ? r.color : "rgba(255,255,255,0.25)", after ? `0 0 ${30 + 30 * on}px ${r.color}88, ` : "")}>
        <AbsoluteFill style={{ background: "rgba(10,10,18,0.55)", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily: TUBE, fontSize: 90, color: "#ffffff", opacity: 0.35 + 0.15 * Math.sin(f / 5) }}>?</div>
        </AbsoluteFill>
        {w > 0 ? (
          <AbsoluteFill style={{ clipPath: `inset(0 ${(1 - w) * 100}% 0 0)` }}>
            <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `${sx}% ${sy}%` }}>
              <RoomPhoto r={r} w={SW} dark on={on} f={f} idx={idx} />
            </AbsoluteFill>
          </AbsoluteFill>
        ) : null}
        {w > 0 && w < 1 ? <div style={{ position: "absolute", top: 0, bottom: 0, left: `${w * 100}%`, width: 8, marginLeft: -4, background: "#fff", boxShadow: `0 0 12px #fff, 0 0 30px ${r.color}, 0 0 70px ${r.color}` }} /> : null}
        <Pill text={p.afterLabel} color={after ? r.color : "rgba(255,255,255,0.5)"} />
        {after ? (
          <CardCaption>
            <TypeWrap text={r.after} f={f} start={snap + 8} speed={1.2} caret={r.color} caretH={50} style={capStyle} />
          </CardCaption>
        ) : null}
      </div>
      <div style={{ position: "absolute", top: t2 + h + 34, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ fontFamily: TUBE, fontSize: 44, color: mix("#ffffff", r.color, 0.4), opacity: after ? 1 : 0.6 }}>{`${idx + 1} / ${p.rooms.length} · ${r.name}`}</div>
      </div>
      <BrandBug />
    </AbsoluteFill>
  );
};

const HookScene: React.FC<{ p: NeonGlowUpReelProps; len: number }> = ({ p, len }) => {
  const f = useCurrentFrame();
  const r: GlowRoom = { photo: p.hookPhoto, sign: "", color: NEON.pink, name: "", before: "", after: "", aspect: p.hookAspect };
  const h = cardH(r);
  const top = 1000 - h / 2;
  // day | night split, the neon divider settles in the middle
  const split = interpolate(f, [6, 30], [100, 50], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  const glow = flickerOn(f, 20);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Backdrop photo={p.hookPhoto} dark={0.5} />
      <div style={{ position: "absolute", left: 40, top, width: CARD_W, height: h, borderRadius: 28, overflow: "hidden", border: `3px solid ${NEON.pink}`, boxShadow: `0 0 40px ${NEON.pink}66, 0 30px 80px rgba(0,0,0,0.7)` }}>
        <AbsoluteFill style={{ transform: `scale(${interpolate(f, [0, len], [1, 1.05])})` }}>
          <Img src={staticFile(p.hookPhoto)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: "saturate(0.85)" }} />
          <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${split}%)` }}>
            <Img src={staticFile(p.hookPhoto)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.4) saturate(0.85) contrast(1.12)" }} />
            <AbsoluteFill style={{ background: "#0a1030", mixBlendMode: "multiply", opacity: 0.45 }} />
            <AbsoluteFill style={{ background: `radial-gradient(ellipse 50% 60% at 75% 35%, ${NEON.pink}88, transparent 75%)`, mixBlendMode: "screen", opacity: glow }} />
          </AbsoluteFill>
        </AbsoluteFill>
        <div style={{ position: "absolute", top: 0, bottom: 0, left: `${split}%`, width: 8, marginLeft: -4, background: "#fff", boxShadow: `0 0 12px #fff, 0 0 30px ${NEON.pink}, 0 0 70px ${NEON.pink}` }} />
        <div style={{ position: "absolute", top: 22, left: 24, fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: 6, color: "#fff", textShadow: "0 2px 10px #000" }}>DAY</div>
        <div style={{ position: "absolute", top: 22, right: 24, fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: 6, color: "#fff", textShadow: `0 0 12px ${NEON.pink}`, opacity: glow }}>NEON</div>
      </div>
      <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        {p.hook.split("|").map((l, i) => (
          <NeonText key={i} color={NEON.pink} size={130} on={flickerOn(f, 4 + i * 6)}>
            {l}
          </NeonText>
        ))}
      </div>
      <div style={{ position: "absolute", top: top + h + 70, left: 80, right: 80, display: "flex", justifyContent: "center" }}>
        <TypeWrap text={p.hookSub} f={f} start={24} speed={1} caret={BRAND.mint} caretH={64} style={{ fontFamily: TUBE, fontSize: 72, textAlign: "center", color: "#fff", textShadow: `0 0 10px #fff8, 0 0 30px ${BRAND.mint}` }} />
      </div>
      <BrandBug />
    </AbsoluteFill>
  );
};

const RehookScene: React.FC<{ text: string; photo: string }> = ({ text, photo }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Img src={staticFile(photo)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: "blur(14px) brightness(0.3)" }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: 80 }}>
        <div style={{ transform: `scale(${interpolate(f, [0, 10], [1.15, 1], clamp)})` }}>
          <TypeWrap text={text} f={f} start={2} speed={1.3} caret={BRAND.mint} caretH={90} style={{ fontFamily: TUBE, fontSize: 100, lineHeight: 1.12, textAlign: "center", color: "#fff", textShadow: `0 0 10px #fff, 0 0 30px ${BRAND.violet}, 0 0 60px ${BRAND.violet}` }} />
        </div>
      </AbsoluteFill>
      <BrandBug />
    </AbsoluteFill>
  );
};

const VoteScene: React.FC<{ p: NeonGlowUpReelProps }> = ({ p }) => {
  const f = useCurrentFrame();
  const TW = 476;
  return (
    <AbsoluteFill style={{ backgroundColor: "#06060b" }}>
      <div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <NeonText color={NEON.pink} size={96} on={flickerOn(f, 4)}>
          {p.voteTitle}
        </NeonText>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 44, color: "#ffffffd0" }}>{p.voteSub}</div>
      </div>
      <div style={{ position: "absolute", top: 600, left: 50, right: 50, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28 }}>
        {p.rooms.map((r, i) => {
          const on = flickerOn(f, 10 + i * 6);
          return (
            <div key={i} style={{ position: "relative", height: Math.round(TW / 1.5), borderRadius: 24, overflow: "hidden", border: `3px solid ${r.color}`, boxShadow: `0 0 24px ${r.color}66` }}>
              <RoomPhoto r={r} w={TW} dark on={on} f={f} idx={i} />
              <div style={{ position: "absolute", bottom: 14, left: 14, width: 66, height: 66, borderRadius: 33, display: "flex", alignItems: "center", justifyContent: "center", background: "#0b0b12", border: `3px solid ${r.color}`, fontFamily: TUBE, fontSize: 44, color: "#fff", boxShadow: `0 0 14px ${r.color}`, transform: `scale(${1 + 0.06 * Math.sin((f + i * 8) / 6)})` }}>
                {i + 1}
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

export const NeonGlowUpReel: React.FC<NeonGlowUpReelProps> = (p) => {
  const { fps } = useVideoConfig();
  const S = glowSchedule(p);
  const vol = p.musicVolume ?? 0.45;
  const duck = (fr: number) => S.cues.reduce((m, v) => Math.max(m, interpolate(fr, [v.at - 8, v.at, v.at + v.dur, v.at + v.dur + 8], [0, 1, 1, 0], clamp)), 0);
  // music sits low on "before" and hits full on each snap
  const lift = (fr: number) => {
    const r = S.rooms.find((x) => fr >= x.start && fr < x.start + x.len);
    if (!r) return 1;
    return interpolate(fr - r.start, [0, 8, r.snap - 2, r.snap + 2], [1, 0.55, 0.55, 1.2], clamp);
  };
  return (
    <LogoContext.Provider value={{ wordmark: p.logoWordmark, mark: p.logoMark }}>
      <AbsoluteFill style={{ backgroundColor: NEON.night }}>
        <Sequence durationInFrames={S.hookLen}>
          <HookScene p={p} len={S.hookLen} />
        </Sequence>
        {S.rehook && p.rehook ? (
          <Sequence from={S.rehook.start} durationInFrames={S.rehook.len}>
            <RehookScene text={p.rehook} photo={p.rooms[p.rehookAfter ?? 0].photo} />
          </Sequence>
        ) : null}
        {p.rooms.map((r, i) => (
          <Sequence key={i} from={S.rooms[i].start} durationInFrames={S.rooms[i].len}>
            <RoomScene r={r} p={p} snap={S.rooms[i].snap} len={S.rooms[i].len} idx={i} />
          </Sequence>
        ))}
        <Sequence from={S.vote.start} durationInFrames={S.vote.len}>
          <VoteScene p={p} />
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
        {p.music ? <Audio src={staticFile(p.music)} volume={(fr) => vol * (1 - 0.65 * duck(fr)) * lift(fr) * interpolate(fr, [0, 6, S.total - 2 * fps, S.total], [0, 1, 1, 0], clamp)} /> : null}
      </AbsoluteFill>
    </LogoContext.Provider>
  );
};
