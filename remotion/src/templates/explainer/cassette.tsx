// "cs" scenes: the reel is a retro radio + cassette player, "AEM RADIO". Each scene is a track on side A: a whole photo
// on the screen (FullImg, flips like a card on swaps), the cassette below with spinning reels whose tape moves from the
// left reel to the right across the whole reel (the countdown), a track list where TRICK stays locked till the lesson,
// an equalizer that dances, floating music notes, and an original jingle sting (own melody, never the brand's real
// jingle). An original illustrated girl (our own design, not the brand's packet art) appears in some scenes, always
// tagged ILLUSTRATION. Retention: fast-forward entry with tracking lines, colour-bar exit wipe, word-slam hook,
// "AGLA TRACK" teaser in the last 50 frames, "BAS AUR n TRACK" final stretch, confetti, camera punches. Modes:
//   hook / photos / price / bars / poll / heart / lesson  (same layouts as before, new frame)
// No emojis, no sound effects.
import { AbsoluteFill, Audio, Img, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { FullImg } from "../../components/FullImg";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { CsStep, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";


const BLUE = "#0057B8";
const NAVY = "#062B5C";
const YEL = "#FFD400";
const RED = "#E4002B";
const MINT = "#32CEAD";
const PINK = "#FF2E88";
const PURP = "#7C4DFF";
const PARTY = [YEL, "#FFFFFF", PINK, MINT, PURP, RED];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

const useSl = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const sl = props.scene.cs as CsStep;
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const words = props.words as Word[] | undefined;
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  return { frame, fps, dur: durationInFrames, theme, sl, src, cue, logo: props.scene.logo };
};

const seq = (items: { cue?: string }[] | undefined, cue: (c: string | undefined, a: number, f: number) => number, first = 6, gap = 30) => {
  const ats: number[] = [];
  (items ?? []).forEach((it, i) => ats.push(Math.max(i ? ats[i - 1] + 4 : first, cue(it.cue, i ? ats[i - 1] : 0, i ? ats[i - 1] + gap : first + 4))));
  return ats;
};

const Burst: React.FC<{ at?: number; x?: number; y?: number; n?: number }> = ({ at = 0, x = 540, y = 420, n = 36 }) => {
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < 0 || f > 26) return null;
  const k = interpolate(f, [0, 26], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 8 }}>
      {Array.from({ length: n }, (_, i) => {
        const ang = random(`sa${i}${at}`) * Math.PI * 2;
        const v = 300 + random(`sv${i}${at}`) * 600;
        return <div key={i} style={{ position: "absolute", left: x + Math.cos(ang) * v * k, top: y + Math.sin(ang) * v * k + 700 * k * k, width: 22 + (i % 3) * 8, height: 12, backgroundColor: PARTY[i % PARTY.length], opacity: 1 - k * 0.7, transform: `rotate(${f * (12 + i) + i * 30}deg)` }} />;
      })}
    </div>
  );
};

// a whole photo card that flips like a tile when the photo changes
const PhotoCard: React.FC<{ photos: { asset: string; label?: string }[]; ats: number[]; src: (a?: string | null) => string | undefined }> = ({ photos, ats, src }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  const idx = Math.max(0, ats.filter((a) => frame >= a).length - 1);
  const a = ats[idx] ?? 0;
  const k = idx > 0 ? interpolate(frame - a, [0, 12], [0, 1], clamp) : 1;
  const showPrev = idx > 0 && k < 0.5;
  const p = showPrev ? photos[idx - 1] : photos[idx];
  if (!p) return null;
  const rot = idx > 0 ? (k < 0.5 ? k * 180 : (k - 1) * 180) : 0;
  return (
    <div style={{ position: "absolute", inset: 0, transform: `perspective(1600px) rotateY(${rot}deg)` }}>
      <FullImg src={src(p.asset)!} from={showPrev ? ats[idx - 1] ?? 0 : a} />
      {p.label && !showPrev && <div style={{ position: "absolute", left: 18, bottom: 18, padding: "6px 16px", borderRadius: 8, backgroundColor: YEL, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: NAVY, textTransform: "uppercase", transform: `scale(${interpolate(frame, [a + 8, a + 16], [0, 1], clamp)})`, transformOrigin: "left" }}>{p.label}</div>}
    </div>
  );
};

const WordSlam: React.FC<{ text: string; from: number; gap?: number; size: number }> = ({ text, from, gap = 5, size }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 24px", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1.02, textTransform: "uppercase", color: "#FFFFFF", padding: "0 30px" }}>
      {text.split(" ").map((w, i) => {
        const a = from + i * gap;
        if (frame < a) return <span key={i} style={{ opacity: 0 }}>{w}</span>;
        const k = interpolate(frame, [a, a + 6], [0, 1], { ...clamp, easing: ease });
        return <span key={i} style={{ display: "inline-block", color: i === text.split(" ").length - 1 ? YEL : "#FFFFFF", transform: `scale(${2.4 - 1.4 * k}) rotate(${(1 - k) * (i % 2 ? 8 : -8)}deg)`, textShadow: `0 8px 0 ${NAVY}` }}>{w}</span>;
      })}
    </div>
  );
};

