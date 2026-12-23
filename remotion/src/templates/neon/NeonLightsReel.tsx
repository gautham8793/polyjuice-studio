// The Neon Stack, Reel 2: "Lights Out Quiz" (1080x1920 @ 30 fps; length set by the voice-over).
// One locked shot of five F1-style start lights on a dark wall. Hook: "5 LIGHTS. 5 QUESTIONS." over five
// dark lamps. Each question switches on the next red light (E1), its text types out in pink neon, then a
// pause-and-answer ring. With all five lit the bed builds, then every light cuts at once (E5), a beat of
// black and the "LIGHTS OUT" sign flickers on as the music drops in. Answer key in ice blue with each
// answer's photo behind it, then the premium end slide (NeonParts). Voice + music, no SFX.
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, BrickWall, clamp, flickerOn, Haze, LogoContext, mix, NEON, NeonText, powerCut, pulse, SANS, TUBE } from "./NeonBrand";
import { BonusQuestion, outroPlan, BrandBug, Finish, PauseRing, Photo, PremiumEnd, TypeWrap } from "./NeonParts";
import type { BonusQ, BonusT, BonusVo } from "./NeonParts";

type Cue = { src: string; dur: number };

export type LightsQuestion = {
  q: string; // question text
  a: string; // answer, shown in the answer key
  photo?: string; // background photo while this answer is on screen
  photoPos?: string;
  photo2?: string; // optional second photo (split screen, e.g. two drivers)
  photo2Pos?: string;
};

export type NeonLightsReelProps = {
  hook: string[]; // ["5 LIGHTS.", "5 QUESTIONS."]
  hookSub: string; // "Can you answer all five before lights out?"
  pauseHint: string; // "PAUSE & ANSWER"
  questions: LightsQuestion[]; // exactly 5
  lightsOut: string; // "LIGHTS OUT"
  answersTitle: string; // "ANSWER KEY"
  endKicker: string;
  endBig: string; // "?/5"
  endAsk: string[]; // ["How many did you get?", "Comment your score out of 5"]
  tagline: string;
  handle: string;
  logoWordmark: string;
  logoMark: string;
  musicBuild: string; // tension bed under the questions, cut at lights out
  musicBuildVolume?: number;
  musicDrop: string; // the track that drops in after lights out
  musicDropVolume?: number;
  musicDropSeconds?: number;
  bonus?: BonusQ; // comment-bait question before the end slide
  actLabels?: string[];
  neonEnd?: boolean; // neon Save / Share / Follow end slide (with or without the bonus scene)
  vo?: { hook: Cue[]; q: Cue[]; out: Cue; title: Cue; a: Cue[]; end: Cue[]; bonus?: BonusVo; endCta?: Cue & { marks?: number[] }; endQ?: Cue };
  voiceVolume?: number;
};

type QT = { light: number; vo: number; dur: number; typeAt: number; typeSpeed: number; think: number; end: number };
type LSched = {
  start: { len: number; title: number; sub: number; subSpeed: number; qs: QT[]; allLit: number; cut: number; sign: number };
  answers: { start: number; len: number; title: number; rows: number[]; rowDur: number[] };
  bonus?: { start: number; T: BonusT };
  end: { start: number; len: number; ask: number; tag: number; acts?: number[] };
  total: number;
  cues: { src: string; at: number; dur: number }[];
  dropAt: number;
};

const GAP = 7;
const THINK = 54; // frames to pause and answer after each question

