// The Neon Stack, Reel 8: "How it started vs now" brand story (Hinglish; 1080x1920; length from the voice-over).
// Hook over a real photo → a quiz with a pause ring (answer held back) → year chapters (big neon year that counts
// up, a framed real photo or a drawn visual, captions synced to each voice line) → re-hook → then-vs-now split →
// premium end slide. Voice + cinematic music only, no SFX. Visuals: generic check-mark line only, never a brand logo.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, clamp, flickerOn, LogoContext, mix, NEON, NeonText, pulse, SANS, TUBE } from "./NeonBrand";
import { BonusQuestion, BrandBug, Finish, outroPlan, PauseRing, PremiumEnd, TypeWrap } from "./NeonParts";
import type { BonusQ } from "./NeonParts";

type Cue = { src: string; dur: number };
export type StoryChapter = {
  year: string;
  title: string;
  color: string;
  photo?: string;
  pos?: string;
  visual?: "photo" | "check" | "swoosh" | "split";
  price?: string; // shown on the "check" visual once the answer is revealed
  answerCue?: string; // cue at which the quiz answer is revealed
  cues: string[];
  captions: string[];
};
export type NeonStoryReelProps = {
  hook: string;
  hookSub: string;
  hookPhoto: string;
  quizQ: string;
  quizOptions: string[];
  quizAnswer: number;
  quizThink: string;
  chapters: StoryChapter[];
  rehook?: string;
  rehookAfter?: number;
  split?: { thenLabel: string; thenText: string; thenPhoto: string; nowLabel: string; nowText: string; nowPhoto: string };
  roadmapTitle?: string;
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

export const storySchedule = (p: NeonStoryReelProps) => {
  const vo = p.vo ?? {};
  const cues: { key: string; src: string; at: number; dur: number }[] = [];
  const say = (k: string, at: number) => {
    const c = vo[k];
    if (c) cues.push({ key: k, src: c.src, at, dur: c.dur });
    return at + (c?.dur ?? 45);
  };
  const hookLen = Math.max(say("h1", 8) + 18, 110);
  let at = hookLen;
  const qEnd = say("q1", at + 8);
  const quiz = { start: at, len: Math.max(qEnd - at + 100, 170), ring: qEnd - at + 6 };
  at += quiz.len;
  let rehook: { start: number; len: number } | undefined;
  const chapters = p.chapters.map((c, i) => {
    if (p.rehook && p.rehookAfter === i) {
      const len = Math.max(say("rh", at + 6) - at + 16, 66);
      rehook = { start: at, len };
      at += len;
    }
    const start = at;
    let t = start + 26;
    const lineAt: number[] = [];
    for (const k of c.cues) {
      lineAt.push(t - start);
      t = say(k, t) + GAP;
    }
    const len = Math.max(t - start + 34, 130);
    at += len;
    return { start, len, lineAt };
  });
  let roadmap: { start: number; len: number; say: number } | undefined;
  if (p.roadmapTitle) {
    const rEnd = say("rm", at + 24) - at;
    roadmap = { start: at, len: Math.max(rEnd + 70, 230), say: 24 };
    at += roadmap.len;
  }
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
  return { hookLen, quiz, chapters, rehook, roadmap, end: { start: endStart, len: endLen, ask: 12, tag, acts: O?.end.acts }, bonus: O?.bonus, total: endStart + endLen, cues };
};

export const NEON_STORY_FRAMES = 1800;

const Bg: React.FC<{ photo: string; pos?: string; blur?: number; bright?: number; zoom?: number }> = ({ photo, pos, blur = 14, bright = 0.32, zoom = 1.15 }) => (
  <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#000" }}>
    <Img src={staticFile(photo)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: pos ?? "50% 50%", transform: `scale(${zoom})`, filter: `blur(${blur}px) brightness(${bright}) saturate(0.8)` }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, transparent 30%, transparent 60%, rgba(0,0,0,0.8) 100%)" }} />
  </AbsoluteFill>
);

