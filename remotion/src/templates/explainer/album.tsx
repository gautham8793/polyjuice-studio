// "wa" scenes: the reel is a family wedding album, "SHUBH ALBUM". Each scene is one album page (panna) on festive red,
// under a swaying marigold toran with petals drifting down. The page has a maroon double border with mandala corners,
// a photo held by black photo corners that turns from sepia to colour (a memory coming alive), a handwritten caption,
// the body (tags, 18K vs 22K duel, purity readout, A/B poll, quote, lesson) and a "MARKETING SABAK" card that ties the
// beat to marketing. Countdown = the saat phere: seven diyas light one per page, the seventh is TRICK. Retention: page
// turn entry, marigold petal shower exit, word-slam hook, "AGLA PANNA" ribbon teaser, camera punches. No emojis, no SFX.
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { FullImg } from "../../components/FullImg";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { WaStep, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const HAND = loadCaveat("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;
const RED = "#8B0F1A";
const DEEP = "#3E060C";
const CREAM = "#FBF3E0";
const MAROON = "#7A1020";
const GOLD = "#E3A82B";
const GOLD_L = "#FFE08A";
const MARI = "#FF8C1A";
const MARI2 = "#FFC21A";
const INK = "#2B1608";
const PINK = "#E83E8C";
const MINT = "#1FA67A";
const SERIF = "Georgia, 'Times New Roman', serif";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

const PX = 40;
const PW = 1000;
const PT = 150;
const PB = 1420;
const IX = 90;
const IW = 900;
const IT = 262;
const IH = 560;
const CAP = 836;
const BODY = 920;
const NOTE = 1268;

const useWa = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const wa = props.scene.wa as WaStep;
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const words = props.words as Word[] | undefined;
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  return { frame, fps, dur: durationInFrames, theme, wa, src, cue, logo: props.scene.logo };
};

const seq = (items: { cue?: string }[] | undefined, cue: (c: string | undefined, a: number, f: number) => number, first = 6, gap = 30) => {
  const ats: number[] = [];
  (items ?? []).forEach((it, i) => ats.push(Math.max(i ? ats[i - 1] + 4 : first, cue(it.cue, i ? ats[i - 1] : 0, i ? ats[i - 1] + gap : first + 4))));
  return ats;
};

const Petals: React.FC<{ at: number; n?: number; dense?: boolean }> = ({ at, n = 40, dense }) => {
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < 0 || (!dense && f > 50)) return null;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 8 }}>
      {Array.from({ length: n }, (_, i) => {
        const x = random(`px${i}${at}`) * 1080;
        const sp = 30 + random(`ps${i}${at}`) * 30;
        const y = -100 - random(`py${i}${at}`) * (dense ? 1600 : 400) + f * sp;
        const s = 26 + (i % 4) * 10;
        return <div key={i} style={{ position: "absolute", left: x + Math.sin((f + i * 7) / 6) * 30, top: y, width: s, height: s * 0.7, borderRadius: "50% 50% 50% 0", backgroundColor: i % 3 ? MARI : MARI2, transform: `rotate(${f * 8 + i * 40}deg)`, opacity: 0.95 }} />;
      })}
    </div>
  );
};

const Toran: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 150, zIndex: 3 }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 22, background: `linear-gradient(90deg, ${MARI}, ${MARI2}, ${MARI})` }} />
      {Array.from({ length: 11 }, (_, s) => {
        const sway = Math.sin(frame / 14 + s) * 4;
        const len = s % 2 ? 6 : 4;
        return (
          <div key={s} style={{ position: "absolute", left: 20 + s * 104, top: 14, transformOrigin: "50% 0", transform: `rotate(${sway}deg)` }}>
            {Array.from({ length: len }, (_, j) => <div key={j} style={{ width: 30, height: 26, marginTop: -4, borderRadius: "50%", backgroundColor: j % 2 ? MARI2 : MARI, boxShadow: "inset 0 -4px 0 #0002" }} />)}
            <div style={{ width: 20, height: 34, marginLeft: 5, borderRadius: "50% 0 50% 0", backgroundColor: "#2E8B3E", transform: "rotate(45deg)" }} />
          </div>
        );
      })}
    </div>
  );
};

