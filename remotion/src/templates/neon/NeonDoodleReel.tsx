// The Neon Stack, Reel 5: "Neon Pictionary: guess the Indian TV show" (Hinglish; 1080x1920; length from the
// voice-over). Black background, the doodles are the hero. Each round: the doodle (the picture) stroke-draws in
// (E2), a spoken + typed hint, a "Socho… socho…" 3-2-1 ring and "TIME UP!" (E6), with no answer yet. A re-hook
// mid-way, an unrevealed bonus doodle, then the ANSWER KEY at the end names every show one by one (E1), and
// the premium end slide. A score card tracks the rounds. Voice + Indian-instrument music, no SFX.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, flickerOn, LogoContext, mix, NEON, NeonText, powerCut, pulse, SANS, TUBE } from "./NeonBrand";
import { BonusQuestion, BrandBug, Finish, outroPlan, PremiumEnd, TypeWrap } from "./NeonParts";
import type { BonusQ } from "./NeonParts";
import { NamedIcon } from "./NeonShowIcons";

type Cue = { src: string; dur: number };
export type DoodleRound = { icons: string[]; answer: string; color: string; hint?: string; extra?: string; spin?: boolean; shake?: boolean; bonus?: boolean; ask?: string; photo?: string; photoPos?: string };

export type NeonDoodleReelProps = {
  kicker: string;
  title: string; // "GUESS THE|INDIAN TV SHOW"
  sub: string;
  hintLabel: string; // "HINT"
  thinkLabel: string; // "Socho… socho…"
  timeUp: string; // "TIME UP!"
  rounds: DoodleRound[];
  scoreLabel?: string;
  rehook?: string;
  rehookAfter?: number;
  bonusKicker?: string;
  answersTitle: string; // "ANSWERS"
  hookPhoto?: string; // real photo behind the hook / answer key (blurred)
  keyPhoto?: string;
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
type RT = { start: number; len: number; draw: number; drawEnd: number; hint: number; hintDur: number; count: number; timeUp: number };

export const doodleSchedule = (p: NeonDoodleReelProps) => {
  const vo = p.vo ?? {};
  const cues: { src: string; at: number; dur: number }[] = [];
  const say = (k: string, at: number) => {
    const c = vo[k];
    if (c) cues.push({ src: c.src, at, dur: c.dur });
    return at + (c?.dur ?? 40);
  };
  const hookLen = Math.max(say("h1", 8) + 14, 80);
  let at = hookLen;
  let rehook: { start: number; len: number } | undefined;
  let qn = 0;
  const rounds: RT[] = p.rounds.map((r, i) => {
    if (p.rehook && p.rehookAfter === i) {
      const len = Math.max(say("rh", at + 6) - at + 14, 60);
      rehook = { start: at, len };
      at += len;
    }
    const start = at;
    const draw = 4;
    const drawEnd = 44;
    let hint = 30;
    let hintDur = 40;
    let count: number;
    let len: number;
    if (r.bonus) {
      const e = say("b1", start + 4) - start;
      count = Math.max(48, e + 4);
      const timeUp = count + 45;
      const askEnd = say("b2", start + timeUp + 12) - start;
      len = Math.max(askEnd + 30, timeUp + 60);
      at += len;
      return { start, len, draw, drawEnd, hint: -1, hintDur: 0, count, timeUp };
    }
    qn += 1;
    hintDur = vo[`q${qn}`]?.dur ?? 50;
    const hEnd = say(`q${qn}`, start + hint) - start;
    count = Math.max(48, hEnd + 4);
    const timeUp = count + 45;
    len = timeUp + 24;
    at += len;
    return { start, len, draw, drawEnd, hint, hintDur, count, timeUp };
  });
  // answer key: every show named, one by one
  const keyStart = at;
  let k = say("k0", keyStart + 8) - keyStart;
  const rows: number[] = [];
  p.rounds
    .filter((r) => !r.bonus)
    .forEach((_, i) => {
      const r = k + GAP;
      rows.push(r);
      k = say(`k${i + 1}`, keyStart + r) - keyStart;
    });
  const keyLen = k + 30;
  at += keyLen;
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
  return { hookLen, rounds, rehook, key: { start: keyStart, len: keyLen, rows }, end: { start: endStart, len: endLen, ask: 12, tag, acts: O?.end.acts }, bonus: O?.bonus, total: endStart + endLen, cues };
};

export const NEON_DOODLE_FRAMES = 1200;

const Dark: React.FC<{ tint: string; light?: number; photo?: string; pos?: string }> = ({ tint, light = 1, photo, pos = "50% 50%" }) => (
  <AbsoluteFill style={{ backgroundColor: "#050508" }}>
    {photo ? (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Img src={staticFile(photo)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: "scale(1.12)", filter: "blur(9px) brightness(0.42) saturate(0.85)" }} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,5,8,0.6) 0%, rgba(5,5,8,0.25) 30%, rgba(5,5,8,0.35) 60%, rgba(5,5,8,0.85) 100%)" }} />
      </AbsoluteFill>
    ) : null}
    <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.05) 1.2px, transparent 1.2px)", backgroundSize: "36px 36px" }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 32% at 50% 36%, ${tint}30, transparent 70%)`, opacity: light }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 95% 80% at 50% 50%, transparent 55%, rgba(0,0,0,0.7) 100%)" }} />
  </AbsoluteFill>
);