const HookScene: React.FC<{ p: NeonStoryReelProps; len: number }> = ({ p, len }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Bg photo={p.hookPhoto} blur={3} bright={0.5} zoom={interpolate(f, [0, len], [1.05, 1.14])} />
      <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        {p.hook.split("|").map((l, i) => (
          <NeonText key={i} color={i === 0 ? NEON.lime : NEON.pink} size={i === 0 ? 210 : 120} on={flickerOn(f, 4 + i * 8)}>
            {l}
          </NeonText>
        ))}
      </div>
      <div style={{ position: "absolute", top: 1020, left: 80, right: 80, display: "flex", justifyContent: "center" }}>
        <TypeWrap text={p.hookSub} f={f} start={22} speed={1.1} caret={BRAND.mint} caretH={58} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 60, lineHeight: 1.22, textAlign: "center", color: "#fff", textShadow: "0 4px 24px rgba(0,0,0,0.9)" }} />
      </div>
      <BrandBug />
    </AbsoluteFill>
  );
};

const QuizScene: React.FC<{ p: NeonStoryReelProps; len: number; ring: number }> = ({ p, len, ring }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Bg photo={p.hookPhoto} />
      <div style={{ position: "absolute", top: 300, left: 70, right: 70, display: "flex", justifyContent: "center" }}>
        <TypeWrap text={p.quizQ} f={f} start={4} speed={1.3} caret={NEON.pink} caretH={80} style={{ fontFamily: TUBE, fontSize: 92, lineHeight: 1.15, textAlign: "center", color: "#fff", textShadow: `0 0 10px #fff, 0 0 30px ${NEON.pink}` }} />
      </div>
      <div style={{ position: "absolute", top: 720, left: 110, right: 110, display: "flex", flexDirection: "column", gap: 34 }}>
        {p.quizOptions.map((o, i) => {
          const s = interpolate(f, [20 + i * 8, 30 + i * 8], [0, 1], clamp);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 30, padding: "26px 36px", borderRadius: 28, background: "rgba(10,10,20,0.72)", border: `3px solid ${NEON.blue}`, boxShadow: `0 0 22px ${NEON.blue}55`, opacity: s, transform: `translateX(${(1 - s) * 80}px)` }}>
              <div style={{ width: 84, height: 84, borderRadius: 42, display: "flex", alignItems: "center", justifyContent: "center", background: NEON.blue, fontFamily: SANS, fontWeight: 800, fontSize: 46, color: "#06131c" }}>{String.fromCharCode(65 + i)}</div>
              <div style={{ fontFamily: TUBE, fontSize: 84, color: "#fff", textShadow: `0 0 12px ${NEON.blue}` }}>{o}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: 1440, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <PauseRing f={f} at={ring} len={Math.max(60, len - ring - 10)} label={p.quizThink} color={NEON.pink} />
      </div>
      <BrandBug />
    </AbsoluteFill>
  );
};

const CheckVisual: React.FC<{ f: number; color: string; price?: string; showPrice: boolean; priceAt: number }> = ({ f, color, price, showPrice, priceAt }) => {
  const draw = interpolate(f, [30, 75], [0, 1], clamp);
  const pop = interpolate(f, [priceAt, priceAt + 8], [0.4, 1], clamp);
  return (
    <div style={{ position: "relative", width: 900, height: 640, borderRadius: 36, background: "radial-gradient(ellipse at 50% 40%, #1a1030, #07070d 75%)", border: `2px solid ${color}55`, overflow: "hidden" }}>
      <svg width={900} height={640} viewBox="0 0 900 640" style={{ position: "absolute", inset: 0, filter: `drop-shadow(0 0 10px ${color}) drop-shadow(0 0 30px ${color})` }}>
        {/* paper sheet + pencil line: a plain tick, not any company's mark */}
        <rect x={170} y={90} width={560} height={420} rx={14} fill="#f3eee2" opacity={0.08} stroke="#ffffff33" />
        <path d="M 270 330 L 400 440 L 640 190" pathLength={1} fill="none" stroke={mix("#ffffff", color, 0.35)} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1} strokeDashoffset={1 - draw} opacity={pulse(f, 40, 0.1)} />
      </svg>
      {price && showPrice ? (
        <div style={{ position: "absolute", right: 40, top: 40, transform: `scale(${pop}) rotate(-8deg)`, padding: "16px 34px", borderRadius: 20, background: NEON.lime, fontFamily: SANS, fontWeight: 800, fontSize: 88, color: "#0b1a05", boxShadow: `0 0 40px ${NEON.lime}` }}>{price}</div>
      ) : null}
    </div>
  );
};