const Chip: React.FC<{ text: string; at: number; x: number; y: number; bg?: string; fg?: string; size?: number; tilt?: number }> = ({ text, at, x, y, bg = "#FFFFFF", fg = NAVY, size = 46, tilt = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, padding: "10px 24px", borderRadius: 14, backgroundColor: bg, border: `4px solid ${NAVY}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, color: fg, textTransform: "uppercase", whiteSpace: "nowrap", boxShadow: `6px 6px 0 ${NAVY}`, transform: `rotate(${tilt}deg) scale(${pop(frame, at, fps, 10)})`, transformOrigin: "left" }}>
      <EmphasisText text={text} emphasisColor={fg === NAVY ? RED : YEL} />
    </div>
  );
};

const Title: React.FC<{ text: string; at: number; top?: number; size?: number }> = ({ text, at, top = 690, size = 72 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  const q = pop(frame, at, fps, 12);
  return (
    <div style={{ position: "absolute", left: 40, top, width: 1000, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1.02, color: "#FFFFFF", textTransform: "uppercase", textShadow: `0 6px 0 ${NAVY}`, opacity: Math.min(1, q * 2), transform: `translateY(${(1 - q) * 40}px)` }}>
      <EmphasisText text={text} emphasisColor={YEL} />
    </div>
  );
};


const Note: React.FC<{ size: number; color: string; double?: boolean }> = ({ size, color, double }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    {double ? (
      <>
        <path d="M14 30 V8 L34 4 V26" fill="none" stroke={color} strokeWidth="3.5" />
        <path d="M14 8 L34 4 V9 L14 13 Z" fill={color} />
        <ellipse cx="10" cy="30" rx="6" ry="4.5" fill={color} transform="rotate(-20 10 30)" />
        <ellipse cx="30" cy="26" rx="6" ry="4.5" fill={color} transform="rotate(-20 30 26)" />
      </>
    ) : (
      <>
        <path d="M22 30 V6 Q30 10 32 18" fill="none" stroke={color} strokeWidth="3.5" />
        <ellipse cx="17" cy="30" rx="7" ry="5" fill={color} transform="rotate(-20 17 30)" />
      </>
    )}
  </svg>
);

// our own original illustrated girl: bob haircut, yellow clips, pink tee, blue dungarees with a star pocket
export const Girl: React.FC<{ at: number; size?: number }> = ({ at, size = 330 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  const q = pop(frame, at, fps, 10);
  const f = frame - at;
  const bob = Math.sin(f / 5) * 6;
  const wave = Math.sin(f / 4) * 18;
  return (
    <div style={{ width: size * 0.7, height: size + 40, transform: `scale(${q}) translateY(${bob}px)`, transformOrigin: "bottom center", position: "relative" }}>
      <svg width={size * 0.7} height={size} viewBox="0 0 140 200">
        <ellipse cx="70" cy="194" rx="40" ry="5" fill="#00000044" />
        {/* legs + shoes */}
        <rect x="52" y="150" width="12" height="36" rx="5" fill="#8D5524" />
        <rect x="76" y="150" width="12" height="36" rx="5" fill="#8D5524" />
        <ellipse cx="56" cy="188" rx="12" ry="6" fill={RED} />
        <ellipse cx="84" cy="188" rx="12" ry="6" fill={RED} />
        {/* left arm waving */}
        <g transform={`rotate(${-40 + wave} 44 92)`}>
          <rect x="18" y="86" width="30" height="12" rx="6" fill={PINK} />
          <circle cx="16" cy="92" r="8" fill="#8D5524" />
        </g>
        {/* right arm holding a note */}
        <g transform={`rotate(${30 - wave * 0.4} 96 92)`}>
          <rect x="92" y="86" width="30" height="12" rx="6" fill={PINK} />
          <circle cx="124" cy="92" r="8" fill="#8D5524" />
          <g transform="translate(116, 60)"><path d="M10 30 V6 Q18 10 20 18" fill="none" stroke={YEL} strokeWidth="4" /><ellipse cx="6" cy="30" rx="7" ry="5" fill={YEL} /></g>
        </g>
        {/* tee + dungarees */}
        <rect x="44" y="80" width="52" height="40" rx="14" fill={PINK} />
        <path d="M46 104 H94 L98 156 H42 Z" fill={BLUE} />
        <rect x="52" y="86" width="7" height="22" fill={BLUE} />
        <rect x="81" y="86" width="7" height="22" fill={BLUE} />
        <circle cx="55" cy="106" r="3" fill={YEL} />
        <circle cx="85" cy="106" r="3" fill={YEL} />
        <path d="M70 118 L73 125 L81 125 L75 130 L77 138 L70 133 L63 138 L65 130 L59 125 L67 125 Z" fill={YEL} />
        {/* neck + head */}
        <rect x="64" y="70" width="12" height="14" fill="#8D5524" />
        <circle cx="70" cy="50" r="28" fill="#A0663A" />
        {/* bob hair with bangs */}
        <path d="M40 54 Q38 18 70 16 Q102 18 100 54 L100 70 Q94 72 92 64 L92 42 Q84 34 70 36 Q56 34 48 42 L48 64 Q46 72 40 70 Z" fill="#2B1A12" />
        <path d="M48 42 Q60 30 76 36 Q66 42 52 46 Z" fill="#2B1A12" />
        <rect x="42" y="34" width="12" height="7" rx="3" fill={YEL} transform="rotate(-20 48 37)" />
        <rect x="86" y="34" width="12" height="7" rx="3" fill={YEL} transform="rotate(20 92 37)" />
        {/* face */}
        <circle cx="60" cy="52" r="3.4" fill="#1A1A1A" />
        <circle cx="80" cy="52" r="3.4" fill="#1A1A1A" />
        <circle cx="61" cy="51" r="1" fill="#FFFFFF" />
        <circle cx="81" cy="51" r="1" fill="#FFFFFF" />
        <circle cx="54" cy="61" r="4" fill={PINK} opacity="0.5" />
        <circle cx="86" cy="61" r="4" fill={PINK} opacity="0.5" />
        <path d="M62 62 Q70 70 78 62" fill="none" stroke="#5A1A1A" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, textAlign: "center" }}>
        <span style={{ padding: "3px 10px", borderRadius: 6, backgroundColor: "#000000AA", fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 16, color: "#FFFFFFCC", letterSpacing: 2 }}>ILLUSTRATION</span>
      </div>
    </div>
  );
};

const Cassette: React.FC<{ n: number; total: number; title: string; acc: string; finale?: boolean }> = ({ n, total, title, acc, finale }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const g = Math.min(1, (n - 1 + frame / durationInFrames) / total);
  const rL = 34 + 52 * (1 - g);
  const rR = 34 + 52 * g;
  const spin = frame * 9;
  const Reel: React.FC<{ cx: number; r: number }> = ({ cx, r }) => (
    <g>
      <circle cx={cx} cy={95} r={r} fill="#3B2A20" />
      <circle cx={cx} cy={95} r={r - 4} fill="none" stroke="#5A4030" strokeWidth="2" />
      <g transform={`rotate(${spin} ${cx} 95)`}>
        <circle cx={cx} cy={95} r={26} fill="#FFFFFF" />
        {Array.from({ length: 6 }, (_, i) => <rect key={i} x={cx - 4} y={95 - 26} width={8} height={12} fill="#BBBBBB" transform={`rotate(${i * 60} ${cx} 95)`} />)}
        <circle cx={cx} cy={95} r={10} fill={NAVY} />
      </g>
    </g>
  );
  return (
    <div style={{ position: "absolute", left: 40, top: 1040, width: 1000, height: 400 }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 30, background: `linear-gradient(180deg, ${YEL} 0 18%, ${BLUE} 18% 100%)`, border: `6px solid ${NAVY}`, boxShadow: `0 22px 40px #00000088, inset 0 0 0 6px #FFFFFF22` }} />
      {[[24, 24], [952, 24], [24, 352], [952, 352]].map(([x, y], i) => <div key={i} style={{ position: "absolute", left: x, top: y, width: 18, height: 18, borderRadius: 9, backgroundColor: "#C9D3E3", border: `3px solid ${NAVY}` }} />)}
      {/* label */}
      <div style={{ position: "absolute", left: 70, top: 26, width: 860, height: 96, borderRadius: 14, backgroundColor: "#FFFFFF", border: `4px solid ${NAVY}`, display: "flex", alignItems: "center", padding: "0 24px", gap: 18, overflow: "hidden" }}>
        <div style={{ padding: "6px 14px", borderRadius: 10, backgroundColor: finale ? MINT : acc, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: NAVY, whiteSpace: "nowrap" }}>{finale ? "TRICK" : `SIDE A · ${n}`}</div>
        <div style={{ flex: 1, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: NAVY, textTransform: "uppercase", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          <EmphasisText text={title} emphasisColor={RED} />
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 60 }}>
          {Array.from({ length: 9 }, (_, i) => {
            const h = 12 + Math.abs(Math.sin(frame / (3 + (i % 3)) + i * 1.7)) * 46;
            return <div key={i} style={{ width: 8, height: h, borderRadius: 3, backgroundColor: PARTY[(i + 2) % PARTY.length] === "#FFFFFF" ? PURP : PARTY[(i + 2) % PARTY.length] }} />;
          })}
        </div>
      </div>
      {/* window with reels */}
      <svg width={1000} height={400} style={{ position: "absolute", left: 0, top: 0 }}>
        <rect x={190} y={150} width={620} height={190} rx={40} fill="#0B0F1A" stroke={NAVY} strokeWidth="6" />
        <g transform="translate(0, 150)">
          <line x1={330 - rL} y1={95 + rL - 4} x2={670 + rR} y2={95 + rR - 4} stroke="#3B2A20" strokeWidth="5" />
          <Reel cx={330} r={rL} />
          <Reel cx={670} r={rR} />
        </g>
        <rect x={190} y={150} width={620} height={190} rx={40} fill="url(#gl)" />
        <defs>
          <linearGradient id="gl" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.18" />
            <stop offset="0.5" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M300 400 L340 354 H660 L700 400 Z" fill={NAVY} />
        {[380, 440, 500, 560, 620].map((x) => <circle key={x} cx={x} cy={380} r={8} fill="#0B0F1A" />)}
      </svg>
    </div>
  );
};

