// "jb" scenes: the reel is a velvet jewellery box, "KHAZANA". Each scene opens like a ring box (lid flips up, base
// drops away) on maroon velvet with a gold diamond weave and twinkling sparkles. Inside: an ornate gold photo frame
// (whole photo via FullImg), gold-foil headline, then the body: ivory tags, an 18K vs 22K card duel with stamps, a purity
// machine readout, A/B velvet boxes, a quote card, or the lesson on gold plaques. Countdown = a bangle stand: one gold
// bangle slides on per scene, bangle 7 = TRICK. Retention: box-open entry, gold glitter sweep exit, word-slam hook,
// hanging price-tag "AGLA" teaser, camera punches, gold confetti. No emojis, no sound effects.
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { FullImg } from "../../components/FullImg";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { JbStep, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const MAROON = "#6E0B24";
const DEEP = "#2E0410";
const GOLD = "#E8B64C";
const GOLD_L = "#FFF1B8";
const GOLD_D = "#A8741E";
const IVORY = "#FFF8EA";
const INK = "#2A1408";
const RED = "#D7263D";
const MINT = "#32CEAD";
const BLUE = "#1E88E5";
const GOLDGRAD = `linear-gradient(180deg, ${GOLD_L} 0%, ${GOLD} 45%, ${GOLD_D} 100%)`;
const PARTY = [GOLD, GOLD_L, "#FFFFFF", GOLD_D, RED];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

const FX = 70;
const FW = 940;
const FT = 150;
const FH = 640;
const TITLE = 826;
const BODY = 950;

const useJb = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const jb = props.scene.jb as JbStep;
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const words = props.words as Word[] | undefined;
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  return { frame, fps, dur: durationInFrames, theme, jb, src, cue, logo: props.scene.logo };
};

const seq = (items: { cue?: string }[] | undefined, cue: (c: string | undefined, a: number, f: number) => number, first = 6, gap = 30) => {
  const ats: number[] = [];
  (items ?? []).forEach((it, i) => ats.push(Math.max(i ? ats[i - 1] + 4 : first, cue(it.cue, i ? ats[i - 1] : 0, i ? ats[i - 1] + gap : first + 4))));
  return ats;
};

const Burst: React.FC<{ at: number; x?: number; y?: number; n?: number }> = ({ at, x = 540, y = 900, n = 34 }) => {
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < 0 || f > 28) return null;
  const k = interpolate(f, [0, 28], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 8 }}>
      {Array.from({ length: n }, (_, i) => {
        const ang = random(`ja${i}${at}`) * Math.PI * 2;
        const v = 300 + random(`jv${i}${at}`) * 600;
        return <div key={i} style={{ position: "absolute", left: x + Math.cos(ang) * v * k, top: y + Math.sin(ang) * v * k + 700 * k * k, width: 16, height: 16, backgroundColor: PARTY[i % PARTY.length], opacity: 1 - k * 0.7, transform: `rotate(${45 + f * (10 + i)}deg)` }} />;
      })}
    </div>
  );
};

const Sparkle: React.FC<{ x: number; y: number; s: number; phase: number }> = ({ x, y, s, phase }) => {
  const frame = useCurrentFrame();
  const t = (Math.sin(frame / 9 + phase) + 1) / 2;
  return (
    <svg width={s} height={s} viewBox="0 0 40 40" style={{ position: "absolute", left: x, top: y, opacity: 0.2 + t * 0.8, transform: `scale(${0.5 + t * 0.6}) rotate(${frame * 0.8 + phase * 40}deg)` }}>
      <path d="M20 0 L24 16 L40 20 L24 24 L20 40 L16 24 L0 20 L16 16 Z" fill={GOLD_L} />
    </svg>
  );
};

const GoldText: React.FC<{ children: React.ReactNode; size: number; style?: React.CSSProperties }> = ({ children, size, style }) => {
  const theme = useTheme();
  return <span style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1.02, textTransform: "uppercase", background: GOLDGRAD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: "drop-shadow(0 4px 0 #00000088)", ...style }}>{children}</span>;
};

