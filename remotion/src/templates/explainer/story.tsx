// "st" scenes: the reel is a run of phone stories, "AEM STORIES". Each scene is one story: segmented progress bars at
// the top (the countdown; the last segment = TRICK, locked till the lesson), a bold animated gradient background with
// drifting blobs and waves, a whole photo in a tilted white card (FullImg), big stickers. Our own generic story design,
// not any app's year-end artwork. Retention: 3D cube turn between stories, word-slam hook, tap-hand + "AGLI STORY"
// teaser in the last 50 frames, poll sticker with live percentages, count-up stats, confetti, camera punches. Modes:
//   hook    word-slam line, question sticker, photo card, logo, promise
//   photos  title + photo card(s) + chips + a year sticker
//   card    a generic "AAPKA SAAL" recap card (top-3 bars, minutes counter, pulsing share button)
//   stats   big count-ups with labels + a photo
//   poll    a poll sticker with two options and live percentages
//   heart   photo card + quote card + stamp
//   lesson  points + brand asset; the TRICK segment unlocks
// No emojis, no sound effects.
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { FullImg } from "../../components/FullImg";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { StStep, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const GREEN = "#1DB954";
const INK = "#121212";
const YEL = "#FFD400";
const PINK = "#FF2E88";
const PURP = "#7C4DFF";
const MINT = "#32CEAD";
const ORANGE = "#FF7A00";
const PARTY = [GREEN, YEL, PINK, PURP, MINT, "#FFFFFF"];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

const useSt = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const st = props.scene.st as StStep;
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const words = props.words as Word[] | undefined;
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  return { frame, fps, dur: durationInFrames, theme, st, src, cue, logo: props.scene.logo };
};

const seq = (items: { cue?: string }[] | undefined, cue: (c: string | undefined, a: number, f: number) => number, first = 6, gap = 30) => {
  const ats: number[] = [];
  (items ?? []).forEach((it, i) => ats.push(Math.max(i ? ats[i - 1] + 4 : first, cue(it.cue, i ? ats[i - 1] : 0, i ? ats[i - 1] + gap : first + 4))));
  return ats;
};

const Burst: React.FC<{ at?: number; x?: number; y?: number; n?: number }> = ({ at = 0, x = 540, y = 600, n = 40 }) => {
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < 0 || f > 28) return null;
  const k = interpolate(f, [0, 28], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 8 }}>
      {Array.from({ length: n }, (_, i) => {
        const ang = random(`ta${i}${at}`) * Math.PI * 2;
        const v = 350 + random(`tv${i}${at}`) * 650;
        const shape = i % 3;
        return <div key={i} style={{ position: "absolute", left: x + Math.cos(ang) * v * k, top: y + Math.sin(ang) * v * k + 800 * k * k, width: shape === 1 ? 22 : 26, height: shape === 1 ? 22 : 12, borderRadius: shape === 1 ? 11 : 2, backgroundColor: PARTY[i % PARTY.length], opacity: 1 - k * 0.7, transform: `rotate(${f * (12 + i) + i * 30}deg)` }} />;
      })}
    </div>
  );
};

const Sticker: React.FC<{ text: string; at: number; x: number; y: number; bg?: string; fg?: string; size?: number; tilt?: number; center?: boolean }> = ({ text, at, x, y, bg = "#FFFFFF", fg = INK, size = 48, tilt = 0, center }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  return (
    <div style={{ position: "absolute", left: center ? 0 : x, right: center ? 0 : undefined, top: y, display: "flex", justifyContent: center ? "center" : "flex-start" }}>
      <div style={{ padding: "12px 28px", borderRadius: 22, backgroundColor: bg, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, color: fg, textTransform: "uppercase", whiteSpace: "nowrap", boxShadow: "0 14px 30px #00000066", transform: `rotate(${tilt}deg) scale(${pop(frame, at, fps, 10)})` }}>
        <EmphasisText text={text} emphasisColor={fg === INK ? PINK : YEL} />
      </div>
    </div>
  );
};