// the radio frame: background, top bar, photo screen, cassette, track list, transitions, teaser, caption strip
const Radio: React.FC<{ sl: CsStep; card: React.ReactNode; children?: React.ReactNode; moveAt: number; punches?: number[]; finale?: boolean }> = ({ sl, card, children, punches = [], finale }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const theme = useTheme();
  const acc = sl.accent ?? YEL;
  const n = sl.n ?? 1;
  const total = sl.total ?? 7;
  const punch = Math.max(0, ...punches.map((p) => (frame >= p && frame < p + 10 ? 1 - (frame - p) / 10 : 0)));
  const inK = interpolate(frame, [0, 12], [0, 1], { ...clamp, easing: ease });
  const nextAt = durationInFrames - 50;
  const tracks = sl.tracks ?? [];
  const left = total - n;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 30%, ${PURP}, ${NAVY} 60%, #030A18)`, overflow: "hidden" }}>
      {/* diagonal brand stripes */}
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: -400 + i * 260 + ((frame * 2) % 260), top: -200, width: 70, height: 2600, backgroundColor: i % 2 ? `${YEL}14` : `${BLUE}30`, transform: "rotate(28deg)" }} />
      ))}
      {/* floating music notes */}
      {Array.from({ length: 14 }, (_, i) => {
        const y = ((frame * (1.4 + (i % 4) * 0.5) + i * 150) % 2000);
        const x = 30 + ((i * 131) % 1000) + Math.sin(frame / 18 + i) * 30;
        return <div key={i} style={{ position: "absolute", left: x, top: 1880 - y, opacity: 0.55, transform: `rotate(${Math.sin(frame / 10 + i) * 15}deg)` }}><Note size={34 + (i % 3) * 14} color={PARTY[i % PARTY.length]} double={i % 2 === 0} /></div>;
      })}
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${(1 - inK) * 260}px) scale(${1 + punch * 0.05})`, transformOrigin: "540px 500px", opacity: Math.min(1, inK * 1.4) }}>
        {/* top bar */}
        <div style={{ position: "absolute", left: 40, right: 40, top: 34, height: 70, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: "#FFFFFF" }}>
            <div style={{ padding: "4px 14px", borderRadius: 10, backgroundColor: YEL, color: NAVY }}>AEM RADIO</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 28, color: "#FFFFFFCC" }}>
              <div style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: RED, opacity: Math.floor(frame / 15) % 2 ? 1 : 0.3 }} /> ON AIR
            </div>
          </div>
          <div style={{ padding: "6px 18px", borderRadius: 30, backgroundColor: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: NAVY }}>TRACK {n}/{total}</div>
        </div>
        {/* screen */}
        <div style={{ position: "absolute", left: 40, top: 120, width: 1000, height: 550, borderRadius: 26, overflow: "hidden", border: `8px solid ${acc}`, boxShadow: `0 0 0 6px ${NAVY}, 0 0 40px ${acc}66, 0 20px 40px #00000088`, backgroundColor: "#000" }}>
          {card}
          {sl.next && frame >= nextAt && (
            <div style={{ position: "absolute", right: 16, bottom: 16, padding: "10px 20px", borderRadius: 14, backgroundColor: RED, border: "4px solid #FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 34, color: "#FFFFFF", textTransform: "uppercase", transform: `rotate(-3deg) scale(${pop(frame, nextAt, fps, 9)})`, boxShadow: "0 10px 20px #00000088" }}>
              <span style={{ color: YEL }}>AGLA TRACK:</span> <EmphasisText text={sl.next} emphasisColor={YEL} />
            </div>
          )}
          {/* fast-forward tracking lines on entry */}
          {frame < 14 && (
            <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
              {Array.from({ length: 6 }, (_, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: ((i * 97 + frame * 41) % 550), height: 10 + (i % 3) * 8, backgroundColor: "#FFFFFF55" }} />)}
              <div style={{ position: "absolute", left: 20, top: 20, padding: "4px 14px", borderRadius: 8, backgroundColor: "#000000AA", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 36, color: "#FFFFFF" }}>{">> FF"}</div>
            </div>
          )}
        </div>
        {children}
        <Cassette n={n} total={total} title={sl.track ?? ""} acc={acc} finale={finale} />
        {/* track list */}
        <div style={{ position: "absolute", left: 40, top: 1462, width: 1000, display: "flex", gap: 10, alignItems: "center" }}>
          {Array.from({ length: total }, (_, i) => {
            const k = i + 1;
            const fin = k === total;
            const cur = k === n;
            const done = k < n;
            const bg = fin ? (finale ? MINT : "#FFFFFF22") : cur ? acc : done ? PARTY[i % PARTY.length] === "#FFFFFF" ? PURP : PARTY[i % PARTY.length] : "#FFFFFF22";
            return (
              <div key={k} style={{ flex: fin ? 1.6 : 1, height: 62, borderRadius: 14, backgroundColor: bg, border: cur ? "4px solid #FFFFFF" : `3px solid ${NAVY}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: fin ? 26 : 24, color: cur || done || (fin && finale) ? NAVY : "#FFFFFFAA", transform: cur ? `translateY(-6px) scale(${1 + Math.sin(frame / 6) * 0.03})` : "none", textTransform: "uppercase", whiteSpace: "nowrap", overflow: "hidden" }}>
                {fin ? (
                  finale ? "TRICK!" : left > 0 && left <= 3 ? (
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", lineHeight: 1 }}>
                      <span style={{ fontSize: 18, color: YEL }}>BAS AUR {left}</span>
                      <span>TRICK</span>
                    </div>
                  ) : "TRICK"
                ) : tracks[i] ?? k}
              </div>
            );
          })}
        </div>
      </div>
      <Burst />
      {/* colour-bar exit wipe */}
      {frame >= durationInFrames - 9 && (
        <div style={{ position: "absolute", inset: 0, display: "flex", zIndex: 9 }}>
          {[YEL, MINT, PINK, PURP, BLUE, RED, "#FFFFFF"].map((c, i) => (
            <div key={i} style={{ flex: 1, backgroundColor: c, transform: `translateY(${interpolate(frame - (durationInFrames - 9) - i * 0.6, [0, 4], [-100, 0], clamp)}%)` }} />
          ))}
        </div>
      )}
      {/* caption strip */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, bottom: 0, background: `linear-gradient(180deg, ${NAVY}, #030A18)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, height: 14, display: "flex" }}>
        {PARTY.map((c, i) => <div key={i} style={{ flex: 1, backgroundColor: PARTY[(i + Math.floor(frame / 10)) % PARTY.length] }} />)}
      </div>
    </AbsoluteFill>
  );
};

const Hook: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, sl, src, cue, dur, logo } = useSl(props);
  const yaadAt = cue("ye", 14, 50);
  const photoAt = cue(sl.cue ?? "cycle", yaadAt + 10, yaadAt + 60);
  const promAt = cue(sl.endCue ?? "trick", yaadAt + 6, dur - 40);
  const playAt = cue(sl.cue2, photoAt + 10, dur - 50);
  return (
    <Radio sl={sl} moveAt={playAt + 6} punches={[yaadAt, promAt, photoAt, playAt]} card={
      <>
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 45%, #2E8BFF, ${BLUE} 45%, ${NAVY})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {Array.from({ length: 14 }, (_, i) => <div key={i} style={{ position: "absolute", left: "50%", top: "50%", width: 1400, height: 50, marginLeft: -700, marginTop: -25, background: `linear-gradient(90deg, transparent, ${YEL}22, transparent)`, transform: `rotate(${i * 13 + frame * 0.6}deg)` }} />)}
          <WordSlam text={sl.line ?? ""} from={4} gap={6} size={120} />
        </div>
        {sl.photo && frame >= photoAt && (
          <div style={{ position: "absolute", inset: 0, transform: `perspective(1600px) rotateY(${interpolate(frame - photoAt, [0, 10], [90, 0], clamp)}deg)` }}>
            <FullImg src={src(sl.photo)!} from={photoAt} />
            {sl.photoLabel && <div style={{ position: "absolute", left: 18, bottom: 18, padding: "6px 16px", borderRadius: 8, backgroundColor: YEL, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: NAVY, textTransform: "uppercase" }}>{sl.photoLabel}</div>}
          </div>
        )}
      </>
    }>
      <Chip text="Ye line yaad hai?" at={yaadAt} x={40} y={700} bg={YEL} size={52} tilt={-2} />
      {logo && frame >= yaadAt + 10 && (
        <div style={{ position: "absolute", left: 700, top: 690, width: 340, height: 120, borderRadius: 18, backgroundColor: "#FFFFFF", border: `4px solid ${NAVY}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pop(frame, yaadAt + 10, fps, 10)}) rotate(3deg)`, boxShadow: `6px 6px 0 ${NAVY}` }}>
          <Img src={src(logo.asset)!} style={{ width: 270, height: 96, objectFit: "contain" }} />
        </div>
      )}
      {(sl.chips ?? []).map((c, i) => <Chip key={i} text={c.text} at={cue(c.cue, yaadAt, photoAt + 10 + i * 20)} x={40} y={830 + i * 90} bg={i ? MINT : "#FFFFFF"} size={42} tilt={i ? 1 : -1} />)}
      <Chip text="Last track = *aapki trick*" at={promAt} x={40} y={930} bg={PINK} fg="#FFFFFF" size={38} tilt={-2} />
    </Radio>
  );
};

const PhotosMode: React.FC<SceneProps> = (props) => {
  const { sl, src, cue } = useSl(props);
  const photos = sl.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(sl.cue, 2, 8);
  const chips = sl.chips ?? [];
  const ats = seq(chips, cue, tAt + 18, 28);
  const moveAt = cue(sl.moveCue, tAt + 10, tAt + 40);
  return (
    <Radio sl={sl} moveAt={moveAt} punches={[tAt, ...ats, ...pAts.slice(1)]} card={<PhotoCard photos={photos} ats={pAts} src={src} />}>
      <Title text={sl.title ?? ""} at={tAt} />
      {chips.map((c, i) => <Chip key={i} text={c.text} at={ats[i]} x={40 + (i % 2) * 40} y={800 + i * 84} bg={[YEL, "#FFFFFF", MINT][i % 3]} size={40} tilt={i % 2 ? 1.5 : -1.5} />)}
    </Radio>
  );
};

const Price: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, sl, src, cue, dur } = useSl(props);
  const photos = sl.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(sl.cue, 2, 8);
  const bigAt = cue(sl.bigCue, tAt + 6, tAt + 30);
  const smallAt = cue(sl.smallCue, bigAt + 10, bigAt + 50);
  const moveAt = smallAt + 14;
  const Tag: React.FC<{ at: number; label: string; price: string; bg: string; fg: string; x: number; struck?: boolean; big?: boolean }> = ({ at, label, price, bg, fg, x, struck, big }) => {
    if (frame < at) return null;
    const q = pop(frame, at, fps, 10);
    return (
      <div style={{ position: "absolute", left: x, top: big ? 780 : 800, width: big ? 520 : 440, height: big ? 220 : 180, transform: `scale(${q}) rotate(${big ? 3 : -4}deg)`, transformOrigin: "center" }}>
        <svg width="100%" height="100%" viewBox="0 0 440 180" preserveAspectRatio="none" style={{ position: "absolute", inset: 0 }}>
          <path d="M40 4 H432 Q436 4 436 8 V172 Q436 176 432 176 H40 L4 90 Z" fill={bg} stroke={NAVY} strokeWidth="6" />
          <circle cx="44" cy="90" r="12" fill={NAVY} />
        </svg>
        <div style={{ position: "absolute", left: 80, right: 16, top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, color: fg, textTransform: "uppercase" }}>
          <div style={{ fontSize: big ? 34 : 28 }}>{label}</div>
          <div style={{ fontSize: big ? 96 : 72, lineHeight: 1 }}>{price}</div>
        </div>
        {struck && frame >= smallAt && (
          <div style={{ position: "absolute", left: 40, top: "48%", height: 12, width: `${interpolate(frame, [smallAt, smallAt + 8], [0, 85], clamp)}%`, backgroundColor: RED, transform: "rotate(-8deg)", borderRadius: 6 }} />
        )}
      </div>
    );
  };
  const guess = sl.guess ?? [];
  return (
    <Radio sl={sl} moveAt={moveAt} punches={[tAt, bigAt, smallAt]} card={<PhotoCard photos={photos} ats={pAts} src={src} />}>
      <Title text={sl.title ?? ""} at={tAt} />
      <Tag at={bigAt} label={sl.bigLabel ?? ""} price={sl.bigPrice ?? ""} bg="#FFFFFF" fg={NAVY} x={30} struck />
      <Tag at={smallAt} label={sl.smallLabel ?? ""} price={sl.smallPrice ?? ""} bg={YEL} fg={NAVY} x={520} big />
      {guess.length > 0 && frame >= bigAt + 6 && frame < smallAt + 40 && (
        <div style={{ position: "absolute", left: 520, top: 820, display: "flex", flexDirection: "column", gap: 10, opacity: frame < smallAt ? 1 : 0 }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 38, color: YEL, textShadow: `0 4px 0 ${NAVY}` }}>GUESS KARO:</div>
          <div style={{ display: "flex", gap: 12 }}>
            {guess.map((g, i) => <div key={g} style={{ padding: "8px 20px", borderRadius: 30, backgroundColor: "#FFFFFF", border: `4px solid ${NAVY}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: NAVY, transform: `scale(${pop(frame, bigAt + 8 + i * 4, fps, 9)}) rotate(${Math.sin(frame / 4 + i) * 4}deg)` }}>{g}</div>)}
          </div>
        </div>
      )}
      {sl.stamp && frame >= smallAt + 30 && frame < dur - 50 && (
        <div style={{ position: "absolute", left: 600, top: 740, padding: "6px 18px", borderRadius: 10, backgroundColor: MINT, border: `4px solid ${NAVY}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 34, color: NAVY, transform: `rotate(-6deg) scale(${pop(frame, smallAt + 30, fps, 8)})` }}>{sl.stamp}</div>
      )}
    </Radio>
  );
};

const Bars: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, sl, src, cue, dur } = useSl(props);
  const photos = sl.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(sl.cue, 2, 8);
  const gAt = cue(sl.barCue, tAt + 10, tAt + 30);
  const end = Math.min(dur - 70, gAt + 70);
  const k = interpolate(frame, [gAt, end], [0, 1], { ...clamp, easing: (t) => t * t * (3 - 2 * t) });
  const y0 = sl.year0 ?? 1969;
  const y1 = sl.year1 ?? 1985;
  const yr = Math.round(y0 + (y1 - y0) * k);
  const a = 0.15 + 0.85 * k; // underdog bar
  const b = 0.8 - 0.1 * k; // giant bar
  const chips = sl.chips ?? [];
  const ats = seq(chips, cue, end + 10, 26);
  const crown = frame >= end;
  return (
    <Radio sl={sl} moveAt={end - 10} punches={[tAt, gAt, end, ...ats]} card={<PhotoCard photos={photos} ats={pAts} src={src} />}>
      <Title text={sl.title ?? ""} at={tAt} />
      {frame >= gAt - 4 && (
        <div style={{ position: "absolute", left: 40, top: 790, width: 840, display: "flex", flexDirection: "column", gap: 12 }}>
          {[{ l: sl.barA ?? "NIRMA", v: a, c: YEL }, { l: sl.barB ?? "BADI COMPANY", v: b, c: "#B0B8C8" }].map((r, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 210, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32, color: "#FFFFFF", textTransform: "uppercase" }}>{r.l}</div>
              <div style={{ height: 56, width: r.v * 560, borderRadius: 12, backgroundColor: r.c, border: `4px solid ${NAVY}`, boxShadow: i === 0 && crown ? `0 0 24px ${YEL}` : undefined }} />
              {i === 0 && crown && <div style={{ padding: "4px 14px", borderRadius: 10, backgroundColor: RED, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 34, color: "#FFFFFF", transform: `scale(${pop(frame, end, fps, 8)}) rotate(-6deg)` }}>NO. 1</div>}
            </div>
          ))}
        </div>
      )}
      {frame >= gAt - 4 && <div style={{ position: "absolute", left: 880, top: 790, width: 160, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 64, color: YEL, textShadow: `0 5px 0 ${NAVY}` }}>{yr}</div>}
      {chips.map((c, i) => <Chip key={i} text={c.text} at={ats[i]} x={40} y={940} bg={i ? MINT : "#FFFFFF"} size={36} tilt={-1.5} />)}
    </Radio>
  );
};

