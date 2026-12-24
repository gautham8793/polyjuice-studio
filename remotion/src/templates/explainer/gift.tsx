// "gf" scenes: the reel is a December gift-unboxing world (the brand is literally "Wrapped"). Each scene opens a
// gift: a box drops in, the ribbon and bow fly off, the lid pops with light rays, and the scene rises out of the box.
// An advent calendar of 7 doors runs along the top (the countdown; door 7 = TRICK, locked till the lesson). Wrapping
// paper background with polka dots and falling sparkles, whole photos in tilted white cards (FullImg), stickers, a
// swinging gift-tag teaser "AGLA TOHFA", a paper-sheet exit wipe, confetti, camera punches. Same modes as story.tsx:
// hook / photos / card / stats / poll / heart / lesson. Our own design, not any app's artwork. No emojis, no SFX.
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
  const st = props.scene.gf as StStep;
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

// the gift frame: wrapping-paper world, advent doors (countdown), unbox intro, paper-sheet exit, gift-tag teaser,
// ribbon banner, caption strip. Children (the scene content) rise out of the opened box.
const Bow: React.FC<{ color: string }> = ({ color }) => (
  <svg width={220} height={120} viewBox="0 0 220 120">
    <ellipse cx="62" cy="60" rx="56" ry="34" fill="none" stroke={color} strokeWidth="22" transform="rotate(-18 62 60)" />
    <ellipse cx="158" cy="60" rx="56" ry="34" fill="none" stroke={color} strokeWidth="22" transform="rotate(18 158 60)" />
    <circle cx="110" cy="66" r="22" fill={color} />
  </svg>
);