export const lightsSchedule = (p: NeonLightsReelProps): LSched => {
  const vo = p.vo;
  const cues: LSched["cues"] = [];
  const say = (c: Cue | undefined, at: number) => {
    if (c && c.src) cues.push({ src: c.src, at, dur: c.dur });
    return at + (c?.dur ?? 0);
  };
  // hook: title flickers on over the dark lights, then the challenge types out
  const title = 6;
  let t = say(vo?.hook[0], title);
  const sub = vo ? t + GAP : 40;
  const subDur = vo?.hook[1]?.dur ?? 60;
  t = say(vo?.hook[1], sub);
  let at = Math.max(t + 12, sub + 60);
  // five questions, one light each
  const qs: QT[] = p.questions.map((q, i) => {
    const c = vo?.q[i];
    const dur = c?.dur ?? 90;
    const light = at + 2;
    const v = at + 6;
    say(c, v);
    const chars = Array.from(q.q).length;
    const typeAt = v + Math.round(dur * 0.28); // after "Question one."
    const typeSpeed = Math.max(0.7, chars / Math.max(12, dur * 0.66));
    const think = v + dur + 4;
    const end = think + THINK;
    at = end;
    return { light, vo: v, dur, typeAt, typeSpeed, think, end };
  });
  // all five lit, hold, then lights out
  const allLit = at;
  const cut = allLit + 26;
  const sign = cut + 14;
  t = say(vo?.out, sign + 2);
  const startLen = Math.max(t + 22, sign + 50);
  // answer key
  const aStart = startLen;
  let local = 6;
  local = say(vo?.title, aStart + local) - aStart;
  const rows: number[] = [];
  const rowDur: number[] = [];
  p.questions.forEach((_, i) => {
    const r = local + GAP;
    rows.push(r);
    rowDur.push(vo?.a[i]?.dur ?? 50);
    local = vo ? say(vo.a[i], aStart + r) - aStart : r + 50;
  });
  const aLen = local + 36;
  // end slide (non-bonus) or bonus question → neon end slide
  const oStart = aStart + aLen;
  const OV: Record<string, (Cue & { marks?: number[] }) | undefined> = { bq: vo?.bonus?.q, bo: vo?.bonus?.o, bc: vo?.bonus?.c, cta: vo?.endCta, eq: vo?.endQ, tag: vo?.end?.[1] };
  const O = p.neonEnd || p.bonus ? outroPlan(p.bonus, (k) => OV[k], oStart, "tag") : undefined;
  O?.cues.forEach((c) => cues.push(c));
  const eStart = O ? O.endStart : oStart;
  let ask = 12;
  let tag: number;
  let eLen: number;
  let acts: number[] | undefined;
  if (O) {
    tag = O.end.tag;
    eLen = O.end.len;
    acts = O.end.acts;
  } else {
    const e = vo?.end ?? [];
    let et = say(e[0], eStart + 10) - eStart;
    tag = vo ? Math.max(et + GAP + 4, ask + 40) : 100;
    et = say(e[1], eStart + tag) - eStart;
    eLen = Math.max(et + 40, 150);
  }
  return {
    start: { len: startLen, title, sub, subSpeed: Math.max(0.8, Array.from(p.hookSub).length / Math.max(12, subDur * 0.85)), qs, allLit, cut, sign },
    answers: { start: aStart, len: aLen, title: 6, rows, rowDur },
    bonus: O?.bonus,
    end: { start: eStart, len: eLen, ask, tag, acts },
    total: eStart + eLen,
    cues,
    dropAt: sign,
  };
};

export const NEON_LIGHTS_FRAMES = 1500;
const RED = "#FF2B3A";

// ---------- the start-light gantry ----------

const Lamp: React.FC<{ on: number; size: number }> = ({ on, size }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: "50%",
      position: "relative",
      background: on > 0.05 ? `radial-gradient(circle at 42% 38%, #ffffff 0%, ${mix("#ffffff", RED, 0.55)} 18%, ${RED} 48%, ${mix("#000000", RED, 0.55)} 100%)` : "radial-gradient(circle at 42% 38%, #3a0a10 0%, #1a0407 60%, #0d0204 100%)",
      opacity: 0.35 + 0.65 * Math.max(on, 0.0),
      boxShadow:
        on > 0.05
          ? `0 0 0 5px ${mix("#ffffff", RED, 0.7)}, 0 0 ${24 * on}px ${RED}, 0 0 ${70 * on}px ${RED}, 0 0 ${140 * on}px ${RED}99`
          : `0 0 0 5px ${RED}33, inset 0 0 18px #000`,
    }}
  >
    {/* glass highlight */}
    <div style={{ position: "absolute", left: "22%", top: "16%", width: "34%", height: "22%", borderRadius: "50%", background: "rgba(255,255,255,0.18)", filter: "blur(2px)" }} />
  </div>
);

