// "ep" scenes: the reel is a binge-watch series app, "AEM PLAY". Each scene is an episode: a player with
// scrub bar and EP badge (real photos, whole, via FullImg), the episode title + tag chips below, and an episode
// rail where watched episodes fill red and the last card, FINALE = TRICK, stays locked until the lesson.
// Retention: "AGLA EPISODE" autoplay card with a countdown ring in the last 50 frames of each episode,
// EPISODE n title slam at the start, colour burst, camera punches on cue words. Modes:
//   hook    title card ZOOZOO! word-slam, YE NAAM YAAD HAI?, logo, promise
//   photos  title + photos in the player + chips
//   reveal  title + a CARTOON → ASLI INSAAN strike card + chips
//   grid    title + a grid of N ad tiles filling with a counter
//   poll    choose-your-option A/B buttons with a timer bar
//   heart   photos + stamp
//   lesson  FINALE unlocked: points + brand asset
// Copyrighted characters are never drawn. No emojis, no sound effects.
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { FullImg } from "../../components/FullImg";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { EpStep, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const RED = "#E60000";
const BG = "#0A0A10";
const MINT = "#32CEAD";
const YEL = "#FFD400";
const PARTY = [RED, "#FFFFFF", "#7C4DFF", MINT, YEL, "#FF2E88"];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const PX = 40;
const PY = 140;
const PW = 1000;
const PH = 700;

const useEp = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const ep = props.scene.ep as EpStep;
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const words = props.words as Word[] | undefined;
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  return { frame, fps, dur: durationInFrames, theme, ep, src, cue, logo: props.scene.logo };
};

const seq = (items: { cue?: string }[] | undefined, cue: (c: string | undefined, a: number, f: number) => number, first = 6, gap = 30) => {
  const ats: number[] = [];
  (items ?? []).forEach((it, i) => ats.push(Math.max(i ? ats[i - 1] + 4 : first, cue(it.cue, i ? ats[i - 1] : 0, i ? ats[i - 1] + gap : first + 4))));
  return ats;
};

const Burst: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame > 26) return null;
  const k = interpolate(frame, [0, 26], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 8 }}>
      {Array.from({ length: 36 }, (_, i) => {
        const ang = random(`ea${i}`) * Math.PI * 2;
        const v = 500 + random(`ev${i}`) * 700;
        const x = 540 + Math.cos(ang) * v * k;
        const y = 420 + Math.sin(ang) * v * k + 900 * k * k;
        const c = PARTY[i % PARTY.length];
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 24 + (i % 3) * 8, height: 12, backgroundColor: c, opacity: 1 - k * 0.7, transform: `rotate(${frame * (12 + i) + i * 30}deg)` }} />;
      })}
    </div>
  );
};

const Lock: React.FC<{ size: number; color?: string }> = ({ size, color = "#FFFFFF" }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <path d="M12 18 V12 A8 8 0 0 1 28 12 V18" fill="none" stroke={color} strokeWidth="4" />
    <rect x="8" y="18" width="24" height="18" rx="4" fill={color} />
  </svg>
);