const Mandala: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={90} height={90} viewBox="0 0 90 90" style={{ position: "absolute", left: x, top: y, transform: `rotate(${frame * 0.4}deg)` }}>
      {Array.from({ length: 8 }, (_, i) => <ellipse key={i} cx="45" cy="20" rx="7" ry="16" fill="none" stroke={MAROON} strokeWidth="3" transform={`rotate(${i * 45} 45 45)`} />)}
      <circle cx="45" cy="45" r="10" fill={GOLD} stroke={MAROON} strokeWidth="3" />
    </svg>
  );
};

const Diya: React.FC<{ x: number; lit: boolean; big?: boolean; label?: string }> = ({ x, lit, big, label }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  const s = big ? 1.3 : 1;
  const fl = 1 + Math.sin(frame / 3 + x) * 0.08;
  return (
    <div style={{ position: "absolute", left: x - 45 * s, top: 0, width: 90 * s, height: 110 }}>
      {lit && (
        <svg width={40 * s} height={56 * s} viewBox="0 0 40 56" style={{ position: "absolute", left: 25 * s, top: 6, transform: `scaleY(${fl})`, transformOrigin: "50% 100%", filter: `drop-shadow(0 0 ${big ? 18 : 10}px ${MARI2})` }}>
          <path d="M20 2 C30 18 36 30 30 44 C26 52 14 52 10 44 C4 30 10 18 20 2 Z" fill={MARI2} />
          <path d="M20 18 C25 28 26 36 22 44 C20 47 18 47 16 44 C13 36 15 28 20 18 Z" fill="#FFFFFF" />
        </svg>
      )}
      <svg width={90 * s} height={40 * s} viewBox="0 0 90 40" style={{ position: "absolute", left: 0, top: 58 * s - (big ? 10 : 0) }}>
        <path d="M2 6 Q45 50 88 6 Z" fill={lit ? GOLD : "#6B3A30"} stroke={lit ? GOLD_L : "#8A5246"} strokeWidth="3" />
      </svg>
      {label && <div style={{ position: "absolute", left: -20, right: -20, top: 96, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 18, color: lit ? GOLD_L : "#FFFFFF77" }}>{label}</div>}
    </div>
  );
};