// a plain swoosh-style curve drawn as a neon tube outline on an acrylic panel (the brand mark as a neon sign)
const SWOOSH = "M 40 230 C 10 200 30 140 90 90 C 70 140 80 180 130 185 C 180 190 260 160 560 40 L 150 250 C 100 270 60 260 40 230 Z";
export const SwooshSign: React.FC<{ f: number; start: number; color: string; width: number }> = ({ f, start, color, width }) => {
  const draw = interpolate(f, [start, start + 40], [0, 1], clamp);
  const on = f >= start + 40 ? flickerOn(f, start + 40) * pulse(f, 40, 0.1) : 0.35;
  const h = width * 0.55;
  return (
    <div style={{ position: "relative", width, height: h, borderRadius: 26, background: "linear-gradient(160deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))", border: "2px solid rgba(255,255,255,0.18)", boxShadow: `0 0 ${60 * on}px ${color}55` }}>
      {[[24, 24], [width - 24, 24], [24, h - 24], [width - 24, h - 24]].map(([x, y], i) => (
        <div key={i} style={{ position: "absolute", left: x - 7, top: y - 7, width: 14, height: 14, borderRadius: 7, background: "#cfd3da" }} />
      ))}
      <svg viewBox="0 0 600 300" style={{ position: "absolute", left: width * 0.1, top: h * 0.1, width: width * 0.8, height: h * 0.8, overflow: "visible" }}>
        <path d={SWOOSH} fill={color} opacity={0.12 * on} />
        <path d={SWOOSH} pathLength={1} fill="none" stroke={color} strokeWidth={22} strokeLinejoin="round" strokeDasharray={1} strokeDashoffset={1 - draw} opacity={0.5 + 0.5 * on} style={{ filter: `blur(10px)` }} />
        <path d={SWOOSH} pathLength={1} fill="none" stroke={mix("#ffffff", color, 0.3)} strokeWidth={11} strokeLinejoin="round" strokeDasharray={1} strokeDashoffset={1 - draw} style={{ filter: `drop-shadow(0 0 6px ${color}) drop-shadow(0 0 18px ${color}) drop-shadow(0 0 40px ${color})` }} />
      </svg>
    </div>
  );
};