// the app frame: top bar, player, info area, episode rail
const App: React.FC<{ ep: EpStep; player: React.ReactNode; children?: React.ReactNode; punches?: number[]; finale?: boolean; likeAt?: number }> = ({ ep, player, children, punches = [], finale, likeAt }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const theme = useTheme();
  const acc = ep.accent ?? RED;
  const n = ep.n ?? 1;
  const total = ep.total ?? 7;
  const prog = frame / durationInFrames;
  const punch = punches.reduce((m, p) => Math.max(m, frame >= p ? interpolate(frame - p, [0, 3, 14], [0, 1, 0], clamp) : 0), 0);
  const push = interpolate(frame, [0, 14], [1.05, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) }) + punch * 0.06;
  const slam = frame < 18;
  // swipe in from the right, zoom out through the player at the end
  const inK = interpolate(frame, [0, 10], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  const outK = interpolate(frame, [durationInFrames - 9, durationInFrames - 1], [0, 1], { ...clamp, easing: (t) => t * t });
  const enterX = (1 - inK) * 1080;
  const skew = (1 - inK) * -10;
  const exitZ = 1 + outK * 0.9;
  const nextAt = durationInFrames - 50;
  const sec = (f: number) => `0:${String(Math.floor(f / fps)).padStart(2, "0")}`;
  const titles = ep.rail ?? [];
  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      {/* glow blobs */}
      <div style={{ position: "absolute", left: -200 + Math.sin(frame / 30) * 60, top: 300, width: 700, height: 700, borderRadius: 350, background: `radial-gradient(circle, ${acc}55, transparent 70%)` }} />
      <div style={{ position: "absolute", right: -240 + Math.cos(frame / 34) * 60, top: 900, width: 760, height: 760, borderRadius: 380, background: "radial-gradient(circle, #7C4DFF44, transparent 70%)" }} />
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${enterX}px) skewX(${skew}deg) scale(${push * exitZ})`, transformOrigin: "540px 490px", filter: outK > 0 ? `blur(${outK * 8}px)` : undefined }}>
        {/* top bar */}
        <div style={{ position: "absolute", left: 40, right: 40, top: 40, height: 70, display: "flex", alignItems: "center", gap: 26 }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 46, color: "#FFFFFF", letterSpacing: 1 }}>AEM<span style={{ color: RED }}>PLAY</span></div>
          {["Home", "Series", "Trick"].map((t, i) => (
            <div key={t} style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 28, color: i === 1 ? "#FFFFFF" : "#8A8A99", borderBottom: i === 1 ? `4px solid ${RED}` : "none", paddingBottom: 4 }}>{t}</div>
          ))}
          <div style={{ flex: 1 }} />
          <div style={{ width: 54, height: 54, borderRadius: 12, background: `linear-gradient(135deg, ${RED}, #7C4DFF)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 26, color: "#FFFFFF" }}>F</div>
        </div>
        {/* player */}
        <div style={{ position: "absolute", left: PX - 6, top: PY - 6, width: PW + 12, height: PH + 12, borderRadius: 28, background: `linear-gradient(${frame * 3}deg, ${acc}, #7C4DFF, ${MINT}, ${acc})`, boxShadow: `0 0 50px ${acc}66` }} />
        <div style={{ position: "absolute", left: PX, top: PY, width: PW, height: PH, borderRadius: 22, overflow: "hidden", backgroundColor: "#000" }}>
          {player}
          {/* chrome */}
          <div style={{ position: "absolute", left: 20, top: 20, padding: "6px 16px", borderRadius: 8, backgroundColor: RED, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: "#FFFFFF" }}>{finale ? "FINALE" : `EP ${n}`}</div>
          <div style={{ position: "absolute", right: 20, top: 20, padding: "4px 12px", borderRadius: 6, border: "3px solid #FFFFFFCC", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 22, color: "#FFFFFF" }}>HD</div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 90, background: "linear-gradient(180deg, transparent, #000000CC)" }} />
          <div style={{ position: "absolute", left: 24, bottom: 22, width: 0, height: 0, borderTop: "14px solid transparent", borderBottom: "14px solid transparent", borderLeft: "22px solid #FFFFFF" }} />
          <div style={{ position: "absolute", left: 70, right: 160, bottom: 34, height: 8, borderRadius: 4, backgroundColor: "#FFFFFF44" }}>
            <div style={{ width: `${prog * 100}%`, height: "100%", borderRadius: 4, backgroundColor: RED }} />
            <div style={{ position: "absolute", left: `calc(${prog * 100}% - 10px)`, top: -6, width: 20, height: 20, borderRadius: 10, backgroundColor: RED }} />
          </div>
          <div style={{ position: "absolute", right: 24, bottom: 24, fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 24, color: "#FFFFFF" }}>{sec(frame)} / {sec(durationInFrames)}</div>
          {/* autoplay next card */}
          {ep.next && frame >= nextAt && (
            <div style={{ position: "absolute", right: 24, bottom: 80, width: 440, padding: "16px 20px", borderRadius: 16, backgroundColor: "#111118EE", border: `3px solid ${YEL}`, display: "flex", alignItems: "center", gap: 18, transform: `translateX(${(1 - pop(frame, nextAt, fps, 11)) * 500}px)` }}>
              <svg width="76" height="76" viewBox="0 0 76 76">
                <circle cx="38" cy="38" r="32" fill="none" stroke="#FFFFFF33" strokeWidth="7" />
                <circle cx="38" cy="38" r="32" fill="none" stroke={YEL} strokeWidth="7" strokeDasharray={201} strokeDashoffset={201 * (1 - (frame - nextAt) / 50)} transform="rotate(-90 38 38)" />
                <text x="38" y="49" textAnchor="middle" fontSize="32" fontWeight="900" fill="#FFFFFF" fontFamily="sans-serif">{Math.max(1, Math.ceil((durationInFrames - frame) / 15))}</text>
              </svg>
              <div>
                <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 22, letterSpacing: 2, color: YEL }}>AGLA EPISODE</div>
                <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 34, lineHeight: 1.05, color: "#FFFFFF", textTransform: "uppercase" }}><EmphasisText text={ep.next} emphasisColor={YEL} /></div>
              </div>
            </div>
          )}
          {/* EPISODE n title slam */}
          {slam && (
            <div style={{ position: "absolute", inset: 0, backgroundColor: frame < 10 ? RED : "transparent", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: interpolate(frame, [10, 18], [1, 0], clamp) }}>
              <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 32, letterSpacing: 8, color: "#FFFFFFCC" }}>ZOOZOO KI KAHANI</div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 130, lineHeight: 1, color: "#FFFFFF", transform: `scale(${interpolate(frame, [0, 8], [1.6, 1], clamp)})` }}>{finale ? "FINALE" : `EPISODE ${n}`}</div>
            </div>
          )}
        </div>
        {children}
        {/* episode rail */}
        <div style={{ position: "absolute", left: 40, top: 1292, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 26, letterSpacing: 3, color: "#8A8A99" }}>SEASON 1 · {total} EPISODES</div>
        <div style={{ position: "absolute", left: 40, top: 1334, width: 1000, display: "flex", gap: 12 }}>
          {Array.from({ length: total }, (_, i) => {
            const k = i + 1;
            const isFin = k === total;
            const cur = k === n || (finale && isFin);
            const done = k < n;
            const locked = isFin && !finale;
            const fill = done ? 1 : cur ? prog : 0;
            const c = PARTY[(i * 2 + 2) % PARTY.length];
            return (
              <div key={i} style={{ flex: 1, height: 170, borderRadius: 14, overflow: "hidden", position: "relative", background: locked ? "linear-gradient(160deg, #2A2A35, #15151C)" : `linear-gradient(160deg, ${c}, ${c === "#FFFFFF" ? "#9A9AB0" : "#15151C"})`, border: cur ? `4px solid ${YEL}` : "4px solid transparent", transform: cur ? `translateY(${-10 - Math.sin(frame / 6) * 3}px)` : "none", boxShadow: cur ? `0 0 26px ${YEL}88` : "none" }}>
                <div style={{ position: "absolute", left: 10, top: 8, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: isFin ? 24 : 30, color: c === "#FFFFFF" && !locked ? BG : "#FFFFFF" }}>{isFin ? "FINALE" : `EP${k}`}</div>
                {locked && <div style={{ position: "absolute", left: 0, right: 0, top: 50, display: "flex", justifyContent: "center" }}><Lock size={50} color={YEL} /></div>}
                {isFin && <div style={{ position: "absolute", left: 8, right: 8, bottom: 22, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 22, color: YEL, textAlign: "center" }}>TRICK</div>}
                {!isFin && titles[i] && <div style={{ position: "absolute", left: 8, right: 8, bottom: 20, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 17, lineHeight: 1.1, color: c === "#FFFFFF" ? BG : "#FFFFFFDD", textTransform: "uppercase" }}>{titles[i]}</div>}
                <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 8, backgroundColor: "#FFFFFF33" }}>
                  <div style={{ width: `${fill * 100}%`, height: "100%", backgroundColor: RED }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {/* like button */}
      <div style={{ position: "absolute", left: 950, top: 330, width: 80, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, transform: `translateX(${enterX}px)` }}>
        {(() => {
          const liked = likeAt !== undefined && frame >= likeAt;
          const q = liked ? pop(frame, likeAt!, fps, 7) : 1;
          return (
            <div style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: "#000000AA", border: "3px solid #FFFFFF55", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${liked ? 0.8 + q * 0.35 : 1})` }}>
              <svg width="46" height="46" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill={liked ? RED : "none"} stroke="#FFFFFF" strokeWidth="2" /></svg>
            </div>
          );
        })()}
        <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 18, color: "#FFFFFF" }}>LIKE</div>
      </div>
      {likeAt !== undefined && frame >= likeAt && frame < likeAt + 45 && Array.from({ length: 9 }, (_, i) => {
        const t = (frame - likeAt) / 45;
        const c = [RED, "#FF2E88", YEL, MINT, "#7C4DFF"][i % 5];
        const x = 990 + Math.sin(t * 8 + i) * 30 - i * 6;
        const y = 360 - t * (380 + i * 30);
        return (
          <svg key={i} width="44" height="44" viewBox="0 0 24 24" style={{ position: "absolute", left: x - 22, top: y, opacity: 1 - t, transform: `scale(${0.6 + (i % 3) * 0.3}) rotate(${(i - 4) * 8}deg)` }}>
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill={c} />
          </svg>
        );
      })}
      <Burst />
      {outK > 0 && <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 30%, #FFFFFF, ${RED})`, opacity: outK * 0.85 }} />}
      {/* caption strip */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, bottom: 0, background: "linear-gradient(180deg, #14141C, #07070B)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, height: 14, display: "flex" }}>
        {PARTY.map((c, i) => <div key={i} style={{ flex: 1, backgroundColor: PARTY[(i + Math.floor(frame / 10)) % PARTY.length] }} />)}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 14, display: "flex" }}>
        <div style={{ flex: 1, backgroundColor: "#6A1B9A" }} />
        <div style={{ flex: 1, backgroundColor: "#E53935" }} />
        <div style={{ flex: 1, background: `linear-gradient(90deg, #1A88D9, ${MINT})` }} />
      </div>
    </AbsoluteFill>
  );
};