const Tag: React.FC<{ text: string; at: number; x: number; y: number; size?: number; tilt?: number; bg?: string; fg?: string }> = ({ text, at, x, y, size = 52, tilt = 0, bg = GOLD_L, fg = INK }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, padding: "10px 26px", borderRadius: 14, backgroundColor: bg, border: `4px solid ${MAROON}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, color: fg, textTransform: "uppercase", whiteSpace: "nowrap", boxShadow: `5px 5px 0 ${MAROON}`, transform: `rotate(${tilt}deg) scale(${pop(frame, at, fps, 10)})`, transformOrigin: "left" }}>
      <EmphasisText text={text} emphasisColor={bg === MAROON || bg === RED ? GOLD_L : RED} />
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
    <div style={{ position: "absolute", left: IX, width: IW, top, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1.04, color: MAROON, textTransform: "uppercase" }}>
      {words.map(({ w, em }, i) => {
        const q = frame >= at + i * 3 ? pop(frame, at + i * 3, fps, 12) : 0;
        return <span key={i} style={{ display: "inline-block", margin: "0 9px", color: em ? MARI : MAROON, opacity: Math.min(1, q * 2), transform: `translateY(${(1 - q) * 30}px)` }}>{w}</span>;
      })}
    </div>
  );
};

// sepia memory that comes alive in colour
const Photos: React.FC<{ photos: { asset: string; label?: string }[]; ats: number[]; src: (a?: string | null) => string | undefined }> = ({ photos, ats, src }) => {
  const frame = useCurrentFrame();
  if (!photos.length) return null;
  const idx = Math.max(0, ats.filter((a) => frame >= a).length - 1);
  const a = ats[idx] ?? 0;
  const p = photos[idx];
  const sep = interpolate(frame - a, [0, 26], [1, 0], clamp);
  const k = idx > 0 ? interpolate(frame - a, [0, 12], [0, 1], { ...clamp, easing: ease }) : 1;
  return (
    <>
      {idx > 0 && k < 1 && <div style={{ position: "absolute", inset: 0 }}><FullImg src={src(photos[idx - 1].asset)!} from={ats[idx - 1] ?? 0} /></div>}
      <div key={idx} style={{ position: "absolute", inset: 0, opacity: k, filter: `sepia(${sep}) saturate(${1 - sep * 0.4}) brightness(${1 + sep * 0.05})` }}>
        <FullImg src={src(p.asset)!} from={a} />
      </div>
    </>
  );
};

const Caption: React.FC<{ photos: { label?: string }[]; ats: number[] }> = ({ photos, ats }) => {
  const frame = useCurrentFrame();
  const idx = Math.max(0, ats.filter((a) => frame >= a).length - 1);
  const p = photos[idx];
  if (!p?.label) return null;
  const k = interpolate(frame - (ats[idx] ?? 0), [6, 22], [0, 1], clamp);
  return <div key={idx} style={{ position: "absolute", left: IX, width: IW, top: CAP, textAlign: "center", fontFamily: HAND, fontWeight: 700, fontSize: 56, lineHeight: 1, color: INK, clipPath: `inset(-20% ${(1 - k) * 100}% -20% 0)` }}>{p.label}</div>;
};

const Album: React.FC<{ wa: WaStep; children?: React.ReactNode; photo: React.ReactNode; photos?: { label?: string }[]; pAts?: number[]; punches?: number[]; finale?: boolean; logoSrc?: string }> = ({ wa, children, photo, photos, pAts, punches = [], finale, logoSrc }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const theme = useTheme();
  const n = wa.n ?? 1;
  const total = wa.total ?? 7;
  const punch = Math.max(0, ...punches.map((p) => (frame >= p && frame < p + 10 ? 1 - (frame - p) / 10 : 0)));
  const nextAt = durationInFrames - 50;
  const turn = interpolate(frame, [0, 14], [80, 0], { ...clamp, easing: ease });
  const shower = durationInFrames - 16;
  const lit = finale ? total : n - 1 + (frame > durationInFrames * 0.5 ? 1 : 0);
  const noteAt = wa.noteAt ?? durationInFrames - 80;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 35%, ${RED}, ${DEEP} 80%)`, overflow: "hidden" }}>
      {/* ambient petals */}
      {Array.from({ length: 14 }, (_, i) => {
        const y = ((random(`ay${i}`) * 1920 + frame * (1.5 + random(`av${i}`) * 1.5)) % 2000) - 80;
        return <div key={i} style={{ position: "absolute", left: random(`ax${i}`) * 1080 + Math.sin(frame / 20 + i) * 20, top: y, width: 22, height: 16, borderRadius: "50% 50% 50% 0", backgroundColor: i % 2 ? MARI : MARI2, opacity: 0.5, transform: `rotate(${frame * 3 + i * 50}deg)` }} />;
      })}
      <Toran />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + punch * 0.03})`, transformOrigin: "540px 760px", perspective: 2400 }}>
        <div style={{ position: "absolute", inset: 0, transformOrigin: `${PX}px 50%`, transform: `rotateY(${-turn}deg)` }}>
          {/* page */}
          <div style={{ position: "absolute", left: PX, top: PT, width: PW, height: PB - PT, backgroundColor: CREAM, borderRadius: 14, boxShadow: "0 30px 60px #000A" }}>
            <div style={{ position: "absolute", inset: 16, border: `5px double ${MAROON}`, borderRadius: 8 }} />
            <div style={{ position: "absolute", inset: 30, border: `3px dotted ${GOLD}`, borderRadius: 6 }} />
          </div>
          <Mandala x={PX - 10} y={PT - 10} />
          <Mandala x={PX + PW - 80} y={PT - 10} />
          <Mandala x={PX - 10} y={PB - 80} />
          <Mandala x={PX + PW - 80} y={PB - 80} />
          {/* header */}
          <div style={{ position: "absolute", left: 130, top: PT + 38, fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 52, color: MAROON }}>Shubh Album</div>
          <div style={{ position: "absolute", left: 500, top: PT + 44, padding: "6px 18px", borderRadius: 30, backgroundColor: MAROON, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 28, color: GOLD_L }}>PANNA {n}/{total}</div>
          {logoSrc && <div style={{ position: "absolute", right: 140, top: PT + 30, height: 74, padding: "4px 14px", borderRadius: 12, backgroundColor: "#FFFFFF", border: `3px solid ${GOLD}` }}><Img src={logoSrc} style={{ height: "100%", objectFit: "contain" }} /></div>}
          {/* photo */}
          <div style={{ position: "absolute", left: IX, top: IT, width: IW, height: IH, backgroundColor: "#1B0F0A", overflow: "hidden", boxShadow: "0 8px 20px #0005" }}>{photo}</div>
          {[[IX - 8, IT - 8, 0], [IX + IW - 52, IT - 8, 90], [IX + IW - 52, IT + IH - 52, 180], [IX - 8, IT + IH - 52, 270]].map(([x, y, r], i) => (
            <svg key={i} width={60} height={60} style={{ position: "absolute", left: x, top: y, transform: `rotate(${r}deg)` }}><path d="M0 0 H60 L0 60 Z" fill={INK} /></svg>
          ))}
          {photos && pAts && <Caption photos={photos} ats={pAts} />}
          {children}
          {/* marketing sabak */}
          {wa.note && frame >= noteAt && (
            <div style={{ position: "absolute", left: IX - 10, width: IW + 20, top: NOTE, padding: "16px 24px", borderRadius: 18, backgroundColor: MAROON, border: `4px solid ${GOLD}`, boxShadow: "0 12px 24px #0006", display: "flex", alignItems: "center", gap: 18, transform: `translateY(${(1 - pop(frame, noteAt, fps, 10)) * 80}px)`, opacity: Math.min(1, (frame - noteAt) / 6) }}>
              <div style={{ flexShrink: 0, padding: "6px 14px", borderRadius: 10, backgroundColor: GOLD, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 24, color: INK, lineHeight: 1.05, textAlign: "center" }}>MARKETING<br />SABAK {n}</div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 42, color: "#FFFFFF", textTransform: "uppercase", lineHeight: 1.05 }}><EmphasisText text={wa.note} emphasisColor={GOLD_L} /></div>
            </div>
          )}
          {wa.next && frame >= nextAt && (
            <div style={{ position: "absolute", right: 60, top: IT + IH - 80, padding: "10px 56px 10px 24px", backgroundColor: PINK, clipPath: "polygon(0 0, 100% 0, 94% 50%, 100% 100%, 0 100%)", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32, color: "#FFFFFF", textTransform: "uppercase", transform: `translateX(${(1 - pop(frame, nextAt, fps, 9)) * 500}px)` }}>
              <span style={{ color: GOLD_L }}>AGLA PANNA:</span> <EmphasisText text={wa.next} emphasisColor={GOLD_L} />
            </div>
          )}
        </div>
      </div>
      {/* saat phere: seven diyas */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1432, height: 126 }}>
        {Array.from({ length: total }, (_, i) => <Diya key={i} x={110 + i * 143} lit={i < lit || (!!finale && frame > 8 + i * 5)} big={i === total - 1} label={i === total - 1 ? "TRICK" : undefined} />)}
        <div style={{ position: "absolute", left: 30, top: -8, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 22, color: GOLD_L, letterSpacing: 2 }}>{finale ? "SAAT PHERE POORE: TRICK" : n >= total - 1 ? "BAS EK PHERA AUR" : `PHERA ${n}/${total}`}</div>
      </div>
      <Petals at={0} n={26} />
      <Petals at={shower} n={90} dense />
      {/* caption strip */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, bottom: 0, background: `linear-gradient(180deg, ${DEEP}, #1A0205)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, height: 8, background: `linear-gradient(90deg, ${MARI}, ${MARI2}, ${MARI})` }} />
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
        return <span key={i} style={{ display: "inline-block", color: GOLD_L, textShadow: `0 6px 0 ${MAROON}`, transform: `scale(${2.4 - 1.4 * k}) rotate(${(1 - k) * (i % 2 ? 8 : -8)}deg)` }}>{w}</span>;
      })}
    </div>
  );
};

