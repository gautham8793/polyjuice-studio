// The Neon Stack, Reel 6: "How a neon sign is made" (1080x1920; length from the voice-over).
// Animated stand-in for the plan's workshop footage (swap in real clips when available): a finger over a switch
// ("Wait for the switch-on") → 7 steps on a workbench (the DM, the sketch, the colour, cut & bend, mount & wire,
// 24-hour test, packed) → back to the switch, click, half a second of black, the finished sign flickers on (E1)
// → premium end slide. Voice + lo-fi music; no workshop SFX (harsh: no unwanted sounds).
import React from "react";
import { AbsoluteFill, Audio, interpolate, random, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, BrickWall, clamp, flickerOn, Haze, LogoContext, mix, NEON, NeonText, pulse, SANS, TUBE } from "./NeonBrand";
import { BrandBug, Finish, PremiumEnd, TypeWrap } from "./NeonParts";
import { QuoteSign } from "./NeonQuoteReel";

type Cue = { src: string; dur: number };
export type MakingStep = { kind: "dm" | "sketch" | "colour" | "bend" | "mount" | "test" | "pack"; title: string; line: string; vo: string };

export type NeonMakingReelProps = {
  hook: string; // "WAIT FOR THE SWITCH-ON"
  signText: string; // the customer's words, e.g. "Chai & Chill"
  signColor: string;
  dm: { from: string; msg: string; reply: string };
  steps: MakingStep[];
  revealLine: string; // "Made by hand, for one person."
  endKicker: string;
  endBig: string;
  endAsk: string[];
  tagline: string;
  handle: string;
  logoWordmark: string;
  logoMark: string;
  music: string;
  musicVolume?: number;
  vo?: Record<string, Cue>;
};

const GAP = 7;

export const makingSchedule = (p: NeonMakingReelProps) => {
  const vo = p.vo ?? {};
  const cues: { src: string; at: number; dur: number }[] = [];
  const say = (k: string, at: number) => {
    const c = vo[k];
    if (c) cues.push({ src: c.src, at, dur: c.dur });
    return at + (c?.dur ?? 40);
  };
  const hookLen = Math.max(say("h1", 10) + 20, 90);
  let at = hookLen;
  const steps = p.steps.map((s) => {
    const start = at;
    const len = Math.max(say(s.vo, start + 12) - start + 30, 140);
    at += len;
    return { start, len };
  });
  const sw = { start: at, len: 0, click: 0, on: 0 };
  sw.click = Math.max(say("s1", at + 6) - at + 4, 40);
  sw.on = sw.click + 16;
  sw.len = Math.max(say("s2", at + sw.on + 10) - at + 30, sw.on + 90);
  at += sw.len;
  const endStart = at;
  let et = say("e1", endStart + 10) - endStart;
  const tag = Math.max(et + GAP + 4, 52);
  et = say("e2", endStart + tag) - endStart;
  const endLen = Math.max(et + 40, 150);
  return { hookLen, steps, sw, end: { start: endStart, len: endLen, ask: 12, tag }, total: endStart + endLen, cues };
};

export const NEON_MAKING_FRAMES = 1500;

// ---------- shared pieces ----------

const Bench: React.FC<{ tint?: string }> = ({ tint = BRAND.violet }) => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, #1a1410 0%, #120d0a 100%)" }}>
    <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(90deg, rgba(255,220,180,0.035) 0px, rgba(255,220,180,0.035) 2px, transparent 2px, transparent 38px), repeating-linear-gradient(90deg, rgba(0,0,0,0.12) 0px, rgba(0,0,0,0.12) 1px, transparent 1px, transparent 11px)" }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 40% at 50% 45%, ${tint}22, transparent 70%)` }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 95% 80% at 50% 50%, transparent 45%, rgba(0,0,0,0.75) 100%)" }} />
  </AbsoluteFill>
);