const Hook: React.FC<{ p: NeonDoodleReelProps }> = ({ p }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Dark tint={NEON.pink} photo={p.hookPhoto} />
      <div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ padding: "12px 30px", borderRadius: 999, border: `2px solid ${NEON.lime}99`, fontFamily: SANS, fontWeight: 700, fontSize: 32, letterSpacing: 8, color: mix("#ffffff", NEON.lime, 0.3), opacity: flickerOn(f, 2) }}>{p.kicker}</div>
      </div>
      <div style={{ position: "absolute", top: 520, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        {p.title.split("|").map((l, i) => (
          <NeonText key={i} color={NEON.pink} size={i === 0 ? 120 : 132} on={flickerOn(f, 6 + i * 4)}>
            {l}
          </NeonText>
        ))}
      </div>
      <div style={{ position: "absolute", top: 880, left: 80, right: 80, display: "flex", justifyContent: "center" }}>
        <TypeWrap text={p.sub} f={f} start={24} speed={0.9} caret={NEON.lime} caretH={66} style={{ fontFamily: TUBE, fontSize: 68, lineHeight: 1.15, textAlign: "center", color: mix("#ffffff", NEON.lime, 0.5), textShadow: `0 0 10px ${NEON.lime}, 0 0 30px ${NEON.lime}` }} />
      </div>
      <div style={{ position: "absolute", top: 1120, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 30 }}>
        {p.rounds
          .filter((r) => !r.bonus)
          .map((r, i) => (
            <NamedIcon key={i} name={r.icons[0]} size={150} color={r.color} draw={interpolate(f, [30 + i * 6, 54 + i * 6], [0, 1], clamp)} on={0.6} />
          ))}
      </div>
      <BrandBug />
    </AbsoluteFill>
  );
};

