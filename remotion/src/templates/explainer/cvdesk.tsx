// "cv" scenes: RESUME KA BUSINESS (v2, white premium). The reel is one CV-style business plan in Ads Easy Media
// colours on a light page: a white sheet flips in per section (3D perspective) with a photo shown whole (FullImg +
// light sweep), a section heading that rises word by word, and content that writes on (checklist ticks, red strike
// + italic fix, week entries, money bars that count up, swinging price tags, stamps). Right edge = tabs, the last
// one (GOLDEN RULE) stays locked until the end = open loop. Bottom = navy ORDER BOOK, 25 cells filled o0 → o1 per
// scene with coins flying in, every ₹ tagged EXAMPLE. "end" mode = white CTA slide (comment GUIDE → PDF in DM,
// share with someone who wants to start, connect with the AEM team). No emojis / SFX / music.
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadJakarta } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadSora } from "@remotion/google-fonts/Sora";
import { AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { PhotoOrCutout } from "../../components/CutoutImg";
import { FullImg } from "../../components/FullImg";
import { assetSrc } from "../../components/SceneVisual";
import type { Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const HEAD = loadSora("normal", { weights: ["600", "700", "800"], subsets: ["latin", "latin-ext"] }).fontFamily;
const BODY = loadJakarta("normal", { weights: ["500", "600", "700", "800"], subsets: ["latin", "latin-ext"] }).fontFamily;
const SERIF = loadPlayfair("italic", { weights: ["700", "800"], subsets: ["latin"] }).fontFamily;
const NAVY = "#0B1622";
const BLUE = "#1A88D9";
const TEAL = "#32CEAD";
const WHITE = "#FFFFFF";
const INK = "#1B2A3A";
const GREY = "#6B7C8E";
const LINE = "#E3EAF1";
const RED = "#E5484D";
const GOLD = "#E8B33A";
const HILITE = "#BFF3E6";
const GRAD = `linear-gradient(120deg, ${BLUE}, ${TEAL})`;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

const SHEET = { x: 48, y: 178, w: 892, h: 1020 };
const TAB_X = SHEET.x + SHEET.w - 8;
const BOOK = { x: 48, y: 1222, w: 984, h: 262 };
const ORDERS = 25;
const UNIT = 2000;

export type CvLine = { text: string; cue?: string; kind?: "check" | "plain" | "strike" | "fix" | "week"; tag?: string; hl?: boolean };
export type CvStage = { label: string; orders: number; amount: number; cue?: string };
export type CvPack = { price: string; name: string; items: string; cue?: string; main?: boolean };
export type CvStep = {
  mode: "hook" | "list" | "money" | "packages" | "flag" | "end" | "guide" | "connect";
  n: number;
  sections?: string[];
  title?: string;
  logo?: string;
  photo?: { asset: string; label?: string };
  photoH?: number;
  lines?: CvLine[];
  o0?: number;
  o1?: number;
  next?: string;
  unitCue?: string;
  stages?: CvStage[];
  note?: string;
  noteCue?: string;
  costs?: string[];
  packs?: CvPack[];
  mainCue?: string;
  stamp?: string;
  stampCue?: string;
  stamp2?: string;
  stamp2Cue?: string;
  big1?: string;
  big2?: string;
  bigCue?: string;
  pay?: number;
  payCue?: string;
  payNote?: string;
  flagCue?: string;
  flagText?: string;
  guideCue?: string;
  shareCue?: string;
  connectCue?: string;
  topic?: string;
  pdfFile?: string;
  pdfItems?: { t: string; s: string; cue?: string }[];
  keyword?: string; // what viewers comment, e.g. "RESUME BUSINESS GUIDE"
};

const useCv = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const cv = (props.scene as any).cv as CvStep;
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const words = props.words as Word[] | undefined;
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  return { frame, fps, dur: durationInFrames, cv, src, cue };
};

const seq = (items: { cue?: string }[] | undefined, cue: (c: string | undefined, a: number, f: number) => number, first: number, gap = 26) => {
  const ats: number[] = [];
  (items ?? []).forEach((it, i) => ats.push(Math.max(i ? ats[i - 1] + 6 : first, cue(it.cue, i ? ats[i - 1] : first - 4, i ? ats[i - 1] + gap : first))));
  return ats;
};
const rupee = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

const Backdrop: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #F7FAFD 0%, #EEF4FA 100%)" }} />
      <div style={{ position: "absolute", left: -280 + Math.sin(frame / 60) * 30, top: -260, width: 900, height: 900, borderRadius: 450, background: `radial-gradient(circle, ${BLUE}30, transparent 66%)` }} />
      <div style={{ position: "absolute", right: -320, top: 980 + Math.cos(frame / 70) * 30, width: 980, height: 980, borderRadius: 490, background: `radial-gradient(circle, ${TEAL}2E, transparent 66%)` }} />
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(#C9D6E3 2px, transparent 2px)", backgroundSize: "36px 36px", opacity: 0.55 }} />
      {Array.from({ length: 10 }, (_, i) => {
        const x = random(`cvx${i}`) * 1080;
        const sp = 0.5 + random(`cvs${i}`) * 1;
        const y = ((random(`cvy${i}`) * 2200 - frame * sp * 2) % 2200 + 2200) % 2200 - 140;
        const s = 40 + random(`cvz${i}`) * 50;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: i % 2 ? s / 2 : 14, border: `3px solid ${i % 2 ? TEAL : BLUE}55`, backgroundColor: "#FFFFFF66", transform: `rotate(${frame * sp * (i % 3 ? 1 : -1)}deg)` }} />;
      })}
    </>
  );
};

const Header: React.FC<{ logoSrc?: string }> = ({ logoSrc }) => {
  const frame = useCurrentFrame();
  const shine = interpolate(frame % 120, [0, 40], [-30, 130], clamp);
  return (
    <div style={{ position: "absolute", left: 48, top: 44, right: 48, height: 104, display: "flex", alignItems: "center", gap: 20 }}>
      {logoSrc && <div style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: WHITE, boxShadow: `0 10px 24px ${BLUE}33, 0 0 0 4px ${WHITE}, 0 0 0 7px ${TEAL}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Img src={logoSrc} style={{ width: 82, height: 82, objectFit: "contain" }} /></div>}
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 50, color: NAVY, lineHeight: 1, letterSpacing: -1 }}>
          RESUME KA{" "}
          <span style={{ backgroundImage: `linear-gradient(100deg, ${BLUE} ${shine - 30}%, #7FD8FF ${shine}%, ${TEAL} ${shine + 30}%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>BUSINESS</span>
        </div>
        <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 22, color: GREY, marginTop: 8, letterSpacing: 4 }}>ADS EASY MEDIA</div>
      </div>
      <div style={{ padding: "12px 22px", borderRadius: 999, background: GRAD, boxShadow: `0 10px 22px ${BLUE}44`, fontFamily: HEAD, fontWeight: 800, fontSize: 30, color: WHITE, whiteSpace: "nowrap" }}>2027</div>
    </div>
  );
};

