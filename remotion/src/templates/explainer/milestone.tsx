// "ms" scenes: the reel is a ride up a Himalayan pass. Each scene is a highway milestone stone (yellow cap, white body)
// that rises out of the road at dusk, under swaying prayer flags, with parallax mountains and a road rushing toward the
// viewer. The cap counts down "FOUNDER TRICK n KM"; the stone holds the photo, a handwritten caption and the body (tags,
// board vs Lal duel, odometer sales counter, A/B poll, quote + stamp, lesson). A leather "RIDER'S NOTE" card ties each
// beat to a marketing lesson. Countdown = a bike climbing seven hairpins to a summit flag (7th = TRICK). Retention:
// milestone rise entry, rush-past blur exit, word-slam hook, hazard "AAGE:" sign teaser, punches. No emojis, no SFX.
// Travel use: ms.road = { scene: "coast" (sea + palms instead of mountains/flags), capTop, finaleTop, finaleBig, stop, noteTop,
// noteSub, next, last, finaleRoute, ask, askCue, promo, lessonSlam, assetLabel } replaces the brand-story words; ms.km = cap km.
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { FullImg } from "../../components/FullImg";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { OtStep, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const HAND = loadCaveat("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;
const BLUE = "#C8102E";
const NAVY = "#1B1C30";
const YEL = "#F7C325";
const BLUE_F = "#2F6FD6";
const PAPER = "#FBFAF5";
const INK = "#141414";
const RED = "#C8102E";
const GREEN = "#1FA65A";
const LEATHER = "#5A3520";
const BRASS = "#D9B45A";
const MONO = "'Courier New', monospace";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const back = (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);

const SX = 60;
const SW = 960;
const ST = 150;
const SB = 1420;
const CAPH = 230;
const IX = 100;
const IW = 880;
const IT = 456;
const IH = 450;
const CAP = 920;
const BODY = 996;
const NOTE = 1290;

const useMs = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const ot = props.scene.ms as OtStep;
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const words = props.words as Word[] | undefined;
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  return { frame, fps, dur: durationInFrames, theme, ot, src, cue, logo: props.scene.logo };
};

const seq = (items: { cue?: string }[] | undefined, cue: (c: string | undefined, a: number, f: number) => number, first = 6, gap = 30) => {
  const ats: number[] = [];
  (items ?? []).forEach((it, i) => ats.push(Math.max(i ? ats[i - 1] + 4 : first, cue(it.cue, i ? ats[i - 1] : 0, i ? ats[i - 1] + gap : first + 4))));
  return ats;
};

const Confetti: React.FC<{ at: number; n?: number }> = ({ at, n = 50 }) => {
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < 0 || f > 45) return null;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 9 }}>
      {Array.from({ length: n }, (_, i) => {
        const a = random(`ca${i}${at}`) * Math.PI * 2;
        const v = 14 + random(`cv${i}${at}`) * 22;
        const x = 540 + Math.cos(a) * v * f;
        const y = 760 + Math.sin(a) * v * f + 0.9 * f * f;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 18, height: 10, backgroundColor: [YEL, BLUE, "#FFFFFF", GREEN][i % 4], transform: `rotate(${f * 14 + i * 33}deg)`, opacity: interpolate(f, [30, 45], [1, 0], clamp) }} />;
      })}
    </div>
  );
};

const Barcode: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, display: "flex", gap: 3 }}>
    {Array.from({ length: 34 }, (_, i) => <div key={i} style={{ width: 1 + Math.floor(random(`bc${i}`) * 4), height: "100%", backgroundColor: INK }} />)}
  </div>
);