const Hook: React.FC<SceneProps> = (props) => {
  const { frame, wa, src, cue, logo } = useWa(props);
  const yaadAt = cue("ye", 14, 50);
  const promAt = cue(wa.endCue ?? "trick", yaadAt + 6, yaadAt + 40);
  const photos = wa.photos ?? [];
  const pAts = seq(photos, cue, promAt + 6, 50);
  const chips = wa.chips ?? [];
  const ats = seq(chips, cue, pAts[0] + 10, 30);
  return (
    <Album wa={wa} punches={[yaadAt, promAt, ...pAts, ...ats]} logoSrc={src(logo?.asset)} photos={frame >= pAts[0] ? photos : []} pAts={pAts} photo={
      <>
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle, ${MAROON}, ${DEEP})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {Array.from({ length: 12 }, (_, i) => <div key={i} style={{ position: "absolute", left: "50%", top: "50%", width: 1400, height: 60, marginLeft: -700, marginTop: -30, background: `linear-gradient(90deg, transparent, ${GOLD}33, transparent)`, transform: `rotate(${i * 15 + frame * 0.5}deg)` }} />)}
          <WordSlam text={wa.line ?? ""} from={16} size={150} />
        </div>
        {frame >= pAts[0] && <Photos photos={photos} ats={pAts} src={src} />}
      </>
    }>
      <Tag text="Ye naam yaad hai?" at={yaadAt} x={IX} y={BODY + 10} size={60} tilt={-2} />
      <Tag text="Founder? *trick end mein*" at={promAt} x={IX + 30} y={BODY + 130} size={48} tilt={1.5} bg="#FFFFFF" />
      {chips.map((c, i) => <Tag key={i} text={c.text} at={ats[i]} x={IX + 60 + i * 30} y={BODY + 250 + i * 110} size={52} tilt={-1.5} bg={MAROON} fg="#FFFFFF" />)}
    </Album>
  );
};

