// "dk" scenes: DIL vs DIMAAG split screen. Top half = DIL (warm, sepia-tinted memory photo + handwritten line),
// bottom half = DIMAAG (navy marketing board: headlines, comparison cards, counters, yellow SABAK card). Between them a
// glowing heartbeat (ECG) line, "dhadkan", which is also the countdown: one beat per scene, beat 7 = TRICK. Entry: the
// halves slide in from opposite sides. Exit: they split apart. Teaser: an "AAGE" pill rides the heartbeat line.
// Tag asks get a comment box with a typed @mention. No emojis, no SFX.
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
const RED = "#E21F26";
const BLUE = "#1E7BE6";
const NAVY = "#0E2240";
const YEL = "#FFD23F";
const INK = "#111";
const GREEN = "#22B35E";
const WARM = "#F6A04D";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const CH = 1540;
const TOP_H = 740;
const BAND_T = 740;
const BAND_H = 100;
const BOT_T = 840;
const LX = 60;
const LW = 960;

const useDk = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const ot = props.scene.dk as OtStep;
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
        return <span key={i} style={{ display: "inline-block", color: YEL, textShadow: `0 6px 0 ${NAVY}`, transform: `scale(${2.4 - 1.4 * k}) rotate(${(1 - k) * (i % 2 ? 8 : -8)}deg)` }}>{w}</span>;
      })}
    </div>
  );
};




const Photos: React.FC<{ photos: { asset: string }[]; ats: number[]; src: (a?: string | null) => string | undefined }> = ({ photos, ats, src }) => {
  const frame = useCurrentFrame();
  if (!photos.length) return null;
  const idx = Math.max(0, ats.filter((a) => frame >= a).length - 1);
  const a = ats[idx] ?? 0;
  const k = idx > 0 ? interpolate(frame - a, [0, 14], [0, 1], { ...clamp, easing: ease }) : 1;
  const warm = "sepia(0.35) saturate(1.15) contrast(1.03)";
  return (
    <>
      {idx > 0 && k < 1 && <div style={{ position: "absolute", inset: 0 }}><FullImg src={src(photos[idx - 1].asset)!} from={ats[idx - 1] ?? 0} filter={warm} /></div>}
      <div key={idx} style={{ position: "absolute", inset: 0, opacity: k, filter: `blur(${(1 - k) * 12}px)` }}>
        <FullImg src={src(photos[idx].asset)!} from={a} filter={warm} />
      </div>
    </>
  );
};

const Big: React.FC<{ text: string; at: number; top: number; size?: number; color?: string }> = ({ text, at, top, size = 70, color = "#FFFFFF" }) => {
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
    <div style={{ position: "absolute", left: LX, width: LW, top, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1.02, textTransform: "uppercase" }}>
      {words.map(({ w, em }, i) => {
        const q = frame >= at + i * 3 ? pop(frame, at + i * 3, fps, 12) : 0;
        return <span key={i} style={{ display: "inline-block", marginRight: 16, color: em ? YEL : color, opacity: Math.min(1, q * 2), transform: `translateY(${(1 - q) * 30}px)` }}>{w}</span>;
      })}
    </div>
  );
};