const Tag: React.FC<{ text: string; at: number; x: number; y: number; size?: number; tilt?: number; bg?: string; fg?: string }> = ({ text, at, x, y, size = 52, tilt = 0, bg = YEL, fg = INK }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, padding: "10px 26px", borderRadius: 8, backgroundColor: bg, border: `4px solid ${NAVY}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, color: fg, textTransform: "uppercase", whiteSpace: "nowrap", boxShadow: `5px 5px 0 ${NAVY}`, transform: `rotate(${tilt}deg) scale(${pop(frame, at, fps, 10)})`, transformOrigin: "left" }}>
      <EmphasisText text={text} emphasisColor={bg === BLUE || bg === NAVY ? YEL : BLUE} />
    </div>
  );
};

const Headline: React.FC<{ text: string; at: number; top?: number; size?: number }> = ({ text, at, top = BODY, size = 66 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  let open = false;
  const words = text.split(" ").map((raw) => {
    const st = raw.startsWith("*");
    const en = raw.replace(/[?!.,:]+$/, "").endsWith("*");
    const em = open || st;
    if (st) open = true;
    if (en) open = false;
    return { w: raw.replace(/\*/g, ""), em };
  });
  return (
    <div style={{ position: "absolute", left: IX, width: IW, top, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1.04, color: NAVY, textTransform: "uppercase" }}>
      {words.map(({ w, em }, i) => {
        const q = frame >= at + i * 3 ? pop(frame, at + i * 3, fps, 12) : 0;
        return <span key={i} style={{ display: "inline-block", margin: "0 9px", color: em ? BLUE : NAVY, opacity: Math.min(1, q * 2), transform: `translateY(${(1 - q) * 30}px)` }}>{w}</span>;
      })}
    </div>
  );
};

// photos slide in like a new print coming out of the label printer
const Photos: React.FC<{ photos: { asset: string }[]; ats: number[]; src: (a?: string | null) => string | undefined }> = ({ photos, ats, src }) => {
  const frame = useCurrentFrame();
  if (!photos.length) return null;
  const idx = Math.max(0, ats.filter((a) => frame >= a).length - 1);
  const a = ats[idx] ?? 0;
  const k = idx > 0 ? interpolate(frame - a, [0, 12], [0, 1], { ...clamp, easing: ease }) : 1;
  return (
    <>
      {idx > 0 && k < 1 && <div style={{ position: "absolute", inset: 0 }}><FullImg src={src(photos[idx - 1].asset)!} from={ats[idx - 1] ?? 0} /></div>}
      <div key={idx} style={{ position: "absolute", inset: 0, clipPath: `inset(0 0 ${(1 - k) * 100}% 0)` }}>
        <FullImg src={src(photos[idx].asset)!} from={a} />
      </div>
      {idx > 0 && k < 1 && <div style={{ position: "absolute", left: 0, right: 0, top: `${k * 100}%`, height: 8, backgroundColor: YEL, boxShadow: `0 0 16px ${YEL}` }} />}
    </>
  );
};

const Caption: React.FC<{ photos: { label?: string }[]; ats: number[] }> = ({ photos, ats }) => {
  const frame = useCurrentFrame();
  const idx = Math.max(0, ats.filter((a) => frame >= a).length - 1);
  const p = photos[idx];
  if (!p?.label) return null;
  const k = interpolate(frame - (ats[idx] ?? 0), [6, 22], [0, 1], clamp);
  return <div key={idx} style={{ position: "absolute", left: IX, width: IW, top: CAP, textAlign: "center", fontFamily: HAND, fontWeight: 700, fontSize: 54, lineHeight: 1, color: NAVY, clipPath: `inset(-20% ${(1 - k) * 100}% -20% 0)` }}>{p.label}</div>;
};

// coastal backdrop (ms.road.scene = "coast"): low sun, Arabian Sea with moving glints, headland, palm silhouettes
const Coast: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <svg width={1080} height={1560} viewBox="0 0 1080 1560" style={{ position: "absolute", left: 0, top: 0 }}>
      <circle cx={760} cy={830} r={120} fill="#FFE3A3" opacity={0.95} />
      <path d={`M0 820 Q260 ${780 + Math.sin(frame / 30) * 4} 520 812 T1080 806 V1560 H0 Z`} fill="#1F5F8B" />
      <path d="M-20 830 L180 760 L330 800 L420 790 L520 830 Z" fill="#2C4F3A" />
      {Array.from({ length: 14 }, (_, i) => {
        const y = 860 + i * 18;
        const x = (i * 137 + frame * (1 + (i % 3))) % 1200 - 60;
        return <rect key={i} x={x} y={y} width={60 + (i % 4) * 30} height={4} rx={2} fill="#FFFFFF" opacity={0.25} />;
      })}
      {[{ x: 70, h: 520, l: -1 }, { x: 990, h: 580, l: 1 }, { x: 900, h: 430, l: 1 }].map((p, i) => {
        const sway = Math.sin(frame / 18 + i) * 3;
        const top = 1100 - p.h;
        return (
          <g key={i} transform={`rotate(${sway} ${p.x} 1100)`}>
            <path d={`M${p.x} 1100 Q${p.x + p.l * 40} ${top + p.h / 2} ${p.x + p.l * 20} ${top}`} stroke="#14231A" strokeWidth={18} fill="none" />
            {[-70, -30, 10, 50, 90, 130].map((a, j) => (
              <path key={j} d={`M${p.x + p.l * 20} ${top} q${Math.cos((a * Math.PI) / 180) * 120} ${Math.sin((a * Math.PI) / 180) * 50 - 30} ${Math.cos((a * Math.PI) / 180) * 220} ${Math.sin((a * Math.PI) / 180) * 120 + 40}`} stroke="#14231A" strokeWidth={14} fill="none" strokeLinecap="round" />
            ))}
          </g>
        );
      })}
    </svg>
  );
};

const Bike: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame / 2.2) * 1.5;
  return (
    <svg width={84} height={52} viewBox="0 0 84 52" style={{ position: "absolute", left: x - 42, top: y - 46 + bob }}>
      {[16, 66].map((cx) => <circle key={cx} cx={cx} cy="38" r="12" fill="none" stroke="#FFFFFF" strokeWidth="5" />)}
      <path d="M16 38 L34 22 H54 L66 38 M34 22 L30 12 H22 M54 22 L60 10 H68" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M36 16 Q46 8 56 16 Z" fill={RED} />
      <circle cx="44" cy="6" r="5" fill={YEL} />
    </svg>
  );
};

const Milestone: React.FC<{ ot: OtStep; children?: React.ReactNode; photo: React.ReactNode; photos?: { label?: string }[]; pAts?: number[]; punches?: number[]; finale?: boolean; logoSrc?: string; noteAt?: number }> = ({ ot, children, photo, photos, pAts, punches = [], finale, logoSrc, noteAt }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: dur, fps } = useVideoConfig();
  const theme = useTheme();
  const n = ot.n ?? 1;
  const total = ot.total ?? 7;
  const punch = Math.max(0, ...punches.map((p) => (frame >= p && frame < p + 10 ? 1 - (frame - p) / 10 : 0)));
  const nextAt = dur - 50;
  const rise = interpolate(frame, [0, 18], [0, 1], clamp);
  const riseY = (1 - back(rise)) * 1100;
  const rush = interpolate(frame, [dur - 12, dur], [0, 1], { ...clamp, easing: (t) => t * t });
  const left = Math.max(0, total - n);
  // route climb
  const from = finale ? total - 2 : n - 2;
  const to = finale ? total - 1 : n - 1;
  const tp = interpolate(frame, [6, 40], [0, 1], { ...clamp, easing: ease });
  const pos = Math.max(0, from + (to - from) * tp);
  const px = (i: number) => 120 + i * 140;
  const py = (i: number) => 96 - i * 11 - (i % 2 ? 0 : 6);
  const pi = Math.min(total - 2, Math.floor(pos));
  const bx = px(pi) + (px(pi + 1) - px(pi)) * (pos - pi);
  const by = py(pi) + (py(pi + 1) - py(pi)) * (pos - pi);
  const flags = [BLUE_F, "#FFFFFF", RED, GREEN, YEL];
  const R = ot.road ?? {};
  const coast = R.scene === "coast";
  return (
    <AbsoluteFill style={{ background: coast ? "linear-gradient(180deg, #1C3D6E 0%, #3E6FA3 34%, #F09A5B 62%, #FFC77A 74%)" : "linear-gradient(180deg, #1B2A4A 0%, #3D3F6B 38%, #C8664A 70%, #F2A65A 100%)", overflow: "hidden" }}>
      {coast && <Coast />}
      {/* mountains, parallax */}
      {!coast && <>
      {[{ c: "#5B5E86", y: 760, s: 0.15, h: 520 }, { c: "#3E4068", y: 900, s: 0.35, h: 440 }, { c: "#2A2B4A", y: 1060, s: 0.7, h: 360 }].map((m, li) => (
        <svg key={li} width={2400} height={m.h + 200} viewBox={`0 0 2400 ${m.h + 200}`} style={{ position: "absolute", left: -((frame * m.s) % 600) - 100, top: m.y - m.h / 2 }}>
          <path d={`M0 ${m.h + 200} ${Array.from({ length: 9 }, (_, i) => `L${i * 300 + 150} ${30 + random(`mt${li}${i % 2}`) * m.h * 0.5} L${i * 300 + 300} ${m.h * 0.75}`).join(" ")} L2400 ${m.h + 200} Z`} fill={m.c} />
          {li === 0 && Array.from({ length: 9 }, (_, i) => { const ty = 30 + random(`mt${li}${i % 2}`) * m.h * 0.5; return <path key={i} d={`M${i * 300 + 110} ${ty + 50} L${i * 300 + 150} ${ty} L${i * 300 + 190} ${ty + 50} Z`} fill="#F4F1EA" />; })}
        </svg>
      ))}
      </>}
      {/* prayer flags */}
      {!coast && (
      <svg width={1080} height={140} viewBox="0 0 1080 140" style={{ position: "absolute", left: 0, top: 0 }}>
        <path d="M-10 20 Q540 120 1090 20" fill="none" stroke="#DDD" strokeWidth="3" />
        {Array.from({ length: 18 }, (_, i) => {
          const t = (i + 0.5) / 18;
          const x = -10 + t * 1100;
          const y = 20 + 4 * t * (1 - t) * 100;
          const sw = Math.sin(frame / 9 + i) * 6;
          return <rect key={i} x={x - 22} y={y} width={44} height={46} fill={flags[i % 5]} opacity={0.92} transform={`rotate(${sw} ${x} ${y})`} />;
        })}
      </svg>
      )}
      {/* road */}
      <svg width={1080} height={460} viewBox="0 0 1080 460" style={{ position: "absolute", left: 0, top: 1100 }}>
        <path d="M430 0 H650 L1080 460 H0 Z" fill="#3A3A3F" />
        {Array.from({ length: 6 }, (_, i) => { const t = ((i + (frame % 20) / 20) / 6); const y = t * t * 460; const w = 6 + t * 26; return <rect key={i} x={540 - w / 2} y={y} width={w} height={14 + t * 50} fill={YEL} />; })}
      </svg>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${(1 + punch * 0.03) * (1 + rush * 1.6)})`, transformOrigin: "540px 700px", opacity: 1 - rush * 0.9, filter: rush > 0 ? `blur(${rush * 10}px)` : undefined }}>
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${riseY}px)` }}>
          {/* stone */}
          <div style={{ position: "absolute", left: SX, top: ST, width: SW, height: SB - ST, backgroundColor: PAPER, borderRadius: `${SW / 2}px ${SW / 2}px 16px 16px / 200px 200px 16px 16px`, boxShadow: "0 30px 50px #0009, inset 0 -20px 0 #0000000F", overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: CAPH, backgroundColor: YEL, borderBottom: `8px solid ${INK}` }} />
          </div>
          <div style={{ position: "absolute", left: SX, width: SW, top: ST + 46, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, color: INK, lineHeight: 1 }}>
            <div style={{ fontSize: 30, letterSpacing: 6 }}>{finale ? (R.finaleTop ?? "PAHUNCH GAYE") : (R.capTop ?? "FOUNDER TRICK")}</div>
            <div style={{ fontSize: 96 }}>{finale ? (R.finaleBig ?? "TRICK") : (R.capBig ?? `${ot.km ?? left} KM`)}</div>
          </div>
          {logoSrc && <div style={{ position: "absolute", left: IX, top: ST + CAPH + 18, height: 46 }}><Img src={logoSrc} style={{ height: "100%", objectFit: "contain" }} /></div>}
          <div style={{ position: "absolute", right: IX, top: ST + CAPH + 24, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 28, color: RED, letterSpacing: 2 }}>{R.stop ?? "PADAAV"} {n}/{total}</div>
          <div style={{ position: "absolute", left: IX, top: IT, width: IW, height: IH, backgroundColor: "#111", overflow: "hidden", border: `5px solid ${INK}`, borderRadius: 10 }}>{photo}</div>
          {photos && pAts && <Caption photos={photos} ats={pAts} />}
          {children}
          {ot.note && noteAt !== undefined && frame >= noteAt && (
            <div style={{ position: "absolute", left: IX - 10, width: IW + 20, top: NOTE, padding: "14px 20px", borderRadius: 14, backgroundColor: LEATHER, boxShadow: "0 12px 24px #0006", display: "flex", alignItems: "center", gap: 18, outline: `3px dashed ${BRASS}`, outlineOffset: -10, transform: `translateY(${(1 - pop(frame, noteAt, fps, 10)) * 80}px)`, opacity: Math.min(1, (frame - noteAt) / 6) }}>
              <div style={{ flexShrink: 0, padding: "6px 14px", borderRadius: 8, background: `linear-gradient(180deg, ${BRASS}, #9C7A2E)`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 22, color: INK, lineHeight: 1.05, textAlign: "center" }}>{R.noteTop ?? "RIDER'S NOTE"}<br />{R.noteSub ?? `SABAK ${n}`}</div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 42, color: "#FFFFFF", textTransform: "uppercase", lineHeight: 1.05 }}><EmphasisText text={ot.note} emphasisColor={YEL} /></div>
            </div>
          )}
          {ot.next && frame >= nextAt && (
            <div style={{ position: "absolute", right: IX - 16, top: IT + IH - 88, padding: "8px 22px", backgroundColor: YEL, border: `5px solid ${INK}`, boxShadow: "0 8px 14px #0006", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32, color: INK, textTransform: "uppercase", whiteSpace: "nowrap", transform: `rotate(-2deg) scale(${pop(frame, nextAt, fps, 9)})`, transformOrigin: "right" }}>
              <span style={{ display: "inline-block", width: 46, height: 22, marginRight: 12, background: `repeating-linear-gradient(45deg, ${INK} 0 8px, ${YEL} 8px 16px)`, verticalAlign: "middle" }} />
              <span style={{ color: RED }}>{R.next ?? "AAGE:"}</span> <EmphasisText text={ot.next} emphasisColor={RED} />
            </div>
          )}
        </div>
      </div>
      {/* pass route */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1440, height: 116, backgroundColor: "#00000055" }}>
        <svg width={1080} height={116} viewBox="0 0 1080 116" style={{ position: "absolute", left: 0, top: 0 }}>
          <polyline points={Array.from({ length: total }, (_, i) => `${px(i)},${py(i)}`).join(" ")} fill="none" stroke="#FFFFFF44" strokeWidth="8" strokeLinejoin="round" />
          <polyline points={[...Array.from({ length: pi + 1 }, (_, i) => `${px(i)},${py(i)}`), `${bx},${by}`].join(" ")} fill="none" stroke={YEL} strokeWidth="8" strokeLinejoin="round" />
          {Array.from({ length: total }, (_, i) => <circle key={i} cx={px(i)} cy={py(i)} r={i === total - 1 ? 12 : 8} fill={i <= pos + 0.01 ? YEL : "#2A2B4A"} stroke="#FFFFFF" strokeWidth="3" />)}
          <path d={`M${px(total - 1)} ${py(total - 1) - 12} V${py(total - 1) - 56}`} stroke="#FFFFFF" strokeWidth="4" />
          <path d={`M${px(total - 1)} ${py(total - 1) - 56} L${px(total - 1) + 40 + Math.sin(frame / 5) * 4} ${py(total - 1) - 46} L${px(total - 1)} ${py(total - 1) - 36} Z`} fill={RED} />
        </svg>
        <div style={{ position: "absolute", left: px(total - 1) - 120, top: 86, width: 100, textAlign: "right", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 22, color: YEL }}>{R.last ?? "TRICK"}</div>
        <div style={{ position: "absolute", left: 40, top: 8, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 24, color: "#FFFFFF" }}>{finale ? (R.finaleRoute ?? "TOP PE PAHUNCHE") : `${R.stop ?? "PADAAV"} ${n}/${total}`}</div>
        <Bike x={bx} y={1440 * 0 + by} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, bottom: 0, background: "linear-gradient(180deg, #1B1C30, #0B0B14)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, height: 8, background: `repeating-linear-gradient(90deg, ${YEL} 0 40px, ${INK} 40px 80px)` }} />
    </AbsoluteFill>
  );
};