// neon roadmap strip under each chapter: road lit up to the current milestone
const RoadStrip: React.FC<{ f: number; p: NeonStoryReelProps; active: number }> = ({ f, p, active }) => {
  const n = p.chapters.length;
  const W = 940, H = 190;
  const pts = p.chapters.map((_, i) => ({ x: 70 + (i * (W - 140)) / (n - 1), y: i % 2 ? 60 : 120 }));
  const seg = (a: { x: number; y: number }, b: { x: number; y: number }) => `M ${a.x} ${a.y} C ${(a.x + b.x) / 2} ${a.y}, ${(a.x + b.x) / 2} ${b.y}, ${b.x} ${b.y}`;
  const grow = interpolate(f, [10, 34], [0, 1], clamp);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ overflow: "visible" }}>
      {pts.slice(1).map((b, i) => {
        const lit = i + 1 < active ? 1 : i + 1 === active ? grow : 0;
        const c = p.chapters[i + 1].color;
        return (
          <g key={i}>
            <path d={seg(pts[i], b)} fill="none" stroke="#ffffff22" strokeWidth={8} strokeDasharray="4 14" strokeLinecap="round" />
            <path d={seg(pts[i], b)} pathLength={1} fill="none" stroke={mix("#ffffff", c, 0.4)} strokeWidth={8} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - lit} style={{ filter: `drop-shadow(0 0 6px ${c}) drop-shadow(0 0 16px ${c})` }} />
          </g>
        );
      })}
      {pts.map((q, i) => {
        const c = p.chapters[i].color;
        const done = i < active || (i === active && grow >= 1);
        const r = i === active ? 20 + 4 * Math.sin(f / 5) : 15;
        return (
          <g key={i}>
            <circle cx={q.x} cy={q.y} r={r} fill={done ? c : "#15151f"} stroke={done ? "#fff" : "#ffffff44"} strokeWidth={4} style={done ? { filter: `drop-shadow(0 0 10px ${c})` } : undefined} />
            <text x={q.x} y={q.y + (i % 2 ? -34 : 56)} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={30} fill={done ? "#fff" : "#ffffff55"}>
              {p.chapters[i].year}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

// full-screen neon roadmap recap: a winding road climbs through every milestone, the logo sign glows at the top
const RoadmapScene: React.FC<{ p: NeonStoryReelProps; len: number }> = ({ p, len }) => {
  const f = useCurrentFrame();
  const n = p.chapters.length;
  const pts = p.chapters.map((_, i) => ({ x: i % 2 ? 760 : 320, y: 1700 - (i * 1060) / (n - 1) }));
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < n; i++) d += ` C ${pts[i - 1].x} ${(pts[i - 1].y + pts[i].y) / 2}, ${pts[i].x} ${(pts[i - 1].y + pts[i].y) / 2}, ${pts[i].x} ${pts[i].y}`;
  const end = Math.max(60, len - 70);
  const prog = interpolate(f, [12, end], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Bg photo={p.split?.nowPhoto ?? p.hookPhoto} blur={18} bright={0.2} />
      <div style={{ position: "absolute", top: 240, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <NeonText color={BRAND.mint} size={96} on={flickerOn(f, 2)}>
          {p.roadmapTitle}
        </NeonText>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d={d} fill="none" stroke="#ffffff1c" strokeWidth={26} strokeLinecap="round" />
        <path d={d} fill="none" stroke="#ffffff30" strokeWidth={4} strokeDasharray="20 22" />
        <path d={d} pathLength={1} fill="none" stroke={mix("#ffffff", NEON.pink, 0.4)} strokeWidth={12} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - prog} style={{ filter: `drop-shadow(0 0 8px ${NEON.pink}) drop-shadow(0 0 24px ${NEON.pink})` }} />
      </svg>
      {pts.map((q, i) => {
        const c = p.chapters[i].color;
        const at = 12 + ((end - 12) * i) / (n - 1);
        const on = f >= at ? flickerOn(f, at) : 0;
        const left = i % 2 === 0;
        return (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: q.x - 30, top: q.y - 30, width: 60, height: 60, borderRadius: 30, background: on ? c : "#15151f", border: "5px solid #fff", boxShadow: on ? `0 0 ${30 * on}px ${c}` : "none", opacity: 0.4 + 0.6 * on }} />
            <div style={{ position: "absolute", top: q.y - 58, ...(left ? { left: q.x + 60 } : { right: 1080 - q.x + 60 }), textAlign: left ? "left" : "right", opacity: 0.25 + 0.75 * on }}>
              <div style={{ fontFamily: TUBE, fontSize: 84, lineHeight: 1, color: "#fff", textShadow: `0 0 12px ${c}, 0 0 30px ${c}` }}>{p.chapters[i].year}</div>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 36, letterSpacing: 4, color: "#ffffffd8" }}>{p.chapters[i].title}</div>
            </div>
          </React.Fragment>
        );
      })}
      <BrandBug />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: interpolate(f, [0, 6], [1, 0], clamp) }} />
    </AbsoluteFill>
  );
};