const Chip: React.FC<{ text: string; at: number; top: number; left?: number; bg?: string; size?: number }> = ({ text, at, top, left = LX, bg = YEL, size = 40 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  const dark = bg === YEL || bg === "#FFFFFF";
  return (
    <div style={{ position: "absolute", left, top, padding: "8px 22px", borderRadius: 12, backgroundColor: bg, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, color: dark ? INK : "#FFFFFF", textTransform: "uppercase", whiteSpace: "nowrap", boxShadow: "0 6px 0 #00000055", transform: `scale(${pop(frame, at, fps, 10)}) rotate(-1.5deg)`, transformOrigin: "left" }}>
      <EmphasisText text={text} emphasisColor={dark ? RED : YEL} />
    </div>
  );
};

const Memory: React.FC<{ text?: string; at: number }> = ({ text, at }) => {
  const frame = useCurrentFrame();
  if (!text || frame < at) return null;
  const k = interpolate(frame - at, [0, 22], [0, 1], clamp);
  return <div style={{ position: "absolute", left: LX, width: LW, top: TOP_H - 120, fontFamily: HAND, fontWeight: 700, fontSize: 60, lineHeight: 1, color: "#FFF6E6", textShadow: "0 3px 10px #000", clipPath: `inset(-30% ${(1 - k) * 100}% -30% 0)` }}>{text}</div>;
};

type SplitProps = { ot: OtStep; top: React.ReactNode; topText?: React.ReactNode; bottom?: React.ReactNode; noteAt?: number; finale?: boolean; logoSrc?: string; punches?: number[] };

const Split: React.FC<SplitProps> = ({ ot, top, topText, bottom, noteAt, finale, logoSrc, punches = [] }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: dur, fps } = useVideoConfig();
  const theme = useTheme();
  const n = ot.n ?? 1;
  const total = ot.total ?? 7;
  const cur = finale ? total : n;
  const punch = Math.max(0, ...punches.map((p) => (frame >= p && frame < p + 10 ? 1 - (frame - p) / 10 : 0)));
  const inK = interpolate(frame, [0, 14], [0, 1], { ...clamp, easing: ease });
  const outK = interpolate(frame, [dur - 12, dur], [0, 1], { ...clamp, easing: (t) => t * t });
  const nextAt = dur - 50;
  // heartbeat line
  const W = 1080;
  const bx = (i: number) => 90 + i * ((W - 200) / (total - 1));
  const beatK = interpolate(frame, [6, 20], [0, 1], clamp);
  const pulse = 1 + 0.25 * Math.max(0, Math.sin(frame / 4.5)) ** 8;
  let d = `M0 50`;
  for (let i = 0; i < total; i++) {
    const x = bx(i);
    const amp = i + 1 < cur ? 26 : i + 1 === cur ? 40 * beatK * pulse : 6;
    d += ` L${x - 30} 50 L${x - 16} ${50 - amp * 0.35} L${x - 8} 50 L${x - 2} ${50 + amp * 0.5} L${x + 6} ${50 - amp} L${x + 14} ${50 + amp * 0.4} L${x + 22} 50`;
  }
  d += ` L${W} 50`;
  const sweep = ((frame * 14) % (W + 200)) - 100;
  const pinOn = noteAt !== undefined && !!ot.note && frame >= noteAt;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      {/* DIL */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: TOP_H, overflow: "hidden", transform: `translateX(${(1 - inK) * -1080}px) translateY(${-outK * 800}px)` }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + punch * 0.02})` }}>{top}</div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 300, background: "linear-gradient(180deg, transparent, #2A1406DD)" }} />
        <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 120px #3A1A0088" }} />
        <div style={{ position: "absolute", left: 28, top: 28, display: "flex", alignItems: "center", gap: 12, padding: "8px 20px 8px 14px", borderRadius: 999, backgroundColor: "#FFF6E6", boxShadow: "0 4px 12px #0006" }}>
          <svg width={36} height={32} viewBox="0 0 24 22"><path d="M12 21 C 5 15, 1 11, 1 6.5 C 1 3.4, 3.4 1, 6.5 1 C 8.6 1, 10.6 2.2, 12 4.2 C 13.4 2.2, 15.4 1, 17.5 1 C 20.6 1, 23 3.4, 23 6.5 C 23 11, 19 15, 12 21 Z" fill={RED} /></svg>
          <span style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32, color: INK, letterSpacing: 2 }}>DIL</span>
          <span style={{ fontFamily: HAND, fontWeight: 700, fontSize: 32, color: "#8A5A2B" }}>yaadein</span>
        </div>
        {logoSrc && <div style={{ position: "absolute", right: 28, top: 28, width: 160, height: 60, borderRadius: 12, backgroundColor: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 12px #0006" }}><Img src={logoSrc} style={{ maxWidth: 136, maxHeight: 44, objectFit: "contain" }} /></div>}
        {topText}
      </div>
      {/* DIMAAG */}
      <div style={{ position: "absolute", left: 0, top: BOT_T, width: 1080, height: CH - BOT_T, overflow: "hidden", backgroundColor: NAVY, transform: `translateX(${(1 - inK) * 1080}px) translateY(${outK * 800}px)` }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(#FFFFFF1A 2px, transparent 2.5px)", backgroundSize: "36px 36px" }} />
        <div style={{ position: "absolute", left: -200, top: -200, width: 700, height: 700, borderRadius: 350, background: `radial-gradient(circle, ${BLUE}44, transparent 70%)` }} />
        <div style={{ position: "absolute", right: 28, top: 22, display: "flex", alignItems: "center", gap: 10, padding: "6px 18px 6px 12px", borderRadius: 999, backgroundColor: BLUE }}>
          <svg width={28} height={34} viewBox="0 0 20 24"><path d="M10 1 C 5 1, 2 4.5, 2 8.5 C 2 11.5, 4 13.5, 5.5 15 L 5.5 18 L 14.5 18 L 14.5 15 C 16 13.5, 18 11.5, 18 8.5 C 18 4.5, 15 1, 10 1 Z M 7 20 L 13 20 L 12 23 L 8 23 Z" fill={YEL} /></svg>
          <span style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 28, color: "#FFFFFF", letterSpacing: 2 }}>DIMAAG</span>
          <span style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 22, color: "#CFE3FF" }}>marketing</span>
        </div>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + punch * 0.012})` }}>{bottom}</div>
        {pinOn && (
          <div style={{ position: "absolute", left: LX, width: LW, top: CH - BOT_T - 168, height: 136, borderRadius: 18, backgroundColor: YEL, display: "flex", alignItems: "center", gap: 20, padding: "0 26px", boxShadow: "0 10px 0 #00000066", transform: `translateY(${(1 - pop(frame, noteAt!, fps, 10)) * 220}px) rotate(-1deg)` }}>
            <div style={{ flexShrink: 0, width: 96, height: 96, borderRadius: 48, backgroundColor: RED, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, color: "#FFFFFF", lineHeight: 1 }}><span style={{ fontSize: 18 }}>SABAK</span><span style={{ fontSize: 44 }}>{n}</span></div>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 50, lineHeight: 1.0, color: INK, textTransform: "uppercase" }}><EmphasisText text={ot.note ?? ""} emphasisColor={RED} /></div>
          </div>
        )}
      </div>
      {/* heartbeat band */}
      <div style={{ position: "absolute", left: 0, top: BAND_T, width: 1080, height: BAND_H, backgroundColor: "#07070A", opacity: inK * (1 - outK), borderTop: `3px solid ${WARM}`, borderBottom: `3px solid ${BLUE}` }}>
        <svg width={1080} height={BAND_H} viewBox={`0 0 1080 ${BAND_H}`} style={{ position: "absolute", inset: 0 }}>
          <defs><linearGradient id="ecgfade" x1="0" x2="1"><stop offset="0" stopColor={RED} stopOpacity="0.15" /><stop offset="1" stopColor={RED} stopOpacity="1" /></linearGradient></defs>
          <path d={d} fill="none" stroke={RED} strokeOpacity="0.35" strokeWidth="4" />
          <path d={d} fill="none" stroke="#FF5A5F" strokeWidth="5" strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 6px #FF2A30)" }} clipPath={`inset(0 ${Math.max(0, 1080 - sweep)}px 0 ${Math.max(0, sweep - 360)}px)`} />
        </svg>
        {Array.from({ length: total }, (_, i) => {
          const isCur = i + 1 === cur;
          const last = i === total - 1;
          const done = i + 1 <= cur;
          return <div key={i} style={{ position: "absolute", left: bx(i) - 40, width: 80, top: BAND_H - 30, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: last ? 22 : 26, color: isCur ? (finale ? "#5CF08F" : YEL) : done ? "#FF8A8D" : "#FFFFFF55" }}>{last ? "TRICK" : i + 1}</div>;
        })}
        {ot.next && frame >= nextAt && (
          <div style={{ position: "absolute", right: 24, top: 14, padding: "6px 20px", borderRadius: 999, backgroundColor: RED, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: "#FFFFFF", textTransform: "uppercase", whiteSpace: "nowrap", boxShadow: "0 0 18px #FF2A30", transform: `translateX(${(1 - pop(frame, nextAt, fps, 9)) * 700}px)` }}>
            AAGE: <EmphasisText text={ot.next} emphasisColor={YEL} />
          </div>
        )}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: CH, height: 6, backgroundColor: RED }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: CH + 6, height: 4, backgroundColor: BLUE }} />
    </AbsoluteFill>
  );
};