const Page: React.FC<{ cv: CvStep; logoSrc?: string; punches?: number[]; flagGlow?: number; flagOpen?: boolean; children?: React.ReactNode; overlay?: React.ReactNode }> = ({ cv, logoSrc, punches = [], flagGlow = 0, flagOpen, children, overlay }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: dur } = useVideoConfig();
  const punch = Math.max(0, ...punches.map((p) => (frame >= p && frame < p + 10 ? 1 - (frame - p) / 10 : 0)));
  const sections = cv.sections ?? [];
  const total = sections.length || 7;
  const first = cv.mode === "hook";
  const enter = first ? 1 : spring({ frame, fps, config: { damping: 16, mass: 0.8 } });
  const o0 = cv.o0 ?? 0;
  const o1 = cv.o1 ?? o0;
  const orders = interpolate(frame, [10, Math.max(11, dur - 24)], [o0, o1], clamp);
  const filled = Math.floor(orders + 0.001);
  const exitK = interpolate(frame, [dur - 7, dur], [0, 1], { ...clamp, easing: (t) => t * t });
  const coins: { i: number; t: number }[] = [];
  for (let i = Math.floor(o0); i < Math.ceil(o1); i++) {
    const at = interpolate(i + 1, [o0, o1], [10, Math.max(11, dur - 24)]);
    const t = frame - (at - 14);
    if (t >= 0 && t < 16) coins.push({ i, t });
  }
  const cw = (BOOK.w - 48 - 12 * 7) / 13;
  const cellPos = (i: number) => ({ x: BOOK.x + 24 + (i % 13) * (cw + 7) + cw / 2, y: BOOK.y + 72 + Math.floor(i / 13) * 70 + 31 });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Backdrop />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + punch * 0.012}) translateY(${-exitK * 50}px)`, transformOrigin: "50% 40%", opacity: 1 - exitK * 0.5, filter: exitK > 0 ? `blur(${exitK * 6}px)` : undefined }}>
        <Header logoSrc={logoSrc} />
        <div style={{ position: "absolute", inset: 0, perspective: 1800 }}>
          <div style={{ position: "absolute", inset: 0, transform: `translateX(${(1 - enter) * 700}px) rotateY(${(1 - enter) * -38}deg)`, transformOrigin: "100% 50%", opacity: Math.min(1, enter * 1.6) }}>
            {sections.map((s, i) => {
              const locked = i === total - 1 && !flagOpen;
              const now = i + 1 === cv.n;
              const done = i + 1 < cv.n;
              const h = (SHEET.h - 60) / total;
              const glow = locked ? flagGlow : 0;
              return (
                <div key={i} style={{ position: "absolute", left: TAB_X, top: SHEET.y + 30 + i * h + 4, width: now ? 100 : 84, height: h - 10, borderRadius: "0 18px 18px 0", background: locked ? NAVY : now ? GRAD : done ? "#D8ECFA" : "#E9EFF5", boxShadow: glow ? `0 0 ${34 * glow}px ${GOLD}` : now ? `0 8px 20px ${BLUE}55` : "0 4px 10px #0B162214", display: "flex", alignItems: "center", justifyContent: "center", transform: `translateX(${locked ? Math.sin(frame * 2.2) * 4 * flagGlow : 0}px)` }}>
                  <div style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", fontFamily: BODY, fontWeight: 800, fontSize: 20, letterSpacing: 1, color: locked ? GOLD : now ? WHITE : done ? BLUE : GREY, whiteSpace: "nowrap" }}>{locked ? "LOCKED" : `${String(i + 1).padStart(2, "0")}  ${s}`}</div>
                </div>
              );
            })}
            <div style={{ position: "absolute", left: SHEET.x, top: SHEET.y, width: SHEET.w, height: SHEET.h, borderRadius: 30, backgroundColor: WHITE, boxShadow: "0 40px 80px rgba(11,22,34,0.14), 0 8px 18px rgba(11,22,34,0.06)", border: `2px solid ${LINE}`, overflow: "hidden" }}>
              <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: 10, background: GRAD }} />
              <div style={{ position: "absolute", left: 40, top: 36, right: 34, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 22, color: GREY, letterSpacing: 3 }}>RESUME WRITING SERVICE · BUSINESS PLAN</div>
                <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 22, color: BLUE }}>{String(cv.n).padStart(2, "0")}/{String(total).padStart(2, "0")}</div>
              </div>
              {children}
            </div>
          </div>
        </div>
        <div style={{ position: "absolute", left: BOOK.x, top: BOOK.y, width: BOOK.w, height: BOOK.h, borderRadius: 28, background: `linear-gradient(160deg, #102338, ${NAVY})`, boxShadow: "0 24px 50px rgba(11,22,34,0.28)", padding: "18px 24px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 28, color: WHITE, letterSpacing: 1 }}>Order book</div>
              <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 18, color: NAVY, backgroundColor: TEAL, padding: "4px 10px", borderRadius: 999, letterSpacing: 1 }}>EXAMPLE</div>
            </div>
            <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 44, color: WHITE, whiteSpace: "nowrap" }}>{rupee(filled * UNIT)}<span style={{ fontSize: 24, color: "#7FA3C7" }}> / {rupee(ORDERS * UNIT)}</span></div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(13, 1fr)", gap: 7, marginTop: 14 }}>
            {Array.from({ length: ORDERS + 1 }, (_, i) => {
              if (i === ORDERS) return <div key={i} style={{ height: 62, borderRadius: 12, background: filled >= ORDERS ? GRAD : "transparent", border: `2px dashed ${filled >= ORDERS ? WHITE : "#3A5A7C"}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BODY, fontWeight: 800, fontSize: 15, color: WHITE, lineHeight: 1, textAlign: "center" }}>TARGET</div>;
              const on = i < filled;
              const fresh = on && i === filled - 1;
              return <div key={i} style={{ height: 62, borderRadius: 12, background: on ? GRAD : "#17304A", boxShadow: fresh ? `0 0 20px ${TEAL}` : "none", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontWeight: 800, fontSize: 24, color: on ? WHITE : "#3A5A7C", transform: `scale(${fresh ? 1.08 : 1})` }}>{on ? "₹" : i + 1}</div>;
            })}
          </div>
          <div style={{ marginTop: 10, fontFamily: BODY, fontWeight: 600, fontSize: 19, color: "#7FA3C7", letterSpacing: 1 }}>1 order = ₹2,000 · kharche aur tax se pehle · income ki guarantee nahi</div>
        </div>
        {coins.map(({ i, t }) => {
          const c = cellPos(i);
          const k = ease(t / 15);
          const x0 = 540, y0 = 880;
          return <div key={`c${i}`} style={{ position: "absolute", left: x0 + (c.x - x0) * k - 26, top: y0 + (c.y - y0) * k - 160 * Math.sin(Math.PI * k) - 26, width: 52, height: 52, borderRadius: 26, background: "radial-gradient(circle at 35% 35%, #FFF6C8, #F4C542 55%, #C08A12)", boxShadow: "0 8px 16px #0005", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontWeight: 800, fontSize: 26, color: "#7A5300", transform: `rotate(${t * 30}deg) scale(${1 - 0.3 * k})`, zIndex: 20 }}>₹</div>;
        })}
        {overlay}
      </div>
    </AbsoluteFill>
  );
};

const Heading: React.FC<{ chip: string; title: string; chipColor?: string }> = ({ chip, title, chipColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = title.split(" ");
  const bar = interpolate(frame, [10, 30], [0, 1], { ...clamp, easing: ease });
  return (
    <div style={{ position: "absolute", left: 40, top: 86, right: 34 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ padding: "6px 14px", borderRadius: 999, background: chipColor ?? GRAD, fontFamily: BODY, fontWeight: 800, fontSize: 22, color: WHITE, whiteSpace: "nowrap", letterSpacing: 1, transform: `scale(${pop(frame, 2, fps, 12)})` }}>{chip}</div>
        <div style={{ display: "flex", gap: 14, overflow: "hidden", paddingBottom: 6 }}>
          {words.map((w, i) => {
            const k = spring({ frame: frame - 6 - i * 4, fps, config: { damping: 14, mass: 0.6 } });
            return <div key={i} style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 52, color: NAVY, lineHeight: 1.05, letterSpacing: -1, transform: `translateY(${(1 - k) * 70}px)`, opacity: k }}>{w}</div>;
          })}
        </div>
      </div>
      <div style={{ marginTop: 8, height: 5, width: `${bar * 100}%`, borderRadius: 3, background: GRAD }} />
    </div>
  );
};

const PH_TOP = 196;

const ClipPhoto: React.FC<{ src?: string; label?: string; h: number }> = ({ src, label, h }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!src) return null;
  const k = spring({ frame: frame - 4, fps, config: { damping: 15, mass: 0.7 } });
  const reveal = interpolate(frame, [4, 22], [0, 100], { ...clamp, easing: ease });
  return (
    <div style={{ position: "absolute", left: 40, right: 34, top: PH_TOP, height: h, transform: `translateY(${(1 - k) * 40}px) scale(${0.96 + 0.04 * k})`, opacity: Math.min(1, k * 1.5) }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 22, overflow: "hidden", boxShadow: "0 18px 36px rgba(11,22,34,0.18)", clipPath: `inset(0 ${100 - reveal}% 0 0 round 22px)` }}>
        <PhotoOrCutout src={src} tone="light" deco="resume" />
        <div style={{ position: "absolute", top: 0, bottom: 0, width: 180, left: interpolate(frame, [18, 44], [-220, 1000], clamp), background: "linear-gradient(90deg, transparent, #FFFFFF66, transparent)", transform: "skewX(-18deg)" }} />
        {label && <div style={{ position: "absolute", right: 12, bottom: 12, padding: "4px 12px", borderRadius: 999, backgroundColor: "#0B1622AA", fontFamily: BODY, fontWeight: 600, fontSize: 17, color: WHITE }}>{label}</div>}
      </div>
    </div>
  );
};

const Line: React.FC<{ line: CvLine; at: number; top: number }> = ({ line, at, top }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const w = interpolate(frame - at, [0, 12], [0, 1], { ...clamp, easing: ease });
  const tick = interpolate(frame - at, [8, 16], [0, 1], clamp);
  const strike = interpolate(frame - at, [16, 26], [0, 1], clamp);
  const hl = interpolate(frame - at, [6, 18], [0, 1], clamp);
  const slide = spring({ frame: frame - at, fps, config: { damping: 15, mass: 0.6 } });
  const kind = line.kind ?? "check";
  if (kind === "fix") {
    return <div style={{ position: "absolute", left: 98, right: 34, top: top - 6, fontFamily: SERIF, fontWeight: 800, fontStyle: "italic", fontSize: 54, lineHeight: 1, color: BLUE, clipPath: `inset(-10px ${(1 - w) * 100}% -10px 0)` }}>{line.text}</div>;
  }
  return (
    <div style={{ position: "absolute", left: 40, right: 34, top, display: "flex", alignItems: "center", gap: 16, transform: `translateX(${(1 - slide) * 30}px)`, opacity: Math.min(1, slide * 2) }}>
      {kind === "check" && (
        <div style={{ width: 42, height: 42, borderRadius: 21, background: tick > 0 ? GRAD : WHITE, border: tick > 0 ? "none" : `3px solid ${LINE}`, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: tick > 0 ? `0 6px 14px ${TEAL}55` : "none" }}>
          <svg width="26" height="26" viewBox="0 0 30 30"><path d="M6 16 L12 22 L25 8" fill="none" stroke={WHITE} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="40" strokeDashoffset={40 * (1 - tick)} /></svg>
        </div>
      )}
      {kind === "week" && <div style={{ minWidth: 130, padding: "8px 14px", borderRadius: 999, backgroundColor: NAVY, fontFamily: BODY, fontWeight: 800, fontSize: 24, color: TEAL, textAlign: "center", flexShrink: 0, whiteSpace: "nowrap" }}>{line.tag}</div>}
      {kind === "strike" && <div style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: "#FDECEC", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BODY, fontWeight: 800, fontSize: 26, color: RED }}>{strike > 0.5 ? "✕" : ""}</div>}
      <div style={{ position: "relative", fontFamily: BODY, fontWeight: 700, fontSize: kind === "week" ? 36 : 40, lineHeight: 1.1, color: kind === "strike" ? GREY : INK, clipPath: `inset(-10px ${(1 - w) * 100}% -10px 0)` }}>
        {line.hl && <div style={{ position: "absolute", left: -6, top: "22%", height: "66%", width: `calc(${hl * 100}% + 12px)`, backgroundColor: HILITE, borderRadius: 8 }} />}
        <span style={{ position: "relative" }}><EmphasisText text={line.text} emphasisColor={BLUE} /></span>
        {kind === "strike" && <div style={{ position: "absolute", left: -4, top: "54%", height: 5, width: `calc(${strike * 100}% + 8px)`, backgroundColor: RED, borderRadius: 3 }} />}
      </div>
    </div>
  );
};

const Stamp: React.FC<{ at: number; text: string; color?: string; x: number; y: number; rot?: number; size?: number }> = ({ at, text, color = BLUE, x, y, rot = -8, size = 80 }) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const k = interpolate(frame - at, [0, 6], [2.2, 1], clamp);
  return <div style={{ position: "absolute", left: x, top: y, zIndex: 9, padding: "8px 28px", border: `6px solid ${color}`, borderRadius: 18, backgroundColor: "#FFFFFFEE", boxShadow: "0 14px 28px #0B162233", fontFamily: HEAD, fontWeight: 800, fontSize: size, color, whiteSpace: "nowrap", letterSpacing: -1, transform: `rotate(${rot}deg) scale(${k})`, opacity: interpolate(frame - at, [0, 3], [0, 1], clamp) }}>{text}</div>;
};

const NextPill: React.FC<{ text?: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: dur } = useVideoConfig();
  const at = dur - 40;
  if (!text || frame < at) return null;
  return (
    <div style={{ position: "absolute", right: 150, top: SHEET.y + SHEET.h - 92, zIndex: 12, display: "flex", alignItems: "center", gap: 12, padding: "14px 24px", borderRadius: 999, backgroundColor: NAVY, boxShadow: "0 14px 30px #0B162255", transform: `scale(${pop(frame, at, fps, 10)})` }}>
      <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 22, color: TEAL, letterSpacing: 2 }}>NEXT</div>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 30, color: WHITE, whiteSpace: "nowrap" }}>{text}</div>
      <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 30, color: TEAL, transform: `translateX(${Math.sin(frame / 3) * 4}px)` }}>→</div>
    </div>
  );
};

const YearFlip: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const flip = interpolate(frame, [at, at + 10], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 64, top: 226, zIndex: 8, width: 180, borderRadius: 20, overflow: "hidden", backgroundColor: WHITE, boxShadow: "0 16px 30px #0B162244", transform: `scale(${pop(frame, 0, fps, 12)}) rotate(-5deg)` }}>
      <div style={{ height: 40, background: GRAD, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BODY, fontWeight: 800, fontSize: 20, color: WHITE, letterSpacing: 3 }}>NAYA SAAL</div>
      <div style={{ height: 100, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontWeight: 800, fontSize: 58, color: flip >= 0.5 ? NAVY : "#B5C2CF", transform: `scaleY(${Math.abs(Math.cos(flip * Math.PI))})` }}>{flip < 0.5 ? "2026" : "2027"}</div>
    </div>
  );
};

const Confetti: React.FC<{ at: number; y?: number }> = ({ at, y = 880 }) => {
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < 0 || f > 50) return null;
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 11, pointerEvents: "none" }}>
      {Array.from({ length: 60 }, (_, i) => {
        const a = random(`cva${i}${at}`) * Math.PI * 2;
        const v = 14 + random(`cvv${i}${at}`) * 20;
        return <div key={i} style={{ position: "absolute", left: 540 + Math.cos(a) * v * f, top: y + Math.sin(a) * v * f - 10 * f + 0.9 * f * f, width: 14, height: 20, borderRadius: 3, backgroundColor: [BLUE, TEAL, GOLD, NAVY][i % 4], transform: `rotate(${f * 14 + i * 20}deg)`, opacity: interpolate(f, [36, 50], [1, 0], clamp) }} />;
      })}
    </div>
  );
};

// ───────────── modes ─────────────
const Hook: React.FC<SceneProps> = (props) => {
  const { frame, fps, dur, cv, src, cue } = useCv(props);
  const bigAt = cue(cv.bigCue, 20, 60);
  const payAt = cue(cv.payCue, bigAt + 10, bigAt + 70);
  const flagAt = cue(cv.flagCue, payAt + 20, payAt + 90);
  const stampAt = cue(cv.stampCue, 10, 40);
  const pay = interpolate(frame, [payAt, payAt + 30], [0, cv.pay ?? 50000], { ...clamp, easing: ease });
  const ph = cv.photoH ?? 400;
  const top = PH_TOP + ph + 30;
  return (
    <Page cv={cv} logoSrc={src(cv.logo)} punches={[stampAt, bigAt, payAt, payAt + 30, flagAt]} overlay={<Confetti at={payAt + 30} y={760} />}>
      <ClipPhoto src={src(cv.photo?.asset)} label={cv.photo?.label} h={ph} />
      <div style={{ position: "absolute", left: 40, top: 86, padding: "6px 14px", borderRadius: 999, background: GRAD, fontFamily: BODY, fontWeight: 800, fontSize: 22, color: WHITE, letterSpacing: 1 }}>2027 KA BUSINESS IDEA</div>
      <YearFlip at={cue("2027", 4, 30)} />
      {cv.stamp && <Stamp at={stampAt} text={cv.stamp} x={430} y={390} rot={-7} size={70} />}
      <div style={{ position: "absolute", left: 40, right: 34, top }}>
        <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 40, color: GREY, transform: `translateY(${(1 - pop(frame, 6, fps, 14)) * 30}px)`, opacity: pop(frame, 6, fps, 14) }}><EmphasisText text={cv.big1 ?? ""} emphasisColor={BLUE} /></div>
        {frame >= bigAt && <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 70, color: NAVY, lineHeight: 1.02, letterSpacing: -2, marginTop: 6, transform: `scale(${pop(frame, bigAt, fps, 11)})`, transformOrigin: "left center" }}><EmphasisText text={cv.big2 ?? ""} emphasisColor={BLUE} /></div>}
      </div>
      {frame >= payAt && (
        <div style={{ position: "absolute", left: 40, right: 34, top: top + 176, display: "flex", alignItems: "center", gap: 20, transform: `scale(${pop(frame, payAt, fps, 11)})`, transformOrigin: "left center" }}>
          <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 24, color: GREY, lineHeight: 1.15, letterSpacing: 2 }}>EXAMPLE<br />KAMAI*</div>
          <div style={{ padding: "8px 26px", borderRadius: 22, background: GRAD, boxShadow: `0 16px 30px ${BLUE}44`, fontFamily: HEAD, fontWeight: 800, fontSize: 70, color: WHITE, whiteSpace: "nowrap", letterSpacing: -2 }}>{rupee(pay)}<span style={{ fontSize: 30, fontFamily: BODY, fontWeight: 700 }}> /mahina tak</span></div>
        </div>
      )}
      {frame >= payAt + 20 && <div style={{ position: "absolute", left: 40, right: 34, top: top + 290, fontFamily: BODY, fontWeight: 600, fontSize: 21, color: GREY }}>{cv.payNote}</div>}
      {frame >= flagAt && cv.flagText && (
        <div style={{ position: "absolute", right: 40, top: PH_TOP + ph - 76, zIndex: 9, padding: "12px 24px", borderRadius: 999, backgroundColor: NAVY, boxShadow: "0 14px 30px #0B162255", fontFamily: BODY, fontWeight: 800, fontSize: 28, color: WHITE, transform: `scale(${pop(frame, flagAt, fps, 10)})`, whiteSpace: "nowrap" }}>{cv.flagText}</div>
      )}
    </Page>
  );
};

const List: React.FC<SceneProps> = (props) => {
  const { cv, src, cue } = useCv(props);
  const lines = cv.lines ?? [];
  const ats = seq(lines, cue, 30, 30);
  const ph = cv.photoH ?? 380;
  const top = PH_TOP + ph + 36;
  const gap = lines.length > 4 ? 72 : 84;
  return (
    <Page cv={cv} logoSrc={src(cv.logo)} punches={ats}>
      <Heading chip={`SECTION ${cv.n}`} title={cv.title ?? ""} />
      <ClipPhoto src={src(cv.photo?.asset)} label={cv.photo?.label} h={ph} />
      {lines.map((l, i) => <Line key={i} line={l} at={ats[i]} top={top + i * gap} />)}
      <NextPill text={cv.next} />
    </Page>
  );
};

const Money: React.FC<SceneProps> = (props) => {
  const { frame, fps, dur, cv, src, cue } = useCv(props);
  const unitAt = cue(cv.unitCue, 16, 40);
  const stages = cv.stages ?? [];
  const sAts = seq(stages, cue, unitAt + 20, 40);
  const noteAt = Math.max((sAts[sAts.length - 1] ?? unitAt) + 20, cue(cv.noteCue, (sAts[sAts.length - 1] ?? unitAt) + 6, dur - 120));
  const costs = cv.costs ?? [];
  const ph = cv.photoH ?? 260;
  const top = PH_TOP + ph + 30;
  return (
    <Page cv={cv} logoSrc={src(cv.logo)} punches={[unitAt, ...sAts, noteAt]}>
      <Heading chip={`SECTION ${cv.n}`} title={cv.title ?? ""} />
      <ClipPhoto src={src(cv.photo?.asset)} label={cv.photo?.label} h={ph} />
      {frame >= unitAt && (
        <div style={{ position: "absolute", left: 40, right: 34, top, display: "flex", alignItems: "center", justifyContent: "center", gap: 18, transform: `scale(${pop(frame, unitAt, fps, 11)})` }}>
          <div style={{ padding: "10px 24px", borderRadius: 999, border: `3px solid ${NAVY}`, fontFamily: HEAD, fontWeight: 800, fontSize: 40, color: NAVY }}>1 order</div>
          <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 48, color: GREY }}>=</div>
          <div style={{ padding: "10px 26px", borderRadius: 999, background: GRAD, boxShadow: `0 12px 24px ${BLUE}44`, fontFamily: HEAD, fontWeight: 800, fontSize: 46, color: WHITE }}>₹2,000</div>
        </div>
      )}
      {stages.map((s, i) => {
        const at = sAts[i];
        if (frame < at) return null;
        const g = interpolate(frame - at, [0, 24], [0, 1], { ...clamp, easing: ease });
        const y = top + 110 + i * 108;
        const last = i === stages.length - 1;
        return (
          <div key={i} style={{ position: "absolute", left: 40, right: 34, top: y, height: 90, display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 160, flexShrink: 0, fontFamily: HEAD, fontWeight: 800, fontSize: 28, color: INK, lineHeight: 1.05 }}>{s.label}<br /><span style={{ fontFamily: BODY, fontWeight: 600, fontSize: 22, color: GREY }}>{Math.round(s.orders * g)} orders</span></div>
            <div style={{ flex: 1, height: 58, borderRadius: 999, backgroundColor: "#EEF3F8", overflow: "hidden", position: "relative" }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${(s.orders / ORDERS) * 100 * g}%`, borderRadius: 999, background: last ? GRAD : `linear-gradient(90deg, ${BLUE}AA, ${BLUE})` }} />
            </div>
            <div style={{ width: 220, flexShrink: 0, textAlign: "right", fontFamily: HEAD, fontWeight: 800, fontSize: last ? 50 : 40, color: last ? BLUE : NAVY, whiteSpace: "nowrap", letterSpacing: -1 }}>{rupee(s.amount * g)}</div>
          </div>
        );
      })}
      {frame >= noteAt && (
        <div style={{ position: "absolute", left: 36, right: 30, top: top + 110 + stages.length * 108 + 10, padding: "16px 22px", borderRadius: 22, backgroundColor: "#F3F8FC", border: `2px solid ${LINE}`, transform: `scale(${pop(frame, noteAt, fps, 11)})` }}>
          <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 24, color: GREY, letterSpacing: 2 }}>{cv.note}</div>
          <div style={{ display: "flex", gap: 12, marginTop: 10, flexWrap: "wrap" }}>
            {costs.map((c, i) => <div key={i} style={{ padding: "8px 18px", borderRadius: 999, backgroundColor: WHITE, boxShadow: "0 6px 14px #0B162214", fontFamily: BODY, fontWeight: 800, fontSize: 26, color: NAVY, opacity: interpolate(frame - noteAt, [8 + i * 8, 14 + i * 8], [0, 1], clamp) }}>− {c}</div>)}
          </div>
        </div>
      )}
      <NextPill text={cv.next} />
    </Page>
  );
};