const Poll: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, sl, src, cue, dur } = useSl(props);
  const photos = sl.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const opts = sl.options ?? [];
  const ats = seq(opts, cue, 30, 40);
  const cAt = cue(sl.endCue, (ats[ats.length - 1] ?? 30) + 10, dur - 50);
  return (
    <Radio sl={sl} moveAt={cAt} punches={[...ats, cAt]} card={
      <>
        <PhotoCard photos={photos} ats={pAts} src={src} />
        <div style={{ position: "absolute", inset: 0, backgroundColor: "#062B5CAA", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: YEL, letterSpacing: 4 }}>AAPKI CHAAL</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 84, color: "#FFFFFF", textTransform: "uppercase", textAlign: "center", padding: "0 40px", lineHeight: 1.02, transform: `scale(${pop(frame, 4, fps, 10)})` }}>
            <EmphasisText text={sl.question ?? ""} emphasisColor={YEL} />
          </div>
        </div>
      </>
    }>
      {opts.map((o, i) => {
        if (frame < ats[i]) return null;
        const c = i ? PINK : YEL;
        return (
          <div key={i} style={{ position: "absolute", left: 40, top: 700 + i * 150, width: 1000, height: 130, borderRadius: 24, backgroundColor: c, border: `5px solid ${NAVY}`, boxShadow: `8px 8px 0 ${NAVY}`, display: "flex", alignItems: "center", gap: 24, padding: "0 28px", transform: `translateX(${(1 - pop(frame, ats[i], fps, 10)) * (i ? 600 : -600)}px)` }}>
            <div style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: NAVY, color: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 52, display: "flex", alignItems: "center", justifyContent: "center" }}>{"AB"[i]}</div>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 44, color: NAVY, textTransform: "uppercase" }}>{o.text}</div>
          </div>
        );
      })}
      <Chip text="Comment: *A ya B?*" at={cAt} x={560} y={985} bg={MINT} size={36} tilt={3} />
    </Radio>
  );
};