const lab = (photos: { label?: string }[], ats: number[], frame: number) => photos[Math.max(0, ats.filter((a) => frame >= a).length - 1)]?.label;
const labAt = (ats: number[], frame: number) => ats[Math.max(0, ats.filter((a) => frame >= a).length - 1)] ?? 0;
const B = 70; // first text line in the DIMAAG panel (relative)

const Hook: React.FC<SceneProps> = (props) => {
  const { frame, ot, src, cue, logo } = useDk(props);
  const yaadAt = cue("ye", 14, 50);
  const chips = ot.chips ?? [];
  const cAts = seq(chips, cue, yaadAt + 6, 30);
  const promAt = cue(ot.endCue ?? "trick", (cAts[cAts.length - 1] ?? yaadAt) + 6, yaadAt + 40);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, promAt + 6, 50);
  const on = frame >= pAts[0];
  return (
    <Split ot={ot} logoSrc={src(logo?.asset)} punches={[yaadAt, ...cAts, promAt, ...pAts]} top={
      <>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 55%, #C0161D, #2A0306)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <WordSlam text={ot.line ?? ""} from={14} size={170} />
        </div>
        {on && <Photos photos={photos} ats={pAts} src={src} />}
      </>
    } topText={on ? <Memory key={labAt(pAts, frame)} text={lab(photos, pAts, frame)} at={labAt(pAts, frame) + 4} /> : undefined} bottom={
      <>
        <Chip text="Ye line *yaad hai?*" at={yaadAt} top={B} bg={YEL} size={46} />
        {chips.map((c, i) => <Big key={i} text={c.text} at={cAts[i]} top={B + 110} size={96} />)}
        <Chip text="Founder? *trick end mein*" at={promAt} top={B + 360} bg="#FFFFFF" size={46} />
      </>
    } />
  );
};