const Packages: React.FC<SceneProps> = (props) => {
  const { frame, fps, dur, cv, src, cue } = useCv(props);
  const packs = cv.packs ?? [];
  const ats = seq(packs, cue, 30, 50);
  const mainAt = Math.max((ats[1] ?? 40) + 10, cue(cv.mainCue, ats[1] ?? 40, (ats[1] ?? 40) + 40));
  const ph = cv.photoH ?? 300;
  const top = PH_TOP + ph + 40;
  const cw = (SHEET.w - 74 - 2 * 18) / 3;
  return (
    <Page cv={cv} logoSrc={src(cv.logo)} punches={[...ats, mainAt]}>
      <Heading chip={`SECTION ${cv.n}`} title={cv.title ?? ""} />
      <ClipPhoto src={src(cv.photo?.asset)} label={cv.photo?.label} h={ph} />
      {packs.map((p, i) => {
        const at = ats[i];
        if (frame < at) return null;
        const isMain = p.main && frame >= mainAt;
        const k = pop(frame, at, fps, 10);
        const swing = Math.sin((frame - at) / 5) * 5 * Math.exp(-(frame - at) / 22);
        return (
          <div key={i} style={{ position: "absolute", left: 40 + i * (cw + 18), top, width: cw, height: 420, transformOrigin: "50% 0", transform: `rotate(${swing}deg) scale(${k * (isMain ? 1.06 : 1)})`, zIndex: isMain ? 3 : 1 }}>
            <div style={{ margin: "0 auto", width: 20, height: 20, borderRadius: 10, border: `4px solid ${GREY}`, backgroundColor: WHITE }} />
            <div style={{ marginTop: -2, height: 392, borderRadius: 26, background: isMain ? GRAD : WHITE, border: isMain ? "none" : `2px solid ${LINE}`, boxShadow: isMain ? `0 22px 40px ${BLUE}55` : "0 14px 28px #0B16221A", padding: "22px 14px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, position: "relative", overflow: "hidden" }}>
              {isMain && <div style={{ position: "absolute", top: 16, right: -48, width: 170, transform: "rotate(35deg)", backgroundColor: NAVY, textAlign: "center", fontFamily: BODY, fontWeight: 800, fontSize: 18, color: TEAL, padding: "4px 0", letterSpacing: 2 }}>BEST</div>}
              <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 22, color: isMain ? WHITE : GREY, letterSpacing: 3 }}>{p.name}</div>
              <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 64, color: isMain ? WHITE : NAVY, lineHeight: 1, whiteSpace: "nowrap", letterSpacing: -2 }}>{p.price}</div>
              <div style={{ height: 3, width: "60%", backgroundColor: isMain ? "#FFFFFF66" : LINE, borderRadius: 2 }} />
              <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 27, color: isMain ? WHITE : INK, textAlign: "center", lineHeight: 1.2 }}>{p.items}</div>
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 40, right: 34, top: top + 440, fontFamily: BODY, fontWeight: 600, fontSize: 21, color: GREY, textAlign: "center" }}>Example prices · apne shehar ke hisaab se check karo</div>
      <NextPill text={cv.next} />
    </Page>
  );
};