// multi-word *emphasis* headline: gold foil, emphasis in ivory on a red ribbon
const Headline: React.FC<{ text: string; at: number; top?: number; size?: number }> = ({ text, at, top = TITLE, size = 76 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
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
    <div style={{ position: "absolute", left: 50, right: 50, top, textAlign: "center" }}>
      {words.map(({ w, em }, i) => {
        const q = frame >= at + i * 3 ? pop(frame, at + i * 3, fps, 12) : 0;
        return (
          <span key={i} style={{ display: "inline-block", margin: "0 10px", opacity: Math.min(1, q * 2), transform: `translateY(${(1 - q) * 30}px)` }}>
            {em ? <span style={{ display: "inline-block", padding: "0 12px", backgroundColor: RED, borderRadius: 8 }}><span style={{ fontFamily: "inherit" }}><GoldText size={size} style={{ background: "none", color: IVORY, filter: "none" }}>{w}</GoldText></span></span> : <GoldText size={size}>{w}</GoldText>}
          </span>
        );
      })}
    </div>
  );
};

const Tag: React.FC<{ text: string; at: number; x: number; y: number; size?: number; tilt?: number; bg?: string; fg?: string }> = ({ text, at, x, y, size = 54, tilt = 0, bg = IVORY, fg = INK }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, padding: "12px 30px 12px 54px", borderRadius: "14px 40px 40px 14px", backgroundColor: bg, border: `5px solid ${GOLD}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, color: fg, textTransform: "uppercase", whiteSpace: "nowrap", boxShadow: "0 10px 22px #0008", transform: `rotate(${tilt}deg) scale(${pop(frame, at, fps, 10)})`, transformOrigin: "left" }}>
      <div style={{ position: "absolute", left: 16, top: "50%", width: 20, height: 20, marginTop: -10, borderRadius: 10, backgroundColor: MAROON, border: `3px solid ${GOLD}` }} />
      <EmphasisText text={text} emphasisColor={bg === RED ? GOLD_L : RED} />
    </div>
  );
};

const Corner: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <svg width={70} height={70} viewBox="0 0 70 70" style={{ position: "absolute", left: x, top: y, transform: `rotate(${r}deg)` }}>
    <circle cx="35" cy="35" r="18" fill={GOLD} stroke={GOLD_D} strokeWidth="4" />
    <circle cx="35" cy="35" r="8" fill={RED} stroke={GOLD_L} strokeWidth="3" />
    {[0, 90, 180, 270].map((a) => <path key={a} d="M35 4 Q42 14 35 17 Q28 14 35 4 Z" fill={GOLD_L} transform={`rotate(${a} 35 35)`} />)}
  </svg>
);

const Photos: React.FC<{ photos: { asset: string; label?: string }[]; ats: number[]; src: (a?: string | null) => string | undefined }> = ({ photos, ats, src }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  if (!photos.length) return null;
  const idx = Math.max(0, ats.filter((a) => frame >= a).length - 1);
  const a = ats[idx] ?? 0;
  const p = photos[idx];
  const k = idx > 0 ? interpolate(frame - a, [0, 14], [0, 1], { ...clamp, easing: ease }) : 1;
  return (
    <>
      {idx > 0 && k < 1 && <div style={{ position: "absolute", inset: 0 }}><FullImg src={src(photos[idx - 1].asset)!} from={ats[idx - 1] ?? 0} /></div>}
      <div key={idx} style={{ position: "absolute", inset: 0, clipPath: `circle(${k * 75}% at 50% 50%)` }}>
        <FullImg src={src(p.asset)!} from={a} />
        {p.label && <div style={{ position: "absolute", left: 16, bottom: 16, padding: "6px 16px", borderRadius: 8, backgroundColor: "#000000AA", border: `2px solid ${GOLD}`, fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 26, color: GOLD_L, textTransform: "uppercase" }}>{p.label}</div>}
      </div>
      {idx > 0 && k < 1 && <div style={{ position: "absolute", left: "50%", top: "50%", width: k * 1500, height: k * 1500, marginLeft: -k * 750, marginTop: -k * 750, borderRadius: "50%", border: `10px solid ${GOLD}`, boxShadow: `0 0 30px ${GOLD}` }} />}
    </>
  );
};

const Box: React.FC<{ jb: JbStep; children?: React.ReactNode; photo: React.ReactNode; punches?: number[]; finale?: boolean; logoSrc?: string }> = ({ jb, children, photo, punches = [], finale, logoSrc }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const theme = useTheme();
  const n = jb.n ?? 1;
  const total = jb.total ?? 7;
  const punch = Math.max(0, ...punches.map((p) => (frame >= p && frame < p + 10 ? 1 - (frame - p) / 10 : 0)));
  const nextAt = durationInFrames - 50;
  const open = interpolate(frame, [2, 18], [0, 1], { ...clamp, easing: ease });
  const sweep = frame >= durationInFrames - 12 ? (frame - (durationInFrames - 12)) / 12 : 0;
  const done = finale ? total : n - 1;
  const slideK = finale ? interpolate(frame, [10, 40], [0, 1], clamp) : interpolate(frame, [durationInFrames * 0.35, durationInFrames * 0.6], [0, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, ${MAROON}, ${DEEP} 75%)`, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, backgroundImage: `repeating-linear-gradient(45deg, ${GOLD}14 0 2px, transparent 2px 60px), repeating-linear-gradient(-45deg, ${GOLD}14 0 2px, transparent 2px 60px)` }} />
      {Array.from({ length: 18 }, (_, i) => <Sparkle key={i} x={random(`kx${i}`) * 1040} y={random(`ky${i}`) * 1400} s={24 + (i % 3) * 14} phase={i * 1.3} />)}
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + punch * 0.03})`, transformOrigin: "540px 700px" }}>
        {/* header */}
        <div style={{ position: "absolute", left: 40, top: 40, height: 76, padding: "0 22px", borderRadius: 40, backgroundColor: IVORY, border: `4px solid ${GOLD}`, display: "flex", alignItems: "center" }}>
          {logoSrc && <Img src={logoSrc} style={{ height: 58, objectFit: "contain" }} />}
        </div>
        <div style={{ position: "absolute", right: 40, top: 44, padding: "10px 26px", borderRadius: 12, background: GOLDGRAD, border: `3px solid ${GOLD_L}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 36, color: INK, letterSpacing: 2, boxShadow: "0 8px 16px #0008" }}>KHAZANA {n}/{total}</div>
        {/* ornate frame */}
        <div style={{ position: "absolute", left: FX - 18, top: FT - 18, width: FW + 36, height: FH + 36, borderRadius: 18, background: GOLDGRAD, boxShadow: `0 0 50px ${GOLD}55, 0 24px 40px #000A` }} />
        <div style={{ position: "absolute", left: FX - 6, top: FT - 6, width: FW + 12, height: FH + 12, borderRadius: 10, border: `3px solid ${GOLD_D}` }} />
        <div style={{ position: "absolute", left: FX, top: FT, width: FW, height: FH, overflow: "hidden", backgroundColor: "#111", borderRadius: 6 }}>{photo}</div>
        <Corner x={FX - 52} y={FT - 52} r={0} />
        <Corner x={FX + FW - 18} y={FT - 52} r={90} />
        <Corner x={FX - 52} y={FT + FH - 18} r={270} />
        <Corner x={FX + FW - 18} y={FT + FH - 18} r={180} />
        {children}
        {jb.next && frame >= nextAt && (() => {
          const sw = Math.sin((frame - nextAt) / 6) * 8 * Math.max(0, 1 - (frame - nextAt) / 40);
          return (
            <div style={{ position: "absolute", right: 90, top: FT + FH - 120, transformOrigin: "50% -60px", transform: `rotate(${sw - 6}deg) scale(${pop(frame, nextAt, fps, 9)})` }}>
              <svg width={6} height={60} style={{ position: "absolute", left: "50%", top: -60 }}><line x1="3" y1="0" x2="3" y2="60" stroke={GOLD_L} strokeWidth="4" /></svg>
              <div style={{ padding: "14px 24px 14px 46px", borderRadius: "10px 30px 30px 10px", backgroundColor: IVORY, border: `5px solid ${RED}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 34, color: INK, textTransform: "uppercase", boxShadow: "0 12px 24px #000A", position: "relative" }}>
                <div style={{ position: "absolute", left: 14, top: "50%", width: 18, height: 18, marginTop: -9, borderRadius: 9, backgroundColor: RED }} />
                <span style={{ color: RED }}>AGLA:</span> <EmphasisText text={jb.next} emphasisColor={RED} />
              </div>
            </div>
          );
        })()}
      </div>
      {/* bangle stand countdown */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1440, height: 120, background: `linear-gradient(180deg, ${DEEP}, #1A020A)` }}>
        <div style={{ position: "absolute", left: 60, right: 60, top: 60, height: 12, borderRadius: 6, background: GOLDGRAD }} />
        {Array.from({ length: total }, (_, i) => {
          const isDone = i < done || (i === done && !finale && slideK >= 1);
          const now = i === done && !finale;
          const k = isDone ? 1 : now ? slideK : finale && i < total ? 1 : 0;
          const last = i === total - 1;
          const x = 120 + i * 140;
          const lit = k >= 1 || (finale && i <= total - 1 && frame > 10 + i * 4);
          return (
            <div key={i} style={{ position: "absolute", left: x - 40 + (1 - k) * 300 * (now ? 1 : 0), top: 18, width: 80, height: 96, opacity: k > 0 || !now ? 1 : 0 }}>
              <div style={{ position: "absolute", left: 14, top: 0, width: 52, height: 96, borderRadius: "50%", border: `10px solid ${lit ? (last ? RED : GOLD) : "#FFFFFF22"}`, boxShadow: lit ? `0 0 ${last ? 30 : 14}px ${last ? RED : GOLD}` : "none" }} />
              {last && <div style={{ position: "absolute", left: -10, right: -10, top: 34, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 18, color: lit ? IVORY : "#FFFFFF66" }}>TRICK</div>}
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 60, top: 82, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 24, color: GOLD_L, letterSpacing: 2 }}>{finale ? "SAATON KANGAN: TRICK KHULA" : n >= total - 1 ? "BAS AUR 1 KANGAN" : `KANGAN ${n}/${total}`}</div>
      </div>
      {/* ring-box open entry */}
      {open < 1 && (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 960, perspective: 1600, zIndex: 9 }}>
            <div style={{ position: "absolute", inset: 0, transformOrigin: "50% 0%", transform: `rotateX(${open * 110}deg)`, background: `linear-gradient(180deg, ${MAROON}, ${DEEP})`, borderBottom: `12px solid ${GOLD}`, opacity: 1 - open * 0.3 }}>
              <div style={{ position: "absolute", left: "50%", bottom: 30, width: 120, height: 60, marginLeft: -60, borderRadius: "0 0 60px 60px", background: GOLDGRAD }} />
            </div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 960 + open * 1000, height: 960, background: `linear-gradient(180deg, ${DEEP}, ${MAROON})`, borderTop: `12px solid ${GOLD}`, zIndex: 9 }} />
        </>
      )}
      {/* gold glitter sweep exit */}
      {sweep > 0 && (
        <div style={{ position: "absolute", inset: 0, zIndex: 9, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: -1400 + sweep * 2600, top: -400, width: 1100, height: 2800, background: `linear-gradient(90deg, transparent, ${GOLD} 30%, ${GOLD_L} 50%, ${GOLD} 70%, ${DEEP})`, transform: "rotate(18deg)" }} />
          {Array.from({ length: 30 }, (_, i) => <div key={i} style={{ position: "absolute", left: -600 + sweep * 2000 + random(`gx${i}`) * 500, top: random(`gy${i}`) * 1920, width: 14, height: 14, backgroundColor: GOLD_L, transform: "rotate(45deg)", opacity: 0.9 }} />)}
          <div style={{ position: "absolute", inset: 0, backgroundColor: DEEP, opacity: Math.max(0, sweep - 0.5) * 2 }} />
        </div>
      )}
      {/* caption strip */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, bottom: 0, background: `linear-gradient(180deg, #1A020A, #0A0004)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, height: 8, background: GOLDGRAD }} />
    </AbsoluteFill>
  );
};

const WordSlam: React.FC<{ text: string; from: number; size: number }> = ({ text, from, size }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 24px", padding: "0 30px" }}>
      {text.split(" ").map((w, i) => {
        const a = from + i * 7;
        if (frame < a) return <span key={i} style={{ opacity: 0 }}><GoldText size={size}>{w}</GoldText></span>;
        const k = interpolate(frame, [a, a + 6], [0, 1], { ...clamp, easing: ease });
        return <span key={i} style={{ display: "inline-block", transform: `scale(${2.4 - 1.4 * k}) rotate(${(1 - k) * (i % 2 ? 8 : -8)}deg)` }}><GoldText size={size}>{w}</GoldText></span>;
      })}
    </div>
  );
};

const Hook: React.FC<SceneProps> = (props) => {
  const { frame, jb, src, cue, logo } = useJb(props);
  const yaadAt = cue("ye", 14, 50);
  const promAt = cue(jb.endCue ?? "trick", yaadAt + 6, yaadAt + 40);
  const photoAt = cue(jb.cue, promAt + 6, promAt + 40);
  const chips = jb.chips ?? [];
  const ats = seq(chips, cue, photoAt + 10, 30);
  return (
    <Box jb={jb} punches={[yaadAt, promAt, photoAt, ...ats]} logoSrc={src(logo?.asset)} photo={
      <>
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle, ${MAROON}, ${DEEP})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {Array.from({ length: 12 }, (_, i) => <div key={i} style={{ position: "absolute", left: "50%", top: "50%", width: 1400, height: 60, marginLeft: -700, marginTop: -30, background: `linear-gradient(90deg, transparent, ${GOLD}33, transparent)`, transform: `rotate(${i * 15 + frame * 0.5}deg)` }} />)}
          <WordSlam text={jb.line ?? ""} from={18} size={150} />
        </div>
        {frame >= photoAt && <div style={{ position: "absolute", inset: 0, clipPath: `circle(${interpolate(frame - photoAt, [0, 14], [0, 75], { ...clamp, easing: ease })}% at 50% 50%)` }}><Photos photos={jb.photos ?? []} ats={[photoAt]} src={src} /></div>}
      </>
    }>
      <Tag text="Ye naam yaad hai?" at={yaadAt} x={80} y={TITLE + 20} size={64} tilt={-2} />
      <Tag text="Founder? *trick end mein*" at={promAt} x={110} y={TITLE + 160} size={50} tilt={1.5} />
      {chips.map((c, i) => <Tag key={i} text={c.text} at={ats[i]} x={140 + i * 30} y={TITLE + 290 + i * 120} size={56} tilt={-1.5} bg={RED} fg={IVORY} />)}
    </Box>
  );
};

const PhotosMode: React.FC<SceneProps> = (props) => {
  const { jb, src, cue } = useJb(props);
  const photos = jb.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(jb.cue, 4, 16);
  const chips = jb.chips ?? [];
  const ats = seq(chips, cue, tAt + 18, 30);
  return (
    <Box jb={jb} punches={[tAt, ...ats, ...pAts.slice(1)]} logoSrc={src(props.scene.logo?.asset)} photo={<Photos photos={photos} ats={pAts} src={src} />}>
      <Headline text={jb.title ?? ""} at={tAt} />
      {chips.map((c, i) => <Tag key={i} text={c.text} at={ats[i]} x={80 + (i % 2) * 160} y={BODY + 80 + i * 140} size={58} tilt={i % 2 ? 2 : -2} bg={i === 2 ? RED : IVORY} fg={i === 2 ? IVORY : INK} />)}
    </Box>
  );
};

const Duel: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, jb, src, cue } = useJb(props);
  const photos = jb.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(jb.cue, 4, 16);
  const cards = jb.cards ?? [];
  const ats = seq(cards, cue, tAt + 16, 50);
  return (
    <Box jb={jb} punches={[tAt, ...ats, ...ats.map((a) => a + 16), ...pAts.slice(1)]} logoSrc={src(props.scene.logo?.asset)} photo={<Photos photos={photos} ats={pAts} src={src} />}>
      <Headline text={jb.title ?? ""} at={tAt} />
      <div style={{ position: "absolute", left: 60, right: 60, top: BODY + 50, display: "flex", gap: 30 }}>
        {cards.map((c, i) => {
          const on = frame >= ats[i];
          const stampAt = ats[i] + 16;
          return (
            <div key={i} style={{ position: "relative", flex: 1, height: 400, borderRadius: 30, background: c.good ? GOLDGRAD : "linear-gradient(180deg, #4A3A40, #241A1E)", border: `6px solid ${c.good ? GOLD_L : "#6B5A60"}`, boxShadow: c.good && on ? `0 0 60px ${GOLD}` : "0 14px 28px #0008", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, opacity: on ? 1 : 0.15, transform: `scale(${on ? pop(frame, ats[i], fps, 10) : 0.9}) rotate(${i ? 2 : -2}deg)` }}>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 170, lineHeight: 1, color: c.good ? INK : "#C9B8BE" }}>{c.big}</div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 46, color: c.good ? INK : "#C9B8BE", textTransform: "uppercase" }}>{c.label}</div>
              <div style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 32, color: c.good ? MAROON : "#A8979D", textAlign: "center", padding: "0 20px", lineHeight: 1.15 }}>{c.note}</div>
              {c.stamp && frame >= stampAt && (
                <div style={{ position: "absolute", top: 26, right: -14, padding: "8px 20px", borderRadius: 10, border: `6px solid ${c.good ? MINT : RED}`, backgroundColor: "#FFFFFFEE", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 44, color: c.good ? "#0F8A70" : RED, transform: `rotate(${c.good ? 8 : -10}deg) scale(${interpolate(frame - stampAt, [0, 6], [2.2, 1], clamp)})` }}>{c.stamp}</div>
              )}
            </div>
          );
        })}
      </div>
      {cards.map((c, i) => c.good ? <Burst key={i} at={ats[i] + 16} x={i ? 780 : 300} y={BODY + 250} n={30} /> : null)}
    </Box>
  );
};

const Meter: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, jb, src, cue } = useJb(props);
  const photos = jb.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(jb.cue, 4, 16);
  const m = jb.meter ?? { value: 91.6, label: "22 KARAT" };
  const mAt = cue(m.cue, tAt + 10, tAt + 40);
  const k = interpolate(frame, [mAt, mAt + 40], [0, 1], { ...clamp, easing: ease });
  const v = m.value * k;
  const chips = jb.chips ?? [];
  const ats = seq(chips, cue, mAt + 44, 30);
  const scan = (frame - mAt) % 30;
  return (
    <Box jb={jb} punches={[tAt, mAt, mAt + 40, ...ats, ...pAts.slice(1)]} logoSrc={src(props.scene.logo?.asset)} photo={<Photos photos={photos} ats={pAts} src={src} />}>
      <Headline text={jb.title ?? ""} at={tAt} />
      <div style={{ position: "absolute", left: 70, right: 70, top: BODY + 40, height: 340, borderRadius: 30, background: "linear-gradient(180deg, #D9D9DE, #9EA0A8)", border: `6px solid ${GOLD}`, boxShadow: "0 20px 40px #000A", padding: 26 }}>
        <div style={{ position: "relative", height: "100%", borderRadius: 18, backgroundColor: "#06140F", overflow: "hidden", border: "4px solid #222", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 }}>
          <div style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 28, letterSpacing: 6, color: "#6FE3B5" }}>PURITY CHECK</div>
          <div style={{ fontFamily: "'Courier New', monospace", fontWeight: 700, fontSize: 130, lineHeight: 1, color: "#7CFFCB", textShadow: "0 0 20px #3BFFA8" }}>{frame >= mAt ? v.toFixed(1) : "--.-"}%</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 48, color: k >= 1 ? GOLD : "#3F6B5A", transform: `scale(${k >= 1 ? pop(frame, mAt + 40, fps, 9) : 1})` }}>{k >= 1 ? m.label : "SCANNING..."}</div>
          {frame >= mAt && k < 1 && <div style={{ position: "absolute", left: 0, right: 0, top: `${(scan / 30) * 100}%`, height: 6, backgroundColor: "#7CFFCB", boxShadow: "0 0 20px #7CFFCB" }} />}
        </div>
      </div>
      {chips.map((c, i) => <Tag key={i} text={c.text} at={ats[i]} x={90 + i * 40} y={BODY + 410 + i * 0} size={50} tilt={-2} bg={RED} fg={IVORY} />)}
      <Burst at={mAt + 40} x={540} y={BODY + 200} n={30} />
    </Box>
  );
};

const Poll: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, jb, src, cue, dur } = useJb(props);
  const opts = jb.options ?? [];
  const ats = seq(opts, cue, 30, 40);
  const cAt = cue(jb.endCue, (ats[ats.length - 1] ?? 30) + 10, dur - 50);
  return (
    <Box jb={jb} punches={[...ats, cAt]} logoSrc={src(props.scene.logo?.asset)} photo={
      <>
        <Photos photos={jb.photos ?? []} ats={[0]} src={src} />
        <div style={{ position: "absolute", inset: 0, backgroundColor: "#2E0410C0", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
          <div style={{ padding: "6px 22px", borderRadius: 30, background: GOLDGRAD, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 34, color: INK, letterSpacing: 4 }}>AAPKI BAARI</div>
          <div style={{ padding: "0 40px", textAlign: "center", transform: `scale(${pop(frame, 4, fps, 10)})` }}><GoldText size={90}>{jb.question}</GoldText></div>
        </div>
      </>
    }>
      <div style={{ position: "absolute", left: 60, right: 60, top: TITLE + 10, display: "flex", gap: 30 }}>
        {opts.map((o, i) => {
          const on = frame >= ats[i];
          return (
            <div key={i} style={{ flex: 1, height: 380, borderRadius: 26, background: `linear-gradient(180deg, ${i ? "#8E1238" : "#5A0B3E"}, ${DEEP})`, border: `6px solid ${GOLD}`, boxShadow: on ? `0 0 40px ${GOLD}66` : "none", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18, padding: 20, opacity: on ? 1 : 0, transform: `scale(${on ? pop(frame, ats[i], fps, 10) : 0.5}) rotate(${i ? 2 : -2}deg)` }}>
              <div style={{ width: 120, height: 120, borderRadius: 60, background: GOLDGRAD, color: INK, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 76, display: "flex", alignItems: "center", justifyContent: "center" }}>{"AB"[i]}</div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 48, color: IVORY, textTransform: "uppercase", textAlign: "center", lineHeight: 1.05 }}><EmphasisText text={o.text} emphasisColor={GOLD} /></div>
            </div>
          );
        })}
      </div>
      <Tag text="Comment: *A ya B?*" at={cAt} x={250} y={TITLE + 430} size={60} tilt={-3} />
    </Box>
  );
};

const Heart: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, jb, src, cue, dur } = useJb(props);
  const photos = jb.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(jb.cue, 4, 16);
  const qAt = cue(jb.quoteCue, tAt + 10, tAt + 50);
  const stampAt = cue(jb.stampCue, qAt + 10, dur - 60);
  return (
    <Box jb={jb} punches={[tAt, qAt, stampAt, ...pAts.slice(1)]} logoSrc={src(props.scene.logo?.asset)} photo={<Photos photos={photos} ats={pAts} src={src} />}>
      <Headline text={jb.title ?? ""} at={tAt} />
      {jb.quote && frame >= qAt && (
        <div style={{ position: "absolute", left: 70, right: 70, top: BODY + 50, padding: "40px 40px", borderRadius: 24, backgroundColor: IVORY, border: `6px double ${GOLD_D}`, fontFamily: "Georgia, serif", fontStyle: "italic", fontWeight: 700, fontSize: 70, lineHeight: 1.12, color: INK, textAlign: "center", boxShadow: "0 20px 40px #000A", transform: `rotate(-1deg) scale(${pop(frame, qAt, fps, 10)})` }}>
          <EmphasisText text={`"${jb.quote}"`} emphasisColor={RED} />
        </div>
      )}
      {jb.stamp && frame >= stampAt && (
        <div style={{ position: "absolute", left: 0, right: 0, top: BODY + 320, display: "flex", justifyContent: "center" }}>
          <div style={{ padding: "12px 34px", borderRadius: 14, background: GOLDGRAD, border: `5px solid ${IVORY}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 66, color: INK, boxShadow: `0 0 40px ${GOLD}`, transform: `rotate(-5deg) scale(${interpolate(frame - stampAt, [0, 6], [2.2, 1], clamp)})` }}>{jb.stamp}</div>
        </div>
      )}
      <Burst at={stampAt} x={540} y={BODY + 420} n={30} />
    </Box>
  );
};

