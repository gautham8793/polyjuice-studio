// "ot" scenes: the reel is a parcel being delivered. Each scene is one cardboard box that drops onto a moving conveyor
// belt, its flaps fly open, and inside is a shipping label with the photo, a handwritten-style caption and the body
// (tags, prepaid vs COD duel, server-load readout, A/B poll, quote + stamp, lesson). A blue "DELIVERY NOTE" card ties
// each beat to a marketing lesson. Countdown = order tracking: a delivery truck drives along seven stops (ORDERED ...
// DELIVERED), the seventh is TRICK. Retention: box drop + flap pop entry, tape-seal + slide-off exit, word-slam hook,
// "NEXT STOP" sticker teaser, camera punches, confetti on wins. Brand blue/yellow + kraft. No emojis, no SFX.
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
const BLUE = "#2874F0";
const NAVY = "#0B2A66";
const YEL = "#FFE11B";
const KRAFT = "#C9965B";
const KRAFT_D = "#9C6B36";
const KRAFT_L = "#E2B985";
const PAPER = "#FFFDF6";
const INK = "#1C1C1C";
const RED = "#E53935";
const GREEN = "#1FA65A";
const MONO = "'Courier New', monospace";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const back = (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);

const BX = 40;
const BW = 1000;
const BT = 200;
const BB = 1400;
const IX = 90;
const IW = 900;
const IT = 318;
const IH = 530;
const CAP = 858;
const BODY = 936;
const NOTE = 1262;
const STOPS = ["ORDERED", "PACKED", "SHIPPED", "TRANSIT", "HUB", "OUT", "TRICK"];

const useOt = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const ot = props.scene.ot as OtStep;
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

const Truck: React.FC<{ x: number; flip?: boolean }> = ({ x }) => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame / 2.5) * 1.5;
  return (
    <svg width={120} height={64} viewBox="0 0 120 64" style={{ position: "absolute", left: x - 60, top: -10 + bob }}>
      <rect x="2" y="6" width="72" height="40" rx="5" fill={YEL} stroke={NAVY} strokeWidth="4" />
      <path d="M74 18 H98 L114 34 V46 H74 Z" fill={BLUE} stroke={NAVY} strokeWidth="4" strokeLinejoin="round" />
      <rect x="84" y="23" width="14" height="10" fill="#CFE3FF" />
      {[24, 92].map((cx) => (
        <g key={cx} transform={`rotate(${frame * 18} ${cx} 50)`}>
          <circle cx={cx} cy="50" r="11" fill={INK} />
          <rect x={cx - 2} y="42" width="4" height="16" fill="#888" />
        </g>
      ))}
    </svg>
  );
};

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

