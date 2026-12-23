// "db" scenes: the reel is seen from the driver's seat. NOT the card layout: the photo fills the windshield (A-pillars,
// rear-view mirror with the logo), text floats as a cyan HUD on the glass below the photo, and a real dashboard fills
// the lower third: a speedometer is the countdown (needle climbs one mark per scene, 7th mark = TRICK), a right gauge
// revs on every punch (or becomes the AC temperature gauge), and the centre touchscreen holds the marketing lesson,
// the A/B poll buttons and the brand asset. Entry: misty glass wiped clean by a wiper sweep. Exit: glass fogs over.
// Teaser: green GPS "AAGE" turn banner. No emojis, no SFX.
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
const NAVY = "#0F1116";
const YEL = "#FFD54A";
const HUD = "#4FE3FF";
const INK = "#111";
const RED = "#E31837";
const GREEN = "#2ECC71";
const MONO = "'Courier New', monospace";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

const PX = 46;
const PW = 988;
const PT = 116;
const PH = 730;
const HZ = 868;
const DT = 1124;
const SCX = 350;
const SCW = 380;
const SCT = 1186;
const SCH = 330;
const IX = 70;
const IW = 940;
const CAP = 0;
const BODY = HZ;
const useDb = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const ot = props.scene.db as OtStep;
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


const Gauge: React.FC<{ cx: number; v: number; ticks: string[]; label: string; big: string; color: string; hot?: number }> = ({ cx, v, ticks, label, big, color, hot }) => {
  const theme = useTheme();
  const r = 128;
  const ang = (t: number) => -210 + t * 240; // 0..1 → degrees (svg, 0 = +x)
  const pt = (t: number, rr: number) => [r + 20 + Math.cos((ang(t) * Math.PI) / 180) * rr, r + 20 + Math.sin((ang(t) * Math.PI) / 180) * rr];
  const [nx, ny] = pt(v, r - 26);
  return (
    <svg width={2 * r + 40} height={2 * r + 40} viewBox={`0 0 ${2 * r + 40} ${2 * r + 40}`} style={{ position: "absolute", left: cx - r - 20, top: 1222 }}>
      <circle cx={r + 20} cy={r + 20} r={r + 12} fill="#08090C" stroke="#3A3E48" strokeWidth="6" />
      {Array.from({ length: 25 }, (_, i) => { const t = i / 24; const [x1, y1] = pt(t, r - 2); const [x2, y2] = pt(t, i % 4 === 0 ? r - 22 : r - 12); return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={hot !== undefined && t >= hot ? RED : "#FFFFFFAA"} strokeWidth={i % 4 === 0 ? 4 : 2} />; })}
      {ticks.map((tk, i) => { const t = ticks.length === 1 ? 0.5 : i / (ticks.length - 1); const [x, y] = pt(t, r - 46); return <text key={i} x={x} y={y + 8} textAnchor="middle" fontFamily={theme.headlineFont} fontWeight="900" fontSize={tk.length > 2 ? 17 : 24} fill={t <= v + 0.001 ? color : "#FFFFFF77"}>{tk}</text>; })}
      <line x1={r + 20} y1={r + 20} x2={nx} y2={ny} stroke={color} strokeWidth="6" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 6px ${color})` }} />
      <circle cx={r + 20} cy={r + 20} r="14" fill="#22252C" stroke={color} strokeWidth="4" />
      <text x={r + 20} y={r + 74} textAnchor="middle" fontFamily={MONO} fontWeight="700" fontSize="18" fill="#FFFFFF99">{label}</text>
      <text x={r + 20} y={r + 106} textAnchor="middle" fontFamily={theme.headlineFont} fontWeight="900" fontSize="30" fill={color}>{big}</text>
    </svg>
  );
};

const HudText: React.FC<{ text: string; at: number; top?: number; size?: number }> = ({ text, at, top = HZ + 6, size = 64 }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  if (frame < at) return null;
  const k = interpolate(frame, [at, at + 10], [0, 1], clamp);
  return <div style={{ position: "absolute", left: IX, width: IW, top, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1.02, color: "#FFFFFF", textTransform: "uppercase", textShadow: `0 0 18px ${HUD}`, opacity: k, letterSpacing: (1 - k) * 20 }}><EmphasisText text={text} emphasisColor={HUD} /></div>;
};

const Screen: React.FC<{ children: React.ReactNode; title: string }> = ({ children, title }) => {
  const theme = useTheme();
  return (
    <div style={{ position: "absolute", left: SCX, top: SCT, width: SCW, height: SCH, borderRadius: 18, background: "linear-gradient(180deg, #0B1E2E, #06121C)", border: "4px solid #3A3E48", boxShadow: `inset 0 0 30px #4FE3FF22`, overflow: "hidden" }}>
      <div style={{ height: 40, display: "flex", alignItems: "center", padding: "0 14px", gap: 10, borderBottom: "2px solid #4FE3FF33", fontFamily: MONO, fontWeight: 700, fontSize: 18, color: HUD }}>
        <div style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: GREEN }} />{title}
      </div>
      <div style={{ position: "absolute", left: 14, right: 14, top: 52, bottom: 14, display: "flex", flexDirection: "column", justifyContent: "center", fontFamily: theme.headlineFont }}>{children}</div>
    </div>
  );
};