const ChapterScene: React.FC<{ c: StoryChapter; p: NeonStoryReelProps; lineAt: number[]; prevYear?: string; vo: Record<string, Cue>; idx: number }> = ({ c, p, lineAt, prevYear, vo, idx: chapterIdx }) => {
  const f = useCurrentFrame();
  const y0 = Number(prevYear ?? c.year) || 0;
  const y1 = Number(c.year);
  const yearText = Number.isFinite(y1) && y0 ? String(Math.round(interpolate(f, [0, 22], [y0, y1], clamp))) : c.year;
  const idx = lineAt.reduce((m, t, i) => (f >= t - 4 ? i : m), 0);
  const answerI = c.answerCue ? c.cues.indexOf(c.answerCue) : -1;
  const answerAt = answerI >= 0 ? lineAt[answerI] : 1e9;
  const visual = c.visual ?? "photo";
  const enter = interpolate(f, [8, 22], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Bg photo={c.photo ?? p.hookPhoto} pos={c.pos} />
      <div style={{ position: "absolute", top: 170, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <NeonText color={c.color} size={200} on={flickerOn(f, 2)}>
          {yearText}
        </NeonText>
        <div style={{ marginTop: 6, fontFamily: SANS, fontWeight: 800, fontSize: 50, letterSpacing: 8, color: "#fff", opacity: enter }}>{c.title}</div>
      </div>
      <div style={{ position: "absolute", top: 560, left: 90, right: 90, height: 640, display: "flex", justifyContent: "center", opacity: enter, transform: `translateY(${(1 - enter) * 40}px)` }}>
        {visual === "swoosh" ? (
          <div style={{ position: "relative", width: 900, height: 640, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <SwooshSign f={f} start={30} color={c.color} width={860} />
            {c.price && f >= answerAt ? (
              <div style={{ position: "absolute", right: 10, top: 0, transform: `scale(${interpolate(f, [answerAt, answerAt + 8], [0.4, 1], clamp)}) rotate(-8deg)`, padding: "16px 34px", borderRadius: 20, background: NEON.lime, fontFamily: SANS, fontWeight: 800, fontSize: 88, color: "#0b1a05", boxShadow: `0 0 40px ${NEON.lime}` }}>{c.price}</div>
            ) : null}
          </div>
        ) : visual === "check" ? (
          <CheckVisual f={f} color={c.color} price={c.price} showPrice={f >= answerAt} priceAt={answerAt} />
        ) : visual === "split" && p.split ? (
          <SplitVisual f={f} p={p} />
        ) : (
          <div style={{ width: 900, height: 640, borderRadius: 36, overflow: "hidden", border: `3px solid ${c.color}`, boxShadow: `0 0 30px ${c.color}55` }}>
            <Img src={staticFile(c.photo ?? p.hookPhoto)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: c.pos ?? "50% 50%", transform: `scale(${interpolate(f, [0, 300], [1.02, 1.12], clamp)})`, filter: "saturate(0.9) contrast(1.05)" }} />
          </div>
        )}
      </div>
      <div style={{ position: "absolute", top: 1290, left: 70, right: 70, display: "flex", justifyContent: "center" }}>
        <TypeWrap key={idx} text={c.captions[idx] ?? ""} f={f} start={lineAt[idx] ?? 0} speed={Math.max(1, (c.captions[idx]?.length ?? 30) / Math.max(20, (vo[c.cues[idx]]?.dur ?? 60) * 0.75))} caret={c.color} caretH={56} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 58, lineHeight: 1.25, textAlign: "center", color: "#fff", textShadow: "0 4px 24px rgba(0,0,0,0.95)" }} />
      </div>
      {p.roadmapTitle ? (
        <div style={{ position: "absolute", top: 1560, left: 70, right: 70, display: "flex", justifyContent: "center" }}>
          <RoadStrip f={f} p={p} active={chapterIdx} />
        </div>
      ) : null}
      <BrandBug />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: interpolate(f, [0, 6], [1, 0], clamp) }} />
    </AbsoluteFill>
  );
};