const Flag: React.FC<SceneProps> = (props) => {
  const { dur, cv, src, cue } = useCv(props);
  const lines = cv.lines ?? [];
  const ats = seq(lines, cue, 30, 34);
  const stampAt = cue(cv.stampCue, 14, 40);
  const stamp2At = Math.max((ats[ats.length - 1] ?? 60) + 10, cue(cv.stamp2Cue, stampAt + 20, dur - 60));
  const ph = cv.photoH ?? 380;
  const top = PH_TOP + ph + 36;
  return (
    <Page cv={cv} logoSrc={src(cv.logo)} punches={[stampAt, ...ats, stamp2At]} flagOpen overlay={<Confetti at={stamp2At} />}>
      <Heading chip="UNLOCKED" title={cv.title ?? ""} chipColor={`linear-gradient(120deg, ${GOLD}, #F6D77A)`} />
      <ClipPhoto src={src(cv.photo?.asset)} label={cv.photo?.label} h={ph} />
      {cv.stamp && <Stamp at={stampAt} text={cv.stamp} color={GOLD} x={250} y={440} rot={-6} size={52} />}
      {lines.map((l, i) => <Line key={i} line={l} at={ats[i]} top={top + i * 84} />)}
      {cv.stamp2 && <Stamp at={stamp2At} text={cv.stamp2} color={BLUE} x={300} y={top + 260} rot={-5} size={60} />}
    </Page>
  );
};