const Gantry: React.FC<{ lit: number[]; master: number }> = ({ lit, master }) => (
  <div
    style={{
      padding: "34px 44px",
      borderRadius: 40,
      background: "linear-gradient(180deg, #17151f 0%, #0b0a10 100%)",
      border: "2px solid rgba(255,255,255,0.08)",
      boxShadow: "0 30px 80px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.06)",
      display: "flex",
      gap: 34,
    }}
  >
    {lit.map((l, i) => (
      <Lamp key={i} on={l * master} size={124} />
    ))}
  </div>
);

// ---------- scene 1: hook + questions + lights out (one locked shot) ----------

const StartScene: React.FC<{ p: NeonLightsReelProps; S: LSched["start"] }> = ({ p, S }) => {
  const f = useCurrentFrame();
  const qi = S.qs.reduce((k, q, i) => (f >= q.light ? i : k), -1); // current question
  const lit = S.qs.map((q) => (f >= S.cut ? 0 : flickerOn(f, q.light)));
  const cut = powerCut(f, S.cut);
  const dark = f >= S.cut + 3;
  const litCount = lit.filter((l) => l > 0.5).length;
  const tension = f >= S.allLit && f < S.cut ? pulse(f, 10, 0.5) : 1;
  const master = tension;
  const push = interpolate(f, [S.qs[0]?.light ?? 0, S.cut], [1, 1.08], clamp);
  const signOn = flickerOn(f, S.sign);
  const titleOn = flickerOn(f, S.title);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ opacity: dark ? 0 : Math.min(1, cut), filter: cut > 1 ? `brightness(${cut})` : undefined }}>
        <AbsoluteFill style={{ transform: `scale(${push})` }}>
          <BrickWall spill={RED} light={Math.min(1, 0.15 + litCount * 0.17)} spillY={24} />
          <Haze f={f} tint={RED} amount={0.3 + litCount * 0.14} />
          {/* red light pooling on the floor */}
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 22% at 50% 96%, ${RED}${["10", "22", "33", "44", "55", "66"][litCount]}, transparent 70%)` }} />
        </AbsoluteFill>
        {/* title above the lights: the hook, then "QUESTION N" */}
        <div style={{ position: "absolute", top: 330, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
          {qi < 0 ? (
            p.hook.map((l, i) => (
              <NeonText key={i} color={NEON.pink} size={104} on={flickerOn(f, S.title + i * 5)}>
                {l}
              </NeonText>
            ))
          ) : (
            <>
              <NeonText color={NEON.pink} size={108} on={flickerOn(f, S.qs[qi].light)} style={{ letterSpacing: 4 }}>
                {`QUESTION ${qi + 1}`}
              </NeonText>
              <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 32, letterSpacing: 10, color: "#ffffff80", marginTop: 6 }}>{`${qi + 1} / ${S.qs.length}`}</div>
            </>
          )}
        </div>
        {/* the lights */}
        <div style={{ position: "absolute", top: 600, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: 0.4 + 0.6 * Math.max(titleOn, qi >= 0 ? 1 : 0) }}>
          <Gantry lit={lit} master={master} />
        </div>
        {/* question / hook challenge */}
        <div style={{ position: "absolute", top: 890, left: 70, right: 70, display: "flex", flexDirection: "column", alignItems: "center" }}>
          {qi < 0 ? (
            <TypeWrap
              text={p.hookSub}
              f={f}
              start={S.sub}
              speed={S.subSpeed}
              caret="#ffffff"
              caretH={70}
              style={{ fontFamily: TUBE, fontSize: 78, lineHeight: 1.15, textAlign: "center", color: "#fff", textShadow: `0 0 10px #fff8, 0 0 30px ${NEON.pink}88` }}
            />
          ) : (
            <TypeWrap
              key={qi}
              text={p.questions[qi].q}
              f={f}
              start={S.qs[qi].typeAt}
              speed={S.qs[qi].typeSpeed}
              caret={NEON.pink}
              caretH={80}
              style={{ fontFamily: TUBE, fontSize: 84, lineHeight: 1.14, textAlign: "center", color: mix("#ffffff", NEON.pink, 0.45), textShadow: `0 0 4px #fff, 0 0 14px ${NEON.pink}, 0 0 36px ${NEON.pink}, 0 0 80px ${NEON.pink}88` }}
            />
          )}
        </div>
        <div style={{ position: "absolute", top: 1330, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          {qi >= 0 ? <PauseRing f={f} at={S.qs[qi].think} len={THINK} label={p.pauseHint} /> : null}
        </div>
        <BrandBug on={Math.max(titleOn, qi >= 0 ? 1 : 0)} />
      </AbsoluteFill>
      {/* LIGHTS OUT sign on black */}
      {f >= S.sign && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div style={{ padding: "26px 54px", borderRadius: 28, border: `5px solid ${signOn > 0.05 ? "#ffffffcc" : "#ffffff22"}`, boxShadow: signOn > 0.05 ? `0 0 14px #fff, 0 0 44px ${NEON.blue}, inset 0 0 24px ${NEON.blue}66` : "none" }}>
            <NeonText color={NEON.blue} size={150} on={signOn} style={{ letterSpacing: 6 }}>
              {p.lightsOut}
            </NeonText>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ---------- scene 2: answer key ----------

const AnswerScene: React.FC<{ p: NeonLightsReelProps; A: LSched["answers"] }> = ({ p, A }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cur = A.rows.reduce((k, r, i) => (f >= r ? i : k), -1);
  const titleOn = flickerOn(f, A.title);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <BrickWall spill={NEON.blue} light={0.6} spillY={20} />
      {/* each answer's picture in a framed band under the list */}
      <div style={{ position: "absolute", left: 64, right: 64, top: 1150, height: 640, borderRadius: 34, overflow: "hidden", border: `2px solid ${NEON.blue}55`, boxShadow: `0 0 40px ${NEON.blue}22, 0 30px 80px rgba(0,0,0,0.6)`, background: "#05070c", opacity: interpolate(f, [A.rows[0] - 4, A.rows[0] + 8], [0, 1], clamp) }}>
        {p.questions.map((q, i) => {
          const op = interpolate(f, [A.rows[i] - 2, A.rows[i] + 12], [0, 1], clamp) * (i === cur ? 1 : 0);
          const z = interpolate(f, [A.rows[i], A.rows[i] + 140], [1.12, 1.0], clamp);
          return (
            <AbsoluteFill key={i} style={{ opacity: op }}>
              {!q.photo ? (
                // answer 1: the five lights, all on
                <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: `radial-gradient(ellipse 80% 60% at 50% 55%, ${RED}33, #05070c 70%)` }}>
                  <div style={{ transform: `scale(${0.95 * z})` }}>
                    <Gantry lit={[1, 1, 1, 1, 1]} master={1} />
                  </div>
                </AbsoluteFill>
              ) : q.photo2 ? (
                <>
                  <Photo src={q.photo} pos={q.photoPos} style={{ left: 0, top: 0, width: "50%", height: "100%" }} imgStyle={{ transform: `scale(${z})` }} />
                  <Photo src={q.photo2} pos={q.photo2Pos} style={{ left: "50%", top: 0, width: "50%", height: "100%" }} imgStyle={{ transform: `scale(${z})` }} />
                  <div style={{ position: "absolute", left: "calc(50% - 2px)", top: 0, width: 4, height: "100%", background: mix("#ffffff", NEON.blue, 0.5), boxShadow: `0 0 16px ${NEON.blue}` }} />
                </>
              ) : (
                <Photo src={q.photo} pos={q.photoPos} style={{ inset: 0 }} imgStyle={{ transform: `scale(${z})` }} />
              )}
            </AbsoluteFill>
          );
        })}
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,6,12,0.35) 0%, transparent 25%, transparent 75%, rgba(4,6,12,0.45) 100%)" }} />
      </div>
      <div style={{ position: "absolute", top: 215, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <NeonText color={NEON.blue} size={104} on={titleOn} style={{ letterSpacing: 6 }}>
          {p.answersTitle}
        </NeonText>
      </div>
      <div style={{ position: "absolute", top: 380, left: 64, right: 64, display: "flex", flexDirection: "column", gap: 16 }}>
        {p.questions.map((q, i) => {
          const at = A.rows[i];
          if (f < at) return <div key={i} style={{ height: 92 }} />;
          const s = spring({ frame: f - at, fps, config: { damping: 16, stiffness: 180 } });
          const active = i === cur;
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 24,
                minHeight: 92,
                padding: "14px 28px 14px 16px",
                borderRadius: 26,
                background: active ? "rgba(10,24,40,0.78)" : "rgba(10,12,22,0.62)",
                border: `1.5px solid ${active ? NEON.blue + "88" : "rgba(255,255,255,0.10)"}`,
                boxShadow: active ? `0 0 30px ${NEON.blue}33` : "none",
                backdropFilter: "blur(10px)",
                opacity: s,
                transform: `translateX(${(1 - s) * -60}px)`,
              }}
            >
              <div style={{ width: 68, height: 68, flexShrink: 0, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", background: mix("#000000", NEON.lime, 0.2), border: `2px solid ${mix("#ffffff", NEON.lime, 0.5)}`, boxShadow: `0 0 14px ${NEON.lime}88` }}>
                <span style={{ fontFamily: TUBE, fontSize: 48, color: mix("#ffffff", NEON.lime, 0.6), textShadow: `0 0 10px ${NEON.lime}` }}>{i + 1}</span>
              </div>
              <TypeWrap
                text={q.a}
                f={f}
                start={at + 4}
                speed={Math.max(0.8, Array.from(q.a).length / Math.max(10, A.rowDur[i] * 0.8))}
                caret={NEON.blue}
                caretH={50}
                style={{ flex: 1, fontFamily: SANS, fontWeight: 700, fontSize: 44, lineHeight: 1.18, color: mix("#ffffff", NEON.blue, 0.25), textShadow: `0 0 18px ${NEON.blue}88` }}
              />
            </div>
          );
        })}
      </div>
      <BrandBug />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: interpolate(f, [0, 6], [1, 0], clamp) }} />
    </AbsoluteFill>
  );
};