const WordSlam: React.FC<{ text: string; from: number; size: number }> = ({ text, from, size }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 24px", padding: "0 30px", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1, textTransform: "uppercase" }}>
      {text.split(" ").map((w, i) => {
        const a = from + i * 7;
        if (frame < a) return <span key={i} style={{ opacity: 0 }}>{w}</span>;
        const k = interpolate(frame, [a, a + 6], [0, 1], { ...clamp, easing: ease });
        return <span key={i} style={{ display: "inline-block", color: YEL, textShadow: `0 6px 0 ${NAVY}`, transform: `scale(${2.4 - 1.4 * k}) rotate(${(1 - k) * (i % 2 ? 8 : -8)}deg)` }}>{w}</span>;
      })}
    </div>
  );
};

const Hook: React.FC<SceneProps> = (props) => {
  const { frame, ot, src, cue, logo } = useMs(props);
  const yaadAt = cue(ot.road?.askCue ?? "ye", 14, 50);
  const promAt = cue(ot.endCue ?? "trick", yaadAt + 6, yaadAt + 40);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, promAt + 6, 50);
  const chips = ot.chips ?? [];
  const ats = seq(chips, cue, pAts[0] + 10, 30);
  return (
    <Milestone ot={ot} punches={[yaadAt, promAt, ...pAts, ...ats]} logoSrc={src(logo?.asset)} photos={frame >= pAts[0] ? photos : []} pAts={pAts} photo={
      <>
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle, ${BLUE}, ${NAVY})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {Array.from({ length: 12 }, (_, i) => <div key={i} style={{ position: "absolute", left: "50%", top: "50%", width: 1400, height: 60, marginLeft: -700, marginTop: -30, background: `linear-gradient(90deg, transparent, ${YEL}33, transparent)`, transform: `rotate(${i * 15 + frame * 0.5}deg)` }} />)}
          <WordSlam text={ot.line ?? ""} from={20} size={150} />
        </div>
        {frame >= pAts[0] && <Photos photos={photos} ats={pAts} src={src} />}
      </>
    }>
      <Tag text={ot.road?.ask ?? "Ye naam yaad hai?"} at={yaadAt} x={IX} y={BODY + 10} size={60} tilt={-2} />
      <Tag text={ot.road?.promo ?? "Founder? *trick end mein*"} at={promAt} x={IX + 30} y={BODY + 130} size={48} tilt={1.5} bg="#FFFFFF" />
      {chips.map((c, i) => <Tag key={i} text={c.text} at={ats[i]} x={IX + 60 + i * 30} y={BODY + 250 + i * 110} size={52} tilt={-1.5} bg={NAVY} fg="#FFFFFF" />)}
    </Milestone>
  );
};