const Switch: React.FC<{ f: number; click: number; on: number }> = ({ f, click, on }) => {
  const pressed = f >= click;
  const hand = interpolate(f, [0, 20], [60, 0], clamp) + (pressed ? 0 : Math.sin(f / 8) * 4);
  return (
    <div style={{ position: "relative", width: 360, height: 520 }}>
      {/* switch plate */}
      <div style={{ position: "absolute", left: 60, top: 40, width: 240, height: 340, borderRadius: 30, background: "linear-gradient(160deg, #2a2a33, #15151b)", border: "2px solid #3a3a46", boxShadow: "0 30px 60px rgba(0,0,0,0.6)" }}>
        <div style={{ position: "absolute", left: 80, top: 90, width: 80, height: 160, borderRadius: 16, background: "#0c0c10", border: "2px solid #33333d" }}>
          <div style={{ position: "absolute", left: 10, right: 10, top: pressed ? 80 : 10, height: 70, borderRadius: 12, background: pressed ? `linear-gradient(180deg, #e8e8f0, #b8b8c4)` : "linear-gradient(180deg, #cfcfd8, #9a9aa6)" }} />
        </div>
        <div style={{ position: "absolute", left: 112, top: 30, width: 16, height: 16, borderRadius: 8, background: f >= on ? mix("#ffffff", BRAND.mint, 0.4) : "#222", boxShadow: f >= on ? `0 0 12px ${BRAND.mint}` : "none" }} />
      </div>
      {/* finger */}
      <svg width={300} height={300} viewBox="0 0 24 24" style={{ position: "absolute", left: 120, top: 150 + hand + (pressed ? 18 : 0) }}>
        <path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10l4.2.7c1.1.2 1.9 1.2 1.8 2.3l-.6 5.2c-.1 1-1 1.8-2 1.8H10c-.6 0-1.2-.3-1.6-.8L5 15c-.6-.7-.5-1.8.3-2.3.6-.4 1.4-.3 1.9.2L9 14.5" fill="#e9c9a8" stroke="#6b4a33" strokeWidth={0.5} />
      </svg>
    </div>
  );
};

const StepHeader: React.FC<{ n: number; total: number; title: string; f: number }> = ({ n, total, title, f }) => (
  <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 32, letterSpacing: 12, color: mix("#ffffff", BRAND.mint, 0.3) }}>{`STEP ${n} / ${total}`}</div>
    <NeonText color={NEON.white} size={96} on={flickerOn(f, 4)} glowK={0.7} style={{ textShadow: `0 0 4px #fff, 0 0 18px ${BRAND.violet}, 0 0 40px ${BRAND.violet}` }}>
      {title}
    </NeonText>
  </div>
);

// ---------- the steps ----------

