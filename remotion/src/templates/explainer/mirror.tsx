// "vm" scenes: a VANITY MIRROR with bulbs. The photo is a polaroid taped to the glass, headlines are written on the
// glass in lipstick (stroke-by-stroke reveal), facts are pastel sticky notes, each marketing lesson is a lipstick heart
// "SABAK n" with the lesson written beside it. Countdown = 7 big bulbs across the top of the frame (bulb 7 = TRICK).
// Entry: bulbs flicker on. Exit: lights switch off. Teaser: an "AAGE" sticky note slapped on the corner. No emojis/SFX.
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
const PINK = "#FC2779";
const LIP = "#D90F5A";
const WINE = "#7E0B3C";
const BLUE = "#1E7BE6";
const RED = PINK;
const YEL = "#FFE27A";
const INK = "#2A1020";
const GREEN = "#1FA855";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const CH = 1540;
const FX = 34;
const FW = 1012;
const FT = 34;
const FH = 1470;
const GX = 76;
const GW = 928;
const GT = 128;
const GB = 1462;
const PX = 118;
const PW = 844;
const PT = 168;
const PH = 640;
const TT = 936; // text area top
const LX = 110;
const LW = 860;

const useVm = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const ot = props.scene.vm as OtStep;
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

const WordSlam: React.FC<{ text: string; from: number; size: number }> = ({ text, from, size }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 24px", padding: "0 30px", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1, textTransform: "uppercase" }}>
      {text.split(" ").map((w, i) => {
        const a = from + i * 7;
        if (frame < a) return <span key={i} style={{ opacity: 0 }}>{w}</span>;
        const k = interpolate(frame, [a, a + 6], [0, 1], { ...clamp, easing: ease });
        return <span key={i} style={{ display: "inline-block", color: "#FFFFFF", textShadow: `0 6px 0 ${LIP}`, transform: `scale(${2.4 - 1.4 * k}) rotate(${(1 - k) * (i % 2 ? 8 : -8)}deg)` }}>{w}</span>;
      })}
    </div>
  );
};





// polaroid taped to the glass; a new photo slides in over the old one
const Polaroid: React.FC<{ photos: { asset: string; label?: string }[]; ats: number[]; src: (a?: string | null) => string | undefined; over?: React.ReactNode; hideFirst?: number }> = ({ photos, ats, src, over, hideFirst }) => {
  const frame = useCurrentFrame();
  const idx = Math.max(0, ats.filter((a) => frame >= a).length - 1);
  const a = ats[idx] ?? 0;
  const k = idx > 0 ? interpolate(frame - a, [0, 12], [0, 1], { ...clamp, easing: ease }) : interpolate(frame, [4, 16], [0, 1], { ...clamp, easing: ease });
  const tilt = idx % 2 ? 1.6 : -1.4;
  const p = photos[idx];
  const card = (pp: typeof p, key: string | number, style: React.CSSProperties, from: number) => (
    <div key={key} style={{ position: "absolute", left: PX, top: PT, width: PW, height: PH + 90, backgroundColor: "#FFFDF8", padding: 18, boxShadow: "0 14px 30px #00000055", ...style }}>
      <div style={{ position: "relative", width: PW - 36, height: PH - 18, overflow: "hidden", backgroundColor: "#111" }}>
        {pp && <FullImg src={src(pp.asset)!} from={from} />}
        {over}
      </div>
      <div style={{ height: 82, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HAND, fontWeight: 700, fontSize: 44, color: INK, whiteSpace: "nowrap", overflow: "hidden" }}>{pp?.label ?? ""}</div>
      <div style={{ position: "absolute", left: -30, top: -14, width: 150, height: 44, backgroundColor: "#FFE6EEcc", transform: "rotate(-24deg)" }} />
      <div style={{ position: "absolute", right: -30, top: -14, width: 150, height: 44, backgroundColor: "#FFE6EEcc", transform: "rotate(24deg)" }} />
    </div>
  );
  if (hideFirst !== undefined && frame < hideFirst) return null;
  return (
    <>
      {idx > 0 && k < 1 && card(photos[idx - 1], "prev", { transform: `rotate(${(idx - 1) % 2 ? 1.6 : -1.4}deg)` }, ats[idx - 1] ?? 0)}
      {card(p, idx, { transform: `translateY(${(1 - k) * -900}px) rotate(${tilt + (1 - k) * -8}deg)` }, a)}
    </>
  );
};