const Title: React.FC<{ text: string; at: number; top?: number; size?: number }> = ({ text, at, top = 190, size = 84 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  const words = text.split(" ");
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1, color: "#FFFFFF", textTransform: "uppercase", textShadow: "0 6px 24px #00000066" }}>
      {words.map((w, i) => {
        const a = at + i * 3;
        const q = frame >= a ? pop(frame, a, fps, 12) : 0;
        const em = w.startsWith("*") || w.endsWith("*");
        return <span key={i} style={{ display: "inline-block", marginRight: 20, opacity: Math.min(1, q * 2), transform: `translateY(${(1 - q) * 50}px)`, color: em ? YEL : "#FFFFFF" }}>{w.replace(/\*/g, "")}</span>;
      })}
    </div>
  );
};

const WordSlam: React.FC<{ text: string; from: number; gap?: number; size: number }> = ({ text, from, gap = 6, size }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 26px", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1, textTransform: "uppercase", color: "#FFFFFF" }}>
      {text.split(" ").map((w, i) => {
        const a = from + i * gap;
        if (frame < a) return <span key={i} style={{ opacity: 0 }}>{w}</span>;
        const k = interpolate(frame, [a, a + 6], [0, 1], { ...clamp, easing: ease });
        return <span key={i} style={{ display: "inline-block", color: i % 2 ? GREEN : "#FFFFFF", transform: `scale(${2.4 - 1.4 * k}) rotate(${(1 - k) * (i % 2 ? 8 : -8)}deg)`, textShadow: "0 8px 0 #00000055" }}>{w}</span>;
      })}
    </div>
  );
};

// a whole photo in a tilted white card; swaps with a quick slide
const PhotoCard: React.FC<{ photos: { asset: string; label?: string }[]; ats: number[]; src: (a?: string | null) => string | undefined; x?: number; y?: number; w?: number; h?: number; tilt?: number }> = ({ photos, ats, src, x = 100, y = 420, w = 880, h = 560, tilt = -2 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (!photos.length) return null;
  const idx = Math.max(0, ats.filter((a) => frame >= a).length - 1);
  const a = ats[idx] ?? 0;
  const p = photos[idx];
  const q = pop(frame, a, fps, 11);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, padding: 12, borderRadius: 34, backgroundColor: "#FFFFFF", boxShadow: "0 30px 60px #00000077", transform: `rotate(${tilt + (idx % 2 ? 3 : 0)}deg) scale(${0.6 + 0.4 * q}) translateY(${(1 - q) * 80}px)`, opacity: Math.min(1, q * 2) }}>
      <div key={idx} style={{ position: "relative", width: "100%", height: "100%", borderRadius: 24, overflow: "hidden", backgroundColor: "#000" }}>
        <FullImg src={src(p.asset)!} from={a} />
      </div>
      {p.label && <div style={{ position: "absolute", left: 30, bottom: -26, padding: "8px 20px", borderRadius: 14, backgroundColor: INK, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: "#FFFFFF", textTransform: "uppercase", whiteSpace: "nowrap", transform: `scale(${interpolate(frame, [a + 8, a + 16], [0, 1], clamp)})`, transformOrigin: "left" }}>{p.label}</div>}
    </div>
  );
};

