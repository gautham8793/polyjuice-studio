// "ww" scenes: the whole screen is a WRISTWATCH seen from above. Top: the leather strap, where every headline is
// stamped in GOLD FOIL (a shine sweeps across as it appears) and facts are small embossed leather tabs. Middle: the
// watch case; the photo sits inside the dial, the 60 second-ticks around the bezel light up one per second, the brand
// logo sits at 12 o'clock and the photo label is the date window. Bottom strap: 7 strap holes = countdown (hole 7 =
// TRICK, the buckle pin sits in the current hole); each marketing lesson is ENGRAVED on a gold plate riveted to the
// strap ("SABAK n"). Entry: the ticks race round once and the glass glints. Exit: the crystal flares and dims.
// Teaser: "AGLA PAL" leather tag on the dial corner. No emojis / SFX.
import { loadFont as loadCinzel } from "@remotion/google-fonts/Cinzel";
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { FullImg } from "../../components/FullImg";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { OtStep, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const CINZEL = loadCinzel("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;
const GOLD = "#E2BE73";
const GOLD2 = "#B88A3E";
const TEAL = "#27A6B4";
const NAVY = "#1F2A44";
const LEATHER = "#4E2F1D";
const RED = "#C8352B";
const CREAM = "#FFF4DD";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const CH = 1540;
// top strap
const TT = 0;
const TB = 410;
const TX = 120;
const TW = 840;
// case
const KX = 40;
const KW = 1000;
const KT = 420;
const KB = 1140;
const BZ = 46; // bezel thickness
// bottom strap
const BT = 1150;

const useWw = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const ot = props.scene.ww as OtStep;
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

const Glitter: React.FC<{ at: number; n?: number }> = ({ at, n = 46 }) => {
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < 0 || f > 45) return null;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 9 }}>
      {Array.from({ length: n }, (_, i) => {
        const a = random(`ga${i}${at}`) * Math.PI * 2;
        const v = 12 + random(`gv${i}${at}`) * 20;
        const x = 540 + Math.cos(a) * v * f;
        const y = 780 + Math.sin(a) * v * f + 0.8 * f * f;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 14, height: 14, backgroundColor: [GOLD, "#FFFFFF", TEAL][i % 3], transform: `rotate(${45 + f * 10}deg)`, opacity: interpolate(f, [30, 45], [1, 0], clamp) }} />;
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
        return <span key={i} style={{ display: "inline-block", color: GOLD, textShadow: `0 6px 0 ${NAVY}`, transform: `scale(${2.4 - 1.4 * k}) rotate(${(1 - k) * (i % 2 ? 8 : -8)}deg)` }}>{w}</span>;
      })}
    </div>
  );
};