const Heart: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, sl, src, cue, dur } = useSl(props);
  const photos = sl.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(sl.cue, 2, 8);
  const nAt = cue(sl.nameCue, tAt + 6, tAt + 40);
  const stampAt = cue(sl.stampCue, nAt + 10, dur - 60);
  return (
    <Radio sl={sl} moveAt={stampAt} punches={[tAt, nAt, stampAt, ...pAts.slice(1)]} card={<PhotoCard photos={photos} ats={pAts} src={src} />}>
      <Title text={sl.title ?? ""} at={tAt} />
      {sl.frameName && frame >= nAt && (
        <div style={{ position: "absolute", left: 40, top: 800, padding: 12, borderRadius: 12, background: "linear-gradient(135deg, #F7D774, #B8860B)", boxShadow: "0 12px 24px #00000088", transform: `scale(${pop(frame, nAt, fps, 10)}) rotate(-2deg)` }}>
          <div style={{ padding: "18px 34px", borderRadius: 6, backgroundColor: "#FFF8E7", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 64, color: NAVY, letterSpacing: 2 }}>{sl.frameName}</div>
        </div>
      )}
      {sl.stamp && frame >= stampAt && (
        <div style={{ position: "absolute", left: 470, top: 830, padding: "12px 24px", border: `6px solid ${RED}`, borderRadius: 12, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 46, color: RED, backgroundColor: "#FFFFFFEE", transform: `rotate(-7deg) scale(${interpolate(frame - stampAt, [0, 6], [2.2, 1], clamp)})` }}>{sl.stamp}</div>
      )}
    </Radio>
  );
};