const Parcel: React.FC<{ ot: OtStep; children?: React.ReactNode; photo: React.ReactNode; photos?: { label?: string }[]; pAts?: number[]; punches?: number[]; finale?: boolean; logoSrc?: string; noteAt?: number }> = ({ ot, children, photo, photos, pAts, punches = [], finale, logoSrc, noteAt }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: dur, fps } = useVideoConfig();
  const theme = useTheme();
  const n = ot.n ?? 1;
  const total = ot.total ?? 7;
  const punch = Math.max(0, ...punches.map((p) => (frame >= p && frame < p + 10 ? 1 - (frame - p) / 10 : 0)));
  const nextAt = dur - 50;
  const drop = interpolate(frame, [0, 16], [0, 1], clamp);
  const dropY = (1 - back(drop)) * -1300;
  const flaps = interpolate(frame, [12, 24], [0, 1], { ...clamp, easing: ease });
  const tape = interpolate(frame, [dur - 18, dur - 10], [0, 1], clamp);
  const slide = interpolate(frame, [dur - 10, dur], [0, -1300], { ...clamp, easing: (t) => t * t });
  const belt = (frame * 6) % 60;
  // truck progress along the route
  const from = finale ? total - 2 : n - 2;
  const to = finale ? total - 1 : n - 1;
  const tp = interpolate(frame, [6, 40], [0, 1], { ...clamp, easing: ease });
  const pos = Math.max(0, from + (to - from) * tp);
  const sx = (i: number) => 110 + i * 143;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${BLUE}, ${NAVY})`, overflow: "hidden" }}>
      {/* moving dot grid */}
      <div style={{ position: "absolute", inset: -60, backgroundImage: "radial-gradient(#FFFFFF22 3px, transparent 3px)", backgroundSize: "60px 60px", transform: `translate(${(frame * 1.2) % 60}px, ${(frame * 0.6) % 60}px)` }} />
      {/* tracking header */}
      <div style={{ position: "absolute", left: 50, right: 50, top: 70, height: 92, borderRadius: 46, backgroundColor: "#FFFFFF", border: `4px solid ${NAVY}`, display: "flex", alignItems: "center", padding: "0 30px", gap: 18 }}>
        <div style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: GREEN, opacity: 0.5 + 0.5 * Math.abs(Math.sin(frame / 8)) }} />
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 34, color: NAVY, letterSpacing: 1 }}>LIVE TRACKING</div>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: "#555" }}>#KAHANI-22</div>
        <div style={{ marginLeft: "auto", padding: "6px 18px", borderRadius: 24, backgroundColor: finale ? GREEN : YEL, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 28, color: finale ? "#FFFFFF" : INK }}>{finale ? "DELIVERED" : `STOP ${n}/${total}`}</div>
      </div>
      {/* conveyor belt */}
      <div style={{ position: "absolute", left: 0, right: 0, top: BB - 8, height: 46, backgroundColor: "#2B2F36", borderTop: "6px solid #5A6270", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: -60, right: -60, top: 6, height: 28, backgroundImage: "repeating-linear-gradient(90deg, #3E444E 0 30px, #22262C 30px 60px)", transform: `translateX(${-belt}px)` }} />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + punch * 0.03})`, transformOrigin: "540px 760px" }}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${slide}px, ${dropY}px)` }}>
          {/* flaps */}
          {[0, 1].map((s) => (
            <div key={s} style={{ position: "absolute", left: s ? BX + BW / 2 : BX, top: BT, width: BW / 2, height: 120, backgroundColor: KRAFT_L, border: `4px solid ${KRAFT_D}`, transformOrigin: s ? "100% 0" : "0 0", transform: `perspective(1200px) rotateX(${180 - flaps * 180 + (s ? 0 : 0)}deg) skewX(${(s ? -1 : 1) * flaps * 14}deg)`, opacity: flaps < 1 ? 1 : 0.0 }} />
          ))}
          {/* box */}
          <div style={{ position: "absolute", left: BX, top: BT, width: BW, height: BB - BT, background: `linear-gradient(180deg, ${KRAFT_L}, ${KRAFT})`, border: `5px solid ${KRAFT_D}`, borderRadius: 10, boxShadow: "0 30px 50px #0008" }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 26, backgroundColor: "#0000001A" }} />
            {/* fold lines + "this side up" */}
            <div style={{ position: "absolute", left: 30, bottom: 18, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 22, color: KRAFT_D, letterSpacing: 3 }}>THIS SIDE UP</div>
            <svg width={40} height={40} viewBox="0 0 40 40" style={{ position: "absolute", left: 250, bottom: 12 }}><path d="M10 34 V14 L4 20 M10 14 L16 20 M28 34 V14 L22 20 M28 14 L34 20" stroke={KRAFT_D} strokeWidth="4" fill="none" /></svg>
            <div style={{ position: "absolute", right: 30, bottom: 16, padding: "2px 12px", border: `3px solid ${RED}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 22, color: RED, letterSpacing: 2, transform: "rotate(-4deg)" }}>FRAGILE: KAHANI</div>
          </div>
          {/* shipping label */}
          <div style={{ position: "absolute", left: IX - 20, top: IT - 86, width: IW + 40, height: CAP - IT + 160, backgroundColor: PAPER, borderRadius: 6, boxShadow: "0 6px 14px #0004" }} />
          <div style={{ position: "absolute", left: IX, top: IT - 72, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: INK, letterSpacing: 2 }}>SHIP TO: <span style={{ color: BLUE }}>FOUNDERS</span></div>
          <Barcode x={IX + 380} y={IT - 76} w={220} h={46} />
          {logoSrc && <div style={{ position: "absolute", right: IX, top: IT - 80, height: 62, padding: "4px 10px", borderRadius: 8, backgroundColor: "#FFFFFF", border: `3px solid ${BLUE}` }}><Img src={logoSrc} style={{ height: "100%", objectFit: "contain" }} /></div>}
          <div style={{ position: "absolute", left: IX, top: IT, width: IW, height: IH, backgroundColor: "#111", overflow: "hidden", border: `4px solid ${INK}` }}>{photo}</div>
          {photos && pAts && <Caption photos={photos} ats={pAts} />}
          {children}
          {/* delivery note: marketing lesson */}
          {ot.note && noteAt !== undefined && frame >= noteAt && (
            <div style={{ position: "absolute", left: IX - 20, width: IW + 40, top: NOTE, padding: "16px 22px", borderRadius: 16, backgroundColor: NAVY, border: `4px solid ${YEL}`, boxShadow: "0 12px 24px #0006", display: "flex", alignItems: "center", gap: 18, transform: `translateY(${(1 - pop(frame, noteAt, fps, 10)) * 80}px)`, opacity: Math.min(1, (frame - noteAt) / 6) }}>
              <div style={{ flexShrink: 0, padding: "6px 14px", borderRadius: 8, backgroundColor: YEL, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 22, color: INK, lineHeight: 1.05, textAlign: "center" }}>DELIVERY NOTE<br />SABAK {n}</div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 42, color: "#FFFFFF", textTransform: "uppercase", lineHeight: 1.05 }}><EmphasisText text={ot.note} emphasisColor={YEL} /></div>
            </div>
          )}
          {/* tape seal on exit */}
          {tape > 0 && <div style={{ position: "absolute", left: BX - 20, top: BT + 40, width: (BW + 40) * tape, height: 90, backgroundColor: "#D9B36ACC", borderTop: "3px dashed #FFF6", borderBottom: "3px dashed #FFF6", transform: "rotate(-2deg)" }} />}
          {ot.next && frame >= nextAt && (
            <div style={{ position: "absolute", right: 60, top: IT + IH - 84, padding: "10px 24px", borderRadius: 10, backgroundColor: YEL, border: `4px solid ${NAVY}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32, color: INK, textTransform: "uppercase", whiteSpace: "nowrap", transform: `rotate(-3deg) translateX(${(1 - pop(frame, nextAt, fps, 9)) * 500}px)` }}>
              <span style={{ color: BLUE }}>NEXT STOP:</span> <EmphasisText text={ot.next} emphasisColor={RED} />
            </div>
          )}
        </div>
      </div>
      {/* tracking route */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1452, height: 104 }}>
        <div style={{ position: "absolute", left: sx(0), width: sx(total - 1) - sx(0), top: 52, height: 8, borderRadius: 4, backgroundColor: "#FFFFFF44" }} />
        <div style={{ position: "absolute", left: sx(0), width: (sx(total - 1) - sx(0)) * (pos / (total - 1)), top: 52, height: 8, borderRadius: 4, backgroundColor: YEL }} />
        {Array.from({ length: total }, (_, i) => {
          const done = i <= pos + 0.01;
          const last = i === total - 1;
          return (
            <div key={i}>
              <div style={{ position: "absolute", left: sx(i) - (last ? 18 : 13), top: 56 - (last ? 18 : 13), width: last ? 36 : 26, height: last ? 36 : 26, borderRadius: 20, backgroundColor: done ? (last ? GREEN : YEL) : NAVY, border: `4px solid ${done ? "#FFFFFF" : "#FFFFFF66"}` }} />
              <div style={{ position: "absolute", left: sx(i) - 70, width: 140, top: 80, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: last ? 22 : 18, color: done ? (last ? "#FFFFFF" : YEL) : "#FFFFFF77" }}>{STOPS[i]}</div>
            </div>
          );
        })}
        <Truck x={sx(0) + (sx(1) - sx(0)) * pos} />
      </div>
      {/* caption strip */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, bottom: 0, background: `linear-gradient(180deg, ${NAVY}, #050F26)` }} />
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
  const { frame, ot, src, cue, logo } = useOt(props);
  const yaadAt = cue("ye", 14, 50);
  const promAt = cue(ot.endCue ?? "trick", yaadAt + 6, yaadAt + 40);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, promAt + 6, 50);
  const chips = ot.chips ?? [];
  const ats = seq(chips, cue, pAts[0] + 10, 30);
  return (
    <Parcel ot={ot} punches={[yaadAt, promAt, ...pAts, ...ats]} logoSrc={src(logo?.asset)} photos={frame >= pAts[0] ? photos : []} pAts={pAts} photo={
      <>
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle, ${BLUE}, ${NAVY})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {Array.from({ length: 12 }, (_, i) => <div key={i} style={{ position: "absolute", left: "50%", top: "50%", width: 1400, height: 60, marginLeft: -700, marginTop: -30, background: `linear-gradient(90deg, transparent, ${YEL}33, transparent)`, transform: `rotate(${i * 15 + frame * 0.5}deg)` }} />)}
          <WordSlam text={ot.line ?? ""} from={20} size={150} />
        </div>
        {frame >= pAts[0] && <Photos photos={photos} ats={pAts} src={src} />}
      </>
    }>
      <Tag text="Ye naam yaad hai?" at={yaadAt} x={IX} y={BODY + 10} size={60} tilt={-2} />
      <Tag text="Founder? *trick end mein*" at={promAt} x={IX + 30} y={BODY + 130} size={48} tilt={1.5} bg="#FFFFFF" />
      {chips.map((c, i) => <Tag key={i} text={c.text} at={ats[i]} x={IX + 60 + i * 30} y={BODY + 250 + i * 110} size={52} tilt={-1.5} bg={NAVY} fg="#FFFFFF" />)}
    </Parcel>
  );
};

const PhotosMode: React.FC<SceneProps> = (props) => {
  const { ot, src, cue } = useOt(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(ot.cue, 4, 16);
  const chips = ot.chips ?? [];
  const ats = seq(chips, cue, tAt + 18, 30);
  const noteAt = cue(ot.noteCue, (ats[ats.length - 1] ?? tAt) + 10, 9999);
  return (
    <Parcel ot={ot} noteAt={noteAt < 9999 ? noteAt : undefined} punches={[tAt, ...ats, ...pAts.slice(1), noteAt]} logoSrc={src(props.scene.logo?.asset)} photos={photos} pAts={pAts} photo={<Photos photos={photos} ats={pAts} src={src} />}>
      <Headline text={ot.title ?? ""} at={tAt} />
      {chips.map((c, i) => <Tag key={i} text={c.text} at={ats[i]} x={IX + 20 + (i % 2) * 220} y={BODY + 100 + i * 82} size={46} tilt={i % 2 ? 2 : -2} bg={i === 1 ? NAVY : YEL} fg={i === 1 ? "#FFFFFF" : INK} />)}
    </Parcel>
  );
};

const Duel: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ot, src, cue } = useOt(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const cards = ot.cards ?? [];
  const ats = seq(cards, cue, 30, 50);
  const noteAt = cue(ot.noteCue, (ats[ats.length - 1] ?? 30) + 10, 9999);
  return (
    <Parcel ot={ot} noteAt={noteAt < 9999 ? noteAt : undefined} punches={[...ats, ...ats.map((a) => a + 16), noteAt]} logoSrc={src(props.scene.logo?.asset)} photos={photos} pAts={pAts} photo={<Photos photos={photos} ats={pAts} src={src} />}>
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
    </Parcel>
  );
};

const Meter: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ot, src, cue } = useOt(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const m = ot.meter ?? { value: 100, label: "CRASH" };
  const tAt = cue(ot.cue, 4, 16);
  const mAt = cue(m.cue, tAt + 10, 50);
  const k = interpolate(frame, [mAt, mAt + 40], [0, 1], { ...clamp, easing: (t) => t * t });
  const crash = k >= 1;
  const shake = crash && frame < mAt + 60 ? Math.sin(frame * 3) * 6 : 0;
  const chips = ot.chips ?? [];
  const cAts = seq(chips, cue, mAt + 44, 30);
  const noteAt = cue(ot.noteCue, (cAts[cAts.length - 1] ?? mAt + 44) + 10, 9999);
  return (
    <Parcel ot={ot} noteAt={noteAt < 9999 ? noteAt : undefined} punches={[tAt, mAt, mAt + 40, ...cAts, noteAt]} logoSrc={src(props.scene.logo?.asset)} photos={photos} pAts={pAts} photo={<Photos photos={photos} ats={pAts} src={src} />}>
      <div style={{ position: "absolute", left: IX, width: 380, top: BODY + 4 }}>
        {frame >= tAt && <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 58, lineHeight: 1.02, color: NAVY, textTransform: "uppercase", transform: `scale(${pop(frame, tAt, fps, 10)})`, transformOrigin: "left" }}><EmphasisText text={ot.title ?? ""} emphasisColor={BLUE} /></div>}
        {chips.map((c, i) => <Tag key={i} text={c.text} at={cAts[i]} x={0} y={150 + i * 80} size={42} bg={NAVY} fg="#FFFFFF" tilt={-2} />)}
      </div>
      <div style={{ position: "absolute", left: IX + 400, width: IW - 400, top: BODY, height: 300, borderRadius: 22, backgroundColor: "#1A1F2B", border: `5px solid ${NAVY}`, padding: 16, boxShadow: `6px 6px 0 ${NAVY}`, transform: `translateX(${shake}px)` }}>
        <div style={{ position: "relative", height: "100%", borderRadius: 14, backgroundColor: crash ? "#3A0A0A" : "#08121F", overflow: "hidden", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 }}>
          <div style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 24, letterSpacing: 4, color: crash ? "#FF8A80" : "#7FB2FF" }}>{m.sub ?? "SERVER LOAD"}</div>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 100, lineHeight: 1, color: crash ? "#FF5252" : "#9CC3FF", textShadow: `0 0 20px ${crash ? "#FF5252" : "#5B9BFF"}` }}>{frame >= mAt ? Math.round(m.value * k) : 0}{m.unit ?? "%"}</div>
          <div style={{ width: "86%", height: 18, borderRadius: 9, backgroundColor: "#FFFFFF22", overflow: "hidden" }}>
            <div style={{ width: `${k * 100}%`, height: "100%", backgroundColor: k > 0.75 ? "#FF5252" : k > 0.45 ? YEL : GREEN }} />
          </div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: crash ? "#FFFFFF" : "#7FB2FF", opacity: crash ? 0.6 + 0.4 * Math.abs(Math.sin(frame / 4)) : 1 }}>{crash ? m.label : "LOADING..."}</div>
        </div>
      </div>
    </Parcel>
  );
};

