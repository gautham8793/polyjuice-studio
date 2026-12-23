// "bp" scenes: the reel is an engineering blueprint. Each scene is one drafting sheet that unrolls from a paper roller
// on a moving blueprint grid, with a title block (project / sheet / logo), dimension lines that draw around the photo,
// registration marks, a caption and the body (tags, in-house vs supplier duel, AC thermometer target, A/B poll, quote +
// stamp, lesson). A yellow "ENGINEER'S NOTE" sticky ties each beat to a marketing lesson. Countdown = an H-pattern gear
// gate, the knob shifts up one gear per sheet (7th = TRICK). Retention: unroll entry, roll-up exit, word-slam hook,
// "NEXT SHEET" stamp teaser, punches. Mahindra red + blueprint blue. No emojis, no SFX.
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
const BLUE = "#E31837";
const NAVY = "#0A2A55";
const YEL = "#FFD54A";
const SHEET = "#1259A6";
const PAPER = "#FFFFFF";
const INK = "#0E1A2B";
const RED = "#E31837";
const GREEN = "#1FA65A";
const MONO = "'Courier New', monospace";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

const SX = 40;
const SW = 1000;
const ST = 140;
const SB = 1420;
const IX = 100;
const IW = 880;
const IT = 300;
const IH = 500;
const CAP = 828;
const BODY = 906;
const NOTE = 1262;
const GX = 480;