const ScoreCard: React.FC<{ p: NeonDoodleReelProps; idx: number; done: boolean; f: number }> = ({ p, idx, done, f }) => {
  const plain = p.rounds.filter((x) => !x.bonus);
  return (
    <div style={{ position: "absolute", top: 1560, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 34, letterSpacing: 4, color: "#ffffffb0" }}>{p.scoreLabel}</div>
      <div style={{ display: "flex", gap: 18 }}>
        {plain.map((x, i) => {
          const lit = i < idx || (i === idx && done);
          const cur = i === idx && !done;
          return (
            <div key={i} style={{ width: 96, height: 96, borderRadius: 22, display: "flex", alignItems: "center", justifyContent: "center", border: `3px solid ${lit ? mix("#ffffff", x.color, 0.4) : cur ? "#ffffff88" : "#ffffff22"}`, boxShadow: lit ? `0 0 16px ${x.color}, inset 0 0 14px ${x.color}55` : "none", transform: cur ? `scale(${1 + 0.06 * Math.sin(f / 5)})` : undefined, background: "rgba(0,0,0,0.4)" }}>
              {lit ? <NamedIcon name={x.icons[0]} size={70} color={x.color} on={1} /> : <span style={{ fontFamily: TUBE, fontSize: 48, color: cur ? "#fff" : "#ffffff44" }}>{i + 1}</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Round: React.FC<{ r: DoodleRound; idx: number; T: RT; p: NeonDoodleReelProps }> = ({ r, idx, T, p }) => {
  const f = useCurrentFrame();
  const draw = interpolate(f, [T.draw, T.drawEnd], [0, 1], clamp);
  const cut = powerCut(f, T.len - 4);
  const blackIn = interpolate(f, [0, 5], [1, 0], clamp);
  const t = f - T.count;
  const n = 3 - Math.floor(t / 15);
  const ringP = (t % 15) / 15;
  const tu = f >= T.timeUp;
  const gx = tu && f < T.timeUp + 10 ? (random(`gx${f}`) - 0.5) * 30 : 0;
  const shake = r.shake && f > T.drawEnd && f < T.timeUp ? Math.sin(f * 2.4) * 6 : 0;
  const size = r.icons.length > 1 ? 380 : 520;
  const rc = 54;
  const circ = 2 * Math.PI * rc;
  const plainIdx = p.rounds.slice(0, idx).filter((x) => !x.bonus).length;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ opacity: Math.min(1, cut), filter: cut > 1 ? `brightness(${cut})` : undefined }}>
        <Dark tint={r.color} light={draw} photo={r.photo} pos={r.photoPos} />
        <div style={{ position: "absolute", top: 280, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          {r.bonus ? (
            <div style={{ padding: "12px 34px", borderRadius: 999, border: `3px solid ${NEON.pink}`, boxShadow: `0 0 18px ${NEON.pink}`, fontFamily: SANS, fontWeight: 800, fontSize: 40, letterSpacing: 10, color: "#fff", opacity: flickerOn(f, 2) }}>{p.bonusKicker ?? "BONUS ROUND"}</div>
          ) : (
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 32, letterSpacing: 12, color: "#ffffff99" }}>{`DOODLE ${plainIdx + 1} / ${p.rounds.filter((x) => !x.bonus).length}`}</div>
          )}
        </div>
        {/* the picture */}
        <div style={{ position: "absolute", top: 360, left: 0, right: 0, height: 560, display: "flex", alignItems: "center", justifyContent: "center", gap: 20, transform: `translateX(${shake}px)` }}>
          {r.icons.map((ic, i) => (
            <div key={ic} style={{ transform: r.spin && f > T.drawEnd ? `rotate(${(f - T.drawEnd) * 6}deg)` : undefined }}>
              <NamedIcon name={ic} size={size} color={r.color} draw={interpolate(f, [T.draw + i * 14, T.drawEnd + i * 6], [0, 1], clamp)} on={1} />
            </div>
          ))}
        </div>
        {/* the hint */}
        {r.hint && T.hint >= 0 && f >= T.hint ? (
          <div style={{ position: "absolute", top: 960, left: 70, right: 70, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: interpolate(f, [T.hint, T.hint + 8], [0, 1], clamp) }}>
            <div style={{ padding: "8px 24px", borderRadius: 999, background: `${r.color}22`, border: `2px solid ${r.color}aa`, fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: 8, color: mix("#ffffff", r.color, 0.4) }}>{p.hintLabel}</div>
            <TypeWrap text={r.hint} f={f} start={T.hint + 4} speed={Math.max(0.8, Array.from(r.hint).length / Math.max(12, T.hintDur * 0.85))} caret={r.color} caretH={58} style={{ fontFamily: SANS, fontWeight: 700, fontSize: 56, lineHeight: 1.25, textAlign: "center", color: "#fff", textShadow: `0 0 18px ${r.color}88` }} />
          </div>
        ) : null}
        {/* think → time up (the answer comes at the end) */}
        <div style={{ position: "absolute", top: 1250, left: 40, right: 40, display: "flex", flexDirection: "column", alignItems: "center" }}>
          {f >= T.count && !tu ? (
            <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
              <div style={{ position: "relative", width: 128, height: 128 }}>
                <svg width={128} height={128} style={{ position: "absolute", inset: 0, transform: "rotate(-90deg)" }}>
                  <circle cx={64} cy={64} r={rc} fill="rgba(0,0,0,0.5)" stroke="#ffffff22" strokeWidth={7} />
                  <circle cx={64} cy={64} r={rc} fill="none" stroke={mix("#ffffff", NEON.pink, 0.55)} strokeWidth={7} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * ringP} style={{ filter: `drop-shadow(0 0 8px ${NEON.pink})` }} />
                </svg>
                <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
                  <NeonText color={NEON.pink} size={72} on={1} glowK={0.7}>
                    {Math.max(1, n)}
                  </NeonText>
                </AbsoluteFill>
              </div>
              <div style={{ fontFamily: TUBE, fontSize: 64, color: "#fff", textShadow: `0 0 10px ${NEON.pink}` }}>{p.thinkLabel}</div>
            </div>
          ) : null}
          {tu ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, transform: `translateX(${gx}px)` }}>
              <NeonText color="#FF3B3B" size={130} on={1} style={{ textShadow: `${gx / 3}px 0 0 ${NEON.blue}, 0 0 20px #FF3B3B, 0 0 60px #FF3B3B` }}>
                {p.timeUp}
              </NeonText>
              {r.bonus && r.ask ? <div style={{ fontFamily: TUBE, fontSize: 64, color: "#fff", textShadow: `0 0 12px ${NEON.lime}, 0 0 30px ${NEON.lime}` }}>{r.ask}</div> : null}
            </div>
          ) : null}
        </div>
        {!r.bonus && p.scoreLabel ? <ScoreCard p={p} idx={plainIdx} done={tu} f={f} /> : null}
        <BrandBug />
      </AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: blackIn }} />
    </AbsoluteFill>
  );
};