// Instagram-style action row: like (heart fills + floating hearts), comment (bubble + count), share (plane flies)
const Actions: React.FC<{ likeAt: number; commentAt: number; shareAt: number; top: number; big?: "like" | "comment" | "share" }> = ({ likeAt, commentAt, shareAt, top, big }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const items = [
    { id: "like", label: "LIKE", at: likeAt },
    { id: "comment", label: "COMMENT", at: commentAt },
    { id: "share", label: "SHARE", at: shareAt },
  ] as const;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top, display: "flex", justifyContent: "space-around" }}>
      {items.map((it, i) => {
        const on = frame >= it.at;
        const tap = on ? pop(frame, it.at, fps, 8) : 0;
        const bounce = on ? 1 + 0.25 * Math.max(0, 1 - (frame - it.at) / 8) : 1;
        const appear = spring({ frame: frame - 4 - i * 5, fps, config: { damping: 13, mass: 0.6 } });
        const hl = big === it.id;
        return (
          <div key={it.id} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, transform: `translateY(${(1 - appear) * 80}px) scale(${appear * (hl ? 1.08 : 1)})`, opacity: appear, position: "relative" }}>
            <div style={{ width: 150, height: 150, borderRadius: 75, background: on ? (it.id === "like" ? `linear-gradient(135deg, #FF5A7A, ${RED})` : GRAD) : WHITE, boxShadow: on ? `0 18px 36px ${it.id === "like" ? RED : BLUE}55` : "0 14px 30px #0B16221F", border: on ? "none" : `3px solid ${LINE}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${bounce})` }}>
              {it.id === "like" && <svg width="78" height="78" viewBox="0 0 48 48"><path d="M24 41 C10 31 4 24 4 16 C4 10 9 6 14 6 C18 6 21 8 24 12 C27 8 30 6 34 6 C39 6 44 10 44 16 C44 24 38 31 24 41 Z" fill={on ? WHITE : "none"} stroke={on ? WHITE : NAVY} strokeWidth="3.5" strokeLinejoin="round" /></svg>}
              {it.id === "comment" && <svg width="78" height="78" viewBox="0 0 48 48"><path d="M24 6 C35 6 43 13 43 22 C43 31 35 38 24 38 C21 38 18 37.5 15.5 36.5 L6 41 L9 33 C6.5 30 5 26 5 22 C5 13 13 6 24 6 Z" fill="none" stroke={on ? WHITE : NAVY} strokeWidth="3.5" strokeLinejoin="round" />{on && [16, 24, 32].map((x) => <circle key={x} cx={x} cy="22" r="2.6" fill={WHITE} />)}</svg>}
              {it.id === "share" && <svg width="74" height="74" viewBox="0 0 48 48"><path d="M35 11 L13 24 L35 37" fill="none" stroke={on ? WHITE : NAVY} strokeWidth="3.5" /><circle cx="35" cy="11" r="6.5" fill={on ? WHITE : "none"} stroke={on ? WHITE : NAVY} strokeWidth="3.5" /><circle cx="13" cy="24" r="6.5" fill={on ? WHITE : "none"} stroke={on ? WHITE : NAVY} strokeWidth="3.5" /><circle cx="35" cy="37" r="6.5" fill={on ? WHITE : "none"} stroke={on ? WHITE : NAVY} strokeWidth="3.5" /></svg>}
            </div>
            <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 26, letterSpacing: 3, color: on ? NAVY : GREY }}>{it.label}</div>
            {it.id === "like" && on && Array.from({ length: 6 }, (_, k) => {
              const f = frame - it.at - k * 3;
              if (f < 0 || f > 36) return null;
              return <svg key={k} width="34" height="34" viewBox="0 0 48 48" style={{ position: "absolute", left: 58 + Math.sin(k * 2 + f / 5) * 40, top: 40 - f * 6, opacity: interpolate(f, [24, 36], [1, 0], clamp), transform: `scale(${0.6 + tap * 0.5})` }}><path d="M24 41 C10 31 4 24 4 16 C4 10 9 6 14 6 C18 6 21 8 24 12 C27 8 30 6 34 6 C39 6 44 10 44 16 C44 24 38 31 24 41 Z" fill={k % 2 ? RED : "#FF8FA3"} /></svg>;
            })}
          </div>
        );
      })}
    </div>
  );
};