const Lesson: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, jb, src, cue, dur } = useJb(props);
  const pts = jb.points ?? [];
  const ats = seq(pts, cue, 24, 34);
  const assetAt = cue(jb.assetCue, (ats[ats.length - 1] ?? 30) + 8, dur - 50);
  return (
    <Box jb={jb} finale punches={[...ats, assetAt]} logoSrc={src(props.scene.logo?.asset)} photo={
      <>
        <Photos photos={jb.photos ?? []} ats={[0]} src={src} />
        <div style={{ position: "absolute", inset: 0, backgroundColor: "#2E0410B0", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ transform: `scale(${pop(frame, 6, fps, 10)})` }}><GoldText size={116} style={{ whiteSpace: "nowrap" }}>Founder trick</GoldText></div>
        </div>
      </>
    }>
      <div style={{ position: "absolute", left: 60, right: 60, top: TITLE + 10, display: "flex", flexDirection: "column", gap: 24 }}>
        {pts.map((p, i) => frame >= ats[i] && (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 22, padding: "20px 26px", borderRadius: 22, backgroundColor: IVORY, border: `5px solid ${GOLD}`, boxShadow: "0 12px 24px #0008", transform: `translateX(${(1 - pop(frame, ats[i], fps, 10)) * -900}px)` }}>
            <div style={{ width: 80, height: 80, borderRadius: 40, background: GOLDGRAD, color: INK, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 46, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{i + 1}</div>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 58, color: INK, textTransform: "uppercase", lineHeight: 1.02 }}><EmphasisText text={p.text} emphasisColor={RED} /></div>
          </div>
        ))}
      </div>
      {frame >= assetAt && (
        <div style={{ position: "absolute", left: 60, right: 60, top: TITLE + 330, padding: "28px 30px", borderRadius: 26, background: `linear-gradient(135deg, ${RED}, ${MAROON})`, border: `6px solid ${GOLD}`, boxShadow: `0 0 50px ${GOLD}66`, textAlign: "center", transform: `scale(${pop(frame, assetAt, fps, 9)})` }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 36, color: GOLD_L, letterSpacing: 3 }}>BRAND ASSET: {jb.assetType?.toUpperCase()}</div>
          <GoldText size={96}>{jb.assetName}</GoldText>
        </div>
      )}
      <Burst at={assetAt} x={540} y={TITLE + 420} n={40} />
    </Box>
  );
};

export const JewelScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.jb?.mode ?? "hook";
  const M = { hook: Hook, photos: PhotosMode, duel: Duel, meter: Meter, poll: Poll, tag: Poll, heart: Heart, lesson: Lesson }[mode];
  return <M {...props} />;
};