export const NeonLightsReel: React.FC<NeonLightsReelProps> = (p) => {
  const { fps } = useVideoConfig();
  const S = lightsSchedule(p);
  const duck = (fr: number) => S.cues.reduce((m, v) => Math.max(m, interpolate(fr, [v.at - 8, v.at, v.at + v.dur, v.at + v.dur + 8], [0, 1, 1, 0], clamp)), 0);
  const bv = p.musicBuildVolume ?? 0.9;
  const dv = p.musicDropVolume ?? 0.5;
  const dropLen = S.total - S.dropAt;
  const dropEnd = p.musicDropSeconds ? Math.min(dropLen, Math.floor(p.musicDropSeconds * fps) - 3) : dropLen;
  return (
    <LogoContext.Provider value={{ wordmark: p.logoWordmark, mark: p.logoMark }}>
      <AbsoluteFill style={{ backgroundColor: NEON.night }}>
        <Sequence durationInFrames={S.start.len}>
          <StartScene p={p} S={S.start} />
        </Sequence>
        <Sequence from={S.answers.start} durationInFrames={S.answers.len}>
          <AnswerScene p={p} A={S.answers} />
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
            <Audio src={staticFile(v.src)} volume={p.voiceVolume ?? 1} />
          </Sequence>
        ))}
        {/* tension bed: builds under the questions, killed on the light cut */}
        {p.musicBuild ? (
          <Sequence durationInFrames={S.start.cut + 2}>
            <Audio src={staticFile(p.musicBuild)} volume={(fr) => bv * (1 - 0.5 * duck(fr)) * interpolate(fr, [0, 4, S.start.cut - 2, S.start.cut + 1], [0, 1, 1, 0], clamp)} />
          </Sequence>
        ) : null}
        {/* the drop: in with the LIGHTS OUT sign */}
        {p.musicDrop ? (
          <Sequence from={S.dropAt} durationInFrames={dropLen}>
            <Audio src={staticFile(p.musicDrop)} volume={(fr) => dv * (1 - 0.72 * duck(fr + S.dropAt)) * interpolate(fr, [0, 2, dropEnd - 2 * fps, dropEnd], [0, 1, 1, 0], clamp)} />
          </Sequence>
        ) : null}
      </AbsoluteFill>
    </LogoContext.Provider>
  );
};