const StepVisual: React.FC<{ s: MakingStep; p: NeonMakingReelProps; f: number; len: number }> = ({ s, p, f, len }) => {
  const { fps } = useVideoConfig();
  const pr = interpolate(f, [16, len - 24], [0, 1], clamp);
  const C = p.signColor;
  if (s.kind === "dm") {
    const a = spring({ frame: f - 10, fps, config: { damping: 16, stiffness: 150 } });
    const b = spring({ frame: f - 60, fps, config: { damping: 16, stiffness: 150 } });
    return (
      <div style={{ width: 760, height: 900, borderRadius: 70, border: "12px solid #1c1c24", background: "#0b0b12", padding: "70px 34px", display: "flex", flexDirection: "column", gap: 26 }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, color: "#ffffff99", textAlign: "center" }}>{p.dm.from}</div>
        <div style={{ alignSelf: "flex-start", maxWidth: 560, padding: "22px 28px", borderRadius: "30px 30px 30px 8px", background: "#26262f", fontFamily: SANS, fontWeight: 600, fontSize: 40, color: "#fff", opacity: a, transform: `translateY(${(1 - a) * 30}px)` }}>
          <TypeWrap text={p.dm.msg} f={f} start={14} speed={1.2} />
        </div>
        <div style={{ alignSelf: "flex-end", maxWidth: 560, padding: "22px 28px", borderRadius: "30px 30px 8px 30px", background: `linear-gradient(135deg, ${BRAND.violet}, ${mix("#000000", BRAND.mint, 0.6)})`, fontFamily: SANS, fontWeight: 600, fontSize: 40, color: "#fff", opacity: b, transform: `translateY(${(1 - b) * 30}px)` }}>
          {p.dm.reply}
        </div>
      </div>
    );
  }
  if (s.kind === "sketch") {
    const len2 = 2400;
    return (
      <div style={{ width: 860, height: 760, background: "#efe7d6", borderRadius: 10, boxShadow: "0 30px 70px rgba(0,0,0,0.6)", position: "relative", transform: "rotate(-2deg)", backgroundImage: "linear-gradient(rgba(70,110,160,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(70,110,160,0.12) 1px, transparent 1px)", backgroundSize: "40px 40px" }}>
        <svg width={860} height={760} style={{ position: "absolute", inset: 0 }}>
          <text x={430} y={420} textAnchor="middle" fontFamily={TUBE} fontSize={170} fill="none" stroke="#3a3a42" strokeWidth={3} style={{ strokeDasharray: len2, strokeDashoffset: len2 * (1 - pr) }}>
            {p.signText}
          </text>
          {/* measurement marks */}
          <path d="M80 560 H780 M80 545 V575 M780 545 V575" stroke="#b04040" strokeWidth={3} opacity={interpolate(f, [60, 80], [0, 1], clamp)} />
          <text x={430} y={610} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={30} fill="#b04040" opacity={interpolate(f, [70, 90], [0, 1], clamp)}>
            90 cm
          </text>
        </svg>
        {/* pencil */}
        <svg width={260} height={60} viewBox="0 0 260 60" style={{ position: "absolute", left: 120 + pr * 560, top: 300 + Math.sin(f / 3) * 30, transform: "rotate(-35deg)" }}>
          <rect x={30} y={18} width={200} height={24} fill="#f2b632" />
          <path d="M30 18 L0 30 L30 42 Z" fill="#e8c9a0" />
          <path d="M0 30 L10 26 L10 34 Z" fill="#333" />
          <rect x={230} y={18} width={26} height={24} fill="#e88" />
        </svg>
      </div>
    );
  }
  if (s.kind === "colour") {
    const sw = [NEON.blue, NEON.lime, NEON.white, BRAND.violet, C];
    const pick = Math.min(sw.length - 1, Math.floor(interpolate(f, [10, len - 40], [0, sw.length - 0.01], clamp)));
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 50 }}>
        <NeonText color={sw[pick]} size={170} on={1} style={{ fontFamily: TUBE }}>
          {p.signText}
        </NeonText>
        <div style={{ display: "flex", gap: 26 }}>
          {sw.map((c, i) => (
            <div key={i} style={{ width: 110, height: 110, borderRadius: 55, background: mix("#ffffff", c, 0.6), boxShadow: i === pick ? `0 0 0 6px #fff, 0 0 30px ${c}, 0 0 60px ${c}` : `0 0 14px ${c}88`, transform: i === pick ? "scale(1.12)" : undefined }} />
          ))}
        </div>
      </div>
    );
  }
  if (s.kind === "bend") {
    const len2 = 2400;
    return (
      <div style={{ width: 900, height: 700, position: "relative" }}>
        <svg width={900} height={700} style={{ position: "absolute", inset: 0 }}>
          {/* the paper template underneath */}
          <rect x={20} y={120} width={860} height={460} rx={8} fill="#e9e1cf" opacity={0.9} />
          <text x={450} y={420} textAnchor="middle" fontFamily={TUBE} fontSize={170} fill="none" stroke="#9a9aa4" strokeWidth={2} strokeDasharray="8 8">
            {p.signText}
          </text>
          {/* the flex being laid along it */}
          <text x={450} y={420} textAnchor="middle" fontFamily={TUBE} fontSize={170} fill="none" stroke="#f6f3ee" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" style={{ strokeDasharray: len2, strokeDashoffset: len2 * (1 - pr), filter: "drop-shadow(0 4px 4px rgba(0,0,0,0.4))" }}>
            {p.signText}
          </text>
        </svg>
        {/* a spool of flex */}
        <svg width={220} height={220} style={{ position: "absolute", right: -40, bottom: -40, transform: `rotate(${f * 4}deg)` }}>
          <circle cx={110} cy={110} r={90} fill="none" stroke="#f6f3ee" strokeWidth={20} />
          <circle cx={110} cy={110} r={60} fill="none" stroke="#e0dcd4" strokeWidth={16} />
          <circle cx={110} cy={110} r={30} fill="#3a2a20" />
        </svg>
      </div>
    );
  }
  if (s.kind === "mount") {
    const laser = interpolate(f, [10, 60], [0, 1], clamp);
    const per = 2 * (860 + 520);
    const solder = f > 80 && f < len - 30 && Math.floor(f / 6) % 2 === 0;
    return (
      <div style={{ width: 920, height: 680, position: "relative" }}>
        <svg width={920} height={680} style={{ position: "absolute", inset: 0 }}>
          <rect x={30} y={60} width={860} height={520} rx={26} fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.4)" strokeWidth={3} style={{ strokeDasharray: per, strokeDashoffset: per * (1 - laser) }} />
          {/* laser head */}
          {laser < 1 ? <circle cx={30 + laser * 860} cy={60} r={10} fill="#ff4040" style={{ filter: "drop-shadow(0 0 10px #ff4040)" }} /> : null}
          <text x={460} y={380} textAnchor="middle" fontFamily={TUBE} fontSize={170} fill="none" stroke="#f6f3ee" strokeWidth={12} strokeLinecap="round" opacity={interpolate(f, [50, 70], [0, 1], clamp)}>
            {p.signText}
          </text>
          {[ [70, 100], [850, 100], [70, 540], [850, 540] ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={12} fill="#c8c8d4" opacity={interpolate(f, [70 + i * 6, 76 + i * 6], [0, 1], clamp)} />
          ))}
          {/* wires to the adaptor */}
          <path d="M830 520 C 880 600, 860 660, 900 690" stroke="#111" strokeWidth={8} fill="none" opacity={interpolate(f, [80, 90], [0, 1], clamp)} />
          {solder ? <circle cx={830} cy={520} r={14} fill="#ffb347" style={{ filter: "drop-shadow(0 0 16px #ff8c1a) drop-shadow(0 0 30px #ff8c1a)" }} /> : null}
        </svg>
      </div>
    );
  }
  if (s.kind === "test") {
    const hrs = Math.floor(interpolate(f, [10, len - 30], [0, 24], clamp));
    const done = hrs >= 24;
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
        <QuoteSign text={p.signText} color={C} on={flickerOn(f, 6)} width={820} f={f} cable={false} />
        <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
          <div style={{ fontFamily: TUBE, fontSize: 120, color: "#fff", textShadow: `0 0 14px ${BRAND.mint}` }}>{`${String(hrs).padStart(2, "0")}:00`}</div>
          <div style={{ width: 120, height: 120, borderRadius: 60, display: "flex", alignItems: "center", justifyContent: "center", background: done ? mix("#000000", BRAND.mint, 0.6) : "rgba(255,255,255,0.06)", border: `4px solid ${done ? BRAND.mint : "#ffffff33"}`, boxShadow: done ? `0 0 30px ${BRAND.mint}` : "none" }}>
            {done ? (
              <svg width={64} height={64} viewBox="0 0 24 24">
                <path d="M4 12.5l5 5L20 6.5" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              <div style={{ width: 8, height: 40, background: "#fff", transformOrigin: "50% 100%", transform: `translateY(-20px) rotate(${f * 18}deg)` }} />
            )}
          </div>
        </div>
      </div>
    );
  }
  // pack
  const lid = interpolate(f, [len - 60, len - 34], [0, 1], clamp);
  return (
    <div style={{ width: 860, height: 760, position: "relative" }}>
      <svg width={860} height={760} style={{ position: "absolute", inset: 0 }}>
        <rect x={130} y={260} width={600} height={420} rx={10} fill="#a8763f" stroke="#6b4720" strokeWidth={6} />
        <rect x={150} y={280} width={560} height={380} fill="#8c6232" />
        {/* bubble wrap */}
        {Array.from({ length: 40 }).map((_, i) => (
          <circle key={i} cx={180 + (i % 10) * 56} cy={320 + Math.floor(i / 10) * 70} r={20} fill="rgba(255,255,255,0.25)" stroke="rgba(255,255,255,0.5)" strokeWidth={2} />
        ))}
        <g transform={`translate(0 ${-lid * 0}) scale(1 ${1})`} opacity={lid}>
          <rect x={120} y={240} width={620} height={80} rx={8} fill="#b9854a" stroke="#6b4720" strokeWidth={6} />
          <rect x={400} y={240} width={60} height={440} fill="#d9c08a" opacity={0.9} />
        </g>
        <text x={430} y={560} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={70} fill="#c0392b" opacity={lid} transform="rotate(-8 430 560)">
          FRAGILE
        </text>
      </svg>
    </div>
  );
};