const PhotosMode: React.FC<SceneProps> = (props) => {
  const { wa, src, cue } = useWa(props);
  const photos = wa.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(wa.cue, 4, 16);
  const chips = wa.chips ?? [];
  const ats = seq(chips, cue, tAt + 18, 30);
  const noteAt = cue(wa.noteCue, (ats[ats.length - 1] ?? tAt) + 10, 9999);
  return (
    <Album wa={{ ...wa, noteAt: noteAt < 9999 ? noteAt : undefined }} punches={[tAt, ...ats, ...pAts.slice(1), noteAt]} logoSrc={src(props.scene.logo?.asset)} photos={photos} pAts={pAts} photo={<Photos photos={photos} ats={pAts} src={src} />}>
      <Headline text={wa.title ?? ""} at={tAt} />
      {chips.map((c, i) => <Tag key={i} text={c.text} at={ats[i]} x={IX + 20 + (i % 2) * 220} y={BODY + 100 + i * 82} size={46} tilt={i % 2 ? 2 : -2} bg={i === 1 ? MAROON : GOLD_L} fg={i === 1 ? "#FFFFFF" : INK} />)}
    </Album>
  );
};

const Duel: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, wa, src, cue } = useWa(props);
  const photos = wa.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(wa.cue, 4, 16);
  const cards = wa.cards ?? [];
  const ats = seq(cards, cue, tAt + 16, 50);
  const noteAt = cue(wa.noteCue, (ats[ats.length - 1] ?? tAt) + 10, 9999);
  return (
    <Album wa={{ ...wa, noteAt: noteAt < 9999 ? noteAt : undefined }} punches={[tAt, ...ats, ...ats.map((a) => a + 16), noteAt]} logoSrc={src(props.scene.logo?.asset)} photos={photos} pAts={pAts} photo={<Photos photos={photos} ats={pAts} src={src} />}>
      <div style={{ position: "absolute", left: IX, width: IW, top: BODY, display: "flex", gap: 26 }}>
        {cards.map((c, i) => {
          const on = frame >= ats[i];
          const stampAt = ats[i] + 16;
          return (
            <div key={i} style={{ position: "relative", flex: 1, height: 320, borderRadius: 24, background: c.good ? `linear-gradient(180deg, ${GOLD_L}, ${GOLD})` : "linear-gradient(180deg, #CFC3B8, #9D8F85)", border: `5px solid ${MAROON}`, boxShadow: c.good && on ? `0 0 50px ${GOLD}` : `6px 6px 0 ${MAROON}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, opacity: on ? 1 : 0.2, transform: `scale(${on ? pop(frame, ats[i], fps, 10) : 0.9}) rotate(${i ? 2 : -2}deg)` }}>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 130, lineHeight: 1, color: c.good ? MAROON : "#5E524B" }}>{c.big}</div>
              <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 46, color: INK, textAlign: "center", padding: "0 16px", lineHeight: 1 }}>{c.note}</div>
              {c.stamp && frame >= stampAt && (
                <div style={{ position: "absolute", top: 14, right: -12, padding: "6px 18px", borderRadius: 10, border: `6px solid ${c.good ? MINT : "#C8102E"}`, backgroundColor: "#FFFFFFEE", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: c.good ? MINT : "#C8102E", transform: `rotate(${c.good ? 8 : -10}deg) scale(${interpolate(frame - stampAt, [0, 6], [2.2, 1], clamp)})` }}>{c.stamp}</div>
              )}
            </div>
          );
        })}
      </div>
      {cards.map((c, i) => (c.good ? <Petals key={i} at={ats[i] + 16} n={40} /> : null))}
    </Album>
  );
};

const Meter: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, wa, src, cue } = useWa(props);
  const photos = wa.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const m = wa.meter ?? { value: 91.6, label: "22 KARAT" };
  const mAt = cue(m.cue, 20, 50);
  const k = interpolate(frame, [mAt, mAt + 40], [0, 1], { ...clamp, easing: ease });
  const noteAt = cue(wa.noteCue, mAt + 44, 9999);
  const tAt = cue(wa.cue, 4, 16);
  const scan = (frame - mAt) % 30;
  return (
    <Album wa={{ ...wa, noteAt: noteAt < 9999 ? noteAt : undefined }} punches={[tAt, mAt, mAt + 40, noteAt]} logoSrc={src(props.scene.logo?.asset)} photos={photos} pAts={pAts} photo={<Photos photos={photos} ats={pAts} src={src} />}>
      <div style={{ position: "absolute", left: IX, width: 360, top: BODY + 10 }}>
        {frame >= tAt && <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, lineHeight: 1.02, color: MAROON, textTransform: "uppercase", transform: `scale(${pop(frame, tAt, fps, 10)})`, transformOrigin: "left" }}><EmphasisText text={wa.title ?? ""} emphasisColor={MARI} /></div>}
        {(wa.chips ?? []).map((c, i) => <Tag key={i} text={c.text} at={cue(c.cue, tAt, tAt + 30)} x={0} y={150 + i * 80} size={40} bg={MAROON} fg="#FFFFFF" tilt={-2} />)}
      </div>
      <div style={{ position: "absolute", left: IX + 380, width: IW - 380, top: BODY, height: 320, borderRadius: 26, background: "linear-gradient(180deg, #D9D9DE, #9EA0A8)", border: `5px solid ${MAROON}`, padding: 18, boxShadow: `6px 6px 0 ${MAROON}` }}>
        <div style={{ position: "relative", height: "100%", borderRadius: 16, backgroundColor: "#06140F", overflow: "hidden", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4 }}>
          <div style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 24, letterSpacing: 5, color: "#6FE3B5" }}>PURITY CHECK</div>
          <div style={{ fontFamily: "'Courier New', monospace", fontWeight: 700, fontSize: 104, lineHeight: 1, color: "#7CFFCB", textShadow: "0 0 20px #3BFFA8" }}>{frame >= mAt ? (m.value * k).toFixed(1) : "--.-"}%</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 42, color: k >= 1 ? GOLD_L : "#3F6B5A" }}>{k >= 1 ? m.label : "SCANNING..."}</div>
          {frame >= mAt && k < 1 && <div style={{ position: "absolute", left: 0, right: 0, top: `${(scan / 30) * 100}%`, height: 6, backgroundColor: "#7CFFCB", boxShadow: "0 0 20px #7CFFCB" }} />}
        </div>
      </div>
    </Album>
  );
};

const Poll: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, wa, src, cue, dur } = useWa(props);
  const opts = wa.options ?? [];
  const ats = seq(opts, cue, 30, 40);
  const cAt = cue(wa.endCue, (ats[ats.length - 1] ?? 30) + 10, dur - 50);
  const photos = wa.photos ?? [];
  return (
    <Album wa={wa} punches={[...ats, cAt]} logoSrc={src(props.scene.logo?.asset)} photo={
      <>
        <Photos photos={photos} ats={[0]} src={src} />
        <div style={{ position: "absolute", inset: 0, backgroundColor: "#3E060CB8", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
          <div style={{ padding: "6px 22px", borderRadius: 30, backgroundColor: GOLD, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32, color: INK, letterSpacing: 4 }}>AAPKE GHAR MEIN</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 84, color: "#FFFFFF", textTransform: "uppercase", textAlign: "center", lineHeight: 1.02, padding: "0 40px", transform: `scale(${pop(frame, 4, fps, 10)})` }}><EmphasisText text={wa.question ?? ""} emphasisColor={GOLD_L} /></div>
        </div>
      </>
    }>
      <div style={{ position: "absolute", left: IX, width: IW, top: CAP - 10, display: "flex", gap: 26 }}>
        {opts.map((o, i) => {
          const on = frame >= ats[i];
          return (
            <div key={i} style={{ flex: 1, height: 330, borderRadius: 24, backgroundColor: i ? PINK : MAROON, border: `5px solid ${GOLD}`, boxShadow: `6px 6px 0 ${GOLD}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, padding: 16, opacity: on ? 1 : 0, transform: `scale(${on ? pop(frame, ats[i], fps, 10) : 0.5}) rotate(${i ? 2 : -2}deg)` }}>
              <div style={{ width: 104, height: 104, borderRadius: 52, backgroundColor: GOLD_L, color: INK, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 66, display: "flex", alignItems: "center", justifyContent: "center" }}>{"AB"[i]}</div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 48, color: "#FFFFFF", textTransform: "uppercase", textAlign: "center", lineHeight: 1.04 }}><EmphasisText text={o.text} emphasisColor={GOLD_L} /></div>
            </div>
          );
        })}
      </div>
      <Tag text="Comment: *A ya B?*" at={cAt} x={240} y={CAP + 350} size={58} tilt={-3} />
    </Album>
  );
};