const Hand: React.FC<{ size?: number }> = ({ size = 90 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <path d="M18 44 L12 30 Q10 26 14 25 Q17 24 19 28 L20 30 V10 Q20 6 24 6 Q28 6 28 10 V22 Q31 20 33 23 Q36 21 38 25 Q41 24 42 28 V34 Q42 42 34 44 Z" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
  </svg>
);

// the story frame: gradient + blobs + waves, segment bars, header, cube transitions, teaser, reply bar, caption strip
const Story: React.FC<{ st: StStep; children?: React.ReactNode; punches?: number[]; finale?: boolean; logoSrc?: string }> = ({ st, children, punches = [], finale, logoSrc }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const theme = useTheme();
  const acc = st.accent ?? GREEN;
  const acc2 = st.accent2 ?? PURP;
  const n = st.n ?? 1;
  const total = st.total ?? 7;
  const punch = Math.max(0, ...punches.map((p) => (frame >= p && frame < p + 10 ? 1 - (frame - p) / 10 : 0)));
  const inK = interpolate(frame, [0, 12], [0, 1], { ...clamp, easing: ease });
  const outK = interpolate(frame, [durationInFrames - 10, durationInFrames - 1], [0, 1], { ...clamp, easing: (t) => t * t });
  const nextAt = durationInFrames - 50;
  const prog = frame / durationInFrames;
  const rot = outK > 0 ? -outK * 80 : (1 - inK) * 80;
  const origin = outK > 0 ? "100% 50%" : "0% 50%";
  const waves = (yy: number, amp: number, ph: number) => Array.from({ length: 28 }, (_, i) => `${i ? "L" : "M"}${i * 40} ${yy + Math.sin(i / 2.2 + frame / 14 + ph) * amp}`).join(" ");
  return (
    <AbsoluteFill style={{ backgroundColor: INK, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `perspective(2000px) rotateY(${rot}deg) scale(${1 + punch * 0.04})`, transformOrigin: origin, filter: outK > 0 ? `brightness(${1 - outK * 0.5})` : undefined }}>
        {/* background */}
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(160deg, ${acc} 0%, ${acc2} 55%, ${INK} 100%)` }} />
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: "absolute", left: [-200, 600, 100][i] + Math.sin(frame / (40 + i * 9) + i) * 90, top: [120, 700, 1250][i] + Math.cos(frame / (36 + i * 7)) * 70, width: [700, 620, 760][i], height: [700, 620, 760][i], borderRadius: "50%", background: [YEL, PINK, MINT][i], opacity: 0.22, filter: "blur(10px)" }} />
        ))}
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: 0.35 }}>
          <path d={waves(1120, 40, 0)} fill="none" stroke="#FFFFFF" strokeWidth="6" />
          <path d={waves(1180, 30, 2)} fill="none" stroke={YEL} strokeWidth="5" />
          <path d={waves(330, 26, 4)} fill="none" stroke="#FFFFFF" strokeWidth="4" />
        </svg>
        {/* segment bars */}
        <div style={{ position: "absolute", left: 30, right: 30, top: 28, display: "flex", gap: 8 }}>
          {Array.from({ length: total }, (_, i) => {
            const k = i + 1;
            const fin = k === total;
            const fill = k < n ? 1 : k === n ? prog : 0;
            return (
              <div key={k} style={{ flex: 1, height: 9, borderRadius: 5, backgroundColor: fin && !finale ? `${YEL}66` : "#FFFFFF55", overflow: "hidden" }}>
                <div style={{ width: `${fill * 100}%`, height: "100%", backgroundColor: fin ? YEL : "#FFFFFF" }} />
              </div>
            );
          })}
        </div>
        {/* header */}
        <div style={{ position: "absolute", left: 34, right: 34, top: 56, height: 80, display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 66, height: 66, borderRadius: 33, background: `conic-gradient(${YEL}, ${PINK}, ${PURP}, ${GREEN}, ${YEL})`, padding: 4 }}>
            <div style={{ width: "100%", height: "100%", borderRadius: 30, backgroundColor: INK, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 22, color: "#FFFFFF" }}>AEM</div>
          </div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32, color: "#FFFFFF" }}>adseasymedia</div>
          <div style={{ fontFamily: theme.bodyFont, fontWeight: 700, fontSize: 26, color: "#FFFFFFAA" }}>· story {n}/{total}</div>
          <div style={{ flex: 1 }} />
          {logoSrc && (
            <div style={{ height: 56, padding: "8px 16px", borderRadius: 14, backgroundColor: "#000000AA", display: "flex", alignItems: "center" }}>
              <Img src={logoSrc} style={{ height: 40, objectFit: "contain" }} />
            </div>
          )}
        </div>
        {children}
        {/* teaser: tap for the next story */}
        {st.next && frame >= nextAt && (
          <div style={{ position: "absolute", right: 40, top: 1378, display: "flex", alignItems: "center", gap: 10, transform: `scale(${pop(frame, nextAt, fps, 9)})`, transformOrigin: "right" }}>
            <div style={{ padding: "12px 24px", borderRadius: 30, backgroundColor: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 34, color: INK, textTransform: "uppercase", boxShadow: "0 10px 24px #00000077" }}>
              <span style={{ color: PINK }}>AGLI STORY:</span> <EmphasisText text={st.next} emphasisColor={GREEN} />
            </div>
            <div style={{ transform: `translateY(${Math.abs(Math.sin((frame - nextAt) / 4)) * -18}px) rotate(-14deg)` }}><Hand size={84} /></div>
          </div>
        )}
        {/* reply bar */}
        <div style={{ position: "absolute", left: 30, right: 30, top: 1472, height: 74, display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ flex: 1, height: 70, borderRadius: 36, border: "3px solid #FFFFFFAA", display: "flex", alignItems: "center", padding: "0 28px", fontFamily: theme.bodyFont, fontWeight: 700, fontSize: 28, color: "#FFFFFFCC" }}>Comment karo...</div>
          <svg width="56" height="56" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill={finale ? PINK : "none"} stroke="#FFFFFF" strokeWidth="2" /></svg>
          <svg width="54" height="54" viewBox="0 0 24 24"><path d="M3 11 L21 3 L14 21 L11 13 Z" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinejoin="round" /></svg>
        </div>
      </div>
      <Burst />
      {/* caption strip */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, bottom: 0, background: "linear-gradient(180deg, #181818, #050505)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, height: 12, display: "flex" }}>
        {PARTY.map((c, i) => <div key={i} style={{ flex: 1, backgroundColor: PARTY[(i + Math.floor(frame / 10)) % PARTY.length] }} />)}
      </div>
    </AbsoluteFill>
  );
};

const Hook: React.FC<SceneProps> = (props) => {
  const { frame, fps, st, src, cue, dur, logo } = useSt(props);
  const yaadAt = cue("ye", 14, 50);
  const photoAt = cue(st.cue, yaadAt + 10, yaadAt + 50);
  const promAt = cue(st.endCue ?? "trick", yaadAt + 6, dur - 40);
  const freeAt = cue(st.cue2, photoAt + 10, dur - 50);
  const photos = st.photos ?? [];
  return (
    <Story st={st} punches={[yaadAt, promAt, photoAt, freeAt]} logoSrc={src(logo?.asset)}>
      <div style={{ position: "absolute", left: 40, right: 40, top: 190 }}>
        <WordSlam text={st.line ?? ""} from={4} size={130} />
      </div>
      <Sticker text="Ye naam yaad hai?" at={yaadAt} x={0} y={470} bg={YEL} size={54} tilt={-3} center />
      {frame >= photoAt && <PhotoCard photos={photos} ats={[photoAt]} src={src} y={600} h={540} tilt={2} />}
      <Sticker text="Founder? *trick end mein*" at={promAt} x={50} y={1196} bg="#FFFFFF" size={38} tilt={-2} />
      {st.badge && <Sticker text={st.badge} at={freeAt} x={520} y={1270} bg={PINK} fg="#FFFFFF" size={40} tilt={4} />}
      {frame < yaadAt + 40 && (
        <div style={{ position: "absolute", left: 470, top: 1290, opacity: interpolate(frame, [yaadAt + 26, yaadAt + 40], [1, 0], clamp), transform: `translateY(${Math.abs(Math.sin(frame / 5)) * -20}px)` }}><Hand size={110} /></div>
      )}
      <Burst at={freeAt} x={760} y={1300} n={24} />
    </Story>
  );
};

const PhotosMode: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, st, src, cue, logo } = useSt(props);
  const photos = st.photos ?? [];
  const tAt = cue(st.cue, 2, 6);
  const pAts = seq(photos, cue, tAt + 10, 60);
  const chips = st.chips ?? [];
  const ats = seq(chips, cue, tAt + 30, 28);
  const yAt = cue(st.yearCue, 2, tAt + 8);
  return (
    <Story st={st} punches={[tAt, yAt, ...ats, ...pAts.slice(1)]} logoSrc={src(logo?.asset)}>
      <Title text={st.title ?? ""} at={tAt} />
      <PhotoCard photos={photos} ats={pAts} src={src} y={440} h={560} />
      {st.year && frame >= yAt && (
        <div style={{ position: "absolute", right: 50, top: 380, width: 210, height: 210, borderRadius: 105, backgroundColor: YEL, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 64, color: INK, boxShadow: "0 16px 30px #00000066", transform: `rotate(${12 + Math.sin(frame / 10) * 4}deg) scale(${pop(frame, yAt, fps, 9)})`, zIndex: 3 }}>{st.year}</div>
      )}
      {chips.map((c, i) => <Sticker key={i} text={c.text} at={ats[i]} x={60 + (i % 2) * 120} y={1070 + i * 100} bg={["#FFFFFF", GREEN, YEL][i % 3]} fg={INK} size={44} tilt={i % 2 ? 2 : -2} />)}
    </Story>
  );
};

const Card: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, st, src, cue, dur, logo } = useSt(props);
  const tAt = cue(st.cue, 2, 6);
  const cAt = tAt + 10;
  const shareAt = cue(st.shareCue, cAt + 20, dur - 70);
  const quoteAt = cue(st.quoteCue, shareAt + 10, dur - 50);
  const mins = Math.floor(interpolate(frame, [cAt + 10, cAt + 70], [0, st.minutes ?? 48210], { ...clamp, easing: ease }));
  const bars = st.bars ?? ["Gaana #1", "Gaana #2", "Gaana #3"];
  const pulse = frame >= shareAt ? 1 + Math.abs(Math.sin((frame - shareAt) / 5)) * 0.08 : 1;
  return (
    <Story st={st} punches={[tAt, shareAt, quoteAt]} logoSrc={src(logo?.asset)}>
      <Title text={st.title ?? ""} at={tAt} size={76} />
      {frame >= cAt && (
        <div style={{ position: "absolute", left: 170, top: 400, width: 740, height: 900, borderRadius: 48, background: `linear-gradient(170deg, ${PINK}, ${PURP} 60%, ${INK})`, border: "8px solid #FFFFFF", boxShadow: "0 40px 80px #00000088", transform: `rotate(-3deg) scale(${pop(frame, cAt, fps, 11)})`, overflow: "hidden", padding: 44 }}>
          <div style={{ position: "absolute", right: -80, top: -80, width: 300, height: 300, borderRadius: 150, backgroundColor: YEL, opacity: 0.85, transform: `scale(${1 + Math.sin(frame / 12) * 0.06})` }} />
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: YEL, letterSpacing: 3 }}>AAPKA SAAL</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 70, color: "#FFFFFF", lineHeight: 1, marginTop: 6 }}>TOP 3</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 30 }}>
            {bars.map((b, i) => {
              const a = cAt + 16 + i * 8;
              const w = interpolate(frame, [a, a + 18], [0, [1, 0.8, 0.62][i] ?? 0.5], { ...clamp, easing: ease });
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 18 }}>
                  <div style={{ width: 60, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, color: "#FFFFFF" }}>{i + 1}</div>
                  <div style={{ height: 70, width: 520 * w, borderRadius: 16, backgroundColor: [GREEN, YEL, MINT][i], display: "flex", alignItems: "center", padding: "0 20px", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32, color: INK, whiteSpace: "nowrap", overflow: "hidden" }}>{b}</div>
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: 44, fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 30, color: "#FFFFFFCC" }}>MINUTES SUNE</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 110, color: "#FFFFFF", lineHeight: 1 }}>{mins.toLocaleString("en-IN")}</div>
          <div style={{ position: "absolute", left: 44, right: 44, bottom: 44, height: 96, borderRadius: 48, backgroundColor: frame >= shareAt ? GREEN : "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", gap: 16, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 44, color: INK, transform: `scale(${pulse})`, boxShadow: frame >= shareAt ? `0 0 40px ${GREEN}` : undefined }}>
            <svg width="40" height="40" viewBox="0 0 24 24"><path d="M3 11 L21 3 L14 21 L11 13 Z" fill={INK} /></svg> SHARE
          </div>
          {frame >= shareAt && frame < shareAt + 24 && <div style={{ position: "absolute", left: 540, bottom: 10, transform: `translateY(${Math.abs(Math.sin((frame - shareAt) / 3)) * -14}px)` }}><Hand size={100} /></div>}
        </div>
      )}
      <Burst at={shareAt} x={540} y={1150} n={30} />
      {st.quote && <Sticker text={st.quote} at={quoteAt} x={0} y={1320} bg={YEL} size={46} tilt={3} center />}
    </Story>
  );
};

const Stats: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, st, src, cue, logo } = useSt(props);
  const tAt = cue(st.cue, 2, 6);
  const rows = st.stats ?? [];
  const ats = seq(rows, cue, tAt + 16, 40);
  const photos = st.photos ?? [];
  return (
    <Story st={st} punches={[tAt, ...ats]} logoSrc={src(logo?.asset)}>
      <Title text={st.title ?? ""} at={tAt} size={76} />
      <PhotoCard photos={photos} ats={[0]} src={src} x={300} y={380} w={700} h={430} tilt={4} />
      {rows.map((r, i) => {
        const a = ats[i];
        if (frame < a) return null;
        const v = interpolate(frame, [a, a + 30], [0, r.value], { ...clamp, easing: ease });
        return (
          <div key={i} style={{ position: "absolute", left: 50, top: 870 + i * 230, width: 980, height: 200, borderRadius: 34, backgroundColor: [GREEN, YEL][i % 2], display: "flex", alignItems: "center", gap: 26, padding: "0 36px", boxShadow: "0 20px 40px #00000066", transform: `translateX(${(1 - pop(frame, a, fps, 10)) * (i % 2 ? 900 : -900)}px) rotate(${i % 2 ? 1.5 : -1.5}deg)` }}>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 120, color: INK, lineHeight: 1, whiteSpace: "nowrap" }}>{Math.round(v)}{r.suffix}</div>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: INK, textTransform: "uppercase", lineHeight: 1.05 }}>{r.label}</div>
          </div>
        );
      })}
      {ats.length > 0 && <Burst at={ats[ats.length - 1] + 30} x={540} y={1100} n={34} />}
    </Story>
  );
};

const Poll: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, st, src, cue, dur, logo } = useSt(props);
  const opts = st.options ?? [];
  const ats = seq(opts, cue, 30, 40);
  const cAt = cue(st.endCue, (ats[ats.length - 1] ?? 30) + 10, dur - 50);
  const photos = st.photos ?? [];
  const fillK = interpolate(frame, [cAt - 6, cAt + 24], [0, 1], { ...clamp, easing: ease });
  const pct = st.pct; // only real results; none = no fill
  return (
    <Story st={st} punches={[...ats, cAt]} logoSrc={src(logo?.asset)}>
      <PhotoCard photos={photos} ats={[0]} src={src} y={200} h={460} tilt={-3} />
      <div style={{ position: "absolute", left: 110, top: 740, width: 860, borderRadius: 40, backgroundColor: "#FFFFFF", padding: "40px 40px 44px", boxShadow: "0 30px 70px #00000088", transform: `rotate(-2deg) scale(${pop(frame, 6, fps, 10)})` }}>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 64, color: INK, textAlign: "center", textTransform: "uppercase", lineHeight: 1.02, marginBottom: 30 }}>
          <EmphasisText text={st.question ?? ""} emphasisColor={PINK} />
        </div>
        {opts.map((o, i) => {
          if (frame < ats[i]) return <div key={i} style={{ height: 116 }} />;
          const w = pct ? (pct[i] ?? 0) * fillK : 0;
          return (
            <div key={i} style={{ position: "relative", height: 100, marginBottom: 16, borderRadius: 50, backgroundColor: "#EFEFEF", overflow: "hidden", transform: `scale(${pop(frame, ats[i], fps, 10)})` }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${w}%`, background: i ? `linear-gradient(90deg, ${PINK}, ${ORANGE})` : `linear-gradient(90deg, ${GREEN}, ${MINT})` }} />
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 34px", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 38, color: INK, textTransform: "uppercase" }}>
                <span>{"AB"[i]}. {o.text}</span>
                {pct && fillK > 0 && <span>{Math.round(w)}%</span>}
              </div>
            </div>
          );
        })}
        {st.pollNote && fillK > 0 && <div style={{ textAlign: "center", fontFamily: theme.bodyFont, fontWeight: 700, fontSize: 22, color: "#777" }}>{st.pollNote}</div>}
      </div>
      <Sticker text="Comment: *A ya B?*" at={cAt} x={0} y={1290} bg={YEL} size={46} tilt={2} center />
    </Story>
  );
};