const EndLogo: React.FC<{ src?: string }> = ({ src }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = pop(frame, 2, fps, 12);
  return (
    <div style={{ position: "absolute", top: 64, left: 0, right: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 22 }}>
      <div style={{ width: 120, height: 120, borderRadius: 60, backgroundColor: WHITE, boxShadow: `0 18px 40px ${BLUE}44, 0 0 0 5px ${WHITE}, 0 0 0 9px ${TEAL}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${k})` }}>
        {src && <Img src={src} style={{ width: 102, height: 102, objectFit: "contain" }} />}
      </div>
      <div style={{ opacity: k }}>
        <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 48, color: NAVY, letterSpacing: -1, lineHeight: 1 }}>Ads Easy Media</div>
        <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 22, color: GREY, letterSpacing: 3, marginTop: 8 }}>RESUME KA BUSINESS · 2027</div>
      </div>
    </div>
  );
};

const slideUp = (frame: number, fps: number, at: number) => ({ transform: `translateY(${(1 - spring({ frame: frame - at, fps, config: { damping: 15, mass: 0.7 } })) * 120}px)`, opacity: interpolate(frame - at, [0, 8], [0, 1], clamp) });

const PDF_ITEMS = [
  { t: "30 din ka day-by-day plan", s: "Har din kya karna hai", cue: "tees" },
  { t: "Packages + pricing table", s: "₹800 / ₹2,000 / ₹3,500 example", cue: "packages" },
  { t: "Tools list + client form", s: "Shuru karne ka setup", cue: "tools" },
  { t: "Resume likhne ke steps", s: "Before / after ke saath", cue: "resume" },
  { t: "Pehle orders kaise laayein", s: "Pehle 5 clients ka plan", cue: "pehle" },
];

const Ripple: React.FC<{ at: number; x: number; y: number; color?: string; size?: number }> = ({ at, x, y, color = BLUE, size = 220 }) => {
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < 0 || f > 22) return null;
  const k = f / 22;
  return <div style={{ position: "absolute", left: x - (size * k) / 2, top: y - (size * k) / 2, width: size * k, height: size * k, borderRadius: size, border: `5px solid ${color}`, opacity: 1 - k, pointerEvents: "none", zIndex: 30 }} />;
};

const Avatar: React.FC<{ text: string; bg: string; size?: number; logo?: string }> = ({ text, bg, size = 72, logo }) => (
  <div style={{ width: size, height: size, borderRadius: size / 2, background: logo ? WHITE : bg, border: logo ? `3px solid ${TEAL}` : "none", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontWeight: 800, fontSize: size * 0.38, color: WHITE, overflow: "hidden" }}>
    {logo ? <Img src={logo} style={{ width: size * 0.86, height: size * 0.86, objectFit: "contain" }} /> : text}
  </div>
);

const TopBrand: React.FC<{ src?: string; chip: string; topic?: string }> = ({ src, chip, topic }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = pop(frame, 0, fps, 12);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 60, display: "flex", alignItems: "center", gap: 18, opacity: k }}>
      <Avatar text="" bg={WHITE} size={92} logo={src} />
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 40, color: NAVY, letterSpacing: -1, lineHeight: 1 }}>Ads Easy <span style={{ color: BLUE }}>Media</span></div>
        <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 20, color: GREY, letterSpacing: 3, marginTop: 6 }}>{(topic ?? "RESUME KA BUSINESS").toUpperCase()} · 2027</div>
      </div>
      <div style={{ padding: "12px 22px", borderRadius: 999, background: GRAD, fontFamily: BODY, fontWeight: 800, fontSize: 24, color: WHITE, letterSpacing: 1, whiteSpace: "nowrap" }}>{chip}</div>
    </div>
  );
};