const Heart: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, wa, src, cue, dur } = useWa(props);
  const photos = wa.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const qAt = cue(wa.quoteCue, 10, 40);
  const stampAt = cue(wa.stampCue, qAt + 10, dur - 80);
  const noteAt = cue(wa.noteCue, stampAt + 10, 9999);
  return (
    <Album wa={{ ...wa, noteAt: noteAt < 9999 ? noteAt : undefined }} punches={[qAt, stampAt, ...pAts.slice(1), noteAt]} logoSrc={src(props.scene.logo?.asset)} photos={photos} pAts={pAts} photo={<Photos photos={photos} ats={pAts} src={src} />}>
      {wa.quote && frame >= qAt && (
        <div style={{ position: "absolute", left: IX, width: IW, top: BODY + 10, textAlign: "center", fontFamily: HAND, fontWeight: 700, fontSize: 92, lineHeight: 1.02, color: MAROON, clipPath: `inset(-20% ${(1 - interpolate(frame, [qAt, qAt + 26], [0, 1], clamp)) * 100}% -20% 0)` }}>
          <EmphasisText text={wa.quote} emphasisColor={MARI} />
        </div>
      )}
      {wa.stamp && frame >= stampAt && (
        <div style={{ position: "absolute", left: 0, right: 0, top: BODY + 200, display: "flex", justifyContent: "center" }}>
          <div style={{ padding: "8px 30px", borderRadius: 12, border: `7px solid ${PINK}`, backgroundColor: "#FFFFFFDD", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, color: PINK, transform: `rotate(-5deg) scale(${interpolate(frame - stampAt, [0, 6], [2.2, 1], clamp)})` }}>{wa.stamp}</div>
        </div>
      )}
      <Petals at={stampAt} n={50} />
    </Album>
  );
};