const StepScene: React.FC<{ s: MakingStep; n: number; p: NeonMakingReelProps; len: number }> = ({ s, n, p, len }) => {
  const f = useCurrentFrame();
  const fadeIn = interpolate(f, [0, 8], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ opacity: fadeIn }}>
        <Bench tint={s.kind === "colour" || s.kind === "test" ? p.signColor : BRAND.violet} />
        <StepHeader n={n} total={p.steps.length} title={s.title} f={f} />
        <div style={{ position: "absolute", top: 440, height: 940, left: 0, right: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ transform: "scale(0.88)" }}>
            <StepVisual s={s} p={p} f={f} len={len} />
          </div>
        </div>
        <div style={{ position: "absolute", top: 1420, left: 70, right: 70, display: "flex", justifyContent: "center" }}>
          <TypeWrap text={s.line} f={f} start={14} speed={1.2} caret="#ffffff" caretH={56} style={{ fontFamily: SANS, fontWeight: 700, fontSize: 54, lineHeight: 1.25, textAlign: "center", color: "#fff", textShadow: "0 4px 20px rgba(0,0,0,0.9)" }} />
        </div>
        {/* progress along the bottom */}
        <div style={{ position: "absolute", top: 1600, left: 140, right: 140, height: 8, borderRadius: 4, background: "#ffffff1a" }}>
          <div style={{ width: `${((n - 1 + interpolate(f, [0, len], [0, 1], clamp)) / p.steps.length) * 100}%`, height: "100%", borderRadius: 4, background: `linear-gradient(90deg, ${BRAND.violet}, ${BRAND.mint})`, boxShadow: `0 0 12px ${BRAND.mint}` }} />
        </div>
        <BrandBug />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const HookScene: React.FC<{ p: NeonMakingReelProps }> = ({ p }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: "#040406" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 40% at 50% 60%, #ffffff0d, transparent 70%)" }} />
      <div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        {p.hook.split("|").map((l, i) => (
          <NeonText key={i} color={NEON.white} size={120} on={flickerOn(f, 6 + i * 4)} style={{ textShadow: `0 0 6px #fff, 0 0 20px #FFD9A0, 0 0 50px #FFB86B` }}>
            {l}
          </NeonText>
        ))}
      </div>
      <div style={{ position: "absolute", top: 760, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Switch f={f} click={99999} on={99999} />
      </div>
      <BrandBug />
    </AbsoluteFill>
  );
};

const SwitchOnScene: React.FC<{ p: NeonMakingReelProps; click: number; on: number; len: number }> = ({ p, click, on, len }) => {
  const f = useCurrentFrame();
  const lit = f >= on;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {!lit && f < click + 2 ? (
        <AbsoluteFill style={{ backgroundColor: "#040406", alignItems: "center", justifyContent: "center" }}>
          <Switch f={f + 30} click={click + 30} on={99999} />
        </AbsoluteFill>
      ) : null}
      {lit ? (
        <AbsoluteFill style={{ transform: `scale(${interpolate(f, [on, len], [1.08, 1])})` }}>
          <BrickWall spill={p.signColor} light={flickerOn(f, on)} spillY={40} />
          <Haze f={f} tint={p.signColor} amount={0.6} />
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
            <QuoteSign text={p.signText} color={p.signColor} on={flickerOn(f, on) * pulse(f, 40, 0.1)} width={940} size={158} f={f} cable />
          </AbsoluteFill>
          <div style={{ position: "absolute", top: 1380, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <TypeWrap text={p.revealLine} f={f} start={on + 20} speed={1.1} caret={p.signColor} caretH={56} style={{ fontFamily: SANS, fontWeight: 700, fontSize: 52, color: "#fff", textShadow: "0 4px 20px rgba(0,0,0,0.9)" }} />
          </div>
          <BrandBug />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

export const NeonMakingReel: React.FC<NeonMakingReelProps> = (p) => {
  const { fps } = useVideoConfig();
  const S = makingSchedule(p);
  const vol = p.musicVolume ?? 0.45;
  const duck = (fr: number) => S.cues.reduce((m, v) => Math.max(m, interpolate(fr, [v.at - 8, v.at, v.at + v.dur, v.at + v.dur + 8], [0, 1, 1, 0], clamp)), 0);
  const click = S.sw.start + S.sw.click;
  const on = S.sw.start + S.sw.on;
  return (
    <LogoContext.Provider value={{ wordmark: p.logoWordmark, mark: p.logoMark }}>
      <AbsoluteFill style={{ backgroundColor: NEON.night }}>
        <Sequence durationInFrames={S.hookLen}>
          <HookScene p={p} />
        </Sequence>
        {p.steps.map((s, i) => (
          <Sequence key={i} from={S.steps[i].start} durationInFrames={S.steps[i].len}>
            <StepScene s={s} n={i + 1} p={p} len={S.steps[i].len} />
          </Sequence>
        ))}
        <Sequence from={S.sw.start} durationInFrames={S.sw.len}>
          <SwitchOnScene p={p} click={S.sw.click} on={S.sw.on} len={S.sw.len} />
        </Sequence>
        <Sequence from={S.end.start} durationInFrames={S.end.len}>
          <PremiumEnd kicker={p.endKicker} big={p.endBig} bigPrefix="" ask={p.endAsk} tagline={p.tagline} handle={p.handle} askAt={S.end.ask} tagAt={S.end.tag} />
        </Sequence>
        <Finish />
        {S.cues.map((v, i) => (
          <Sequence key={i} from={v.at} durationInFrames={v.dur + 6}>
            <Audio src={staticFile(v.src)} />
          </Sequence>
        ))}
        {/* music: soft under the steps, drops out on the click, comes back fuller with the sign */}
        {p.music ? <Audio src={staticFile(p.music)} volume={(fr) => vol * (1 - 0.65 * duck(fr)) * (fr >= click && fr < on ? 0 : fr >= on ? 1.25 : 1) * interpolate(fr, [0, 6, S.total - 2 * fps, S.total], [0, 1, 1, 0], clamp)} /> : null}
      </AbsoluteFill>
    </LogoContext.Provider>
  );
};