const Door: React.FC<{ k: number; state: "done" | "cur" | "closed"; fin: boolean; openK: number }> = ({ k, state, fin, openK }) => {
  const theme = useTheme();
  const col = fin ? "#E8B923" : ["#E4002B", GREEN, PURP, PINK, ORANGE, MINT][k % 6];
  return (
    <div style={{ position: "relative", flex: fin ? 1.4 : 1, height: 100, borderRadius: 12, backgroundColor: "#FFF3D6", border: "4px solid #FFFFFF", boxShadow: state === "cur" ? `0 0 22px ${YEL}` : "0 6px 12px #00000055", perspective: 600, overflow: "visible" }}>
      {/* inside of the door */}
      <div style={{ position: "absolute", inset: 0, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: fin ? 26 : 30, color: INK }}>
        {fin ? "TRICK!" : (
          <svg width="44" height="44" viewBox="0 0 24 24"><path d="M12 2 L14.6 8.6 L21.5 9 L16.2 13.4 L17.9 20.3 L12 16.5 L6.1 20.3 L7.8 13.4 L2.5 9 L9.4 8.6 Z" fill={state === "closed" ? "#CCCCCC" : YEL} stroke={INK} strokeWidth="1.2" /></svg>
        )}
      </div>
      {/* the door leaf */}
      <div style={{ position: "absolute", inset: 0, borderRadius: 8, backgroundColor: col, transformOrigin: "0% 50%", transform: `rotateY(${-openK * 115}deg)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: fin ? 26 : 44, color: "#FFFFFF", textShadow: "0 3px 0 #00000044", backfaceVisibility: "hidden" }}>
        {fin ? (
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <svg width="26" height="26" viewBox="0 0 40 40"><path d="M12 18 V12 A8 8 0 0 1 28 12 V18" fill="none" stroke="#FFFFFF" strokeWidth="4" /><rect x="8" y="18" width="24" height="18" rx="4" fill="#FFFFFF" /></svg>TRICK
          </div>
        ) : k}
      </div>
    </div>
  );
};

const Story: React.FC<{ st: StStep; children?: React.ReactNode; punches?: number[]; finale?: boolean; logoSrc?: string }> = ({ st, children, punches = [], finale, logoSrc }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const theme = useTheme();
  const acc = st.accent ?? GREEN;
  const acc2 = st.accent2 ?? PURP;
  const n = st.n ?? 1;
  const total = st.total ?? 7;
  const punch = Math.max(0, ...punches.map((p) => (frame >= p && frame < p + 10 ? 1 - (frame - p) / 10 : 0)));
  const nextAt = durationInFrames - 50;
  // unbox intro
  const drop = interpolate(frame, [0, 7], [-500, 0], { ...clamp, easing: ease });
  const shake = frame >= 7 && frame < 12 ? Math.sin(frame * 3) * 6 : 0;
  const ribbonK = interpolate(frame, [9, 16], [0, 1], clamp);
  const lidK = interpolate(frame, [11, 20], [0, 1], { ...clamp, easing: ease });
  const boxOut = interpolate(frame, [16, 28], [0, 1], { ...clamp, easing: (t) => t * t });
  const riseK = interpolate(frame, [12, 26], [0, 1], { ...clamp, easing: ease });
  const outK = interpolate(frame, [durationInFrames - 10, durationInFrames - 1], [0, 1], { ...clamp, easing: (t) => t * t });
  const doorK = interpolate(frame, [4, 18], [0, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ backgroundColor: acc, overflow: "hidden" }}>
      {/* wrapping paper */}
      <div style={{ position: "absolute", inset: -200, background: `repeating-linear-gradient(45deg, ${acc} 0 70px, ${acc2} 70px 110px, ${acc} 110px 180px, #FFFFFF33 180px 192px)`, transform: `translate(${(frame * 1.5) % 254}px, 0)` }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(#FFFFFF40 9px, transparent 10px)", backgroundSize: "120px 120px", backgroundPosition: `${frame}px ${frame * 0.6}px` }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 45%, transparent 30%, #00000077 100%)" }} />
      {/* falling sparkles */}
      {Array.from({ length: 26 }, (_, i) => {
        const y = (frame * (2 + (i % 4)) + i * 83) % 1700;
        const x = (i * 157) % 1080 + Math.sin(frame / 15 + i) * 20;
        const r = 4 + (i % 3) * 3;
        return <div key={i} style={{ position: "absolute", left: x, top: y - 40, width: r * 2, height: r * 2, borderRadius: r, backgroundColor: i % 5 === 0 ? YEL : "#FFFFFF", opacity: 0.8 }} />;
      })}
      {/* advent doors */}
      <div style={{ position: "absolute", left: 30, right: 30, top: 24, display: "flex", gap: 10 }}>
        {Array.from({ length: total }, (_, i) => {
          const k = i + 1;
          const fin = k === total;
          const state = k < n ? "done" : k === n ? "cur" : "closed";
          const openK = fin ? (finale ? doorK : 0) : k < n ? 1 : k === n ? doorK : 0;
          return <Door key={k} k={k} state={state} fin={fin} openK={openK} />;
        })}
      </div>
      {/* content rising out of the box */}
      <div style={{ position: "absolute", inset: 0, transform: `scale(${(0.15 + 0.85 * riseK) * (1 + punch * 0.04)}) translateY(${(1 - riseK) * 500}px)`, transformOrigin: "540px 900px", opacity: riseK }}>
        {children}
      </div>
      {/* unbox intro */}
      {boxOut < 1 && (
        <div style={{ position: "absolute", left: 290, top: 720, width: 500, height: 420, transform: `translate(${shake}px, ${drop + boxOut * 1200}px) rotate(${shake * 0.4}deg)` }}>
          {/* light rays */}
          {lidK > 0 && Array.from({ length: 10 }, (_, i) => <div key={i} style={{ position: "absolute", left: 250 - 30, top: -10, width: 60, height: 700, transformOrigin: "30px 0px", transform: `rotate(${150 + i * 6}deg) scaleY(${lidK})`, background: `linear-gradient(180deg, ${YEL}AA, transparent)`, opacity: 1 - boxOut }} />)}
          <div style={{ position: "absolute", left: 0, top: 90, width: 500, height: 330, borderRadius: 18, backgroundColor: acc2, border: "6px solid #FFFFFF", boxShadow: "0 30px 60px #00000088" }}>
            <div style={{ position: "absolute", left: 215, top: 0, width: 70, height: "100%", backgroundColor: YEL, transform: `scaleY(${1 - ribbonK})`, transformOrigin: "top" }} />
            <div style={{ position: "absolute", left: 22, top: 26, padding: "6px 14px", borderRadius: 8, backgroundColor: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 26, color: INK, transform: "rotate(-4deg)" }}>TOHFA #{n}</div>
          </div>
          <div style={{ position: "absolute", left: -20, top: 40, width: 540, height: 80, borderRadius: 14, backgroundColor: acc2, border: "6px solid #FFFFFF", filter: "brightness(1.15)", transform: `translate(${lidK * 260}px, ${-lidK * 520}px) rotate(${lidK * 50}deg)`, opacity: 1 - lidK * 0.6 }}>
            <div style={{ position: "absolute", left: 235, top: 0, width: 70, height: "100%", backgroundColor: YEL }} />
          </div>
          <div style={{ position: "absolute", left: 140, top: -60, transform: `translate(${-ribbonK * 300}px, ${-ribbonK * 400}px) rotate(${-ribbonK * 90}deg)`, opacity: 1 - ribbonK }}><Bow color={YEL} /></div>
        </div>
      )}
      {/* gift-tag teaser */}
      {st.next && frame >= nextAt && (
        <div style={{ position: "absolute", right: 60, top: 1300, transformOrigin: "50% -60px", transform: `rotate(${Math.sin((frame - nextAt) / 6) * 6 - 4}deg) scale(${pop(frame, nextAt, fps, 9)})` }}>
          <div style={{ position: "absolute", left: "50%", top: -60, width: 3, height: 60, backgroundColor: "#FFFFFF" }} />
          <div style={{ position: "relative", padding: "14px 30px 14px 56px", borderRadius: "14px 30px 30px 14px", backgroundColor: "#FFF3D6", border: `4px solid ${INK}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 34, color: INK, textTransform: "uppercase", boxShadow: "0 12px 24px #00000077" }}>
            <div style={{ position: "absolute", left: 18, top: "50%", marginTop: -10, width: 20, height: 20, borderRadius: 10, border: `4px solid ${INK}` }} />
            <span style={{ color: PINK }}>AGLA TOHFA:</span> <EmphasisText text={st.next} emphasisColor={GREEN} />
          </div>
        </div>
      )}
      {/* ribbon banner */}
      <div style={{ position: "absolute", left: 20, right: 20, top: 1468, height: 80, display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ flex: 1, height: 70, position: "relative" }}>
          <svg width="100%" height="70" viewBox="0 0 800 70" preserveAspectRatio="none" style={{ position: "absolute", inset: 0 }}>
            <path d="M0 0 H800 L780 35 L800 70 H0 L20 35 Z" fill="#E4002B" />
            <path d="M0 8 H800 M0 62 H800" stroke="#FFFFFF55" strokeWidth="3" strokeDasharray="10 8" />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32, color: "#FFFFFF", letterSpacing: 2 }}>TOHFA {n}/{total} · COMMENT KARO</div>
        </div>
        {logoSrc && (
          <div style={{ height: 70, padding: "10px 18px", borderRadius: 16, backgroundColor: INK, display: "flex", alignItems: "center", border: "3px solid #FFFFFF" }}>
            <Img src={logoSrc} style={{ height: 44, objectFit: "contain" }} />
          </div>
        )}
      </div>
      <Burst at={14} x={540} y={820} n={44} />
      {/* paper-sheet exit */}
      {outK > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1560, transform: `translateY(${(outK - 1) * 1600}px)`, zIndex: 9 }}>
          <div style={{ position: "absolute", inset: 0, background: `repeating-linear-gradient(-45deg, ${YEL} 0 60px, ${PINK} 60px 120px)` }} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 60, backgroundColor: "#E4002B", borderTop: "6px solid #FFFFFF" }} />
        </div>
      )}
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

export const GiftScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.gf?.mode ?? "hook";
  const M = { hook: Hook, photos: PhotosMode, card: Card, stats: Stats, poll: Poll, tag: Poll, heart: Heart, lesson: Lesson }[mode];
  return <M {...props} />;
};