// gold-foil stamped text with a shine sweep
const Foil: React.FC<{ text: string; at: number; top: number; size?: number; color?: string; serif?: boolean }> = ({ text, at, top, size = 80, color = GOLD, serif }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  if (frame < at) return null;
  const k = interpolate(frame - at, [0, 10], [0, 1], { ...clamp, easing: ease });
  const shine = interpolate(frame - at, [4, 26], [-30, 130], clamp);
  return (
    <div style={{ position: "absolute", left: TX, width: TW, top, textAlign: "center", fontFamily: serif ? CINZEL : theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1.05, textTransform: "uppercase", letterSpacing: "0.02em", opacity: k, transform: `scale(${1.25 - 0.25 * k})` }}>
      <span style={{ backgroundImage: `linear-gradient(100deg, ${color} ${shine - 14}%, #FFFFFF ${shine}%, ${color} ${shine + 14}%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: "drop-shadow(0 3px 0 #1A0F08)" }}>
        {text.split("*").map((p, i) => <span key={i} style={i % 2 ? { backgroundImage: `linear-gradient(100deg, ${TEAL} ${shine - 14}%, #DFFBFF ${shine}%, ${TEAL} ${shine + 14}%)`, WebkitBackgroundClip: "text", backgroundClip: "text" } : undefined}>{p}</span>)}
      </span>
    </div>
  );
};

// small embossed leather tab
const Tab: React.FC<{ text: string; at: number; x?: number; y: number; size?: number }> = ({ text, at, x, y, size = 36 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  const k = pop(frame, at, fps, 10);
  return (
    <div style={{ position: "absolute", left: x ?? 0, right: x === undefined ? 0 : undefined, top: y, display: "flex", justifyContent: x === undefined ? "center" : "flex-start" }}>
      <div style={{ padding: "10px 28px", borderRadius: 10, backgroundColor: "#6B4429", border: `2px dashed ${GOLD}aa`, boxShadow: "inset 0 2px 6px #0007, 0 3px 0 #2A180E", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, color: CREAM, textTransform: "uppercase", whiteSpace: "nowrap", transform: `scale(${k})` }}>
        <EmphasisText text={text} emphasisColor={GOLD} />
      </div>
    </div>
  );
};

// the dial: photo inside, date-window label
const Dial: React.FC<{ photos: { asset: string; label?: string }[]; ats: number[]; src: (a?: string | null) => string | undefined; over?: React.ReactNode }> = ({ photos, ats, src, over }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  const idx = Math.max(0, ats.filter((a) => frame >= a).length - 1);
  const a = idx ? ats[idx] : 0;
  const k = idx ? interpolate(frame - a, [0, 14], [0, 1], { ...clamp, easing: ease }) : 1;
  const L = KX + BZ;
  const T = KT + BZ;
  const W = KW - 2 * BZ;
  const H = KB - KT - 2 * BZ;
  return (
    <div style={{ position: "absolute", left: L, top: T, width: W, height: H, borderRadius: 58, overflow: "hidden", backgroundColor: NAVY }}>
      {idx > 0 && k < 1 && <div style={{ position: "absolute", inset: 0, opacity: 1 - k }}><FullImg src={src(photos[idx - 1].asset)!} from={ats[idx - 1] ?? 0} /></div>}
      {photos[idx] && <div style={{ position: "absolute", inset: 0, opacity: k, transform: `rotate(${(1 - k) * -6}deg) scale(${1 + (1 - k) * 0.1})` }}><FullImg src={src(photos[idx].asset)!} from={a} /></div>}
      {over}
      {photos[idx]?.label && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 14, display: "flex", justifyContent: "center" }}>
          <div style={{ padding: "6px 22px", backgroundColor: "#FFFFFF", border: `4px solid ${GOLD2}`, borderRadius: 6, fontFamily: theme.headlineFont, fontWeight: 800, fontSize: 28, color: NAVY, textTransform: "uppercase", whiteSpace: "nowrap", boxShadow: "inset 0 2px 4px #0004" }}>{photos[idx].label}</div>
        </div>
      )}
      {/* crystal reflection */}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(125deg, #FFFFFF22 0%, transparent 30%, transparent 70%, #FFFFFF14 85%, transparent 100%)", pointerEvents: "none" }} />
    </div>
  );
};

// engraved gold plate on the bottom strap
const Plate: React.FC<{ n: number; text?: string; at?: number; children?: React.ReactNode }> = ({ n, text, at, children }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  if (at === undefined || frame < at || (!text && !children)) return null;
  const f = frame - at;
  const k = interpolate(f, [0, 10], [0, 1], { ...clamp, easing: ease });
  const eng = interpolate(f, [8, 30], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 110, width: 860, top: BT + 22, height: 190, borderRadius: 22, background: `linear-gradient(135deg, #F5DC9C, ${GOLD} 40%, ${GOLD2} 75%, #E9CB85)`, boxShadow: "0 10px 20px #0009, inset 0 0 0 4px #FFF1C4aa", transform: `translateY(${(1 - k) * 60}px) scale(${0.9 + 0.1 * k})`, opacity: k }}>
      {[[16, 16], [826, 16], [16, 156], [826, 156]].map(([x, y], i) => <div key={i} style={{ position: "absolute", left: x, top: y, width: 18, height: 18, borderRadius: 9, background: "radial-gradient(circle at 35% 35%, #FFF, #8A6A30)" }} />)}
      <div style={{ position: "absolute", left: 40, top: 32, width: 140, height: 126, borderRadius: 14, border: `4px solid ${NAVY}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: CINZEL, fontWeight: 700, color: NAVY, lineHeight: 1 }}>
        <span style={{ fontSize: 22, letterSpacing: 2 }}>SABAK</span><span style={{ fontSize: 60 }}>{n}</span>
      </div>
      {text && <div style={{ position: "absolute", left: 210, right: 40, top: 0, bottom: 0, display: "flex", alignItems: "center", fontFamily: CINZEL, fontWeight: 700, fontSize: 48, lineHeight: 1.1, color: "#3A2A12", textShadow: "0 1px 0 #FFF3CC, 0 -1px 0 #7A5A20", clipPath: `inset(-20% ${(1 - eng) * 100}% -20% 0)` }}><div><EmphasisText text={text} emphasisColor={RED} /></div></div>}
      {text && eng < 1 && <div style={{ position: "absolute", left: 210 + eng * 610, top: 50, width: 6, height: 90, backgroundColor: "#FFFFFF", boxShadow: "0 0 18px #FFFFFF" }} />}
      {children}
      {theme && null}
    </div>
  );
};

type WatchProps = { ot: OtStep; children?: React.ReactNode; noteAt?: number; finale?: boolean; punches?: number[]; plate?: React.ReactNode; logoSrc?: string };

const Watch: React.FC<WatchProps> = ({ ot, children, noteAt, finale, punches = [], plate, logoSrc }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: dur, fps } = useVideoConfig();
  const theme = useTheme();
  const n = ot.n ?? 1;
  const total = ot.total ?? 7;
  const cur = finale ? total : n;
  const punch = Math.max(0, ...punches.map((p) => (frame >= p && frame < p + 10 ? 1 - (frame - p) / 10 : 0)));
  const race = interpolate(frame, [0, 22], [0, 60], clamp);
  const secs = frame < 22 ? race : 60 + (frame - 22) / fps;
  const glint = interpolate(frame, [4, 26], [-40, 140], clamp);
  const flare = interpolate(frame, [dur - 14, dur - 7, dur - 1], [0, 1, 0.2], clamp);
  const dim = interpolate(frame, [dur - 10, dur - 1], [0, 0.7], clamp);
  const nextAt = dur - 50;
  const holeX = (i: number) => 150 + i * (780 / (total - 1));
  const ticks = 60;
  return (
    <AbsoluteFill style={{ backgroundColor: "#140D09", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: CH, overflow: "hidden", background: "radial-gradient(circle at 50% 50%, #3A2A20, #120B07)" }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + punch * 0.012})` }}>
          {/* top strap */}
          <div style={{ position: "absolute", left: 80, width: 920, top: TT - 20, height: TB - TT + 40, background: `linear-gradient(90deg, #3E2414, ${LEATHER} 15%, #6A4128 50%, ${LEATHER} 85%, #3E2414)`, clipPath: "polygon(4% 0, 96% 0, 100% 100%, 0 100%)", boxShadow: "0 10px 30px #000" }}>
            <div style={{ position: "absolute", inset: "0 34px", borderLeft: `3px dashed ${GOLD}66`, borderRight: `3px dashed ${GOLD}66` }} />
          </div>
          {/* bottom strap */}
          <div style={{ position: "absolute", left: 80, width: 920, top: BT - 20, height: CH - BT + 40, background: `linear-gradient(90deg, #3E2414, ${LEATHER} 15%, #6A4128 50%, ${LEATHER} 85%, #3E2414)`, clipPath: "polygon(0 0, 100% 0, 96% 100%, 4% 100%)" }}>
            <div style={{ position: "absolute", inset: "0 34px", borderLeft: `3px dashed ${GOLD}66`, borderRight: `3px dashed ${GOLD}66` }} />
          </div>
          {/* strap holes = countdown */}
          {Array.from({ length: total }, (_, i) => {
            const x = holeX(i);
            const isCur = i + 1 === cur;
            const lit = i + 1 <= cur;
            const last = i === total - 1;
            return (
              <div key={i} style={{ position: "absolute", left: x - 36, top: 1424, width: 72, height: 72, borderRadius: 36, backgroundColor: isCur ? (finale ? "#7DFFB0" : GOLD) : lit ? "#2A170C" : "#1E120A", border: `5px solid ${lit ? GOLD : "#8A6A4A"}`, boxShadow: isCur ? `0 0 26px ${finale ? "#7DFFB0" : GOLD}` : "inset 0 4px 8px #000", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: last ? 15 : 30, color: isCur ? NAVY : lit ? GOLD : "#8A6A4A", transform: `scale(${isCur ? 1 + 0.07 * Math.sin(frame / 4) : 1})` }}>{last ? "TRICK" : i + 1}</div>
            );
          })}
          {/* case */}
          <div style={{ position: "absolute", left: KX - 24, top: KT - 20, width: KW + 48, height: KB - KT + 40, borderRadius: 120, background: `linear-gradient(135deg, #F4D892, ${GOLD} 30%, ${GOLD2} 60%, #F0D08A)`, boxShadow: "0 24px 50px #000c, inset 0 0 0 3px #FFF1C4" }} />
          <div style={{ position: "absolute", left: KX + KW + 18, top: 720, width: 34, height: 120, borderRadius: 10, background: `repeating-linear-gradient(0deg, ${GOLD} 0 6px, ${GOLD2} 6px 10px)`, boxShadow: "4px 4px 8px #0008" }} />
          <div style={{ position: "absolute", left: KX, top: KT, width: KW, height: KB - KT, borderRadius: 100, backgroundColor: "#1A2236" }} />
          {/* bezel second ticks */}
          {Array.from({ length: ticks }, (_, i) => {
            // walk the rounded-rect perimeter
            const W = KW - 24;
            const H = KB - KT - 24;
            const per = 2 * (W + H);
            let d = ((i / ticks) * per + W / 2) % per;
            let x = 0, y = 0, rot = 0;
            if (d < W) { x = d; y = 0; rot = 0; } else if ((d -= W) < H) { x = W; y = d; rot = 90; } else if ((d -= H) < W) { x = W - d; y = H; rot = 0; } else { d -= W; x = 0; y = H - d; rot = 90; }
            const on = i < Math.floor(secs % 60) || (frame >= 22 && Math.floor(secs) % 60 === 0 && i === 0);
            const big = i % 5 === 0;
            return <div key={i} style={{ position: "absolute", left: KX + 12 + x - (rot ? (big ? 9 : 6) : 2), top: KT + 12 + y - (rot ? 2 : big ? 9 : 6), width: rot ? (big ? 18 : 12) : 4, height: rot ? 4 : big ? 18 : 12, backgroundColor: on ? TEAL : "#7A86A0", boxShadow: on ? `0 0 8px ${TEAL}` : undefined }} />;
          })}
          {children}
          {/* glass glint (entry) and flare (exit) */}
          <div style={{ position: "absolute", left: KX + BZ, top: KT + BZ, width: KW - 2 * BZ, height: KB - KT - 2 * BZ, borderRadius: 58, overflow: "hidden", pointerEvents: "none" }}>
            <div style={{ position: "absolute", inset: 0, background: `linear-gradient(115deg, transparent ${glint - 10}%, #FFFFFF77 ${glint}%, transparent ${glint + 10}%)` }} />
            <div style={{ position: "absolute", inset: 0, backgroundColor: `rgba(255,248,230,${flare * 0.8})` }} />
          </div>
          {logoSrc && <div style={{ position: "absolute", left: 540 - 110, top: KT - 14, width: 220, height: 64, borderRadius: 32, backgroundColor: NAVY, border: `3px solid ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center" }}><Img src={logoSrc} style={{ height: 50, objectFit: "contain", filter: "brightness(1.6)" }} /></div>}
          {plate ?? <Plate n={n} text={ot.note} at={noteAt} />}
          {ot.next && frame >= nextAt && (
            <div style={{ position: "absolute", left: KX + BZ + 24, top: KT + BZ + 24, zIndex: 6, padding: "10px 22px", borderRadius: 10, backgroundColor: LEATHER, border: `3px dashed ${GOLD}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: CREAM, textTransform: "uppercase", whiteSpace: "nowrap", transform: `scale(${pop(frame, nextAt, fps, 9)}) rotate(-2deg)`, transformOrigin: "left", boxShadow: "0 8px 16px #0008" }}>
              AGLA PAL: <EmphasisText text={ot.next} emphasisColor={GOLD} />
            </div>
          )}
        </div>
        <div style={{ position: "absolute", inset: 0, backgroundColor: `rgba(0,0,0,${dim})` }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: CH, height: 6, backgroundColor: GOLD }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: CH + 6, height: 4, backgroundColor: TEAL }} />
    </AbsoluteFill>
  );
};