const Lesson: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, sl, src, cue, dur } = useSl(props);
  const photos = sl.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const pts = sl.points ?? [];
  const ats = seq(pts, cue, 16, 34);
  const assetAt = cue(sl.assetCue, (ats[ats.length - 1] ?? 20) + 8, dur - 50);
  return (
    <Radio sl={sl} finale={frame >= 30} moveAt={6} punches={[30, ...ats, assetAt]} card={
      <>
        <PhotoCard photos={photos} ats={pAts} src={src} />
        {frame < 40 && (
          <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle, ${MINT}, ${NAVY})`, display: "flex", alignItems: "center", justifyContent: "center", opacity: interpolate(frame, [28, 40], [1, 0], clamp) }}>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 120, color: "#FFFFFF", textShadow: `0 8px 0 ${NAVY}`, transform: `scale(${pop(frame, 4, fps, 10)})` }}>FOUNDER <span style={{ color: YEL }}>TRICK</span></div>
          </div>
        )}
      </>
    }>
      <div style={{ position: "absolute", left: 40, top: 700, width: 1000, display: "flex", flexDirection: "column", gap: 14 }}>
        {pts.map((p, i) => frame >= ats[i] && (
          <div key={i} style={{ padding: "14px 24px", borderRadius: 14, backgroundColor: "#FFFFFF", border: `4px solid ${NAVY}`, boxShadow: `6px 6px 0 ${NAVY}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 44, color: NAVY, textTransform: "uppercase", transform: `translateX(${(1 - pop(frame, ats[i], fps, 10)) * -500}px)` }}>
            <EmphasisText text={p.text} emphasisColor={RED} />
          </div>
        ))}
      </div>
      {frame >= assetAt && (
        <div style={{ position: "absolute", left: 40, top: 920, padding: "10px 22px", borderRadius: 14, backgroundColor: YEL, border: `4px solid ${NAVY}`, fontFamily: theme.headlineFont, fontWeight: 900, color: NAVY, transform: `scale(${pop(frame, assetAt, fps, 9)}) rotate(-1.5deg)`, transformOrigin: "left" }}>
          <div style={{ fontSize: 24 }}>BRAND ASSET: {sl.assetType?.toUpperCase()}</div>
          <div style={{ fontSize: 40, textTransform: "uppercase" }}>{sl.assetName}</div>
        </div>
      )}
      <Burst at={assetAt} x={540} y={980} n={30} />
    </Radio>
  );
};