// end frame 1: comment GUIDE → reply → DM with the PDF → what's inside (chapters tick with the voice)
const EndGuide: React.FC<SceneProps> = (props) => {
  const { frame, fps, dur, cv, src, cue } = useCv(props);
  const commentAt = cue("comment", 4, 30);
  const kw = (cv.keyword ?? "GUIDE").toUpperCase();
  const typeAt = cue(kw.split(" ")[0].toLowerCase(), commentAt + 2, commentAt + 12);
  const cps = kw.length > 8 ? 1.4 : 3;
  const posted = typeAt + Math.round(kw.length * cps) + 8;
  const dmAt = cue("dm", posted + 6, posted + 40);
  const listAt = cue("milega", dmAt + 10, dmAt + 50);
  const items = cv.pdfItems ?? PDF_ITEMS;
  const topic = cv.topic ?? "Resume ka business";
  const itemAts = seq(items, cue, listAt + 10, 40).map((a, i, arr) => Math.min(a, dur - 36 - (arr.length - 1 - i) * 8));
  const typed = kw.slice(0, Math.max(0, Math.floor((frame - typeAt) / cps)));
  const step = frame >= listAt ? 3 : frame >= dmAt ? 2 : 1;
  const scroll = interpolate(frame, [listAt, listAt + 18], [0, 470], { ...clamp, easing: ease });
  const fade = (at: number, d = 10) => ({ opacity: interpolate(frame - at, [0, d], [0, 1], clamp), transform: `translateY(${interpolate(frame - at, [0, d + 4], [40, 0], { ...clamp, easing: ease })}px)` });
  const dl = interpolate(frame, [dmAt + 16, dmAt + 46], [0, 1], { ...clamp, easing: ease });
  const done = itemAts.filter((a) => frame >= a + 6).length;
  const steps = [kw === "GUIDE" ? "Comment GUIDE" : "Comment karo", "DM check karo", "PDF kholo"];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Backdrop />
      <TopBrand src={src(cv.logo)} chip="FREE GUIDE" topic={cv.topic} />
      {/* step tracker */}
      <div style={{ position: "absolute", left: 190, right: 190, top: 200, height: 110 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 30, height: 8, borderRadius: 4, backgroundColor: LINE }} />
        <div style={{ position: "absolute", left: 0, top: 30, height: 8, borderRadius: 4, background: GRAD, width: `${interpolate(frame, [posted, dmAt, dmAt + 1, listAt], [0, 50, 50, 100], clamp)}%` }} />
        {steps.map((t, i) => {
          const on = step >= i + 1;
          const x = (i / 2) * 100;
          return (
            <div key={t} style={{ position: "absolute", left: `${x}%`, top: 0, width: 260, marginLeft: -130, display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ width: 68, height: 68, borderRadius: 34, background: on ? GRAD : WHITE, border: on ? "none" : `3px solid ${LINE}`, boxShadow: on ? `0 10px 22px ${BLUE}55` : "none", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontWeight: 800, fontSize: 30, color: on ? WHITE : GREY, transform: `scale(${step === i + 1 ? 1.12 : 1})` }}>{i + 1}</div>
              <div style={{ marginTop: 8, fontFamily: BODY, fontWeight: 800, fontSize: 22, color: on ? NAVY : GREY, whiteSpace: "nowrap" }}>{t}</div>
            </div>
          );
        })}
      </div>
      {/* app card */}
      <div style={{ position: "absolute", left: 50, right: 50, top: 340, height: 1220, borderRadius: 44, backgroundColor: WHITE, boxShadow: "0 40px 80px rgba(11,22,34,0.14)", border: `2px solid ${LINE}`, overflow: "hidden", ...slideUp(frame, fps, 0) }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: -scroll }}>
          <div style={{ position: "absolute", left: 44, right: 44, top: 40, fontFamily: HEAD, fontWeight: 800, fontSize: 64, color: NAVY, letterSpacing: -2, lineHeight: 1 }}>Full guide <span style={{ color: BLUE }}>chahiye?</span></div>
          <div style={{ position: "absolute", left: 44, right: 44, top: 124, fontFamily: BODY, fontWeight: 600, fontSize: 30, color: GREY }}>{kw === "GUIDE" ? "Bas comment mein likho" : <>Comment mein likho: <b style={{ color: BLUE }}>{kw}</b></>}</div>
          {/* composer */}
          <div style={{ position: "absolute", left: 36, right: 36, top: 186, display: "flex", alignItems: "center", gap: 16 }}>
            <Avatar text="A" bg={`linear-gradient(135deg, ${GOLD}, #F08A4B)`} size={76} />
            <div style={{ flex: 1, height: 92, borderRadius: 46, backgroundColor: "#F1F5F9", border: `3px solid ${frame >= typeAt && frame < posted ? BLUE : LINE}`, display: "flex", alignItems: "center", padding: "0 28px", fontFamily: HEAD, fontWeight: 800, fontSize: kw.length > 12 ? 32 : 44, color: NAVY, letterSpacing: kw.length > 12 ? 0.5 : 2, whiteSpace: "nowrap", overflow: "hidden" }}>
              {frame >= posted ? <span style={{ fontFamily: BODY, fontSize: 28, color: GREY, fontWeight: 600, letterSpacing: 0 }}>Add a comment...</span> : typed.length ? typed : <span style={{ fontFamily: BODY, fontSize: 28, color: GREY, fontWeight: 600, letterSpacing: 0 }}>Add a comment...</span>}
              {frame < posted && <span style={{ opacity: Math.floor(frame / 8) % 2 ? 1 : 0, color: BLUE }}>|</span>}
            </div>
            <div style={{ padding: "24px 30px", borderRadius: 46, background: typed.length === kw.length ? GRAD : "#C9D6E3", fontFamily: BODY, fontWeight: 800, fontSize: 28, color: WHITE, transform: `scale(${frame >= posted - 2 && frame < posted + 6 ? 0.9 : 1})` }}>Post</div>
          </div>
          <Ripple at={posted - 2} x={880} y={232} />
          {/* posted comment + reply */}
          {frame >= posted && (
            <div style={{ position: "absolute", left: 36, right: 36, top: 310, ...fade(posted) }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
                <Avatar text="A" bg={`linear-gradient(135deg, ${GOLD}, #F08A4B)`} size={64} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 26, color: NAVY }}>aap <span style={{ fontWeight: 600, color: GREY }}>· abhi</span></div>
                  <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: kw.length > 12 ? 34 : 40, color: NAVY, letterSpacing: kw.length > 12 ? 0.5 : 2, marginTop: 2 }}>{kw}</div>
                </div>
                <svg width="40" height="40" viewBox="0 0 48 48" style={{ marginTop: 14, transform: `scale(${frame >= posted + 10 ? 1 + 0.3 * Math.max(0, 1 - (frame - posted - 10) / 8) : 1})` }}><path d="M24 41 C10 31 4 24 4 16 C4 10 9 6 14 6 C18 6 21 8 24 12 C27 8 30 6 34 6 C39 6 44 10 44 16 C44 24 38 31 24 41 Z" fill={frame >= posted + 10 ? RED : "none"} stroke={frame >= posted + 10 ? RED : GREY} strokeWidth="3.5" /></svg>
              </div>
              {frame >= posted + 14 && (
                <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 18, marginLeft: 80, ...fade(posted + 14) }}>
                  <Avatar text="" bg={WHITE} size={52} logo={src(cv.logo)} />
                  <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 26, color: INK }}><b style={{ color: NAVY }}>Ads Easy Media</b> · DM check karo!</div>
                </div>
              )}
            </div>
          )}
          {/* DM */}
          {frame >= dmAt && (
            <div style={{ position: "absolute", left: 36, right: 36, top: 540, ...fade(dmAt) }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ height: 3, flex: 1, backgroundColor: LINE }} />
                <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 20, color: GREY, letterSpacing: 3 }}>DIRECT MESSAGE</div>
                <div style={{ height: 3, flex: 1, backgroundColor: LINE }} />
              </div>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 14, marginTop: 22 }}>
                <Avatar text="" bg={WHITE} size={64} logo={src(cv.logo)} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: "inline-block", padding: "16px 24px", borderRadius: "28px 28px 28px 8px", backgroundColor: "#EEF3F8", fontFamily: BODY, fontWeight: 700, fontSize: 30, color: INK }}>Ye raha aapka full guide</div>
                  <div style={{ marginTop: 12, display: "flex", gap: 20, padding: 18, borderRadius: 26, backgroundColor: WHITE, border: `2px solid ${LINE}`, boxShadow: "0 14px 30px #0B162214" }}>
                    <div style={{ width: 128, height: 164, borderRadius: 14, background: `linear-gradient(160deg, #123150, ${NAVY})`, flexShrink: 0, padding: 12, display: "flex", flexDirection: "column", justifyContent: "space-between", boxShadow: "0 10px 20px #0B162233" }}>
                      <div style={{ height: 6, width: "60%", borderRadius: 3, background: GRAD }} />
                      <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 18, color: WHITE, lineHeight: 1.1 }}>{topic.toUpperCase()}</div>
                      <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 13, color: TEAL, letterSpacing: 1 }}>FULL GUIDE · 2027</div>
                    </div>
                    <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 8 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{ padding: "3px 10px", borderRadius: 8, backgroundColor: RED, fontFamily: BODY, fontWeight: 800, fontSize: 18, color: WHITE }}>PDF</div>
                        <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 26, color: NAVY }}>{cv.pdfFile ?? "Resume-ka-Business.pdf"}</div>
                      </div>
                      <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 22, color: GREY }}>Detailed roadmap · {items.length} sections</div>
                      <div style={{ height: 12, borderRadius: 6, backgroundColor: "#EEF3F8", overflow: "hidden", marginTop: 6 }}><div style={{ height: "100%", width: `${dl * 100}%`, background: GRAD, borderRadius: 6 }} /></div>
                      <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 20, color: dl >= 1 ? TEAL : BLUE }}>{dl >= 1 ? "Download ho gaya" : `Downloading ${Math.round(dl * 100)}%`}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          {/* chapters */}
          {frame >= listAt && (
            <div style={{ position: "absolute", left: 36, right: 36, top: 930, ...fade(listAt) }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 46, color: NAVY, letterSpacing: -1 }}>PDF mein <span style={{ color: BLUE }}>kya milega?</span></div>
                <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 30, color: BLUE }}>{done}/{items.length}</div>
              </div>
              {items.map((it, i) => {
                const at = itemAts[i];
                const k = interpolate(frame - at, [0, 10], [0, 1], { ...clamp, easing: ease });
                const now = frame >= at && (i === items.length - 1 || frame < itemAts[i + 1]);
                const tick = frame >= at + 6;
                return (
                  <div key={it.t} style={{ marginTop: 14, height: 96, borderRadius: 24, padding: "0 22px", display: "flex", alignItems: "center", gap: 18, backgroundColor: now ? "#EAF5FD" : "#F7FAFD", border: `2px solid ${now ? BLUE : LINE}`, opacity: 0.35 + 0.65 * k, transform: `translateX(${(1 - k) * 30}px) scale(${now ? 1.02 : 1})` }}>
                    <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 30, color: now || tick ? BLUE : GREY, width: 48 }}>{String(i + 1).padStart(2, "0")}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 32, color: NAVY, lineHeight: 1.1 }}>{it.t}</div>
                      <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 21, color: GREY, marginTop: 4 }}>{it.s}</div>
                    </div>
                    <div style={{ width: 48, height: 48, borderRadius: 24, background: tick ? GRAD : WHITE, border: tick ? "none" : `3px solid ${LINE}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${tick ? 1 + 0.25 * Math.max(0, 1 - (frame - at - 6) / 8) : 1})` }}>
                      {tick && <svg width="26" height="26" viewBox="0 0 30 30"><path d="M6 16 L12 22 L25 8" fill="none" stroke={WHITE} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const CONTACTS = [
  { n: "Dost", i: "D", bg: `linear-gradient(135deg, ${BLUE}, #5BB6F5)` },
  { n: "Bhai", i: "B", bg: `linear-gradient(135deg, ${TEAL}, #7FE3CC)` },
  { n: "Behen", i: "B", bg: `linear-gradient(135deg, #F08A4B, ${GOLD})` },
  { n: "College grp", i: "C", bg: `linear-gradient(135deg, #7A5AF8, #B39CFF)` },
];

// end frame 2: big logo, like → comment → share, share sheet to people who want to start, connect CTA
const EndConnect: React.FC<SceneProps> = (props) => {
  const { frame, fps, dur, cv, src, cue } = useCv(props);
  const likeAt = cue("like", 2, 20);
  const shareAt = cue(cv.shareCue, likeAt + 4, likeAt + 30);
  const shareTap = cue("share", shareAt + 4, shareAt + 40);
  const connectAt = Math.min(cue(cv.connectCue, shareTap + 10, shareTap + 60), dur - 60);
  const btnAt = Math.min(cue("connect", connectAt + 4, connectAt + 40), dur - 30);
  const logoK = pop(frame, 2, fps, 12);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Backdrop />
      {/* hero */}
      <div style={{ position: "absolute", top: 56, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ position: "relative", width: 230, height: 230 }}>
          {[0, 1].map((r) => {
            const k = ((frame + r * 30) % 60) / 60;
            return <div key={r} style={{ position: "absolute", left: 115 - (115 + 70 * k), top: 115 - (115 + 70 * k), width: 2 * (115 + 70 * k), height: 2 * (115 + 70 * k), borderRadius: 999, border: `4px solid ${TEAL}`, opacity: (1 - k) * 0.5 }} />;
          })}
          <div style={{ position: "absolute", inset: 0, borderRadius: 115, backgroundColor: WHITE, boxShadow: `0 24px 50px ${BLUE}44, 0 0 0 8px ${WHITE}, 0 0 0 13px ${TEAL}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${logoK})` }}>
            {cv.logo && <Img src={src(cv.logo)!} style={{ width: 200, height: 200, objectFit: "contain" }} />}
          </div>
        </div>
        <div style={{ marginTop: 26, fontFamily: HEAD, fontWeight: 800, fontSize: 60, color: NAVY, letterSpacing: -2, opacity: logoK }}>Ads Easy <span style={{ color: BLUE }}>Media</span></div>
        <div style={{ marginTop: 4, fontFamily: BODY, fontWeight: 700, fontSize: 22, color: GREY, letterSpacing: 4, opacity: logoK }}>BUSINESS · BRAND · GROWTH</div>
      </div>
      {/* like / comment / share */}
      <Actions likeAt={likeAt} commentAt={likeAt + 14} shareAt={shareTap} top={470} big="share" />
      <Ripple at={likeAt} x={60 + (960 / 6)} y={545} color={RED} />
      <Ripple at={shareTap} x={60 + (960 * 5) / 6} y={545} />
      {/* share sheet */}
      <div style={{ position: "absolute", left: 50, right: 50, top: 720, padding: "18px 34px 30px", borderRadius: 40, backgroundColor: WHITE, boxShadow: "0 30px 60px rgba(11,22,34,0.14)", border: `2px solid ${LINE}`, ...slideUp(frame, fps, shareAt) }}>
        <div style={{ margin: "0 auto", width: 90, height: 8, borderRadius: 4, backgroundColor: LINE }} />
        <div style={{ marginTop: 18, fontFamily: BODY, fontWeight: 700, fontSize: 28, color: GREY }}>Jo business shuru karna chahta hai,</div>
        <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 54, color: NAVY, letterSpacing: -1 }}>usse <span style={{ color: BLUE }}>share</span> karo</div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 22 }}>
          {CONTACTS.map((c, i) => {
            const sentAt = shareTap + 6 + i * 7;
            const sent = frame >= sentAt;
            return (
              <div key={c.n} style={{ width: 210, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                <div style={{ position: "relative" }}>
                  <Avatar text={c.i} bg={c.bg} size={104} />
                  {sent && <div style={{ position: "absolute", right: -4, bottom: -4, width: 40, height: 40, borderRadius: 20, background: GRAD, border: `4px solid ${WHITE}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pop(frame, sentAt, fps, 8)})` }}><svg width="20" height="20" viewBox="0 0 30 30"><path d="M6 16 L12 22 L25 8" fill="none" stroke={WHITE} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></svg></div>}
                </div>
                <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 24, color: NAVY, whiteSpace: "nowrap" }}>{c.n}</div>
                <div style={{ width: 150, padding: "10px 0", borderRadius: 999, textAlign: "center", background: sent ? "#EAF5FD" : GRAD, border: sent ? `2px solid ${BLUE}` : "2px solid transparent", fontFamily: BODY, fontWeight: 800, fontSize: 22, color: sent ? BLUE : WHITE }}>{sent ? "Sent" : "Send"}</div>
              </div>
            );
          })}
        </div>
      </div>
      {/* connect CTA */}
      <div style={{ position: "absolute", left: 50, right: 50, top: 1150, padding: "36px 36px 40px", borderRadius: 40, background: `linear-gradient(160deg, #123150, ${NAVY})`, boxShadow: "0 30px 60px rgba(11,22,34,0.3)", overflow: "hidden", ...slideUp(frame, fps, connectAt) }}>
        <div style={{ position: "absolute", right: -80, top: -80, width: 260, height: 260, borderRadius: 130, background: `radial-gradient(circle, ${TEAL}55, transparent 70%)` }} />
        <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 22, color: TEAL, letterSpacing: 3 }}>AGLA STEP</div>
        <div style={{ marginTop: 8, fontFamily: HEAD, fontWeight: 800, fontSize: 56, color: WHITE, letterSpacing: -2, lineHeight: 1.05 }}>Pehla <span style={{ color: TEAL }}>client</span> kaise laana hai?</div>
        <div style={{ position: "relative", marginTop: 26, height: 112, borderRadius: 999, background: GRAD, boxShadow: `0 20px 44px ${TEAL}55`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px 0 40px", transform: `scale(${frame >= btnAt && frame < btnAt + 6 ? 0.95 : 1 + (frame >= btnAt + 6 ? 0.025 * Math.sin((frame - btnAt) / 4) : 0)})` }}>
          <div>
            <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 40, color: WHITE, letterSpacing: -1, lineHeight: 1 }}>Connect karo</div>
            <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 22, color: "#E6FFF8", marginTop: 4 }}>Ads Easy Media team</div>
          </div>
          <div style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: WHITE, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontWeight: 800, fontSize: 44, color: BLUE, transform: `translateX(${Math.sin(frame / 4) * 5}px)` }}>→</div>
        </div>
      </div>
      <Ripple at={btnAt} x={540} y={1400} color={WHITE} size={300} />
      <Confetti at={btnAt + 4} y={1300} />
    </AbsoluteFill>
  );
};

export const CvScene: React.FC<SceneProps> = (props) => {
  const mode = ((props.scene as any).cv as CvStep | undefined)?.mode ?? "list";
  const M = { hook: Hook, list: List, money: Money, packages: Packages, flag: Flag, end: EndGuide, guide: EndGuide, connect: EndConnect }[mode] ?? List;
  return <M {...props} />;
};