const SplitVisual: React.FC<{ f: number; p: NeonStoryReelProps }> = ({ f, p }) => {
  const s = p.split!;
  const half = (photo: string, label: string, text: string, color: string, at: number) => {
    const on = interpolate(f, [at, at + 10], [0, 1], clamp);
    return (
      <div style={{ position: "relative", flex: 1, borderRadius: 30, overflow: "hidden", border: `3px solid ${color}`, boxShadow: `0 0 24px ${color}55`, opacity: on }}>
        <Img src={staticFile(photo)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.55) saturate(0.85)" }} />
        <div style={{ position: "absolute", top: 18, left: 18, padding: "8px 24px", borderRadius: 999, background: color, fontFamily: SANS, fontWeight: 800, fontSize: 34, letterSpacing: 6, color: "#0b0b12" }}>{label}</div>
        <div style={{ position: "absolute", bottom: 20, left: 24, right: 24, fontFamily: TUBE, fontSize: 64, lineHeight: 1.05, color: "#fff", textShadow: `0 0 12px ${color}, 0 4px 20px #000` }}>{text}</div>
      </div>
    );
  };
  return (
    <div style={{ width: 900, height: 640, display: "flex", flexDirection: "column", gap: 20 }}>
      {half(s.thenPhoto, s.thenLabel, s.thenText, NEON.white, 10)}
      {half(s.nowPhoto, s.nowLabel, s.nowText, NEON.lime, 40)}
    </div>
  );
};

const RehookScene: React.FC<{ text: string; photo: string }> = ({ text, photo }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Bg photo={photo} blur={16} bright={0.25} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: 80 }}>
        <div style={{ transform: `scale(${interpolate(f, [0, 10], [1.15, 1], clamp)})` }}>
          <TypeWrap text={text} f={f} start={2} speed={1.3} caret={BRAND.mint} caretH={90} style={{ fontFamily: TUBE, fontSize: 104, lineHeight: 1.12, textAlign: "center", color: "#fff", textShadow: `0 0 10px #fff, 0 0 30px ${BRAND.violet}, 0 0 60px ${BRAND.violet}` }} />
        </div>
      </AbsoluteFill>
      <BrandBug />
    </AbsoluteFill>
  );
};

export const NeonStoryReel: React.FC<NeonStoryReelProps> = (p) => {
  const { fps } = useVideoConfig();
  const S = storySchedule(p);
  const vol = p.musicVolume ?? 0.45;
  const duck = (fr: number) => S.cues.reduce((m, v) => Math.max(m, interpolate(fr, [v.at - 8, v.at, v.at + v.dur, v.at + v.dur + 8], [0, 1, 1, 0], clamp)), 0);
  return (
    <LogoContext.Provider value={{ wordmark: p.logoWordmark, mark: p.logoMark }}>
      <AbsoluteFill style={{ backgroundColor: NEON.night }}>
        <Sequence durationInFrames={S.hookLen}>
          <HookScene p={p} len={S.hookLen} />
        </Sequence>
        <Sequence from={S.quiz.start} durationInFrames={S.quiz.len}>
          <QuizScene p={p} len={S.quiz.len} ring={S.quiz.ring} />
        </Sequence>
        {S.rehook && p.rehook ? (
          <Sequence from={S.rehook.start} durationInFrames={S.rehook.len}>
            <RehookScene text={p.rehook} photo={p.chapters[p.rehookAfter ?? 0].photo ?? p.hookPhoto} />
          </Sequence>
        ) : null}
        {p.chapters.map((c, i) => (
          <Sequence key={i} from={S.chapters[i].start} durationInFrames={S.chapters[i].len}>
            <ChapterScene c={c} p={p} lineAt={S.chapters[i].lineAt} prevYear={i > 0 ? p.chapters[i - 1].year : undefined} vo={p.vo ?? {}} idx={i} />
          </Sequence>
        ))}
        {S.roadmap ? (
          <Sequence from={S.roadmap.start} durationInFrames={S.roadmap.len}>
            <RoadmapScene p={p} len={S.roadmap.len} />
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
        {p.music ? <Audio src={staticFile(p.music)} volume={(fr) => vol * (1 - 0.68 * duck(fr)) * interpolate(fr, [0, 6, S.total - 2 * fps, S.total], [0, 1, 1, 0], clamp)} /> : null}
      </AbsoluteFill>
    </LogoContext.Provider>
  );
};