const Heart: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, st, src, cue, dur, logo } = useSt(props);
  const photos = st.photos ?? [];
  const tAt = cue(st.cue, 2, 6);
  const pAts = seq(photos, cue, tAt + 6, 60);
  const qAt = cue(st.quoteCue, tAt + 20, tAt + 60);
  const stampAt = cue(st.stampCue, qAt + 10, dur - 60);
  return (
    <Story st={st} punches={[tAt, qAt, stampAt, ...pAts.slice(1)]} logoSrc={src(logo?.asset)}>
      <Title text={st.title ?? ""} at={tAt} size={76} />
      <PhotoCard photos={photos} ats={pAts} src={src} y={420} h={560} tilt={2} />
      {st.quote && frame >= qAt && (
        <div style={{ position: "absolute", left: 70, top: 1050, width: 940, padding: "30px 40px", borderRadius: 30, backgroundColor: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 46, lineHeight: 1.1, color: INK, textTransform: "uppercase", boxShadow: "0 24px 50px #00000077", transform: `rotate(-1.5deg) scale(${pop(frame, qAt, fps, 10)})` }}>
          <span style={{ color: PINK, fontSize: 80, lineHeight: 0.5 }}>"</span><EmphasisText text={st.quote} emphasisColor={PINK} />
        </div>
      )}
      {st.stamp && frame >= stampAt && (
        <div style={{ position: "absolute", left: 520, top: 1250, padding: "12px 26px", border: `7px solid ${YEL}`, borderRadius: 16, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 48, color: YEL, backgroundColor: "#000000AA", transform: `rotate(-7deg) scale(${interpolate(frame - stampAt, [0, 6], [2.2, 1], clamp)})` }}>{st.stamp}</div>
      )}
    </Story>
  );
};