type DashProps = { ot: OtStep; photo: React.ReactNode; hud?: React.ReactNode; screen?: React.ReactNode; screenTitle?: string; label?: string; punches?: number[]; finale?: boolean; logoSrc?: string; right?: { v: number; label: string; big: string; ticks: string[]; hot?: number } };

const Dash: React.FC<DashProps> = ({ ot, photo, hud, screen, screenTitle, label, punches = [], finale, logoSrc, right }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: dur, fps } = useVideoConfig();
  const theme = useTheme();
  const n = ot.n ?? 1;
  const total = ot.total ?? 7;
  const punch = Math.max(0, ...punches.map((p) => (frame >= p && frame < p + 10 ? 1 - (frame - p) / 10 : 0)));
  const nextAt = dur - 50;
  const wipe = interpolate(frame, [2, 18], [0, 1], { ...clamp, easing: ease });
  const mist = 1 - interpolate(frame, [4, 16], [0, 1], clamp);
  const fog = interpolate(frame, [dur - 12, dur], [0, 1], clamp);
  const v0 = finale ? (total - 2) / (total - 1) : Math.max(0, n - 2) / (total - 1);
  const v1 = (finale ? total - 1 : n - 1) / (total - 1);
  const sv = n === 1 && !finale ? 0 : v0 + (v1 - v0) * interpolate(frame, [8, 36], [0, 1], { ...clamp, easing: ease });
  const shake = punch * Math.sin(frame * 2.3) * 5;
  const rpm = 0.18 + punch * 0.55 + Math.sin(frame / 7) * 0.03;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${shake}px, ${shake * 0.4}px)` }}>
        {/* windshield */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: DT, overflow: "hidden", background: "linear-gradient(180deg, #1B2533, #0B0F15)" }}>
          <div style={{ position: "absolute", left: PX, top: PT, width: PW, height: PH, overflow: "hidden", borderRadius: 8 }}>{photo}</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: PT + PH - 160, height: DT - (PT + PH - 160), background: "linear-gradient(180deg, transparent, #05080DEE 32%)" }} />
          {label && <div style={{ position: "absolute", left: PX + 16, top: PT + PH - 62, padding: "4px 14px", borderLeft: `5px solid ${HUD}`, backgroundColor: "#000000AA", fontFamily: MONO, fontWeight: 700, fontSize: 26, color: "#FFFFFF" }}>{label}</div>}
          {hud}
          {/* glass sheen + mist + fog */}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg, transparent 30%, #FFFFFF10 42%, transparent 54%)", pointerEvents: "none" }} />
          {mist > 0 && <div style={{ position: "absolute", inset: 0, backgroundColor: `rgba(200,210,220,${0.75 * mist})`, backdropFilter: `blur(${12 * mist}px)` }} />}
          {fog > 0 && <div style={{ position: "absolute", inset: 0, backgroundColor: `rgba(210,218,228,${0.85 * fog})`, backdropFilter: `blur(${14 * fog}px)` }} />}
          {wipe > 0 && wipe < 1 && (
            <div style={{ position: "absolute", left: 540 - 6, top: DT - 1000, width: 12, height: 1000, transformOrigin: "50% 100%", transform: `rotate(${-80 + wipe * 160}deg)` }}>
              <div style={{ position: "absolute", left: 0, top: 0, width: 12, height: 980, backgroundColor: "#111", borderRadius: 6, boxShadow: "0 0 10px #0008" }} />
            </div>
          )}
          {/* A pillars + roof */}
          <div style={{ position: "absolute", left: 0, top: 0, width: 46, height: DT, background: "linear-gradient(90deg, #050505, #1A1C21)" }} />
          <div style={{ position: "absolute", right: 0, top: 0, width: 46, height: DT, background: "linear-gradient(270deg, #050505, #1A1C21)" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 100, background: "linear-gradient(180deg, #050505, #15171C)" }} />
          {/* rear view mirror */}
          <div style={{ position: "absolute", left: 360, width: 360, top: 22, height: 82, borderRadius: 40, background: "linear-gradient(180deg, #3A3F4A, #15171C)", border: "4px solid #050505", display: "flex", alignItems: "center", justifyContent: "center", gap: 16, boxShadow: "0 8px 16px #000A" }}>
            {logoSrc && <div style={{ width: 54, height: 54, borderRadius: 27, backgroundColor: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center" }}><Img src={logoSrc} style={{ height: 34, objectFit: "contain" }} /></div>}
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: "#FFFFFF" }}>{finale ? "TRICK" : `SCENE ${n}/${total}`}</div>
          </div>
          <div style={{ position: "absolute", left: 534, top: 0, width: 12, height: 26, backgroundColor: "#050505" }} />
          {ot.next && frame >= nextAt && (
            <div style={{ position: "absolute", left: PX + 20, top: PT + 18, display: "flex", alignItems: "center", gap: 14, padding: "10px 22px 10px 14px", borderRadius: 14, backgroundColor: "#0E7A3A", boxShadow: "0 8px 16px #0008", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32, color: "#FFFFFF", textTransform: "uppercase", whiteSpace: "nowrap", transform: `translateY(${(1 - pop(frame, nextAt, fps, 9)) * -200}px)` }}>
              <svg width={44} height={44} viewBox="0 0 44 44"><path d="M10 40 V20 Q10 12 18 12 H30 M24 4 L32 12 L24 20" fill="none" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              <span>AAGE: <EmphasisText text={ot.next} emphasisColor={YEL} /></span>
            </div>
          )}
        </div>
        {/* dashboard */}
        <svg width={1080} height={480} viewBox="0 0 1080 480" style={{ position: "absolute", left: 0, top: DT - 40 }}>
          <path d="M0 60 Q540 -10 1080 60 V480 H0 Z" fill="#15171C" />
          <path d="M0 60 Q540 -10 1080 60" fill="none" stroke="#2C3038" strokeWidth="6" />
          <path d="M0 74 Q540 6 1080 74" fill="none" stroke="#E3183733" strokeWidth="3" />
        </svg>
        <Gauge cx={175} v={sv} ticks={["1", "2", "3", "4", "5", "6", "TRICK"]} label="SCENE" big={finale ? "TRICK" : `${n}/${total}`} color={finale ? GREEN : YEL} />
        <Gauge cx={905} v={right ? right.v : rpm} ticks={right ? right.ticks : ["0", "2", "4", "6", "8"]} label={right ? right.label : "x1000 RPM"} big={right ? right.big : "VROOM"} color={right ? HUD : RED} hot={right ? right.hot : 0.75} />
        <Screen title={screenTitle ?? `SABAK ${n}`}>{screen}</Screen>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, bottom: 0, background: "linear-gradient(180deg, #0B0C10, #000)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, height: 5, backgroundColor: BLUE }} />
    </AbsoluteFill>
  );
};

const NoteText: React.FC<{ ot: OtStep; at?: number }> = ({ ot, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!ot.note) return null;
  if (at === undefined || frame < at) return <div style={{ textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 22, color: "#4FE3FF88" }}>LOADING SABAK...</div>;
  return (
    <div style={{ transform: `scale(${pop(frame, at, fps, 10)})` }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 18, color: YEL, marginBottom: 8, letterSpacing: 2 }}>MARKETING SABAK</div>
      <div style={{ fontWeight: 900, fontSize: 38, color: "#FFFFFF", textTransform: "uppercase", lineHeight: 1.05 }}><EmphasisText text={ot.note} emphasisColor={HUD} /></div>
    </div>
  );
};

const curLabel = (photos: { label?: string }[], ats: number[], frame: number) => photos[Math.max(0, ats.filter((a) => frame >= a).length - 1)]?.label;

const Hook: React.FC<SceneProps> = (props) => {
  const { frame, ot, src, cue, logo } = useDb(props);
  const yaadAt = cue("ye", 14, 50);
  const promAt = cue(ot.endCue ?? "trick", yaadAt + 6, yaadAt + 40);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, promAt + 6, 50);
  const chips = ot.chips ?? [];
  const ats = seq(chips, cue, pAts[0] + 10, 30);
  return (
    <Dash ot={ot} punches={[yaadAt, promAt, ...pAts, ...ats]} logoSrc={src(logo?.asset)} label={frame >= pAts[0] ? curLabel(photos, pAts, frame) : undefined} photo={
      <>
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle, #3A0A12, #0B0F15)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <WordSlam text={ot.line ?? ""} from={20} size={170} />
        </div>
        {frame >= pAts[0] && <Photos photos={photos} ats={pAts} src={src} />}
      </>
    } hud={
      <>
        <Tag text="Ye naam yaad hai?" at={yaadAt} x={IX} y={HZ + 20} size={58} tilt={-2} />
        <Tag text="Founder? *trick end mein*" at={promAt} x={IX + 300} y={HZ + 120} size={44} tilt={1.5} bg="#FFFFFF" />
      </>
    } screenTitle="NAVIGATION" screen={
      <div style={{ textAlign: "center" }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 20, color: "#FFFFFF99" }}>DESTINATION</div>
        <div style={{ fontWeight: 900, fontSize: 44, color: "#FFFFFF", lineHeight: 1.05 }}>FOUNDER<br /><span style={{ color: YEL }}>TRICK</span></div>
        {chips.map((c, i) => frame >= ats[i] && <div key={i} style={{ marginTop: 10, fontWeight: 900, fontSize: 30, color: HUD, textTransform: "uppercase" }}><EmphasisText text={c.text} emphasisColor={YEL} /></div>)}
      </div>
    } />
  );
};

const PhotosMode: React.FC<SceneProps> = (props) => {
  const { frame, ot, src, cue } = useDb(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(ot.cue, 4, 16);
  const chips = ot.chips ?? [];
  const ats = seq(chips, cue, tAt + 18, 30);
  const noteAt = cue(ot.noteCue, (ats[ats.length - 1] ?? tAt) + 10, 9999);
  return (
    <Dash ot={ot} punches={[tAt, ...ats, ...pAts.slice(1), noteAt]} logoSrc={src(props.scene.logo?.asset)} label={curLabel(photos, pAts, frame)} photo={<Photos photos={photos} ats={pAts} src={src} />} hud={
      <>
        <HudText text={ot.title ?? ""} at={tAt} />
        {chips.map((c, i) => <Tag key={i} text={c.text} at={ats[i]} x={IX + 40 + i * 440} y={HZ + 110} size={42} tilt={i % 2 ? 2 : -2} bg={i % 2 ? BLUE : YEL} fg={i % 2 ? "#FFFFFF" : INK} />)}
      </>
    } screen={<NoteText ot={ot} at={noteAt < 9999 ? noteAt : undefined} />} />
  );
};

const Duel: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ot, src, cue } = useDb(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const cards = ot.cards ?? [];
  const ats = seq(cards, cue, 30, 50);
  const noteAt = cue(ot.noteCue, (ats[ats.length - 1] ?? 30) + 10, 9999);
  return (
    <Dash ot={ot} punches={[...ats, ...ats.map((a) => a + 16), noteAt]} logoSrc={src(props.scene.logo?.asset)} label={curLabel(photos, pAts, frame)} photo={<Photos photos={photos} ats={pAts} src={src} />} hud={
      <div style={{ position: "absolute", left: IX, width: IW, top: HZ, display: "flex", gap: 30 }}>
        {cards.map((c, i) => {
          const on = frame >= ats[i];
          const stampAt = ats[i] + 16;
          return (
            <div key={i} style={{ position: "relative", flex: 1, height: 220, borderRadius: 18, border: `4px solid ${c.good ? HUD : "#FFFFFF55"}`, backgroundColor: c.good ? "#0B2A3ACC" : "#1A1A1ACC", boxShadow: c.good && on ? `0 0 30px ${HUD}` : undefined, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: on ? 1 : 0.15, transform: `scale(${on ? pop(frame, ats[i], fps, 10) : 0.9})` }}>
              <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 22, color: "#FFFFFFAA", letterSpacing: 2 }}>{c.label}</div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 84, lineHeight: 1, color: c.good ? HUD : "#BBBBBB" }}>{c.big}</div>
              <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 38, color: "#FFFFFF" }}>{c.note}</div>
              {c.stamp && frame >= stampAt && <div style={{ position: "absolute", top: -20, right: -10, padding: "4px 14px", borderRadius: 8, border: `5px solid ${c.good ? GREEN : RED}`, backgroundColor: "#FFFFFFEE", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32, color: c.good ? GREEN : RED, transform: `rotate(${c.good ? 8 : -8}deg) scale(${interpolate(frame - stampAt, [0, 6], [2.2, 1], clamp)})` }}>{c.stamp}</div>}
            </div>
          );
        })}
      </div>
    } screen={<NoteText ot={ot} at={noteAt < 9999 ? noteAt : undefined} />} />
  );
};

const Meter: React.FC<SceneProps> = (props) => {
  const { frame, ot, src, cue } = useDb(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const m = ot.meter ?? { value: 27, label: "" };
  const from = m.from ?? 0;
  const tAt = cue(ot.cue, 4, 16);
  const mAt = cue(m.cue, tAt + 10, 50);
  const k = interpolate(frame, [mAt, mAt + 50], [0, 1], { ...clamp, easing: ease });
  const v = from + (m.value - from) * k;
  const chips = ot.chips ?? [];
  const cAts = seq(chips, cue, mAt + 44, 30);
  const noteAt = cue(ot.noteCue, (cAts[cAts.length - 1] ?? mAt + 44) + 10, 9999);
  const lo = 20;
  const hi = 45;
  return (
    <Dash ot={ot} punches={[tAt, mAt, mAt + 50, ...cAts, noteAt]} logoSrc={src(props.scene.logo?.asset)} label={curLabel(photos, pAts, frame)} photo={<Photos photos={photos} ats={pAts} src={src} />}
      right={{ v: (v - lo) / (hi - lo), label: m.sub ?? "TEMP", big: `${Math.round(v)}${m.unit ?? ""}`, ticks: ["20", "25", "30", "35", "40", "45"], hot: 0.6 }}
      hud={
        <>
          <HudText text={ot.title ?? ""} at={tAt} />
          {frame >= mAt && <div style={{ position: "absolute", left: IX, width: IW, top: HZ + 86, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 40, color: k >= 1 ? HUD : "#FFFFFF" }}>{Math.round(from)}{m.unit} → {Math.round(v)}{m.unit} {k >= 1 ? `· ${m.label}` : ""}</div>}
          {chips.map((c, i) => <Tag key={i} text={c.text} at={cAts[i]} x={IX + 260} y={HZ + 160} size={40} bg="#FFFFFF" fg={INK} tilt={-2} />)}
        </>
      } screen={<NoteText ot={ot} at={noteAt < 9999 ? noteAt : undefined} />} />
  );
};

const Poll: React.FC<SceneProps> = (props) => {
  const { frame, fps, ot, src, cue, dur } = useDb(props);
  const opts = ot.options ?? [];
  const ats = seq(opts, cue, 30, 40);
  const cAt = cue(ot.endCue, (ats[ats.length - 1] ?? 30) + 10, dur - 50);
  const photos = ot.photos ?? [];
  return (
    <Dash ot={ot} punches={[...ats, cAt]} logoSrc={src(props.scene.logo?.asset)} photo={<Photos photos={photos} ats={[0]} src={src} />} hud={
      <>
        <HudText text={ot.question ?? ""} at={4} size={76} />
        <Tag text="Comment: *A ya B?*" at={cAt} x={260} y={HZ + 120} size={56} tilt={-3} />
      </>
    } screenTitle="AAPKA JAWAB" screen={
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {opts.map((o, i) => {
          const on = frame >= ats[i];
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", borderRadius: 14, backgroundColor: i ? BLUE : "#1E5BD8", opacity: on ? 1 : 0.15, transform: `scale(${on ? pop(frame, ats[i], fps, 10) : 0.9})` }}>
              <div style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: YEL, color: INK, fontWeight: 900, fontSize: 32, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{"AB"[i]}</div>
              <div style={{ fontWeight: 900, fontSize: 30, color: "#FFFFFF", textTransform: "uppercase", lineHeight: 1.02 }}><EmphasisText text={o.text} emphasisColor={YEL} /></div>
            </div>
          );
        })}
      </div>
    } />
  );
};


// Tag-a-friend ask (replaces A/B polls: harsh wants viewers to NAME someone). Question on the HUD, a second line as a chip,
// and the touchscreen types an @mention into a comment box with a TAG button that lights up on the "tag" cue.
const TagAsk: React.FC<SceneProps> = (props) => {
  const { frame, fps, ot, src, cue, dur } = useDb(props);
  const chips = ot.chips ?? [];
  const cAts = seq(chips, cue, 30, 40);
  const tAt = cue(ot.endCue ?? "tag", (cAts[cAts.length - 1] ?? 30) + 10, dur - 50);
  const handle = ot.line ?? "@dost_ka_naam";
  const typeStart = 14;
  const typed = handle.slice(0, Math.max(0, Math.min(handle.length, Math.floor((frame - typeStart) / 3))));
  const on = frame >= tAt;
  const photos = ot.photos ?? [];
  return (
    <Dash ot={ot} punches={[...cAts, tAt]} logoSrc={src(props.scene.logo?.asset)} photo={<Photos photos={photos} ats={[0]} src={src} />} hud={
      <>
        <HudText text={ot.question ?? ""} at={4} size={70} />
        {chips.map((c, i) => <Tag key={i} text={c.text} at={cAts[i]} x={IX + 120} y={HZ + 186} size={46} tilt={-2} bg={YEL} fg={INK} />)}
      </>
    } screenTitle="TAG KARO" screen={
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ padding: "14px 16px", borderRadius: 14, backgroundColor: "#FFFFFF", fontFamily: MONO, fontWeight: 700, fontSize: 28, color: "#1E5BD8", whiteSpace: "nowrap", overflow: "hidden" }}>
          {typed}<span style={{ opacity: Math.floor(frame / 10) % 2 ? 0 : 1, color: INK }}>|</span>
        </div>
        <div style={{ alignSelf: "center", padding: "10px 34px", borderRadius: 999, backgroundColor: on ? BLUE : "#3A3E48", color: "#FFFFFF", fontWeight: 900, fontSize: 34, transform: `scale(${on ? pop(frame, tAt, fps, 9) : 1})`, boxShadow: on ? `0 0 24px ${BLUE}` : undefined }}>TAG KARO</div>
      </div>
    } />
  );
};

const Heart: React.FC<SceneProps> = (props) => {
  const { frame, theme, ot, src, cue, dur } = useDb(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const qAt = cue(ot.quoteCue, 10, 40);
  const stampAt = cue(ot.stampCue, qAt + 10, dur - 80);
  const noteAt = cue(ot.noteCue, stampAt + 10, 9999);
  return (
    <Dash ot={ot} punches={[qAt, stampAt, ...pAts.slice(1), noteAt]} logoSrc={src(props.scene.logo?.asset)} label={curLabel(photos, pAts, frame)} photo={<Photos photos={photos} ats={pAts} src={src} />} hud={
      <>
        {ot.quote && frame >= qAt && <div style={{ position: "absolute", left: IX, width: IW, top: HZ, textAlign: "center", fontFamily: HAND, fontWeight: 700, fontSize: 86, lineHeight: 1.02, color: "#FFFFFF", textShadow: `0 0 16px ${HUD}`, clipPath: `inset(-20% ${(1 - interpolate(frame, [qAt, qAt + 26], [0, 1], clamp)) * 100}% -20% 0)` }}><EmphasisText text={ot.quote} emphasisColor={YEL} /></div>}
        {ot.stamp && frame >= stampAt && <div style={{ position: "absolute", left: 0, right: 0, top: HZ + 120, display: "flex", justifyContent: "center" }}><div style={{ padding: "6px 26px", borderRadius: 12, border: `6px solid ${GREEN}`, backgroundColor: "#FFFFFFE6", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 48, color: GREEN, transform: `rotate(-4deg) scale(${interpolate(frame - stampAt, [0, 6], [2.2, 1], clamp)})` }}>{ot.stamp}</div></div>}
        <Confetti at={stampAt} />
      </>
    } screen={<NoteText ot={ot} at={noteAt < 9999 ? noteAt : undefined} />} />
  );
};

const Lesson: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ot, src, cue, dur } = useDb(props);
  const pts = ot.points ?? [];
  const ats = seq(pts, cue, 24, 34);
  const assetAt = cue(ot.assetCue, (ats[ats.length - 1] ?? 30) + 8, dur - 50);
  const photos = ot.photos ?? [];
  return (
    <Dash ot={ot} finale punches={[...ats, assetAt]} logoSrc={src(props.scene.logo?.asset)} photo={
      <>
        <Photos photos={photos} ats={[0]} src={src} />
        <div style={{ position: "absolute", inset: 0, backgroundColor: "#000000A0", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <WordSlam text="Founder trick" from={4} size={130} />
        </div>
      </>
    } hud={
      <div style={{ position: "absolute", left: IX, width: IW, top: HZ - 4, display: "flex", flexDirection: "column", gap: 14 }}>
        {pts.map((p, i) => frame >= ats[i] && (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, padding: "10px 20px", borderRadius: 14, backgroundColor: "#0B2A3ADD", border: `3px solid ${HUD}`, transform: `translateX(${(1 - pop(frame, ats[i], fps, 10)) * -900}px)` }}>
            <div style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: BLUE, color: "#FFFFFF", fontWeight: 900, fontSize: 34, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{i + 1}</div>
            <div style={{ fontWeight: 900, fontSize: 46, color: "#FFFFFF", textTransform: "uppercase", lineHeight: 1.02, fontFamily: theme.headlineFont }}><EmphasisText text={p.text} emphasisColor={HUD} /></div>
          </div>
        ))}
      </div>
    } screenTitle="BRAND ASSET" screen={
      frame >= assetAt ? (
        <div style={{ textAlign: "center", transform: `scale(${pop(frame, assetAt, fps, 9)})` }}>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 20, color: YEL }}>{ot.assetType?.toUpperCase()}</div>
          <div style={{ fontWeight: 900, fontSize: 52, color: "#FFFFFF", lineHeight: 1.02, textTransform: "uppercase" }}>{ot.assetName}</div>
        </div>
      ) : <div style={{ textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 22, color: "#4FE3FF88" }}>UNLOCKING...</div>
    } />
  );
};

export const DashScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.db?.mode ?? "hook";
  const M = { hook: Hook, photos: PhotosMode, duel: Duel, meter: Meter, poll: Poll, tag: TagAsk, heart: Heart, lesson: Lesson }[mode];
  return <M {...props} />;
};