const Poll: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ot, src, cue, dur } = useOt(props);
  const opts = ot.options ?? [];
  const ats = seq(opts, cue, 30, 40);
  const cAt = cue(ot.endCue, (ats[ats.length - 1] ?? 30) + 10, dur - 50);
  const photos = ot.photos ?? [];
  return (
    <Parcel ot={ot} punches={[...ats, cAt]} logoSrc={src(props.scene.logo?.asset)} photo={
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
    </Parcel>
  );
};

const Heart: React.FC<SceneProps> = (props) => {
  const { frame, theme, ot, src, cue, dur } = useOt(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const qAt = cue(ot.quoteCue, 10, 40);
  const stampAt = cue(ot.stampCue, qAt + 10, dur - 80);
  const noteAt = cue(ot.noteCue, stampAt + 10, 9999);
  return (
    <Parcel ot={ot} noteAt={noteAt < 9999 ? noteAt : undefined} punches={[qAt, stampAt, ...pAts.slice(1), noteAt]} logoSrc={src(props.scene.logo?.asset)} photos={photos} pAts={pAts} photo={<Photos photos={photos} ats={pAts} src={src} />}>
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
    </Parcel>
  );
};

const Lesson: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ot, src, cue, dur } = useOt(props);
  const pts = ot.points ?? [];
  const ats = seq(pts, cue, 24, 34);
  const assetAt = cue(ot.assetCue, (ats[ats.length - 1] ?? 30) + 8, dur - 50);
  const photos = ot.photos ?? [];
  return (
    <Parcel ot={ot} finale punches={[...ats, assetAt]} logoSrc={src(props.scene.logo?.asset)} photo={
      <>
        <Photos photos={photos} ats={[0]} src={src} />
        <div style={{ position: "absolute", inset: 0, backgroundColor: "#0B2A66B0", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 120, color: YEL, whiteSpace: "nowrap", textShadow: `0 8px 0 ${INK}`, transform: `scale(${pop(frame, 6, fps, 10)})` }}>FOUNDER TRICK</div>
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
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: YEL, letterSpacing: 3 }}>BRAND ASSET: {ot.assetType?.toUpperCase()}</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 76, color: "#FFFFFF", textTransform: "uppercase", lineHeight: 1.05 }}>{ot.assetName}</div>
        </div>
      )}
      <Confetti at={assetAt} n={70} />
    </Parcel>
  );
};

export const ParcelScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.ot?.mode ?? "hook";
  const M = { hook: Hook, photos: PhotosMode, duel: Duel, meter: Meter, poll: Poll, tag: Poll, heart: Heart, lesson: Lesson }[mode];
  return <M {...props} />;
};