const PhotosMode: React.FC<SceneProps> = (props) => {
  const { ot, src, cue } = useMs(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(ot.cue, 4, 16);
  const chips = ot.chips ?? [];
  const ats = seq(chips, cue, tAt + 18, 30);
  const noteAt = cue(ot.noteCue, (ats[ats.length - 1] ?? tAt) + 10, 9999);
  return (
    <Milestone ot={ot} noteAt={noteAt < 9999 ? noteAt : undefined} punches={[tAt, ...ats, ...pAts.slice(1), noteAt]} logoSrc={src(props.scene.logo?.asset)} photos={photos} pAts={pAts} photo={<Photos photos={photos} ats={pAts} src={src} />}>
      <Headline text={ot.title ?? ""} at={tAt} />
      {chips.map((c, i) => <Tag key={i} text={c.text} at={ats[i]} x={IX + 20 + (i % 2) * 220} y={BODY + 100 + i * 82} size={46} tilt={i % 2 ? 2 : -2} bg={i === 1 ? NAVY : YEL} fg={i === 1 ? "#FFFFFF" : INK} />)}
    </Milestone>
  );
};

const Duel: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ot, src, cue } = useMs(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const cards = ot.cards ?? [];
  const ats = seq(cards, cue, 30, 50);
  const noteAt = cue(ot.noteCue, (ats[ats.length - 1] ?? 30) + 10, 9999);
  return (
    <Milestone ot={ot} noteAt={noteAt < 9999 ? noteAt : undefined} punches={[...ats, ...ats.map((a) => a + 16), noteAt]} logoSrc={src(props.scene.logo?.asset)} photos={photos} pAts={pAts} photo={<Photos photos={photos} ats={pAts} src={src} />}>
      <div style={{ position: "absolute", left: IX, width: IW, top: BODY, display: "flex", gap: 26 }}>
        {cards.map((c, i) => {
          const on = frame >= ats[i];
          const stampAt = ats[i] + 16;
          return (
            <div key={i} style={{ position: "relative", flex: 1, height: 300, borderRadius: 18, background: c.good ? `linear-gradient(180deg, #FFFFFF, #DDEBFF)` : "linear-gradient(180deg, #E8E2DA, #BDB3A8)", border: `5px solid ${c.good ? BLUE : "#6B6259"}`, boxShadow: c.good && on ? `0 0 40px ${YEL}` : `6px 6px 0 ${NAVY}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, opacity: on ? 1 : 0.2, transform: `scale(${on ? pop(frame, ats[i], fps, 10) : 0.9}) rotate(${i ? 2 : -2}deg)` }}>
              <div style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 26, letterSpacing: 3, color: "#555" }}>{c.label}</div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 96, lineHeight: 1, color: c.good ? BLUE : "#5E524B" }}>{c.big}</div>
              <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 44, color: INK, textAlign: "center", padding: "0 16px", lineHeight: 1 }}>{c.note}</div>
              {c.stamp && frame >= stampAt && (
                <div style={{ position: "absolute", top: -22, right: -14, padding: "6px 18px", borderRadius: 10, border: `6px solid ${c.good ? GREEN : RED}`, backgroundColor: "#FFFFFFEE", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 38, color: c.good ? GREEN : RED, transform: `rotate(${c.good ? 8 : -10}deg) scale(${interpolate(frame - stampAt, [0, 6], [2.2, 1], clamp)})` }}>{c.stamp}</div>
              )}
            </div>
          );
        })}
      </div>
      {cards.map((c, i) => (c.good ? <Confetti key={i} at={ats[i] + 16} /> : null))}
    </Milestone>
  );
};

const Meter: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ot, src, cue } = useMs(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const m = ot.meter ?? { value: 100, label: "" };
  const tAt = cue(ot.cue, 4, 16);
  const mAt = cue(m.cue, tAt + 10, 50);
  const k = interpolate(frame, [mAt, mAt + 45], [0, 1], { ...clamp, easing: ease });
  const done = k >= 1;
  const val = Math.round(m.value * k).toLocaleString("en-IN");
  const chips = ot.chips ?? [];
  const cAts = seq(chips, cue, mAt + 44, 30);
  const noteAt = cue(ot.noteCue, (cAts[cAts.length - 1] ?? mAt + 44) + 10, 9999);
  return (
    <Milestone ot={ot} noteAt={noteAt < 9999 ? noteAt : undefined} punches={[tAt, mAt, mAt + 45, ...cAts, noteAt]} logoSrc={src(props.scene.logo?.asset)} photos={photos} pAts={pAts} photo={<Photos photos={photos} ats={pAts} src={src} />}>
      {frame >= tAt && <div style={{ position: "absolute", left: IX, width: IW, top: BODY - 4, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 54, lineHeight: 1.02, color: INK, textTransform: "uppercase", transform: `scale(${pop(frame, tAt, fps, 10)})` }}><EmphasisText text={ot.title ?? ""} emphasisColor={RED} /></div>}
      <div style={{ position: "absolute", left: IX + 60, width: IW - 120, top: BODY + 70, height: 190, borderRadius: 20, backgroundColor: "#111", border: `6px solid ${BRASS}`, boxShadow: done ? `0 0 40px ${YEL}` : "0 8px 16px #0005", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 }}>
        <div style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 22, letterSpacing: 5, color: BRASS }}>{m.sub ?? "ODOMETER"}</div>
        <div style={{ display: "flex", gap: 6 }}>
          {val.split("").map((ch, i) => <div key={i} style={{ minWidth: ch === "," ? 14 : 58, height: 84, borderRadius: 6, backgroundColor: ch === "," ? "transparent" : "#F4F1EA", color: ch === "," ? "#FFFFFF" : INK, fontFamily: MONO, fontWeight: 700, fontSize: 68, lineHeight: "84px", textAlign: "center" }}>{ch}</div>)}
        </div>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: done ? YEL : "#777" }}>{done ? m.label : "COUNTING..."}</div>
      </div>
      {chips.map((c, i) => <Tag key={i} text={c.text} at={cAts[i]} x={IX + 20 + i * 300} y={BODY + 210} size={40} bg={RED} fg="#FFFFFF" tilt={-3} />)}
      {done && <Confetti at={mAt + 45} />}
    </Milestone>
  );
};

const Poll: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ot, src, cue, dur } = useMs(props);
  const opts = ot.options ?? [];
  const ats = seq(opts, cue, 30, 40);
  const cAt = cue(ot.endCue, (ats[ats.length - 1] ?? 30) + 10, dur - 50);
  const photos = ot.photos ?? [];
  return (
    <Milestone ot={ot} punches={[...ats, cAt]} logoSrc={src(props.scene.logo?.asset)} photo={
      <>
        <Photos photos={photos} ats={[0]} src={src} />
        <div style={{ position: "absolute", inset: 0, backgroundColor: "#0B2A66C0", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
          <div style={{ padding: "6px 22px", borderRadius: 30, backgroundColor: YEL, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32, color: INK, letterSpacing: 4 }}>AAPKA JAWAB</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 84, color: "#FFFFFF", textTransform: "uppercase", textAlign: "center", lineHeight: 1.02, padding: "0 40px", transform: `scale(${pop(frame, 4, fps, 10)})` }}><EmphasisText text={ot.question ?? ""} emphasisColor={YEL} /></div>
        </div>
      </>
    }>
      <div style={{ position: "absolute", left: IX, width: IW, top: CAP - 10, display: "flex", gap: 26 }}>
        {opts.map((o, i) => {
          const on = frame >= ats[i];
          return (
            <div key={i} style={{ flex: 1, height: 330, borderRadius: 20, backgroundColor: i ? BLUE : NAVY, border: `5px solid ${YEL}`, boxShadow: `6px 6px 0 ${INK}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, padding: 16, opacity: on ? 1 : 0, transform: `scale(${on ? pop(frame, ats[i], fps, 10) : 0.5}) rotate(${i ? 2 : -2}deg)` }}>
              <div style={{ width: 104, height: 104, borderRadius: 52, backgroundColor: YEL, color: INK, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 66, display: "flex", alignItems: "center", justifyContent: "center" }}>{"AB"[i]}</div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 48, color: "#FFFFFF", textTransform: "uppercase", textAlign: "center", lineHeight: 1.04 }}><EmphasisText text={o.text} emphasisColor={YEL} /></div>
            </div>
          );
        })}
      </div>
      <Tag text="Comment: *A ya B?*" at={cAt} x={240} y={CAP + 350} size={58} tilt={-3} />
    </Milestone>
  );
};