// lipstick writing on the glass (left-to-right reveal)
const Lip: React.FC<{ text: string; at: number; top: number; size?: number; left?: number; width?: number; color?: string; upper?: boolean; dur?: number }> = ({ text, at, top, size = 92, left = LX, width = LW, color = LIP, upper, dur = 22 }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  if (frame < at) return null;
  const k = interpolate(frame - at, [0, dur], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left, width, top, fontFamily: upper ? theme.headlineFont : HAND, fontWeight: upper ? 900 : 700, fontSize: size, lineHeight: 1.0, color, textTransform: upper ? "uppercase" : undefined, textShadow: `0 0 1px ${color}, 1px 2px 0 #00000022`, clipPath: `inset(-20% ${(1 - k) * 100}% -20% 0)` }}>
      <EmphasisText text={text} emphasisColor={BLUE} />
    </div>
  );
};

const Sticky: React.FC<{ text: string; at: number; x: number; y: number; bg?: string; size?: number; tilt?: number }> = ({ text, at, x, y, bg = YEL, size = 40, tilt = -3 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  const k = pop(frame, at, fps, 10);
  return (
    <div style={{ position: "absolute", left: x, top: y, padding: "16px 24px 18px", backgroundColor: bg, boxShadow: "4px 8px 14px #00000033", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1.02, color: INK, textTransform: "uppercase", whiteSpace: "nowrap", transform: `rotate(${tilt}deg) scale(${k})`, transformOrigin: "top left" }}>
      <div style={{ position: "absolute", left: "38%", top: -14, width: 90, height: 28, backgroundColor: "#FFFFFFAA", transform: "rotate(-4deg)" }} />
      <EmphasisText text={text} emphasisColor={LIP} />
    </div>
  );
};

const LipHeart: React.FC<{ n: number; text?: string; at?: number }> = ({ n, text, at }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  if (!text || at === undefined || frame < at) return null;
  const k = interpolate(frame - at, [0, 16], [0, 1], { ...clamp, easing: ease });
  const len = 300;
  return (
    <div style={{ position: "absolute", left: LX - 10, top: GB - 196, width: LW + 20, height: 170, display: "flex", alignItems: "center", gap: 20 }}>
      <div style={{ position: "relative", width: 170, height: 156, flexShrink: 0 }}>
        <svg width={170} height={156} viewBox="0 0 24 22" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <path d="M12 20.5 C 5 15, 1.5 11, 1.5 6.8 C 1.5 3.8, 3.8 1.5, 6.6 1.5 C 8.8 1.5, 10.7 2.8, 12 4.8 C 13.3 2.8, 15.2 1.5, 17.4 1.5 C 20.2 1.5, 22.5 3.8, 22.5 6.8 C 22.5 11, 19 15, 12 20.5 Z" fill={`${PINK}22`} stroke={LIP} strokeWidth="1.6" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={(1 - k) * len} pathLength={len} />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", paddingBottom: 18, opacity: k, fontFamily: theme.headlineFont, fontWeight: 900, color: LIP, lineHeight: 1 }}>
          <span style={{ fontSize: 22, letterSpacing: 2 }}>SABAK</span><span style={{ fontSize: 50 }}>{n}</span>
        </div>
      </div>
      <Lip text={text} at={at + 8} top={8} left={190} width={LW - 200} size={72} dur={18} />
    </div>
  );
};

type MirrorProps = { ot: OtStep; children?: React.ReactNode; noteAt?: number; finale?: boolean; logoSrc?: string; punches?: number[] };

const Mirror: React.FC<MirrorProps> = ({ ot, children, noteAt, finale, logoSrc, punches = [] }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: dur, fps } = useVideoConfig();
  const theme = useTheme();
  const n = ot.n ?? 1;
  const total = ot.total ?? 7;
  const cur = finale ? total : n;
  const punch = Math.max(0, ...punches.map((p) => (frame >= p && frame < p + 10 ? 1 - (frame - p) / 10 : 0)));
  const flick = frame < 16 ? [0, 0.2, 0.9, 0.3, 1, 0.6, 1][Math.floor(frame / 2.3)] ?? 1 : 1;
  const off = interpolate(frame, [dur - 12, dur - 2], [0, 1], clamp);
  const light = flick * (1 - off);
  const nextAt = dur - 50;
  const bulbX = (i: number) => FX + 150 + i * ((FW - 300) / (total - 1));
  const sideB = 6;
  return (
    <AbsoluteFill style={{ backgroundColor: "#2A1220", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: CH, overflow: "hidden", background: "radial-gradient(circle at 50% 30%, #5A2742, #22101B)" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(#FFFFFF12 3px, transparent 3.5px)", backgroundSize: "54px 54px" }} />
        <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + punch * 0.012})` }}>
          {/* frame */}
          <div style={{ position: "absolute", left: FX, top: FT, width: FW, height: FH, borderRadius: "240px 240px 46px 46px", background: "linear-gradient(135deg, #F7D7C6, #C98E78 40%, #F3C7B2 60%, #B07A66)", boxShadow: `0 20px 40px #000A, 0 0 ${80 * light}px #FFD9A055` }} />
          {/* glass */}
          <div style={{ position: "absolute", left: GX, top: GT, width: GW, height: GB - GT, borderRadius: "200px 200px 26px 26px", overflow: "hidden", background: "linear-gradient(170deg, #F4F8FA, #DCE6EB 55%, #C7D4DB)" }}>
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg, transparent 20%, #FFFFFF99 28%, transparent 34%, transparent 58%, #FFFFFF66 63%, transparent 67%)" }} />
            <div style={{ position: "absolute", inset: 0, backgroundColor: `rgba(20,8,16,${0.55 * (1 - light)})` }} />
          </div>
          {children}
          <LipHeart n={n} text={ot.note} at={noteAt} />
          {/* side bulbs */}
          {[0, 1].map((side) => Array.from({ length: sideB }, (_, i) => {
            const x = side ? FX + FW - 18 : FX + 18;
            const y = 430 + i * 170;
            return <div key={`${side}-${i}`} style={{ position: "absolute", left: x - 18, top: y - 18, width: 36, height: 36, borderRadius: 18, backgroundColor: light > 0.5 ? "#FFF4D6" : "#8A7A6A", boxShadow: light > 0.5 ? `0 0 ${24 * light}px #FFD58A, 0 0 ${8 * light}px #FFFFFF` : undefined }} />;
          }))}
          {/* countdown bulbs */}
          {Array.from({ length: total }, (_, i) => {
            const x = bulbX(i);
            const t = (x - (FX + FW / 2)) / (FW / 2);
            const y = FT + 22 + Math.pow(Math.abs(t), 2.2) * 120;
            const isCur = i + 1 === cur;
            const lit = i + 1 <= cur;
            const last = i === total - 1;
            const pulse = isCur ? 1 + 0.12 * Math.sin(frame / 4) : 1;
            const on = lit && light > 0.5;
            const col = isCur ? (finale ? "#7DFFB0" : PINK) : "#FFF1C9";
            return (
              <div key={i} style={{ position: "absolute", left: x - 34, top: y - 6, width: 68, height: 68, borderRadius: 34, backgroundColor: on ? col : "#7C6A5E", border: "4px solid #B9876F", boxShadow: on ? `0 0 ${34 * light}px ${col}, 0 0 10px #FFFFFF` : undefined, transform: `scale(${pulse})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: last ? 14 : 28, color: on ? INK : "#E7D6CA" }}>{last ? "TRICK" : i + 1}</div>
            );
          })}
          {logoSrc && <div style={{ position: "absolute", left: 540 - 110, top: FT + FH - 56, width: 220, height: 64, borderRadius: 32, backgroundColor: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 6px 14px #0006", border: `3px solid ${PINK}` }}><Img src={logoSrc} style={{ maxWidth: 170, maxHeight: 40, objectFit: "contain" }} /></div>}
          {ot.next && frame >= nextAt && (
            <div style={{ position: "absolute", right: 70, top: PT + PH - 20, padding: "18px 24px 20px", backgroundColor: "#FFB3CF", boxShadow: "6px 10px 16px #00000044", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 34, color: INK, textTransform: "uppercase", whiteSpace: "nowrap", transform: `rotate(4deg) scale(${pop(frame, nextAt, fps, 9)})`, transformOrigin: "top right" }}>
              AAGE: <EmphasisText text={ot.next} emphasisColor={WINE} />
            </div>
          )}
        </div>
        <div style={{ position: "absolute", inset: 0, backgroundColor: `rgba(0,0,0,${0.75 * off})` }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: CH, height: 6, backgroundColor: PINK }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: CH + 6, height: 4, backgroundColor: BLUE }} />
    </AbsoluteFill>
  );
};

const Hook: React.FC<SceneProps> = (props) => {
  const { frame, ot, src, cue, logo } = useVm(props);
  const yaadAt = cue("ye", 14, 50);
  const promAt = cue(ot.endCue ?? "trick", yaadAt + 6, yaadAt + 40);
  const chips = ot.chips ?? [];
  const cAts = seq(chips, cue, promAt + 6, 30);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, promAt + 6, 50);
  return (
    <Mirror ot={ot} logoSrc={src(logo?.asset)} punches={[yaadAt, promAt, ...cAts, ...pAts]}>
      {frame < pAts[0] && <div style={{ position: "absolute", left: GX, width: GW, top: 300, display: "flex", justifyContent: "center" }}><div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 230, color: LIP, transform: `rotate(-4deg) scale(${pop(frame, 12, 30, 9)})` }}>{ot.line}</div></div>}
      <Polaroid photos={photos} ats={pAts} src={src} hideFirst={pAts[0]} />
      <Lip text="Ye naam *yaad hai?*" at={yaadAt} top={TT} size={110} />
      <Sticky text="Founder? *Trick end mein*" at={promAt} x={LX + 10} y={TT + 140} bg={YEL} size={48} />
      {chips.map((c, i) => <Sticky key={i} text={c.text} at={cAts[i]} x={LX + 330 - i * 40} y={TT + 270 + i * 100} bg={i % 2 ? "#C9F1FF" : "#FFC9DD"} size={50} tilt={3} />)}
    </Mirror>
  );
};

const PhotosMode: React.FC<SceneProps> = (props) => {
  const { ot, src, cue } = useVm(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(ot.cue, 4, 16);
  const chips = ot.chips ?? [];
  const ats = seq(chips, cue, 6, 30);
  const noteAt = cue(ot.noteCue, Math.max(tAt, ats[ats.length - 1] ?? 0) + 10, 9999);
  return (
    <Mirror ot={ot} logoSrc={src(props.scene.logo?.asset)} punches={[tAt, ...ats, ...pAts.slice(1), noteAt]} noteAt={noteAt < 9999 ? noteAt : undefined}>
      <Polaroid photos={photos} ats={pAts} src={src} />
      <Lip text={ot.title ?? ""} at={tAt} top={TT} size={108} />
      {chips.map((c, i) => <Sticky key={i} text={c.text} at={ats[i]} x={LX + (i % 3) * (chips.length > 2 ? 290 : 420)} y={TT + 150} bg={["#FFC9DD", YEL, "#C9F1FF"][i % 3]} size={44} tilt={i % 2 ? 3 : -3} />)}
    </Mirror>
  );
};

const Duel: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ot, src, cue } = useVm(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const cards = ot.cards ?? [];
  const ats = seq(cards, cue, 30, 50);
  const noteAt = cue(ot.noteCue, (ats[ats.length - 1] ?? 30) + 10, 9999);
  return (
    <Mirror ot={ot} logoSrc={src(props.scene.logo?.asset)} punches={[...ats, ...ats.map((a) => a + 16), noteAt]} noteAt={noteAt < 9999 ? noteAt : undefined}>
      <Polaroid photos={photos} ats={pAts} src={src} />
      <div style={{ position: "absolute", left: LX, width: LW, top: TT - 6, display: "flex", gap: 30 }}>
        {cards.map((c, i) => {
          const on = frame >= ats[i];
          const stampAt = ats[i] + 16;
          return (
            <div key={i} style={{ position: "relative", flex: 1, height: 290, backgroundColor: c.good ? "#FFC9DD" : "#E6E0DA", boxShadow: "4px 10px 16px #00000033", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: on ? 1 : 0.15, transform: `rotate(${i ? 2.5 : -2.5}deg) scale(${on ? pop(frame, ats[i], fps, 10) : 0.9})` }}>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 24, letterSpacing: 2, color: c.good ? WINE : "#7A6F66" }}>{c.label}</div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 76, lineHeight: 1, color: c.good ? LIP : "#8D847C" }}>{c.big}</div>
              <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 40, color: INK }}>{c.note}</div>
              {!c.good && frame >= stampAt && <svg width={360} height={220} viewBox="0 0 360 220" style={{ position: "absolute", left: 30, top: 20 }}><path d="M20 20 L340 200 M340 20 L20 200" stroke={LIP} strokeWidth="14" strokeLinecap="round" strokeDasharray="420" strokeDashoffset={interpolate(frame - stampAt, [0, 10], [420, 0], clamp)} opacity="0.85" /></svg>}
              {c.stamp && frame >= stampAt && <div style={{ position: "absolute", top: -26, right: -14, padding: "2px 16px", border: `5px solid ${c.good ? GREEN : LIP}`, backgroundColor: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: c.good ? GREEN : LIP, transform: `rotate(${c.good ? 8 : -8}deg) scale(${interpolate(frame - stampAt, [0, 6], [2.2, 1], clamp)})` }}>{c.stamp}</div>}
            </div>
          );
        })}
      </div>
    </Mirror>
  );
};

const Meter: React.FC<SceneProps> = (props) => {
  const { frame, theme, ot, src, cue } = useVm(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const m = ot.meter ?? { value: 1, label: "" };
  const from = m.from ?? 0;
  const tAt = cue(ot.cue, 4, 16);
  const mAt = cue(m.cue, tAt + 10, 50);
  const k = interpolate(frame, [mAt, mAt + 45], [0, 1], { ...clamp, easing: ease });
  const v = Math.round(from + (m.value - from) * k);
  const noteAt = cue(ot.noteCue, mAt + 50, 9999);
  return (
    <Mirror ot={ot} logoSrc={src(props.scene.logo?.asset)} punches={[tAt, mAt, mAt + 45, noteAt]} noteAt={noteAt < 9999 ? noteAt : undefined}>
      <Polaroid photos={photos} ats={pAts} src={src} />
      <Lip text={ot.title ?? ""} at={tAt} top={TT} size={100} />
      {frame >= mAt && <div style={{ position: "absolute", left: LX, top: TT + 110, display: "flex", alignItems: "center", gap: 24 }}>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 150, color: LIP, lineHeight: 0.95 }}>{v}{m.unit ?? ""}</div>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 38, color: INK, textTransform: "uppercase", maxWidth: 420, opacity: k >= 1 ? 1 : 0.2 }}><EmphasisText text={m.label} emphasisColor={LIP} /></div>
      </div>}
    </Mirror>
  );
};

const TagAsk: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ot, src, cue, dur } = useVm(props);
  const chips = ot.chips ?? [];
  const cAts = seq(chips, cue, 30, 40);
  const tAt = cue(ot.endCue ?? "tag", (cAts[cAts.length - 1] ?? 30) + 10, dur - 50);
  const handle = ot.line ?? "@dost_ka_naam";
  const photos = ot.photos ?? [];
  const on = frame >= tAt;
  return (
    <Mirror ot={ot} logoSrc={src(props.scene.logo?.asset)} punches={[...cAts, tAt]}>
      <Polaroid photos={photos} ats={[0]} src={src} />
      <Lip text={ot.question ?? ""} at={6} top={TT} size={100} />
      {chips.map((c, i) => <Sticky key={i} text={c.text} at={cAts[i]} x={LX} y={TT + 130} bg={YEL} size={46} />)}
      <Lip text={handle} at={Math.max(40, tAt - 30)} top={TT + 250} size={100} color={BLUE} dur={26} />
      {on && <div style={{ position: "absolute", left: LX + 470, top: TT + 262, padding: "14px 34px", borderRadius: 999, backgroundColor: PINK, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 36, color: "#FFFFFF", boxShadow: `0 0 24px ${PINK}`, transform: `scale(${pop(frame, tAt, fps, 9)}) rotate(-3deg)` }}>TAG KARO</div>}
    </Mirror>
  );
};

const Heart: React.FC<SceneProps> = (props) => {
  const { frame, theme, ot, src, cue, dur } = useVm(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const qAt = cue(ot.quoteCue, 10, 40);
  const stampAt = cue(ot.stampCue, qAt + 10, dur - 80);
  const noteAt = cue(ot.noteCue, stampAt + 10, 9999);
  return (
    <Mirror ot={ot} logoSrc={src(props.scene.logo?.asset)} punches={[qAt, stampAt, ...pAts.slice(1), noteAt]} noteAt={noteAt < 9999 ? noteAt : undefined}>
      <Polaroid photos={photos} ats={pAts} src={src} />
      {ot.quote && <Lip text={ot.quote} at={qAt} top={TT} size={108} />}
      {ot.stamp && frame >= stampAt && <div style={{ position: "absolute", left: LX + 20, top: TT + 240, padding: "8px 28px", borderRadius: 14, border: `6px solid ${LIP}`, backgroundColor: "#FFFFFFCC", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 66, color: LIP, transform: `rotate(-4deg) scale(${interpolate(frame - stampAt, [0, 6], [2.2, 1], clamp)})`, transformOrigin: "left" }}>{ot.stamp}</div>}
      <Confetti at={stampAt} />
    </Mirror>
  );
};

const Lesson: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ot, src, cue, dur } = useVm(props);
  const pts = ot.points ?? [];
  const ats = seq(pts, cue, 24, 30);
  const assetAt = cue(ot.assetCue, (ats[ats.length - 1] ?? 30) + 8, dur - 50);
  const photos = ot.photos ?? [];
  return (
    <Mirror ot={ot} finale logoSrc={src(props.scene.logo?.asset)} punches={[...ats, assetAt]}>
      <Polaroid photos={photos.map((p) => ({ asset: p.asset, label: "Founder trick" }))} ats={[0]} src={src} over={<div style={{ position: "absolute", inset: 0, backgroundColor: "#00000077", display: "flex", alignItems: "center", justifyContent: "center" }}><WordSlam text="Founder trick" from={4} size={120} /></div>} />
      {pts.map((p, i) => <Sticky key={i} text={p.text} at={ats[i]} x={LX + (i % 2) * 60} y={TT - 20 + i * 100} bg={["#FFC9DD", YEL, "#C9F1FF"][i % 3]} size={50} tilt={i % 2 ? 2 : -2} />)}
      {frame >= assetAt && (
        <div style={{ position: "absolute", left: LX, width: LW, top: GB - 230, padding: "16px 24px", borderRadius: 22, background: `linear-gradient(90deg, ${PINK}, #FF7AB0)`, textAlign: "center", transform: `scale(${pop(frame, assetAt, fps, 9)})`, boxShadow: "0 10px 24px #0005" }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 24, letterSpacing: 2, color: "#FFFFFF" }}>BRAND ASSET: {ot.assetType?.toUpperCase()}</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 60, lineHeight: 1.02, color: "#FFFFFF", textTransform: "uppercase" }}>{ot.assetName}</div>
        </div>
      )}
    </Mirror>
  );
};

export const MirrorScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.vm?.mode ?? "hook";
  const M = { hook: Hook, photos: PhotosMode, duel: Duel, meter: Meter, poll: TagAsk, tag: TagAsk, heart: Heart, lesson: Lesson }[mode];
  return <M {...props} />;
};