const Rehook: React.FC<{ text: string }> = ({ text }) => {
  const f = useCurrentFrame();
  const g = f < 10 ? (random(`rh${f}`) - 0.5) * 24 : 0;
  return (
    <AbsoluteFill>
      <Dark tint={NEON.lime} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: 70 }}>
        <div style={{ transform: `translateX(${g}px) scale(${interpolate(f, [0, 10], [1.2, 1], clamp)})` }}>
          <TypeWrap text={text} f={f} start={2} speed={1.4} caret={NEON.lime} caretH={90} style={{ fontFamily: TUBE, fontSize: 100, lineHeight: 1.12, textAlign: "center", color: mix("#ffffff", NEON.lime, 0.5), textShadow: `0 0 10px ${NEON.lime}, 0 0 34px ${NEON.lime}` }} />
        </div>
      </AbsoluteFill>
      <BrandBug />
    </AbsoluteFill>
  );
};

// the answer key: each show named as it is spoken
const AnswerKey: React.FC<{ p: NeonDoodleReelProps; rows: number[] }> = ({ p, rows }) => {
  const f = useCurrentFrame();
  const plain = p.rounds.filter((r) => !r.bonus);
  const cur = rows.reduce((k, r, i) => (f >= r ? i : k), -1);
  return (
    <AbsoluteFill>
      <Dark tint={NEON.blue} photo={p.keyPhoto} />
      <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <NeonText color={NEON.blue} size={120} on={flickerOn(f, 4)} style={{ letterSpacing: 6 }}>
          {p.answersTitle}
        </NeonText>
      </div>
      <div style={{ position: "absolute", top: 430, left: 56, right: 56, display: "flex", flexDirection: "column", gap: 18 }}>
        {plain.map((r, i) => {
          const at = rows[i];
          const shown = f >= at;
          const active = i === cur;
          return (
            <div key={i} style={{ height: 196, display: "flex", alignItems: "center", gap: 26, padding: "0 28px", borderRadius: 28, background: active ? "rgba(10,24,40,0.8)" : "rgba(10,10,20,0.55)", border: `1.5px solid ${active ? NEON.blue + "99" : "rgba(255,255,255,0.1)"}`, boxShadow: active ? `0 0 30px ${NEON.blue}33` : "none" }}>
              <div style={{ width: 70, flexShrink: 0, fontFamily: TUBE, fontSize: 60, color: "#ffffff88", textAlign: "center" }}>{i + 1}</div>
              <NamedIcon name={r.icons[0]} size={140} color={r.color} on={shown ? 1 : 0.35} />
              <div style={{ flex: 1 }}>
                {shown ? (
                  <TypeWrap text={r.answer.replace("|", " ")} f={f} start={at + 2} speed={1.2} caret={NEON.blue} caretH={52} style={{ fontFamily: TUBE, fontSize: r.answer.length > 20 ? 50 : 62, lineHeight: 1.1, color: mix("#ffffff", NEON.blue, 0.35), textShadow: `0 0 12px ${NEON.blue}, 0 0 28px ${NEON.blue}` }} />
                ) : (
                  <div style={{ fontFamily: TUBE, fontSize: 62, color: "#ffffff33" }}>? ? ?</div>
                )}
                {shown && r.extra ? <div style={{ marginTop: 6, fontFamily: SANS, fontWeight: 600, fontSize: 30, color: mix("#ffffff", r.color, 0.4), opacity: interpolate(f, [at + 14, at + 24], [0, 1], clamp) }}>{r.extra}</div> : null}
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

export const NeonDoodleReel: React.FC<NeonDoodleReelProps> = (p) => {
  const { fps } = useVideoConfig();
  const S = doodleSchedule(p);
  const vol = p.musicVolume ?? 0.45;
  const duck = (fr: number) => S.cues.reduce((m, v) => Math.max(m, interpolate(fr, [v.at - 8, v.at, v.at + v.dur, v.at + v.dur + 8], [0, 1, 1, 0], clamp)), 0);
  // the beat steps back while the clock runs, and hits again on TIME UP
  const think = (fr: number) => S.rounds.reduce((m, r) => Math.min(m, interpolate(fr - r.start, [r.count, r.count + 6, r.timeUp - 2, r.timeUp], [1, 0.5, 0.5, 1], clamp)), 1);
  return (
    <LogoContext.Provider value={{ wordmark: p.logoWordmark, mark: p.logoMark }}>
      <AbsoluteFill style={{ backgroundColor: NEON.night }}>
        <Sequence durationInFrames={S.hookLen}>
          <Hook p={p} />
        </Sequence>
        {S.rehook && p.rehook ? (
          <Sequence from={S.rehook.start} durationInFrames={S.rehook.len}>
            <Rehook text={p.rehook} />
          </Sequence>
        ) : null}
        {p.rounds.map((r, i) => (
          <Sequence key={i} from={S.rounds[i].start} durationInFrames={S.rounds[i].len}>
            <Round r={r} idx={i} T={S.rounds[i]} p={p} />
          </Sequence>
        ))}
        <Sequence from={S.key.start} durationInFrames={S.key.len}>
          <AnswerKey p={p} rows={S.key.rows} />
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
        {p.music ? <Audio src={staticFile(p.music)} volume={(fr) => vol * (1 - 0.65 * duck(fr)) * think(fr) * interpolate(fr, [0, 6, S.total - 2 * fps, S.total], [0, 1, 1, 0], clamp)} /> : null}
      </AbsoluteFill>
    </LogoContext.Provider>
  );
};