const Inner: React.FC<SceneProps> = (props) => {
  const mode = props.scene.cs?.mode ?? "hook";
  const M = { hook: Hook, photos: PhotosMode, price: Price, bars: Bars, poll: Poll, tag: Poll, heart: Heart, lesson: Lesson }[mode];
  return <M {...props} />;
};


export const CassetteScene: React.FC<SceneProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const cs = props.scene.cs as CsStep;
  const words = props.words as Word[] | undefined;
  const girlAt = cs.girl ? cueAfter(cs.girl.cue, words, fps, 0, 20) : -1;
  const jingle = cs.jingle;
  const jFrom = jingle ? (jingle.at === "end" ? Math.max(0, durationInFrames - Math.round((jingle.len ?? 3.2) * fps) - 6) : jingle.at === "cue" ? cueAfter(jingle.cue, words, fps, 0, 0) : 0) : 0;
  return (
    <AbsoluteFill>
      <Inner {...props} />
      {cs.girl && girlAt >= 0 && (
        <div style={{ position: "absolute", left: cs.girl.x, top: cs.girl.y, zIndex: 6 }}>
          <Girl at={girlAt} size={cs.girl.size ?? 330} />
        </div>
      )}
      {jingle && (
        <Sequence from={jFrom}>
          <Audio
            src={staticFile(assetSrc(jingle.asset, props.projectPath))}
            trimBefore={Math.round((jingle.startAt ?? 0) * fps)}
            volume={(f) => (jingle.volume ?? 0.6) * interpolate(f, [0, 8], [0, 1], clamp) * interpolate(jFrom + f, [durationInFrames - 14, durationInFrames - 1], [1, 0], clamp)}
          />
        </Sequence>
      )}
      {jingle && frame >= jFrom && frame < jFrom + 90 && jingle.at === "end" && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", zIndex: 7, pointerEvents: "none" }}>
          <div style={{ display: "flex", gap: 30, transform: `scale(${pop(frame, jFrom, fps, 9)})` }}>
            {[0, 1, 2].map((i) => <div key={i} style={{ transform: `translateY(${Math.sin((frame - jFrom) / 4 + i) * 20}px) rotate(${(i - 1) * 12}deg)` }}><Note size={130} color={[YEL, PINK, MINT][i]} double={i === 1} /></div>)}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