const Lesson: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, wa, src, cue, dur } = useWa(props);
  const pts = wa.points ?? [];
  const ats = seq(pts, cue, 24, 34);
  const assetAt = cue(wa.assetCue, (ats[ats.length - 1] ?? 30) + 8, dur - 50);
  const photos = wa.photos ?? [];
  return (
    <Album wa={wa} finale punches={[...ats, assetAt]} logoSrc={src(props.scene.logo?.asset)} photo={
      <>
        <Photos photos={photos} ats={[0]} src={src} />
        <div style={{ position: "absolute", inset: 0, backgroundColor: "#3E060CA8", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 120, color: GOLD_L, whiteSpace: "nowrap", textShadow: `0 8px 0 ${MAROON}`, transform: `scale(${pop(frame, 6, fps, 10)})` }}>FOUNDER TRICK</div>
        </div>
      </>
    }>
      <div style={{ position: "absolute", left: IX, width: IW, top: CAP - 10, display: "flex", flexDirection: "column", gap: 18 }}>
        {pts.map((p, i) => frame >= ats[i] && (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, padding: "14px 22px", borderRadius: 18, backgroundColor: "#FFFFFF", border: `4px solid ${MAROON}`, boxShadow: `5px 5px 0 ${GOLD}`, transform: `translateX(${(1 - pop(frame, ats[i], fps, 10)) * -900}px)` }}>
            <div style={{ width: 70, height: 70, borderRadius: 35, backgroundColor: MAROON, color: GOLD_L, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{i + 1}</div>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 50, color: INK, textTransform: "uppercase", lineHeight: 1.02 }}><EmphasisText text={p.text} emphasisColor={MARI} /></div>
          </div>
        ))}
      </div>
      {frame >= assetAt && (
        <div style={{ position: "absolute", left: IX - 10, width: IW + 20, top: NOTE - 30, padding: "16px 24px", borderRadius: 20, background: `linear-gradient(135deg, ${MAROON}, ${RED})`, border: `5px solid ${GOLD}`, textAlign: "center", boxShadow: `0 0 40px ${GOLD}88`, transform: `scale(${pop(frame, assetAt, fps, 9)})` }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: GOLD_L, letterSpacing: 3 }}>BRAND ASSET: {wa.assetType?.toUpperCase()}</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 76, color: "#FFFFFF", textTransform: "uppercase", lineHeight: 1.05 }}>{wa.assetName}</div>
        </div>
      )}
      <Petals at={assetAt} n={60} />
    </Album>
  );
};

export const AlbumScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.wa?.mode ?? "hook";
  const M = { hook: Hook, photos: PhotosMode, duel: Duel, meter: Meter, poll: Poll, tag: Poll, heart: Heart, lesson: Lesson }[mode];
  return <M {...props} />;
};