// episode title under the player
const Title: React.FC<{ text: string; at: number }> = ({ text, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  const q = pop(frame, at, fps, 12);
  return (
    <div style={{ position: "absolute", left: 40, top: 880, width: 1000, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 80, lineHeight: 1.02, color: "#FFFFFF", textTransform: "uppercase", opacity: Math.min(1, q * 2), transform: `translateY(${(1 - q) * 40}px)` }}>
      <EmphasisText text={text} emphasisColor={RED} />
    </div>
  );
};

const Chip: React.FC<{ text: string; at: number; x: number; y: number; bg?: string; fg?: string; size?: number; tilt?: number }> = ({ text, at, x, y, bg = "#FFFFFF", fg = BG, size = 46, tilt = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, padding: "12px 26px", borderRadius: 40, backgroundColor: bg, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, color: fg, textTransform: "uppercase", whiteSpace: "nowrap", boxShadow: "0 10px 22px #00000088", transform: `rotate(${tilt}deg) scale(${pop(frame, at, fps, 10)})`, transformOrigin: "left" }}>
      <EmphasisText text={text} emphasisColor={fg === BG ? RED : YEL} />
    </div>
  );
};

// photos in the player with a red flash cut on each change
const Photos: React.FC<{ photos: { asset: string; label?: string }[]; ats: number[]; src: (a?: string | null) => string | undefined }> = ({ photos, ats, src }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  const idx = Math.max(0, ats.filter((a) => frame >= a).length - 1);
  const p = photos[idx];
  const a = ats[idx] ?? 0;
  if (!p) return null;
  const k = idx > 0 ? interpolate(frame - a, [0, 10], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) }) : 1;
  const prev = idx > 0 && k < 1 ? photos[idx - 1] : undefined;
  return (
    <>
      {prev && (
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${-k * 100}%) scale(${1 - k * 0.1})`, opacity: 1 - k * 0.4 }}>
          <FullImg src={src(prev.asset)!} from={ats[idx - 1] ?? 0} />
        </div>
      )}
      <div key={idx} style={{ position: "absolute", inset: 0, transform: `translateX(${(1 - k) * 100}%)`, boxShadow: k < 1 ? `-20px 0 40px ${RED}` : undefined }}>
        <FullImg src={src(p.asset)!} from={a} />
        {p.label && <div style={{ position: "absolute", left: 20, top: 74, padding: "6px 16px", borderRadius: 8, backgroundColor: YEL, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: BG, textTransform: "uppercase", transform: `scale(${interpolate(frame, [a + 8, a + 16], [0, 1], clamp)})`, transformOrigin: "left" }}>{p.label}</div>}
      </div>
      {prev && <div style={{ position: "absolute", top: 0, bottom: 0, left: `${(1 - k) * 100}%`, width: 14, marginLeft: -7, backgroundColor: YEL, boxShadow: `0 0 24px ${YEL}` }} />}
    </>
  );
};

const WordSlam: React.FC<{ text: string; from: number; gap?: number; size: number }> = ({ text, from, gap = 5, size }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 24px", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1, textTransform: "uppercase", color: "#FFFFFF" }}>
      {text.split(" ").map((w, i) => {
        const a = from + i * gap;
        if (frame < a) return <span key={i} style={{ opacity: 0 }}>{w}</span>;
        const k = interpolate(frame, [a, a + 6], [0, 1], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
        return <span key={i} style={{ display: "inline-block", transform: `scale(${2.4 - 1.4 * k}) rotate(${(1 - k) * (i % 2 ? 8 : -8)}deg)`, textShadow: "0 8px 0 #00000055" }}>{w}</span>;
      })}
    </div>
  );
};

// ── modes ──
const Hook: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ep, src, cue, dur, logo } = useEp(props);
  const yaadAt = cue("ye", 14, 50);
  const descAt = cue(ep.cue ?? "ande", yaadAt + 10, yaadAt + 40);
  const realAt = cue(ep.cue2 ?? "asli", descAt + 10, dur - 60);
  const promAt = cue(ep.endCue ?? "trick", yaadAt + 6, dur - 40);
  return (
    <App ep={ep} likeAt={realAt} punches={[yaadAt, promAt, realAt, descAt]} player={
      <>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 45%, #FF3B3B, ${RED} 45%, #7A0000)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        {Array.from({ length: 14 }, (_, i) => (
          <div key={i} style={{ position: "absolute", left: "50%", top: "50%", width: 1400, height: 50, marginLeft: -700, marginTop: -25, background: "linear-gradient(90deg, transparent, #FFFFFF18, transparent)", transform: `rotate(${i * 13 + frame * 0.6}deg)` }} />
        ))}
        <WordSlam text={ep.line ?? ""} from={18} gap={6} size={170} />
      </div>
      {ep.photo && frame >= descAt && (
        <div style={{ position: "absolute", inset: 0 }}>
          <FullImg src={src(ep.photo)!} from={descAt} />
          {ep.photoLabel && <div style={{ position: "absolute", left: 20, top: 74, padding: "6px 16px", borderRadius: 8, backgroundColor: YEL, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: BG, textTransform: "uppercase" }}>{ep.photoLabel}</div>}
          <div style={{ position: "absolute", inset: 0, backgroundColor: "#FFFFFF", opacity: interpolate(frame - descAt, [0, 6], [0.9, 0], clamp) }} />
        </div>
      )}
      {frame >= realAt && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 270, display: "flex", justifyContent: "center" }}>
          <div style={{ padding: "10px 26px", borderRadius: 12, backgroundColor: RED, border: "4px solid #FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 52, color: "#FFFFFF", transform: `rotate(-3deg) scale(${pop(frame, realAt, fps, 9)})` }}>CARTOON NAHI, ASLI INSAAN!</div>
        </div>
      )}
      </>
    }>
      <Chip text="Ye naam yaad hai?" at={yaadAt} x={40} y={885} bg={YEL} size={50} tilt={-2} />
      {logo && frame >= yaadAt + 10 && (
        <div style={{ position: "absolute", left: 640, top: 880, width: 400, padding: "16px 22px", borderRadius: 18, backgroundColor: "#FFFFFF", transform: `scale(${pop(frame, yaadAt + 10, fps, 10)})` }}>
          <Img src={src(logo.asset)!} style={{ width: "100%" }} />
        </div>
      )}
      <Chip text="Ande jaise sar, *safed body*" at={descAt} x={40} y={1030} bg="#FFFFFF" size={50} />
      <Chip text="Finale = *aapki trick*" at={promAt} x={40} y={1160} bg={MINT} size={54} tilt={-2} />
    </App>
  );
};

const PhotosMode: React.FC<SceneProps> = (props) => {
  const { ep, src, cue } = useEp(props);
  const photos = ep.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(ep.cue, 2, 6);
  const chips = ep.chips ?? [];
  const ats = seq(chips, cue, tAt + 20, 24);
  return (
    <App ep={ep} likeAt={ats[ats.length - 1]} punches={[tAt, ...ats, ...pAts.slice(1)]} player={<Photos photos={photos} ats={pAts} src={src} />}>
      <Title text={ep.title ?? ""} at={tAt} />
      {chips.map((c, i) => <Chip key={i} text={c.text} at={ats[i]} x={40 + (i % 2) * 60} y={1070 + i * 100} bg={[RED, "#FFFFFF", "#7C4DFF"][i % 3]} fg={i % 3 === 1 ? BG : "#FFFFFF"} tilt={i % 2 ? 2 : -2} />)}
    </App>
  );
};

const Reveal: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ep, src, cue } = useEp(props);
  const photos = ep.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(ep.cue, 2, 6);
  const strikeAt = cue(ep.strikeCue, tAt + 10, tAt + 50);
  const chips = ep.chips ?? [];
  const ats = seq(chips, cue, strikeAt + 20, 24);
  const k = interpolate(frame, [strikeAt, strikeAt + 8], [0, 1], clamp);
  return (
    <App ep={ep} likeAt={strikeAt + 6} punches={[tAt, strikeAt, ...ats]} player={<Photos photos={photos} ats={pAts} src={src} />}>
      <Title text={ep.title ?? ""} at={tAt} />
      <div style={{ position: "absolute", left: 40, top: 990, display: "flex", gap: 24, alignItems: "center" }}>
        {frame >= tAt + 8 && (
          <div style={{ position: "relative", padding: "14px 30px", borderRadius: 14, backgroundColor: "#2A2A35", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 60, color: "#B0B0C0", transform: `scale(${pop(frame, tAt + 8, fps, 10)})` }}>
            {ep.from}
            <div style={{ position: "absolute", left: -10, top: "50%", height: 10, width: `calc(${k * 100}% + 20px)`, backgroundColor: RED, transform: "rotate(-6deg)" }} />
          </div>
        )}
        {frame >= strikeAt + 6 && (
          <div style={{ padding: "14px 30px", borderRadius: 14, backgroundColor: RED, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 64, color: "#FFFFFF", boxShadow: `0 0 34px ${RED}`, transform: `scale(${pop(frame, strikeAt + 6, fps, 8)}) rotate(2deg)` }}>{ep.to}</div>
        )}
      </div>
      {chips.map((c, i) => <Chip key={i} text={c.text} at={ats[i]} x={40 + i * 40} y={1092 + i * 80} bg={i % 2 ? "#7C4DFF" : "#FFFFFF"} fg={i % 2 ? "#FFFFFF" : BG} size={38} tilt={i % 2 ? 2 : -2} />)}
    </App>
  );
};

const Grid: React.FC<SceneProps> = (props) => {
  const { frame, theme, ep, src, cue, dur } = useEp(props);
  const photos = ep.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(ep.cue, 2, 6);
  const gAt = cue(ep.gridCue, tAt + 10, tAt + 30);
  const N = ep.count ?? 30;
  const shown = Math.floor(interpolate(frame, [gAt, Math.min(dur - 60, gAt + 70)], [0, N], clamp));
  const chips = ep.chips ?? [];
  const ats = seq(chips, cue, gAt + 30, 24);
  return (
    <App ep={ep} likeAt={Math.min(dur - 60, gAt + 70)} punches={[tAt, gAt, Math.min(dur - 60, gAt + 70), ...ats]} player={<Photos photos={photos} ats={pAts} src={src} />}>
      <Title text={ep.title ?? ""} at={tAt} />
      <div style={{ position: "absolute", left: 40, top: 990, width: 700, display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 8 }}>
        {Array.from({ length: N }, (_, i) => (
          <div key={i} style={{ height: 56, borderRadius: 8, backgroundColor: i < shown ? PARTY[i % PARTY.length] : "#1E1E28", transform: i === shown - 1 ? "scale(1.25)" : "none", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 18, color: i < shown && PARTY[i % PARTY.length] === "#FFFFFF" ? BG : "#FFFFFFAA" }}>{i < shown ? i + 1 : ""}</div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 770, top: 985, width: 270, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 130, lineHeight: 1, color: YEL, textShadow: `0 0 30px ${YEL}88` }}>
        {shown}<div style={{ fontSize: 32, color: "#FFFFFF" }}>{ep.countLabel}</div>
      </div>
      {frame >= tAt + 6 && frame < gAt + 50 && (
        <div style={{ position: "absolute", left: 40, top: 1196, display: "flex", alignItems: "center", gap: 16, opacity: interpolate(frame, [gAt + 40, gAt + 50], [1, 0], clamp) }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: YEL }}>GUESS KARO:</div>
          {["5?", "15?", "30?"].map((g, i) => (
            <div key={g} style={{ padding: "8px 22px", borderRadius: 30, backgroundColor: i === 2 && shown >= N ? MINT : "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: BG, transform: `scale(${pop(frame, tAt + 8 + i * 4, 30, 9)}) rotate(${Math.sin(frame / 4 + i) * 4}deg)` }}>{g}</div>
          ))}
        </div>
      )}
      {shown >= N && frame < gAt + 110 && (
        <div style={{ position: "absolute", left: 600, top: 1140, padding: "8px 22px", borderRadius: 12, backgroundColor: MINT, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: BG, transform: `rotate(-6deg) scale(${pop(frame, Math.min(dur - 60, gAt + 70), 30, 8)})` }}>30 = SAHI!</div>
      )}
      {chips.map((c, i) => <Chip key={i} text={c.text} at={Math.max(ats[i], gAt + 60)} x={40 + i * 60} y={1200} bg={RED} fg="#FFFFFF" size={46} tilt={-2} />)}
    </App>
  );
};

const Poll: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ep, src, cue, dur } = useEp(props);
  const photos = ep.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const opts = ep.options ?? [];
  const ats = opts.map((o, i) => cue(o.cue, 10, 30 + i * 20));
  const cAt = cue(ep.endCue, (ats[ats.length - 1] ?? 30) + 6, 100);
  const timer = interpolate(frame, [ats[0] ?? 10, dur - 10], [1, 0], clamp);
  return (
    <App ep={ep} likeAt={cAt} punches={[...ats, cAt]} player={
      <>
        <Photos photos={photos} ats={pAts} src={src} />
        <div style={{ position: "absolute", inset: 0, backgroundColor: "#000000AA", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
          <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 28, letterSpacing: 6, color: YEL }}>AAP CHUNO</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 84, color: "#FFFFFF", textTransform: "uppercase" }}><EmphasisText text={ep.question ?? ""} emphasisColor={RED} /></div>
          <div style={{ width: 600, height: 10, borderRadius: 5, backgroundColor: "#FFFFFF33" }}><div style={{ width: `${timer * 100}%`, height: "100%", borderRadius: 5, backgroundColor: YEL }} /></div>
        </div>
      </>
    }>
      {opts.map((o, i) => {
        if (frame < ats[i]) return null;
        const q = pop(frame, ats[i], fps, 10);
        const glow = frame >= cAt && Math.floor((frame - cAt) / 10) % 2 === i;
        return (
          <div key={i} style={{ position: "absolute", left: 40, top: 880 + i * 150, width: 1000, height: 136, borderRadius: 24, backgroundColor: i ? "#7C4DFF" : RED, border: `5px solid ${glow ? YEL : "#FFFFFF"}`, boxShadow: glow ? `0 0 40px ${YEL}` : "0 12px 26px #00000088", display: "flex", alignItems: "center", gap: 26, padding: "0 30px", transform: `translateX(${(1 - q) * (i ? 900 : -900)}px)` }}>
            <div style={{ width: 90, height: 90, borderRadius: 45, backgroundColor: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, color: i ? "#7C4DFF" : RED }}>{i ? "B" : "A"}</div>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 52, lineHeight: 1.02, color: "#FFFFFF", textTransform: "uppercase" }}>{o.text}</div>
          </div>
        );
      })}
      <Chip text="Comment: *A ya B?*" at={cAt} x={300} y={1186} bg={MINT} fg={BG} size={50} />
    </App>
  );
};

const Heart: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ep, src, cue } = useEp(props);
  const photos = ep.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(ep.cue, 2, 6);
  const stampAt = cue(ep.stampCue, tAt + 20, 150);
  return (
    <App ep={ep} likeAt={stampAt} punches={[tAt, stampAt, ...pAts.slice(1)]} player={<Photos photos={photos} ats={pAts} src={src} />}>
      <Title text={ep.title ?? ""} at={tAt} />
      {ep.stamp && frame >= stampAt && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1090, display: "flex", justifyContent: "center" }}>
          <div style={{ padding: "14px 36px", border: `10px solid ${YEL}`, color: BG, backgroundColor: YEL, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 80, transform: `rotate(-5deg) scale(${interpolate(pop(frame, stampAt, fps, 8), [0, 1], [2, 1])})`, whiteSpace: "nowrap", boxShadow: `0 0 40px ${YEL}88` }}>{ep.stamp}</div>
        </div>
      )}
    </App>
  );
};

const Lesson: React.FC<SceneProps> = (props) => {
  const { frame, fps, dur, theme, ep, cue } = useEp(props);
  const pts = ep.points ?? [];
  const ats = seq(pts, cue, 12, 30);
  const assetAt = cue(ep.assetCue, ats[ats.length - 1] ?? 20, dur - 40);
  const unlock = interpolate(frame, [18, 30], [0, 1], clamp);
  return (
    <App ep={ep} finale likeAt={assetAt} punches={[20, ...ats, assetAt]} player={
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 40%, #2BD9A8, #0A7F66 50%, #053D31)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        {Array.from({ length: 16 }, (_, i) => <div key={i} style={{ position: "absolute", left: "50%", top: "45%", width: 1400, height: 40, marginLeft: -700, background: "linear-gradient(90deg, transparent, #FFFFFF22, transparent)", transform: `rotate(${i * 11.25 + frame * 0.8}deg)` }} />)}
        <div style={{ transform: `translateY(${-unlock * 30}px) rotate(${unlock * -20}deg)`, opacity: 1 - unlock }}><Lock size={150} color={YEL} /></div>
        <div style={{ position: "absolute", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 130, color: "#FFFFFF", textShadow: "0 8px 0 #00000055", transform: `scale(${unlock})` }}>FOUNDER <span style={{ color: YEL }}>TRICK</span></div>
      </div>
    }>
      <div style={{ position: "absolute", left: 40, top: 880, width: 1000, display: "flex", flexDirection: "column", gap: 16 }}>
        {pts.map((p, i) => {
          const q = pop(frame, ats[i], fps, 12);
          return (
            <div key={i} style={{ padding: "16px 26px", borderRadius: 18, backgroundColor: "#FFFFFF", borderLeft: `16px solid ${[RED, "#7C4DFF", MINT][i % 3]}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 52, lineHeight: 1.05, color: BG, textTransform: "uppercase", opacity: frame >= ats[i] ? Math.min(1, q * 2) : 0, transform: `translateX(${(1 - q) * -300}px)` }}>
              <EmphasisText text={p.text} emphasisColor={RED} />
            </div>
          );
        })}
      </div>
      {ep.assetName && frame >= assetAt && (
        <div style={{ position: "absolute", left: 40, top: 1110, width: 1000, padding: "18px 28px", borderRadius: 20, backgroundColor: RED, border: `5px solid ${YEL}`, boxShadow: `0 0 36px ${RED}`, transform: `scale(${pop(frame, assetAt, fps, 10)})` }}>
          <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 26, letterSpacing: 4, color: YEL }}>BRAND ASSET: {(ep.assetType ?? "").toUpperCase()}</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, lineHeight: 1.05, color: "#FFFFFF", textTransform: "uppercase" }}>{ep.assetName}</div>
        </div>
      )}
    </App>
  );
};

export const SeriesScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.ep?.mode ?? "hook";
  const M = { hook: Hook, photos: PhotosMode, reveal: Reveal, grid: Grid, poll: Poll, tag: Poll, heart: Heart, lesson: Lesson }[mode];
  return <M {...props} />;
};