const useBp = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const ot = props.scene.bp as OtStep;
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
    <div style={{ position: "absolute", left: IX, width: IW, top, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1.04, color: "#FFFFFF", textTransform: "uppercase" }}>
      {words.map(({ w, em }, i) => {
        const q = frame >= at + i * 3 ? pop(frame, at + i * 3, fps, 12) : 0;
        return <span key={i} style={{ display: "inline-block", margin: "0 9px", color: em ? YEL : "#FFFFFF", opacity: Math.min(1, q * 2), transform: `translateY(${(1 - q) * 30}px)` }}>{w}</span>;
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
  return <div key={idx} style={{ position: "absolute", left: IX, width: IW, top: CAP, textAlign: "center", fontFamily: HAND, fontWeight: 700, fontSize: 54, lineHeight: 1, color: "#FFFFFF", clipPath: `inset(-20% ${(1 - k) * 100}% -20% 0)` }}>{p.label}</div>;
};

const GEARS = [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1], [3, 0]];

const Blueprint: React.FC<{ ot: OtStep; children?: React.ReactNode; photo: React.ReactNode; photos?: { label?: string }[]; pAts?: number[]; punches?: number[]; finale?: boolean; logoSrc?: string; noteAt?: number }> = ({ ot, children, photo, photos, pAts, punches = [], finale, logoSrc, noteAt }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: dur, fps } = useVideoConfig();
  const theme = useTheme();
  const n = ot.n ?? 1;
  const total = ot.total ?? 7;
  const punch = Math.max(0, ...punches.map((p) => (frame >= p && frame < p + 10 ? 1 - (frame - p) / 10 : 0)));
  const nextAt = dur - 50;
  const unroll = interpolate(frame, [0, 18], [0, 1], { ...clamp, easing: ease });
  const rollup = interpolate(frame, [dur - 12, dur], [0, 1], { ...clamp, easing: (t) => t * t });
  const shown = unroll * (1 - rollup);
  const H = SB - ST;
  const rollerY = ST + H * shown;
  const draw = interpolate(frame, [10, 40], [0, 1], { ...clamp, easing: ease });
  // gear knob
  const g0 = finale ? total - 2 : Math.max(0, n - 2);
  const g1 = finale ? total - 1 : n - 1;
  const gt = interpolate(frame, [8, 34], [0, 1], { ...clamp, easing: ease });
  const gx = (c: number) => GX + c * 110;
  const gy = (r: number) => (r ? 98 : 10);
  const [c0, r0] = GEARS[n === 1 && !finale ? 0 : g0];
  const [c1, r1] = GEARS[g1];
  // path: from gear -> neutral -> across -> into gear
  const k = n === 1 && !finale ? 1 : gt;
  const seg = (a: number, b: number, t: number) => a + (b - a) * t;
  const mid = 54;
  let kx: number; let ky: number;
  if (k < 0.33) { kx = gx(c0); ky = seg(gy(r0), mid, k / 0.33); } else if (k < 0.66) { kx = seg(gx(c0), gx(c1), (k - 0.33) / 0.33); ky = mid; } else { kx = gx(c1); ky = seg(mid, gy(r1), (k - 0.66) / 0.34); }
  return (
    <AbsoluteFill style={{ backgroundColor: "#0B3F7A", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -240, backgroundImage: "linear-gradient(#FFFFFF14 2px, transparent 2px), linear-gradient(90deg, #FFFFFF14 2px, transparent 2px), linear-gradient(#FFFFFF08 1px, transparent 1px), linear-gradient(90deg, #FFFFFF08 1px, transparent 1px)", backgroundSize: "120px 120px, 120px 120px, 30px 30px, 30px 30px", transform: `translate(${(frame * 0.8) % 120}px, ${(frame * 0.4) % 120}px)` }} />
      {/* header strip */}
      <div style={{ position: "absolute", left: 40, right: 40, top: 54, height: 70, display: "flex", alignItems: "center", gap: 16, fontFamily: MONO, fontWeight: 700, fontSize: 28, color: "#FFFFFFCC", letterSpacing: 2 }}>
        <span style={{ padding: "4px 14px", border: "3px solid #FFFFFF", color: "#FFFFFF" }}>DRG NO. SC-25</span>
        <span>REV {String.fromCharCode(64 + n)}</span>
        <span style={{ marginLeft: "auto", padding: "4px 14px", backgroundColor: finale ? GREEN : BLUE, color: "#FFFFFF" }}>{finale ? "APPROVED" : `SHEET ${n}/${total}`}</span>
      </div>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + punch * 0.03})`, transformOrigin: "540px 760px" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: ST, height: H, clipPath: `inset(0 0 ${(1 - shown) * 100}% 0)` }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: -ST, height: 1920 }}>
            <div style={{ position: "absolute", left: SX, top: ST, width: SW, height: H, backgroundColor: SHEET, border: "4px solid #FFFFFF", boxShadow: "0 24px 50px #0008" }}>
              <div style={{ position: "absolute", inset: 14, border: "2px dashed #FFFFFF66" }} />
            </div>
            {/* title block */}
            <div style={{ position: "absolute", left: SX + 30, width: SW - 60, top: ST + 30, height: 84, display: "flex", border: "3px solid #FFFFFF", fontFamily: MONO, fontWeight: 700, color: "#FFFFFF" }}>
              <div style={{ flex: 1.4, borderRight: "3px solid #FFFFFF", padding: "6px 14px", display: "flex", flexDirection: "column", justifyContent: "center" }}><div style={{ fontSize: 18, opacity: 0.7 }}>PROJECT</div><div style={{ fontSize: 30 }}>BRAND KAHANI</div></div>
              <div style={{ flex: 1, borderRight: "3px solid #FFFFFF", padding: "6px 14px", display: "flex", flexDirection: "column", justifyContent: "center" }}><div style={{ fontSize: 18, opacity: 0.7 }}>SHEET</div><div style={{ fontSize: 30 }}>{n} OF {total}</div></div>
              <div style={{ width: 150, display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "#FFFFFF" }}>{logoSrc && <Img src={logoSrc} style={{ height: 60, objectFit: "contain" }} />}</div>
            </div>
            {/* registration marks */}
            {[[SX + 34, ST + H - 60], [SX + SW - 74, ST + H - 60]].map(([x, y], i) => (
              <svg key={i} width={40} height={40} viewBox="0 0 40 40" style={{ position: "absolute", left: x, top: y }}><circle cx="20" cy="20" r="12" fill="none" stroke="#FFFFFF88" strokeWidth="2" /><path d="M0 20 H40 M20 0 V40" stroke="#FFFFFF88" strokeWidth="2" /></svg>
            ))}
            {/* photo with dimension lines */}
            <div style={{ position: "absolute", left: IX, top: IT, width: IW, height: IH, backgroundColor: "#062447", overflow: "hidden", border: "4px solid #FFFFFF" }}>{photo}</div>
            <svg width={IW + 80} height={IH + 80} viewBox={`0 0 ${IW + 80} ${IH + 80}`} style={{ position: "absolute", left: IX - 40, top: IT - 40, pointerEvents: "none" }}>
              <g stroke="#FFFFFF" strokeWidth="2.5" fill="#FFFFFF">
                <line x1="40" y1="16" x2={40 + IW * draw} y2="16" />
                <line x1="40" y1="6" x2="40" y2="26" /><line x1={40 + IW} y1="6" x2={40 + IW} y2="26" opacity={draw >= 1 ? 1 : 0} />
                <line x1="16" y1="40" x2="16" y2={40 + IH * draw} />
                <line x1="6" y1="40" x2="26" y2="40" /><line x1="6" y1={40 + IH} x2="26" y2={40 + IH} opacity={draw >= 1 ? 1 : 0} />
              </g>
              {draw >= 1 && <text x={40 + IW / 2} y="10" textAnchor="middle" fontFamily={MONO} fontWeight="700" fontSize="20" fill="#FFFFFF">{`PANEL ${n}.0`}</text>}
            </svg>
            {photos && pAts && <Caption photos={photos} ats={pAts} />}
            {children}
            {ot.note && noteAt !== undefined && frame >= noteAt && (
              <div style={{ position: "absolute", left: IX - 6, width: IW + 12, top: NOTE, padding: "14px 22px", backgroundColor: "#FFF6C2", boxShadow: "0 12px 24px #0006", display: "flex", alignItems: "center", gap: 18, transform: `rotate(-1deg) translateY(${(1 - pop(frame, noteAt, fps, 10)) * 80}px)`, opacity: Math.min(1, (frame - noteAt) / 6) }}>
                <div style={{ position: "absolute", left: "45%", top: -16, width: 110, height: 30, backgroundColor: "#FFFFFF99", transform: "rotate(3deg)" }} />
                <div style={{ flexShrink: 0, padding: "6px 12px", border: `3px solid ${BLUE}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 21, color: BLUE, lineHeight: 1.05, textAlign: "center" }}>ENGINEER'S<br />NOTE {n}</div>
                <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 42, color: INK, textTransform: "uppercase", lineHeight: 1.05 }}><EmphasisText text={ot.note} emphasisColor={BLUE} /></div>
              </div>
            )}
            {ot.next && frame >= nextAt && (
              <div style={{ position: "absolute", right: IX - 14, top: IT + IH - 84, padding: "8px 22px", backgroundColor: "#FFFFFF", border: `5px solid ${BLUE}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32, color: INK, textTransform: "uppercase", whiteSpace: "nowrap", transform: `rotate(-3deg) scale(${pop(frame, nextAt, fps, 9)})`, transformOrigin: "right" }}>
                <span style={{ color: BLUE }}>NEXT SHEET:</span> <EmphasisText text={ot.next} emphasisColor={BLUE} />
              </div>
            )}
          </div>
        </div>
        {/* roller */}
        {shown > 0.001 && shown < 0.999 && <div style={{ position: "absolute", left: SX - 20, width: SW + 40, top: rollerY - 22, height: 44, borderRadius: 22, background: "linear-gradient(180deg, #F2F6FB, #9FB6D1 60%, #DCE6F2)", boxShadow: "0 10px 20px #0007" }} />}
      </div>
      {/* gearbox countdown */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1440, height: 116 }}>
        <div style={{ position: "absolute", left: 44, top: 22, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: "#FFFFFF", lineHeight: 1 }}>{finale ? "TOP GEAR" : `GEAR ${n}/${total}`}<div style={{ fontSize: 20, color: YEL, marginTop: 8 }}>{finale ? "TRICK UNLOCKED" : n >= total - 1 ? "BAS EK SHIFT" : "SHIFT UP"}</div></div>
        <svg width={1080} height={116} viewBox="0 0 1080 116" style={{ position: "absolute", left: 0, top: 0 }}>
          <line x1={gx(0)} y1={mid} x2={gx(3)} y2={mid} stroke="#FFFFFF55" strokeWidth="14" strokeLinecap="round" />
          {[0, 1, 2].map((c) => <line key={c} x1={gx(c)} y1={gy(0)} x2={gx(c)} y2={gy(1)} stroke="#FFFFFF55" strokeWidth="14" strokeLinecap="round" />)}
          <line x1={gx(3)} y1={gy(0)} x2={gx(3)} y2={mid} stroke="#FFFFFF55" strokeWidth="14" strokeLinecap="round" />
          {GEARS.map(([c, r], i) => {
            const done = i < g1 || (i === g1 && k >= 1);
            const last = i === total - 1;
            return <text key={i} x={gx(c) + 24} y={gy(r) + (r ? 4 : 12)} fontFamily={theme.headlineFont} fontWeight="900" fontSize={last ? 20 : 26} fill={done ? YEL : "#FFFFFF88"}>{last ? "TRICK" : i + 1}</text>;
          })}
          <circle cx={kx} cy={ky} r="20" fill={BLUE} stroke="#FFFFFF" strokeWidth="5" />
          <circle cx={kx - 6} cy={ky - 6} r="5" fill="#FFFFFF88" />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, bottom: 0, background: "linear-gradient(180deg, #082E5A, #041A35)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, height: 6, backgroundColor: "#FFFFFF" }} />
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
  const { frame, ot, src, cue, logo } = useBp(props);
  const yaadAt = cue("ye", 14, 50);
  const promAt = cue(ot.endCue ?? "trick", yaadAt + 6, yaadAt + 40);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, promAt + 6, 50);
  const chips = ot.chips ?? [];
  const ats = seq(chips, cue, pAts[0] + 10, 30);
  return (
    <Blueprint ot={ot} punches={[yaadAt, promAt, ...pAts, ...ats]} logoSrc={src(logo?.asset)} photos={frame >= pAts[0] ? photos : []} pAts={pAts} photo={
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
    </Blueprint>
  );
};

const PhotosMode: React.FC<SceneProps> = (props) => {
  const { ot, src, cue } = useBp(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(ot.cue, 4, 16);
  const chips = ot.chips ?? [];
  const ats = seq(chips, cue, tAt + 18, 30);
  const noteAt = cue(ot.noteCue, (ats[ats.length - 1] ?? tAt) + 10, 9999);
  return (
    <Blueprint ot={ot} noteAt={noteAt < 9999 ? noteAt : undefined} punches={[tAt, ...ats, ...pAts.slice(1), noteAt]} logoSrc={src(props.scene.logo?.asset)} photos={photos} pAts={pAts} photo={<Photos photos={photos} ats={pAts} src={src} />}>
      <Headline text={ot.title ?? ""} at={tAt} />
      {chips.map((c, i) => <Tag key={i} text={c.text} at={ats[i]} x={IX + 20 + (i % 2) * 220} y={BODY + 100 + i * 82} size={46} tilt={i % 2 ? 2 : -2} bg={i === 1 ? NAVY : YEL} fg={i === 1 ? "#FFFFFF" : INK} />)}
    </Blueprint>
  );
};

const Duel: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ot, src, cue } = useBp(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const cards = ot.cards ?? [];
  const ats = seq(cards, cue, 30, 50);
  const noteAt = cue(ot.noteCue, (ats[ats.length - 1] ?? 30) + 10, 9999);
  return (
    <Blueprint ot={ot} noteAt={noteAt < 9999 ? noteAt : undefined} punches={[...ats, ...ats.map((a) => a + 16), noteAt]} logoSrc={src(props.scene.logo?.asset)} photos={photos} pAts={pAts} photo={<Photos photos={photos} ats={pAts} src={src} />}>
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
    </Blueprint>
  );
};

const Meter: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ot, src, cue } = useBp(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const m = ot.meter ?? { value: 27, label: "" };
  const from = m.from ?? 0;
  const tAt = cue(ot.cue, 4, 16);
  const mAt = cue(m.cue, tAt + 10, 50);
  const k = interpolate(frame, [mAt, mAt + 50], [0, 1], { ...clamp, easing: ease });
  const done = k >= 1;
  const v = from + (m.value - from) * k;
  const chips = ot.chips ?? [];
  const cAts = seq(chips, cue, mAt + 44, 30);
  const noteAt = cue(ot.noteCue, (cAts[cAts.length - 1] ?? mAt + 44) + 10, 9999);
  const fill = interpolate(v, [Math.min(from, m.value) - 5, Math.max(from, m.value) + 5], [0.1, 1], clamp);
  return (
    <Blueprint ot={ot} noteAt={noteAt < 9999 ? noteAt : undefined} punches={[tAt, mAt, mAt + 50, ...cAts, noteAt]} logoSrc={src(props.scene.logo?.asset)} photos={photos} pAts={pAts} photo={<Photos photos={photos} ats={pAts} src={src} />}>
      <div style={{ position: "absolute", left: IX, width: 400, top: BODY + 4 }}>
        {frame >= tAt && <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 60, lineHeight: 1.02, color: "#FFFFFF", textTransform: "uppercase", transform: `scale(${pop(frame, tAt, fps, 10)})`, transformOrigin: "left" }}><EmphasisText text={ot.title ?? ""} emphasisColor={YEL} /></div>}
        {chips.map((c, i) => <Tag key={i} text={c.text} at={cAts[i]} x={0} y={150 + i * 80} size={38} bg="#FFFFFF" fg={INK} tilt={-2} />)}
      </div>
      <div style={{ position: "absolute", left: IX + 420, width: IW - 420, top: BODY - 6, height: 320, display: "flex", gap: 22, alignItems: "center" }}>
        <svg width={90} height={300} viewBox="0 0 90 300">
          <rect x="30" y="10" width="30" height="230" rx="15" fill="#FFFFFF22" stroke="#FFFFFF" strokeWidth="4" />
          <rect x="36" y={16 + 220 * (1 - fill)} width="18" height={220 * fill} rx="9" fill={done ? "#4FC3F7" : RED} />
          <circle cx="45" cy="262" r="30" fill={done ? "#4FC3F7" : RED} stroke="#FFFFFF" strokeWidth="4" />
        </svg>
        <div style={{ flex: 1, height: 280, borderRadius: 18, border: "4px solid #FFFFFF", backgroundColor: "#062447", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, boxShadow: done ? "0 0 30px #4FC3F7" : undefined }}>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 22, letterSpacing: 4, color: "#9CC9FF" }}>{m.sub ?? "TARGET"}</div>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 92, lineHeight: 1, color: done ? "#7FE0FF" : "#FFFFFF" }}>{frame >= mAt ? Math.round(v) : Math.round(from)}{m.unit ?? ""}</div>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, color: "#FFFFFFAA" }}>{Math.round(from)}{m.unit} → {Math.round(m.value)}{m.unit}</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 34, color: done ? YEL : "#FFFFFF66" }}>{done ? m.label : "COOLING..."}</div>
        </div>
      </div>
    </Blueprint>
  );
};

const Poll: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ot, src, cue, dur } = useBp(props);
  const opts = ot.options ?? [];
  const ats = seq(opts, cue, 30, 40);
  const cAt = cue(ot.endCue, (ats[ats.length - 1] ?? 30) + 10, dur - 50);
  const photos = ot.photos ?? [];
  return (
    <Blueprint ot={ot} punches={[...ats, cAt]} logoSrc={src(props.scene.logo?.asset)} photo={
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
    </Blueprint>
  );
};

const Heart: React.FC<SceneProps> = (props) => {
  const { frame, theme, ot, src, cue, dur } = useBp(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const qAt = cue(ot.quoteCue, 10, 40);
  const stampAt = cue(ot.stampCue, qAt + 10, dur - 80);
  const noteAt = cue(ot.noteCue, stampAt + 10, 9999);
  return (
    <Blueprint ot={ot} noteAt={noteAt < 9999 ? noteAt : undefined} punches={[qAt, stampAt, ...pAts.slice(1), noteAt]} logoSrc={src(props.scene.logo?.asset)} photos={photos} pAts={pAts} photo={<Photos photos={photos} ats={pAts} src={src} />}>
      {ot.quote && frame >= qAt && (
        <div style={{ position: "absolute", left: IX, width: IW, top: BODY + 6, textAlign: "center", fontFamily: HAND, fontWeight: 700, fontSize: 88, lineHeight: 1.02, color: "#FFFFFF", clipPath: `inset(-20% ${(1 - interpolate(frame, [qAt, qAt + 26], [0, 1], clamp)) * 100}% -20% 0)` }}>
          <EmphasisText text={ot.quote} emphasisColor={YEL} />
        </div>
      )}
      {ot.stamp && frame >= stampAt && (
        <div style={{ position: "absolute", left: 0, right: 0, top: BODY + 150, display: "flex", justifyContent: "center" }}>
          <div style={{ padding: "8px 30px", borderRadius: 12, border: `7px solid ${GREEN}`, backgroundColor: "#FFFFFFDD", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, color: GREEN, transform: `rotate(-5deg) scale(${interpolate(frame - stampAt, [0, 6], [2.2, 1], clamp)})` }}>{ot.stamp}</div>
        </div>
      )}
      <Confetti at={stampAt} />
    </Blueprint>
  );
};

const Lesson: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ot, src, cue, dur } = useBp(props);
  const pts = ot.points ?? [];
  const ats = seq(pts, cue, 24, 34);
  const assetAt = cue(ot.assetCue, (ats[ats.length - 1] ?? 30) + 8, dur - 50);
  const photos = ot.photos ?? [];
  return (
    <Blueprint ot={ot} finale punches={[...ats, assetAt]} logoSrc={src(props.scene.logo?.asset)} photo={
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
    </Blueprint>
  );
};

export const BlueprintScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.bp?.mode ?? "hook";
  const M = { hook: Hook, photos: PhotosMode, duel: Duel, meter: Meter, poll: Poll, tag: Poll, heart: Heart, lesson: Lesson }[mode];
  return <M {...props} />;
};