const PhotosMode: React.FC<SceneProps> = (props) => {
  const { frame, ot, src, cue } = useDk(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(ot.cue, 4, 16);
  const chips = ot.chips ?? [];
  const ats = seq(chips, cue, 6, 30);
  const noteAt = cue(ot.noteCue, Math.max(tAt, ats[ats.length - 1] ?? 0) + 10, 9999);
  return (
    <Split ot={ot} logoSrc={src(props.scene.logo?.asset)} punches={[tAt, ...ats, ...pAts.slice(1), noteAt]} noteAt={noteAt < 9999 ? noteAt : undefined}
      top={<Photos photos={photos} ats={pAts} src={src} />} topText={<Memory key={labAt(pAts, frame)} text={lab(photos, pAts, frame)} at={labAt(pAts, frame) + 6} />}
      bottom={
        <>
          {chips.map((c, i) => <Chip key={i} text={c.text} at={ats[i]} top={B + i * 80} left={LX + i * 20} bg={i ? "#FFFFFF" : YEL} size={38} />)}
          <Big text={ot.title ?? ""} at={tAt} top={B + Math.max(1, chips.length) * 84 + 14} size={88} />
        </>
      } />
  );
};

const Duel: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ot, src, cue } = useDk(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const cards = ot.cards ?? [];
  const ats = seq(cards, cue, 30, 50);
  const noteAt = cue(ot.noteCue, (ats[ats.length - 1] ?? 30) + 10, 9999);
  return (
    <Split ot={ot} logoSrc={src(props.scene.logo?.asset)} punches={[...ats, ...ats.map((a) => a + 16), noteAt]} noteAt={noteAt < 9999 ? noteAt : undefined}
      top={<Photos photos={photos} ats={pAts} src={src} />} topText={<Memory text={lab(photos, pAts, frame)} at={6} />}
      bottom={
        <>
          <Chip text={ot.title ?? "Engine vs *jeb*"} at={6} top={B - 4} bg={RED} size={40} />
          <div style={{ position: "absolute", left: LX, width: LW, top: B + 96, display: "flex", gap: 26 }}>
            {cards.map((c, i) => {
              const on = frame >= ats[i];
              const stampAt = ats[i] + 16;
              return (
                <div key={i} style={{ position: "relative", flex: 1, height: 270, borderRadius: 20, backgroundColor: c.good ? "#FFFFFF" : "#16305A", border: `5px solid ${c.good ? YEL : "#3C5A88"}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: on ? 1 : 0.15, transform: `scale(${on ? pop(frame, ats[i], fps, 10) : 0.9})` }}>
                  <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 24, letterSpacing: 2, color: c.good ? RED : "#9FB4D6" }}>{c.label}</div>
                  <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 86, lineHeight: 1, color: c.good ? INK : "#C9D6EA" }}>{c.big}</div>
                  <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 40, color: c.good ? INK : "#FFFFFF" }}>{c.note}</div>
                  {c.stamp && frame >= stampAt && <div style={{ position: "absolute", top: -24, right: -12, padding: "2px 16px", border: `5px solid ${c.good ? GREEN : RED}`, backgroundColor: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32, color: c.good ? GREEN : RED, transform: `rotate(${c.good ? 8 : -8}deg) scale(${interpolate(frame - stampAt, [0, 6], [2.2, 1], clamp)})` }}>{c.stamp}</div>}
                </div>
              );
            })}
          </div>
        </>
      } />
  );
};

const Meter: React.FC<SceneProps> = (props) => {
  const { frame, theme, ot, src, cue } = useDk(props);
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
    <Split ot={ot} logoSrc={src(props.scene.logo?.asset)} punches={[tAt, mAt, mAt + 45, noteAt]} noteAt={noteAt < 9999 ? noteAt : undefined}
      top={<Photos photos={photos} ats={pAts} src={src} />} topText={<Memory key={labAt(pAts, frame)} text={lab(photos, pAts, frame)} at={labAt(pAts, frame) + 6} />}
      bottom={
        <>
          <Big text={ot.title ?? ""} at={tAt} top={B - 6} size={76} />
          {frame >= mAt && (
            <div style={{ position: "absolute", left: LX, top: B + 180, display: "flex", alignItems: "center", gap: 26 }}>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 170, lineHeight: 0.9, color: k >= 1 ? YEL : "#FFFFFF", fontVariantNumeric: "tabular-nums" }}>{v}{m.unit ?? ""}</div>
              <div style={{ maxWidth: 440 }}>
                <div style={{ display: "inline-block", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 22, letterSpacing: 2, color: NAVY, backgroundColor: "#FFFFFF", padding: "2px 10px", borderRadius: 6 }}>{m.sub ?? "COUNTER"}</div>
                <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, lineHeight: 1.04, color: "#FFFFFF", textTransform: "uppercase", marginTop: 8, opacity: k >= 1 ? 1 : 0.15 }}><EmphasisText text={m.label} emphasisColor={YEL} /></div>
              </div>
            </div>
          )}
        </>
      } />
  );
};

const TagAsk: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ot, src, cue, dur } = useDk(props);
  const chips = ot.chips ?? [];
  const cAts = seq(chips, cue, 30, 40);
  const tAt = cue(ot.endCue ?? "tag", (cAts[cAts.length - 1] ?? 30) + 10, dur - 50);
  const handle = ot.line ?? "@dost_ka_naam";
  const typed = handle.slice(0, Math.max(0, Math.min(handle.length, Math.floor((frame - 16) / 3))));
  const on = frame >= tAt;
  const photos = ot.photos ?? [];
  return (
    <Split ot={ot} logoSrc={src(props.scene.logo?.asset)} punches={[...cAts, tAt]} top={<Photos photos={photos} ats={[0]} src={src} />}
      topText={<Memory text={ot.memory ?? undefined} at={8} />}
      bottom={
        <>
          <Big text={ot.question ?? ""} at={6} top={B - 6} size={72} />
          {chips.map((c, i) => <Chip key={i} text={c.text} at={cAts[i]} top={B + 150} bg={YEL} size={38} />)}
          <div style={{ position: "absolute", left: LX, width: LW, top: B + 250, display: "flex", alignItems: "center", gap: 14, padding: "12px 14px 12px 26px", borderRadius: 999, backgroundColor: "#FFFFFF" }}>
            <div style={{ flex: 1, fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 40, color: BLUE, whiteSpace: "nowrap", overflow: "hidden" }}>{typed}<span style={{ opacity: Math.floor(frame / 10) % 2 ? 0 : 1, color: INK }}>|</span></div>
            <div style={{ padding: "12px 32px", borderRadius: 999, backgroundColor: on ? RED : "#9AA5B4", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32, color: "#FFFFFF", transform: `scale(${on ? pop(frame, tAt, fps, 9) : 1})`, boxShadow: on ? `0 0 24px ${RED}` : undefined }}>TAG KARO</div>
          </div>
        </>
      } />
  );
};

const Heart: React.FC<SceneProps> = (props) => {
  const { frame, theme, ot, src, cue, dur } = useDk(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const qAt = cue(ot.quoteCue, 10, 40);
  const stampAt = cue(ot.stampCue, qAt + 10, dur - 80);
  const noteAt = cue(ot.noteCue, stampAt + 10, 9999);
  const qk = interpolate(frame, [qAt, qAt + 26], [0, 1], clamp);
  return (
    <Split ot={ot} logoSrc={src(props.scene.logo?.asset)} punches={[qAt, stampAt, ...pAts.slice(1), noteAt]} noteAt={noteAt < 9999 ? noteAt : undefined}
      top={<Photos photos={photos} ats={pAts} src={src} />}
      topText={
        <>
          {ot.quote && frame >= qAt && <div style={{ position: "absolute", left: LX, width: LW, top: TOP_H - 150, fontFamily: HAND, fontWeight: 700, fontSize: 100, lineHeight: 1, color: "#FFF6E6", textShadow: "0 4px 12px #000", clipPath: `inset(-30% ${(1 - qk) * 100}% -30% 0)` }}><EmphasisText text={ot.quote} emphasisColor={YEL} /></div>}
          <Confetti at={stampAt} />
        </>
      }
      bottom={
        <>
          <div style={{ position: "absolute", left: LX, top: B - 6, fontFamily: HAND, fontWeight: 700, fontSize: 44, color: "#CFE3FF" }}>{lab(photos, pAts, frame)}</div>
          {ot.stamp && frame >= stampAt && <div style={{ position: "absolute", left: LX, top: B + 80, padding: "10px 30px", borderRadius: 12, border: `6px solid ${YEL}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 72, color: YEL, transform: `rotate(-2deg) scale(${interpolate(frame - stampAt, [0, 6], [2.2, 1], clamp)})`, transformOrigin: "left" }}>{ot.stamp}</div>}
        </>
      } />
  );
};

const Lesson: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ot, src, cue, dur } = useDk(props);
  const pts = ot.points ?? [];
  const ats = seq(pts, cue, 24, 30);
  const assetAt = cue(ot.assetCue, (ats[ats.length - 1] ?? 30) + 8, dur - 50);
  const photos = ot.photos ?? [];
  return (
    <Split ot={ot} finale logoSrc={src(props.scene.logo?.asset)} punches={[...ats, assetAt]}
      top={
        <>
          <Photos photos={photos} ats={[0]} src={src} />
          <div style={{ position: "absolute", inset: 0, backgroundColor: "#00000077", display: "flex", alignItems: "center", justifyContent: "center" }}><WordSlam text="Founder trick" from={4} size={140} /></div>
        </>
      }
      bottom={
        <>
          <div style={{ position: "absolute", left: LX, width: LW, top: B - 6, display: "flex", flexDirection: "column", gap: 14 }}>
            {pts.map((p, i) => frame >= ats[i] && (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, padding: "8px 20px", borderRadius: 14, backgroundColor: "#FFFFFF", transform: `translateX(${(1 - pop(frame, ats[i], fps, 10)) * -900}px)` }}>
                <div style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: RED, color: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 34, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{i + 1}</div>
                <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 46, lineHeight: 1.02, color: INK, textTransform: "uppercase" }}><EmphasisText text={p.text} emphasisColor={RED} /></div>
              </div>
            ))}
          </div>
          {frame >= assetAt && (
            <div style={{ position: "absolute", left: LX, width: LW, top: B + 290, padding: "14px 24px", borderRadius: 18, background: `linear-gradient(90deg, ${YEL}, #FFB000)`, textAlign: "center", transform: `scale(${pop(frame, assetAt, fps, 9)})`, boxShadow: "0 10px 0 #00000066" }}>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 24, letterSpacing: 2, color: RED }}>BRAND ASSET: {ot.assetType?.toUpperCase()}</div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 54, lineHeight: 1.02, color: INK, textTransform: "uppercase" }}>{ot.assetName}</div>
            </div>
          )}
        </>
      } />
  );
};

export const DhadkanScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.dk?.mode ?? "hook";
  const M = { hook: Hook, photos: PhotosMode, duel: Duel, meter: Meter, poll: TagAsk, tag: TagAsk, heart: Heart, lesson: Lesson }[mode];
  return <M {...props} />;
};