const Lesson: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, st, src, cue, dur, logo } = useSt(props);
  const pts = st.points ?? [];
  const ats = seq(pts, cue, 30, 34);
  const assetAt = cue(st.assetCue, (ats[ats.length - 1] ?? 30) + 8, dur - 50);
  const photos = st.photos ?? [];
  return (
    <Story st={st} finale={frame >= 20} punches={[20, ...ats, assetAt]} logoSrc={src(logo?.asset)}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 170, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 108, color: "#FFFFFF", lineHeight: 1, transform: `scale(${pop(frame, 4, fps, 10)})`, textShadow: "0 8px 0 #00000055" }}>
        FOUNDER <span style={{ color: YEL }}>TRICK</span>
      </div>
      <PhotoCard photos={photos} ats={[0]} src={src} x={240} y={330} w={600} h={360} tilt={-3} />
      <div style={{ position: "absolute", left: 60, top: 760, width: 960, display: "flex", flexDirection: "column", gap: 20 }}>
        {pts.map((p, i) => frame >= ats[i] && (
          <div key={i} style={{ padding: "22px 30px", borderRadius: 26, backgroundColor: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 48, color: INK, textTransform: "uppercase", lineHeight: 1.05, boxShadow: "0 16px 30px #00000066", transform: `translateX(${(1 - pop(frame, ats[i], fps, 10)) * -700}px) rotate(${i % 2 ? 1 : -1}deg)` }}>
            <span style={{ color: GREEN }}>{i + 1}.</span> <EmphasisText text={p.text} emphasisColor={PINK} />
          </div>
        ))}
      </div>
      {frame >= assetAt && (
        <div style={{ position: "absolute", left: 60, top: 1180, padding: "16px 30px", borderRadius: 24, backgroundColor: YEL, fontFamily: theme.headlineFont, fontWeight: 900, color: INK, boxShadow: "0 16px 30px #00000066", transform: `scale(${pop(frame, assetAt, fps, 9)}) rotate(-2deg)`, transformOrigin: "left" }}>
          <div style={{ fontSize: 28 }}>BRAND ASSET: {st.assetType?.toUpperCase()}</div>
          <div style={{ fontSize: 48, textTransform: "uppercase" }}>{st.assetName}</div>
        </div>
      )}
      <Burst at={assetAt} x={540} y={1240} n={34} />
    </Story>
  );
};

export const StoryScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.st?.mode ?? "hook";
  const M = { hook: Hook, photos: PhotosMode, card: Card, stats: Stats, poll: Poll, tag: Poll, heart: Heart, lesson: Lesson }[mode];
  return <M {...props} />;
};