const noteOf = (at: number) => (at < 9999 ? at : undefined);

const Hook: React.FC<SceneProps> = (props) => {
  const { ot, src, cue, logo } = useWw(props);
  const yaadAt = cue("ye", 14, 40);
  const promAt = cue(ot.endCue ?? "trick", yaadAt + 6, yaadAt + 40);
  const chips = ot.chips ?? [];
  const cAts = seq(chips, cue, promAt + 6, 30);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 50);
  return (
    <Watch ot={ot} logoSrc={src(logo?.asset)} punches={[yaadAt, promAt, ...cAts, ...pAts.slice(1)]}>
      <Dial photos={photos} ats={pAts} src={src} />
      <Foil text={ot.line ?? ""} at={4} top={34} size={120} serif />
      <Foil text="Ye naam *yaad hai?*" at={yaadAt} top={176} size={64} />
      <Tab text="Founder? *Trick end mein*" at={promAt} y={262} size={34} />
      {chips.map((c, i) => <Tab key={i} text={c.text} at={cAts[i]} y={334 - 72 * 0 + i * 0} size={30} />)}
    </Watch>
  );
};

const PhotosMode: React.FC<SceneProps> = (props) => {
  const { ot, src, cue, logo } = useWw(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(ot.cue, 4, 16);
  const chips = ot.chips ?? [];
  const ats = seq(chips, cue, 6, 30);
  const noteAt = cue(ot.noteCue, Math.max(tAt, ats[ats.length - 1] ?? 0) + 10, 9999);
  const long = (ot.title ?? "").replace(/\*/g, "").length * 100 * 0.6 > TW;
  return (
    <Watch ot={ot} logoSrc={src(logo?.asset)} punches={[tAt, ...ats, ...pAts.slice(1), noteAt]} noteAt={noteOf(noteAt)}>
      <Dial photos={photos} ats={pAts} src={src} />
      <Foil text={ot.title ?? ""} at={tAt} top={long ? 26 : 56} size={100} />
      {chips.map((c, i) => <Tab key={i} text={c.text} at={ats[i]} x={chips.length > 1 ? TX + 40 + i * (TW / chips.length) : undefined} y={long ? 270 : 220} size={chips.length > 2 ? 36 : 40} />)}
    </Watch>
  );
};

const Duel: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ot, src, cue, logo } = useWw(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const cards = ot.cards ?? [];
  const ats = seq(cards, cue, 30, 50);
  const noteAt = cue(ot.noteCue, (ats[ats.length - 1] ?? 30) + 10, 9999);
  return (
    <Watch ot={ot} logoSrc={src(logo?.asset)} punches={[...ats, ...ats.map((a) => a + 16), noteAt]} noteAt={noteOf(noteAt)}>
      <Dial photos={photos} ats={pAts} src={src} />
      <div style={{ position: "absolute", left: TX, width: TW, top: 50, display: "flex", gap: 30 }}>
        {cards.map((c, i) => {
          const on = frame >= ats[i];
          const stampAt = ats[i] + 16;
          return (
            <div key={i} style={{ position: "relative", flex: 1, height: 300, borderRadius: 18, backgroundColor: c.good ? "#6B4429" : "#3A2418", border: `4px dashed ${c.good ? GOLD : "#8A6A4A"}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: on ? 1 : 0.15, transform: `scale(${on ? pop(frame, ats[i], fps, 10) : 0.9})` }}>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 24, letterSpacing: 2, color: c.good ? GOLD : "#A88A6A" }}>{c.label}</div>
              <div style={{ fontFamily: CINZEL, fontWeight: 700, fontSize: 52, lineHeight: 1.05, color: c.good ? GOLD : "#C9B29A", textAlign: "center", textTransform: "uppercase" }}>{c.big}</div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 700, fontSize: 28, color: CREAM, opacity: 0.85 }}>{c.note}</div>
              {c.stamp && frame >= stampAt && <div style={{ position: "absolute", top: -22, right: -10, padding: "2px 16px", border: `5px solid ${c.good ? TEAL : RED}`, backgroundColor: CREAM, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 28, color: c.good ? "#127A86" : RED, transform: `rotate(${c.good ? 8 : -8}deg) scale(${interpolate(frame - stampAt, [0, 6], [2.2, 1], clamp)})` }}>{c.stamp}</div>}
            </div>
          );
        })}
      </div>
    </Watch>
  );
};

const Meter: React.FC<SceneProps> = (props) => {
  const { frame, theme, ot, src, cue, logo } = useWw(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const m = ot.meter ?? { value: 1, label: "" };
  const from = m.from ?? 0;
  const tAt = cue(ot.cue, 4, 16);
  const mAt = cue(m.cue, tAt + 10, 50);
  const k = interpolate(frame, [mAt, mAt + 40], [0, 1], { ...clamp, easing: ease });
  const v = from + (m.value - from) * k;
  const noteAt = cue(ot.noteCue, mAt + 45, 9999);
  const dec = String(m.value).includes(".") ? 1 : 0;
  return (
    <Watch ot={ot} logoSrc={src(logo?.asset)} punches={[tAt, mAt, mAt + 40, noteAt]} noteAt={noteOf(noteAt)}>
      <Dial photos={photos} ats={pAts} src={src} />
      <Foil text={ot.title ?? ""} at={tAt} top={30} size={86} />
      {frame >= mAt && <div style={{ position: "absolute", left: TX, width: TW, top: 132, display: "flex", alignItems: "center", justifyContent: "center", gap: 26 }}>
        <div style={{ fontFamily: CINZEL, fontWeight: 700, fontSize: 150, color: GOLD, lineHeight: 1, textShadow: "0 4px 0 #1A0F08" }}>{v.toFixed(dec)}<span style={{ fontSize: 70 }}>{m.unit ?? ""}</span></div>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: CREAM, textTransform: "uppercase", maxWidth: 360, opacity: k >= 1 ? 1 : 0.35 }}><EmphasisText text={m.label} emphasisColor={GOLD} /></div>
      </div>}
    </Watch>
  );
};

const TagAsk: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ot, src, cue, dur, logo } = useWw(props);
  const chips = ot.chips ?? [];
  const cAts = seq(chips, cue, 30, 40);
  const tAt = cue(ot.endCue ?? "tag", (cAts[cAts.length - 1] ?? 30) + 10, dur - 50);
  const handle = ot.line ?? "@dost_ka_naam";
  const hAt = Math.max(40, tAt - 30);
  const photos = ot.photos ?? [];
  return (
    <Watch ot={ot} logoSrc={src(logo?.asset)} punches={[...cAts, hAt, tAt]}>
      <Dial photos={photos} ats={[0]} src={src} />
      <Foil text={ot.question ?? ""} at={6} top={36} size={70} />
      {chips.map((c, i) => <Tab key={i} text={c.text} at={cAts[i]} y={150 + i * 70} size={36} />)}
      <Foil text={handle} at={hAt} top={232} size={78} color="#8FE3EC" serif />
      {frame >= tAt && <div style={{ position: "absolute", left: KX + KW - 290, top: KT + BZ + 24, zIndex: 7, padding: "12px 30px", borderRadius: 999, backgroundColor: RED, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 36, color: "#FFFFFF", boxShadow: `0 0 24px ${RED}88`, transform: `scale(${pop(frame, tAt, fps, 9)}) rotate(-3deg)` }}>TAG KARO</div>}
    </Watch>
  );
};

const Heart: React.FC<SceneProps> = (props) => {
  const { frame, ot, src, cue, dur, logo } = useWw(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const qAt = cue(ot.quoteCue, 10, 40);
  const stampAt = cue(ot.stampCue, qAt + 10, dur - 80);
  const noteAt = cue(ot.noteCue, stampAt + 10, 9999);
  return (
    <Watch ot={ot} logoSrc={src(logo?.asset)} punches={[qAt, stampAt, ...pAts.slice(1), noteAt]} noteAt={noteOf(noteAt)}>
      <Dial photos={photos} ats={pAts} src={src} />
      {ot.quote && <Foil text={ot.quote} at={qAt} top={40} size={80} />}
      {ot.stamp && frame >= stampAt && <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center" }}><div style={{ padding: "6px 30px", borderRadius: 12, border: `6px solid ${GOLD}`, fontFamily: CINZEL, fontWeight: 700, fontSize: 60, color: GOLD, transform: `rotate(-3deg) scale(${interpolate(frame - stampAt, [0, 6], [2.2, 1], clamp)})` }}>{ot.stamp}</div></div>}
      <Glitter at={stampAt} />
    </Watch>
  );
};

const Lesson: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ot, src, cue, dur, logo } = useWw(props);
  const pts = ot.points ?? [];
  const ats = seq(pts, cue, 24, 30);
  const assetAt = cue(ot.assetCue, (ats[ats.length - 1] ?? 30) + 8, dur - 50);
  const photos = ot.photos ?? [];
  const plate = (
    <Plate n={ot.n ?? 7} at={assetAt}>
      <div style={{ position: "absolute", left: 210, right: 40, top: 30, transform: `scale(${pop(frame, assetAt, fps, 9)})`, transformOrigin: "left" }}>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 26, letterSpacing: 2, color: RED }}>BRAND ASSET: {ot.assetType?.toUpperCase()}</div>
        <div style={{ fontFamily: CINZEL, fontWeight: 700, fontSize: 52, lineHeight: 1.05, color: "#3A2A12" }}>{ot.assetName}</div>
      </div>
    </Plate>
  );
  return (
    <Watch ot={ot} finale logoSrc={src(logo?.asset)} punches={[...ats, assetAt]} plate={plate}>
      <Dial photos={photos.map((p) => ({ asset: p.asset, label: p.label ?? "Founder trick" }))} ats={[0]} src={src} over={<div style={{ position: "absolute", inset: 0, backgroundColor: "#00000088", display: "flex", alignItems: "center", justifyContent: "center" }}><WordSlam text="Founder trick" from={4} size={130} /></div>} />
      {pts.map((p, i) => <Foil key={i} text={p.text} at={ats[i]} top={56 + i * 130} size={58} color={i % 2 ? CREAM : GOLD} />)}
    </Watch>
  );
};

export const WristwatchScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.ww?.mode ?? "hook";
  const M = { hook: Hook, photos: PhotosMode, duel: Duel, meter: Meter, poll: TagAsk, tag: TagAsk, heart: Heart, lesson: Lesson }[mode];
  return <M {...props} />;
};