const Heart: React.FC<SceneProps> = (props) => {
  const { frame, theme, ot, src, cue, dur } = useMs(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const qAt = cue(ot.quoteCue, 10, 40);
  const stampAt = cue(ot.stampCue, qAt + 10, dur - 80);
  const noteAt = cue(ot.noteCue, stampAt + 10, 9999);
  return (
    <Milestone ot={ot} noteAt={noteAt < 9999 ? noteAt : undefined} punches={[qAt, stampAt, ...pAts.slice(1), noteAt]} logoSrc={src(props.scene.logo?.asset)} photos={photos} pAts={pAts} photo={<Photos photos={photos} ats={pAts} src={src} />}>
      {ot.quote && frame >= qAt && (
        <div style={{ position: "absolute", left: IX, width: IW, top: BODY + 6, textAlign: "center", fontFamily: HAND, fontWeight: 700, fontSize: 88, lineHeight: 1.02, color: NAVY, clipPath: `inset(-20% ${(1 - interpolate(frame, [qAt, qAt + 26], [0, 1], clamp)) * 100}% -20% 0)` }}>
          <EmphasisText text={ot.quote} emphasisColor={BLUE} />
        </div>
      )}
      {ot.stamp && frame >= stampAt && (
        <div style={{ position: "absolute", left: 0, right: 0, top: BODY + 150, display: "flex", justifyContent: "center" }}>
          <div style={{ padding: "8px 30px", borderRadius: 12, border: `7px solid ${GREEN}`, backgroundColor: "#FFFFFFDD", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, color: GREEN, transform: `rotate(-5deg) scale(${interpolate(frame - stampAt, [0, 6], [2.2, 1], clamp)})` }}>{ot.stamp}</div>
        </div>
      )}
      <Confetti at={stampAt} />
    </Milestone>
  );
};

const Lesson: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ot, src, cue, dur } = useMs(props);
  const pts = ot.points ?? [];
  const ats = seq(pts, cue, 24, 34);
  const assetAt = cue(ot.assetCue, (ats[ats.length - 1] ?? 30) + 8, dur - 50);
  const photos = ot.photos ?? [];
  return (
    <Milestone ot={ot} finale punches={[...ats, assetAt]} logoSrc={src(props.scene.logo?.asset)} photo={
      <>
        <Photos photos={photos} ats={[0]} src={src} />
        <div style={{ position: "absolute", inset: 0, backgroundColor: "#0B2A66B0", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 120, color: YEL, whiteSpace: "nowrap", textShadow: `0 8px 0 ${INK}`, transform: `scale(${pop(frame, 6, fps, 10)})` }}>{ot.road?.lessonSlam ?? "FOUNDER TRICK"}</div>
        </div>
      </>
    }>
      <div style={{ position: "absolute", left: IX, width: IW, top: CAP - 10, display: "flex", flexDirection: "column", gap: 18 }}>
        {pts.map((p, i) => frame >= ats[i] && (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, padding: "14px 22px", borderRadius: 14, backgroundColor: "#FFFFFF", border: `4px solid ${NAVY}`, boxShadow: `5px 5px 0 ${YEL}`, transform: `translateX(${(1 - pop(frame, ats[i], fps, 10)) * -900}px)` }}>
            <div style={{ width: 70, height: 70, borderRadius: 35, backgroundColor: BLUE, color: YEL, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{i + 1}</div>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 50, color: INK, textTransform: "uppercase", lineHeight: 1.02 }}><EmphasisText text={p.text} emphasisColor={BLUE} /></div>
          </div>
        ))}
      </div>
      {frame >= assetAt && (
        <div style={{ position: "absolute", left: IX - 20, width: IW + 40, top: NOTE - 30, padding: "16px 24px", borderRadius: 18, background: `linear-gradient(135deg, ${NAVY}, ${BLUE})`, border: `5px solid ${YEL}`, textAlign: "center", boxShadow: `0 0 40px ${YEL}88`, transform: `scale(${pop(frame, assetAt, fps, 9)})` }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: YEL, letterSpacing: 3 }}>{ot.road?.assetLabel ?? `BRAND ASSET: ${ot.assetType?.toUpperCase()}`}</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 76, color: "#FFFFFF", textTransform: "uppercase", lineHeight: 1.05 }}>{ot.assetName}</div>
        </div>
      )}
      <Confetti at={assetAt} n={70} />
    </Milestone>
  );
};

export const MilestoneScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.ms?.mode ?? "hook";
  const M = { hook: Hook, photos: PhotosMode, duel: Duel, meter: Meter, poll: Poll, tag: Poll, heart: Heart, lesson: Lesson }[mode];
  return <M {...props} />;
};
