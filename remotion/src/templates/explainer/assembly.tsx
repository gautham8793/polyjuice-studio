// "al" scenes: a CAR FACTORY ASSEMBLY LINE. Top: a big photo bay with hazard-stripe edges, opened by a roller
// shutter on entry and closed by it on exit; photos roll in from the right like the line moving. Middle: a brushed
// steel panel; every headline is SPRAY-PAINTED in yellow stencil (nozzle sweeps left to right), facts are bolted-on
// black part plates, and each marketing lesson hangs on a swinging manila "QC" tag with a PASSED stamp. Bottom: the
// conveyor belt with 7 stations = countdown (station 7 = TRICK); a plain drawn car body rolls to the current
// station. Welding sparks on the big beats. Teaser: "NEXT STATION" board on the bay. No emojis / SFX.
import { loadFont as loadMarker } from "@remotion/google-fonts/PermanentMarker";
import { AbsoluteFill, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { FullImg } from "../../components/FullImg";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { OtStep, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const MARK = loadMarker("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const BLUE = "#1C3F94";
const SKY = "#2E8BEA";
const PAINT = "#FFC81E";
const RED = "#E0312B";
const GREEN = "#1FA855";
const INK = "#1B1D22";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const CH = 1540;
// photo bay
const BX = 40;
const BW = 1000;
const BT = 40;
const BB = 700;
// steel panel
const SX = 40;
const SW = 1000;
const ST = 728;
const SB = 1252;
const TX = SX + 50; // text left
const TW = SW - 100;
// QC tag
const QT = 1064;
// conveyor
const CT = 1276;

const useAl = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const ot = props.scene.al as OtStep;
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const words = props.words as Word[] | undefined;
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  return { frame, fps, dur: durationInFrames, theme, ot, src, cue };
};

const seq = (items: { cue?: string }[] | undefined, cue: (c: string | undefined, a: number, f: number) => number, first = 6, gap = 30) => {
  const ats: number[] = [];
  (items ?? []).forEach((it, i) => ats.push(Math.max(i ? ats[i - 1] + 4 : first, cue(it.cue, i ? ats[i - 1] : 0, i ? ats[i - 1] + gap : first + 4))));
  return ats;
};

// welding sparks
const Sparks: React.FC<{ at: number; x?: number; y?: number; n?: number }> = ({ at, x = 540, y = 760, n = 36 }) => {
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < 0 || f > 26) return null;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 9 }}>
      {Array.from({ length: n }, (_, i) => {
        const a = -Math.PI / 2 + (random(`sa${i}${at}`) - 0.5) * 2.6;
        const v = 10 + random(`sv${i}${at}`) * 20;
        const px = x + Math.cos(a) * v * f;
        const py = y + Math.sin(a) * v * f + 1.1 * f * f;
        return <div key={i} style={{ position: "absolute", left: px, top: py, width: 5, height: 16, borderRadius: 3, backgroundColor: i % 3 ? "#FFD36A" : "#FFFFFF", boxShadow: "0 0 10px #FF9A1F", transform: `rotate(${(a * 180) / Math.PI + 90}deg)`, opacity: interpolate(f, [16, 26], [1, 0], clamp) }} />;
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
        return <span key={i} style={{ display: "inline-block", color: PAINT, textShadow: `0 6px 0 ${INK}`, transform: `scale(${2.4 - 1.4 * k}) rotate(${(1 - k) * (i % 2 ? 8 : -8)}deg)` }}>{w}</span>;
      })}
    </div>
  );
};

// spray-painted stencil text (nozzle sweeps left -> right)
const Spray: React.FC<{ text: string; at: number; top: number; size?: number; color?: string; dur?: number; left?: number; width?: number }> = ({ text, at, top, size = 88, color = PAINT, dur = 20, left = TX, width = TW }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  if (frame < at) return null;
  const k = interpolate(frame - at, [0, dur], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left, width, top }}>
      <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1.04, color, textTransform: "uppercase", letterSpacing: "0.03em", textShadow: `0 0 6px ${color}55, 2px 3px 0 #00000055`, clipPath: `inset(-20% ${(1 - k) * 100}% -20% 0)` }}>
        <EmphasisText text={text} emphasisColor="#FFFFFF" />
      </div>
      {k < 1 && <div style={{ position: "absolute", left: `${k * 100}%`, top: -10, width: 40, height: size * 1.3, borderRadius: 20, background: `radial-gradient(${color}AA, transparent 70%)` }} />}
    </div>
  );
};

// bolted-on black part plate
const Plate: React.FC<{ text: string; at: number; x: number; y: number; size?: number; tone?: string }> = ({ text, at, x, y, size = 40, tone = INK }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  const k = pop(frame, at, fps, 10);
  return (
    <div style={{ position: "absolute", left: x, top: y, padding: "12px 34px", borderRadius: 8, backgroundColor: tone, border: "3px solid #4A4F59", boxShadow: "0 8px 14px #0007", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, color: "#FFFFFF", textTransform: "uppercase", whiteSpace: "nowrap", transform: `scale(${k})`, transformOrigin: "left" }}>
      {[0, 1].map((s) => <div key={s} style={{ position: "absolute", [s ? "right" : "left"]: 10, top: "50%", marginTop: -6, width: 12, height: 12, borderRadius: 6, background: "radial-gradient(circle at 35% 35%, #DDD, #777)" }} />)}
      <EmphasisText text={text} emphasisColor={PAINT} />
    </div>
  );
};

// photo bay: hazard-striped frame, photos roll in from the right
const Bay: React.FC<{ photos: { asset: string; label?: string }[]; ats: number[]; src: (a?: string | null) => string | undefined; over?: React.ReactNode }> = ({ photos, ats, src, over }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  const idx = Math.max(0, ats.filter((a) => frame >= a).length - 1);
  const a = idx ? ats[idx] : 0;
  const k = idx ? interpolate(frame - a, [0, 14], [0, 1], { ...clamp, easing: ease }) : 1;
  const IW = BW - 36;
  const IH = BB - BT - 36 - 58;
  const pic = (i: number, x: number) => (
    <div key={i} style={{ position: "absolute", left: x, top: 0, width: IW, height: IH }}>
      <FullImg src={src(photos[i].asset)!} from={i ? ats[i] : 0} />
    </div>
  );
  return (
    <div style={{ position: "absolute", left: BX, top: BT, width: BW, height: BB - BT, borderRadius: 14, background: `repeating-linear-gradient(-45deg, ${PAINT} 0 26px, ${INK} 26px 52px)`, padding: 18, boxShadow: "0 16px 30px #0008" }}>
      <div style={{ position: "relative", width: IW, height: IH, overflow: "hidden", backgroundColor: "#111" }}>
        {idx > 0 && k < 1 && pic(idx - 1, -k * IW)}
        {photos[idx] && pic(idx, (1 - k) * IW)}
        {over}
      </div>
      <div style={{ height: 58, backgroundColor: INK, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 800, fontSize: 30, color: "#FFFFFF", textTransform: "uppercase", letterSpacing: 1, whiteSpace: "nowrap", overflow: "hidden" }}>{photos[idx]?.label ?? ""}</div>
    </div>
  );
};

// QC tag hanging on a string; swings in
const QcTag: React.FC<{ n: number; text?: string; at?: number; children?: React.ReactNode }> = ({ n, text, at, children }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  if (at === undefined || frame < at || (!text && !children)) return null;
  const f = frame - at;
  const drop = interpolate(f, [0, 10], [-260, 0], { ...clamp, easing: ease });
  const swing = 14 * Math.exp(-f / 14) * Math.cos(f / 3.2);
  const w = interpolate(f, [8, 30], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: SX + 40, width: SW - 80, top: QT + drop, height: SB - QT - 26, transform: `rotate(${swing * 0.25}deg)`, transformOrigin: "50% -40px" }}>
      <div style={{ position: "absolute", left: "50%", top: -40, width: 3, height: 44, backgroundColor: "#C9B48A" }} />
      <div style={{ position: "absolute", inset: 0, backgroundColor: "#E9D3A4", borderRadius: "10px 10px 10px 10px", clipPath: "polygon(4% 0, 96% 0, 100% 18%, 100% 100%, 0 100%, 0 18%)", boxShadow: "0 10px 20px #0008" }} />
      <div style={{ position: "absolute", left: "50%", top: 12, width: 22, height: 22, marginLeft: -11, borderRadius: 11, backgroundColor: "#7A6A4E", border: "4px solid #FFFFFF" }} />
      <div style={{ position: "absolute", left: 30, top: 34, width: 150, height: 120, borderRadius: 12, backgroundColor: GREEN, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, color: "#FFFFFF", lineHeight: 1 }}>
        <span style={{ fontSize: 48 }}>QC</span><span style={{ fontSize: 22, letterSpacing: 2 }}>SABAK {n}</span>
      </div>
      {text && <div style={{ position: "absolute", left: 210, right: 40, top: 40, fontFamily: MARK, fontSize: 58, lineHeight: 1.05, color: INK, clipPath: `inset(-20% ${(1 - w) * 100}% -20% 0)` }}><EmphasisText text={text} emphasisColor={RED} /></div>}
      {children}
      {text && w >= 1 && <div style={{ position: "absolute", right: 26, top: -22, padding: "2px 16px", border: `5px solid ${GREEN}`, borderRadius: 8, backgroundColor: "#FFFFFFDD", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: GREEN, transform: `rotate(6deg) scale(${interpolate(f - 30, [0, 6], [2.2, 1], clamp)})` }}>PASSED</div>}
    </div>
  );
};

// drawn generic car body (not any real model)
const CarBody: React.FC<{ color?: string }> = ({ color = SKY }) => (
  <svg width={150} height={70} viewBox="0 0 150 70">
    <path d="M8 50 L12 34 Q16 28 30 27 L48 12 Q54 8 64 8 L98 8 Q108 8 116 16 L130 28 Q144 30 144 40 L144 50 Z" fill={color} stroke="#0B1A40" strokeWidth="3" />
    <path d="M54 14 L66 13 L66 28 L40 28 Z M72 13 L98 13 Q104 13 110 20 L117 28 L72 28 Z" fill="#CFE6FF" stroke="#0B1A40" strokeWidth="2" />
    <circle cx="40" cy="52" r="12" fill="#222" stroke="#999" strokeWidth="4" /><circle cx="112" cy="52" r="12" fill="#222" stroke="#999" strokeWidth="4" />
  </svg>
);

type LineProps = { ot: OtStep; children?: React.ReactNode; noteAt?: number; finale?: boolean; punches?: number[]; qc?: React.ReactNode; sparks?: number[] };

const Line: React.FC<LineProps> = ({ ot, children, noteAt, finale, punches = [], qc, sparks = [] }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: dur, fps } = useVideoConfig();
  const theme = useTheme();
  const n = ot.n ?? 1;
  const total = ot.total ?? 7;
  const cur = finale ? total : n;
  const punch = Math.max(0, ...punches.map((p) => (frame >= p && frame < p + 10 ? 1 - (frame - p) / 10 : 0)));
  const up = interpolate(frame, [2, 20], [1, 0], { ...clamp, easing: ease });
  const down = interpolate(frame, [dur - 14, dur - 2], [0, 1], { ...clamp, easing: (t) => t * t });
  const shutter = Math.max(up, down);
  const stX = (i: number) => 112 + i * (856 / (total - 1));
  const carX = interpolate(frame, [6, 34], [stX(Math.max(0, cur - 2)), stX(cur - 1)], { ...clamp, easing: ease });
  const belt = (frame * 6) % 60;
  const nextAt = dur - 50;
  return (
    <AbsoluteFill style={{ backgroundColor: "#121419", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: CH, overflow: "hidden", background: "linear-gradient(180deg, #2B3038, #1A1D23)" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(90deg, #FFFFFF08 2px, transparent 2px)", backgroundSize: "120px 100%" }} />
        <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + punch * 0.012})` }}>
          {children}
          {/* steel panel */}
          {/* conveyor */}
          <div style={{ position: "absolute", left: 0, right: 0, top: CT, height: CH - CT, background: "linear-gradient(#1E2229, #121419)" }} />
          {Array.from({ length: total }, (_, i) => {
            const x = stX(i);
            const isCur = i + 1 === cur;
            const lit = i + 1 <= cur;
            const last = i === total - 1;
            const col = isCur ? (finale ? "#7DFFB0" : PAINT) : lit ? GREEN : "#3A404B";
            return (
              <div key={i}>
                <div style={{ position: "absolute", left: x - 6, top: CT + 70, width: 12, height: 110, backgroundColor: "#4A505C" }} />
                <div style={{ position: "absolute", left: x - 38, top: CT + 14, width: 76, height: 60, borderRadius: 10, backgroundColor: col, border: "4px solid #5A616E", boxShadow: lit ? `0 0 ${isCur ? 30 : 12}px ${col}` : undefined, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: last ? 16 : 30, color: lit ? INK : "#8790A0", transform: `scale(${isCur ? 1 + 0.06 * Math.sin(frame / 4) : 1})` }}>{last ? "TRICK" : i + 1}</div>
              </div>
            );
          })}
          <div style={{ position: "absolute", left: 30, right: 30, top: CT + 160, height: 34, borderRadius: 17, backgroundColor: "#2A2E35", backgroundImage: `repeating-linear-gradient(90deg, #3B414B 0 30px, #2A2E35 30px 60px)`, backgroundPosition: `${belt}px 0`, border: "3px solid #4A505C" }} />
          {Array.from({ length: 12 }, (_, i) => <div key={i} style={{ position: "absolute", left: 50 + i * 88, top: CT + 198, width: 30, height: 30, borderRadius: 15, background: "radial-gradient(circle at 35% 35%, #9AA2AE, #3A404B)" }} />)}
          <div style={{ position: "absolute", left: carX - 75, top: CT + 96 }}><CarBody color={finale ? GREEN : SKY} /></div>
          {qc ?? <QcTag n={n} text={ot.note} at={noteAt} />}
          {sparks.map((s, i) => <Sparks key={i} at={s} x={540} y={ST + 40} />)}
          {ot.next && frame >= nextAt && (
            <div style={{ position: "absolute", left: BX + 34, top: BT + 34, zIndex: 6, padding: "10px 22px", borderRadius: 8, backgroundColor: PAINT, border: `4px solid ${INK}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: INK, textTransform: "uppercase", whiteSpace: "nowrap", transform: `scale(${pop(frame, nextAt, fps, 9)}) rotate(-2deg)`, transformOrigin: "left", boxShadow: "0 8px 16px #0007" }}>
              NEXT STATION: <EmphasisText text={ot.next} emphasisColor={RED} />
            </div>
          )}
        </div>
        {/* roller shutter over the bay */}
        {shutter > 0 && (
          <div style={{ position: "absolute", left: BX + 18, top: BT + 18, width: BW - 36, height: (BB - BT - 36) * shutter, overflow: "hidden", backgroundImage: "repeating-linear-gradient(180deg, #8B929E 0 30px, #6B727E 30px 34px)", boxShadow: "0 6px 12px #0008", zIndex: 8 }}>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 22, backgroundColor: "#4A505C" }} />
          </div>
        )}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: CH, height: 6, backgroundColor: PAINT }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: CH + 6, height: 4, backgroundColor: SKY }} />
    </AbsoluteFill>
  );
};

const Panel: React.FC = () => (
  <div style={{ position: "absolute", left: SX, top: ST, width: SW, height: SB - ST, borderRadius: 14, background: "linear-gradient(135deg, #5D6470, #3D434D 45%, #565D69)", boxShadow: "inset 0 0 0 3px #737B88, 0 14px 26px #0008" }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: 14, backgroundImage: "repeating-linear-gradient(0deg, #FFFFFF06 0 2px, transparent 2px 5px)" }} />
    {[[18, 18], [SW - 32, 18], [18, SB - ST - 32], [SW - 32, SB - ST - 32]].map(([x, y], i) => <div key={i} style={{ position: "absolute", left: x, top: y, width: 14, height: 14, borderRadius: 7, background: "radial-gradient(circle at 35% 35%, #DDD, #666)" }} />)}
  </div>
);

const noteOf = (at: number) => (at < 9999 ? at : undefined);

const Hook: React.FC<SceneProps> = (props) => {
  const { ot, src, cue } = useAl(props);
  const yaadAt = cue("ye", 14, 40);
  const promAt = cue(ot.endCue ?? "trick", yaadAt + 6, yaadAt + 40);
  const chips = ot.chips ?? [];
  const cAts = seq(chips, cue, promAt + 6, 30);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 50);
  return (
    <Line ot={ot} punches={[yaadAt, promAt, ...cAts, ...pAts.slice(1)]} sparks={[4, ...cAts]}>
      <Bay photos={photos} ats={pAts} src={src} />
      <Panel />
      <Spray text={ot.line ?? ""} at={4} top={ST + 34} size={112} />
      <Spray text="Ye naam *yaad hai?*" at={yaadAt} top={ST + 160} size={70} color="#FFFFFF" />
      <Plate text="Founder? *Trick end mein*" at={promAt} x={TX} y={ST + 262} size={40} />
      {chips.map((c, i) => <Plate key={i} text={c.text} at={cAts[i]} x={TX} y={ST + 362 + i * 90} size={40} tone={BLUE} />)}
    </Line>
  );
};

const PhotosMode: React.FC<SceneProps> = (props) => {
  const { ot, src, cue } = useAl(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(ot.cue, 4, 16);
  const chips = ot.chips ?? [];
  const ats = seq(chips, cue, 6, 30);
  const noteAt = cue(ot.noteCue, Math.max(tAt, ats[ats.length - 1] ?? 0) + 10, 9999);
  return (
    <Line ot={ot} punches={[tAt, ...ats, ...pAts.slice(1), noteAt]} noteAt={noteOf(noteAt)} sparks={[tAt]}>
      <Bay photos={photos} ats={pAts} src={src} />
      <Panel />
      <Spray text={ot.title ?? ""} at={tAt} top={ST + 34} size={92} />
      {chips.map((c, i) => <Plate key={i} text={c.text} at={ats[i]} x={TX + (i % 2) * 450} y={ST + ((ot.title ?? "").replace(/\*/g, "").length * 92 * 0.6 > TW ? 262 : 168) + Math.floor(i / 2) * 84} size={38} tone={i % 2 ? BLUE : INK} />)}
    </Line>
  );
};

const Duel: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ot, src, cue } = useAl(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const cards = ot.cards ?? [];
  const ats = seq(cards, cue, 30, 50);
  const noteAt = cue(ot.noteCue, (ats[ats.length - 1] ?? 30) + 10, 9999);
  return (
    <Line ot={ot} punches={[...ats, ...ats.map((a) => a + 16), noteAt]} noteAt={noteOf(noteAt)} sparks={ats.map((a) => a + 16)}>
      <Bay photos={photos} ats={pAts} src={src} />
      <Panel />
      <div style={{ position: "absolute", left: SX + 40, width: SW - 80, top: ST + 40, display: "flex", gap: 30 }}>
        {cards.map((c, i) => {
          const on = frame >= ats[i];
          const stampAt = ats[i] + 16;
          return (
            <div key={i} style={{ position: "relative", flex: 1, height: 270, borderRadius: 12, backgroundColor: c.good ? "#13306F" : "#2A2E35", border: `5px solid ${c.good ? PAINT : "#5A616E"}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: on ? 1 : 0.15, transform: `scale(${on ? pop(frame, ats[i], fps, 10) : 0.9})` }}>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 24, letterSpacing: 2, color: c.good ? PAINT : "#9AA2AE" }}>{c.label}</div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 64, lineHeight: 1.05, color: "#FFFFFF", textAlign: "center", textTransform: "uppercase" }}>{c.big}</div>
              <div style={{ fontFamily: MARK, fontSize: 32, color: c.good ? "#CFE0FF" : "#B9C0CC" }}>{c.note}</div>
              {c.stamp && frame >= stampAt && <div style={{ position: "absolute", top: -24, right: -12, padding: "2px 16px", border: `5px solid ${c.good ? GREEN : RED}`, backgroundColor: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: c.good ? GREEN : RED, transform: `rotate(${c.good ? 8 : -8}deg) scale(${interpolate(frame - stampAt, [0, 6], [2.2, 1], clamp)})` }}>{c.stamp}</div>}
            </div>
          );
        })}
      </div>
    </Line>
  );
};

const Star: React.FC<{ fill: number; size: number }> = ({ fill, size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <defs><clipPath id={`st${size}${fill}`}><rect x="0" y="0" width={24 * fill} height="24" /></clipPath></defs>
    <path d="M12 2 L14.9 8.6 L22 9.3 L16.6 14 L18.2 21 L12 17.3 L5.8 21 L7.4 14 L2 9.3 L9.1 8.6 Z" fill="#3A404B" stroke={PAINT} strokeWidth="1.2" />
    <path d="M12 2 L14.9 8.6 L22 9.3 L16.6 14 L18.2 21 L12 17.3 L5.8 21 L7.4 14 L2 9.3 L9.1 8.6 Z" fill={PAINT} clipPath={`url(#st${size}${fill})`} />
  </svg>
);

const Meter: React.FC<SceneProps> = (props) => {
  const { frame, theme, ot, src, cue } = useAl(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const m = ot.meter ?? { value: 1, label: "" };
  const from = m.from ?? 0;
  const tAt = cue(ot.cue, 4, 16);
  const mAt = cue(m.cue, tAt + 10, 50);
  const k = interpolate(frame, [mAt, mAt + 40], [0, 1], { ...clamp, easing: ease });
  const val = from + (m.value - from) * k;
  const stars = m.unit === "stars";
  const noteAt = cue(ot.noteCue, mAt + 45, 9999);
  return (
    <Line ot={ot} punches={[tAt, mAt, mAt + 40, noteAt]} noteAt={noteOf(noteAt)} sparks={[mAt + 40]}>
      <Bay photos={photos} ats={pAts} src={src} />
      <Panel />
      <Spray text={ot.title ?? ""} at={tAt} top={ST + 34} size={88} />
      {frame >= mAt && <div style={{ position: "absolute", left: TX, width: TW, top: ST + 160, display: "flex", alignItems: "center", gap: 22 }}>
        {stars ? Array.from({ length: m.value }, (_, i) => <Star key={i} size={112} fill={Math.max(0, Math.min(1, val - i))} />) : <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 150, color: PAINT, lineHeight: 0.95 }}>{Math.round(val)}{m.unit ?? ""}</div>}
      </div>}
      {frame >= mAt && <div style={{ position: "absolute", left: TX, top: ST + 290 - (stars ? 0 : 0), fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 36, color: "#FFFFFF", textTransform: "uppercase", opacity: k >= 1 ? 1 : 0.2 }}><EmphasisText text={m.label} emphasisColor={PAINT} /></div>}
    </Line>
  );
};

const TagAsk: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ot, src, cue, dur } = useAl(props);
  const chips = ot.chips ?? [];
  const cAts = seq(chips, cue, 30, 40);
  const tAt = cue(ot.endCue ?? "tag", (cAts[cAts.length - 1] ?? 30) + 10, dur - 50);
  const handle = ot.line ?? "@dost_ka_naam";
  const hAt = Math.max(40, tAt - 30);
  const photos = ot.photos ?? [];
  return (
    <Line ot={ot} punches={[...cAts, hAt, tAt]} sparks={[hAt]}>
      <Bay photos={photos} ats={[0]} src={src} />
      <Panel />
      <Spray text={ot.question ?? ""} at={6} top={ST + 34} size={84} />
      {chips.map((c, i) => <Plate key={i} text={c.text} at={cAts[i]} x={TX} y={ST + 150 + i * 84} size={38} />)}
      <Spray text={handle} at={hAt} top={ST + 250 + Math.max(0, chips.length - 1) * 84} size={76} color="#7FC4FF" dur={24} />
      {frame >= tAt && <div style={{ position: "absolute", left: 540 - 130, top: SB - 110, padding: "14px 34px", borderRadius: 999, backgroundColor: RED, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 38, color: "#FFFFFF", boxShadow: `0 0 24px ${RED}88`, transform: `scale(${pop(frame, tAt, fps, 9)}) rotate(-3deg)` }}>TAG KARO</div>}
    </Line>
  );
};

const Heart: React.FC<SceneProps> = (props) => {
  const { frame, theme, ot, src, cue, dur } = useAl(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const qAt = cue(ot.quoteCue, 10, 40);
  const stampAt = cue(ot.stampCue, qAt + 10, dur - 80);
  const noteAt = cue(ot.noteCue, stampAt + 10, 9999);
  return (
    <Line ot={ot} punches={[qAt, stampAt, ...pAts.slice(1), noteAt]} noteAt={noteOf(noteAt)} sparks={[stampAt, stampAt + 8]}>
      <Bay photos={photos} ats={pAts} src={src} />
      <Panel />
      {ot.quote && <Spray text={ot.quote} at={qAt} top={ST + 34} size={88} />}
      {ot.stamp && frame >= stampAt && <div style={{ position: "absolute", left: TX, top: ST + 190, padding: "6px 28px", borderRadius: 12, border: `7px solid ${PAINT}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 64, color: PAINT, transform: `rotate(-3deg) scale(${interpolate(frame - stampAt, [0, 6], [2.2, 1], clamp)})`, transformOrigin: "left" }}>{ot.stamp}</div>}
    </Line>
  );
};

const Lesson: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ot, src, cue, dur } = useAl(props);
  const pts = ot.points ?? [];
  const ats = seq(pts, cue, 24, 30);
  const assetAt = cue(ot.assetCue, (ats[ats.length - 1] ?? 30) + 8, dur - 50);
  const photos = ot.photos ?? [];
  const qc = (
    <QcTag n={ot.n ?? 7} at={assetAt}>
      <div style={{ position: "absolute", left: 210, right: 30, top: 34, transform: `scale(${pop(frame, assetAt, fps, 9)})`, transformOrigin: "left" }}>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 28, letterSpacing: 2, color: RED }}>BRAND ASSET: {ot.assetType?.toUpperCase()}</div>
        <div style={{ fontFamily: MARK, fontSize: 64, lineHeight: 1.05, color: INK }}>{ot.assetName}</div>
      </div>
    </QcTag>
  );
  return (
    <Line ot={ot} finale punches={[...ats, assetAt]} qc={qc} sparks={[6, ...ats]}>
      <Bay photos={photos.map((p) => ({ asset: p.asset, label: p.label ?? "Founder trick" }))} ats={[0]} src={src} over={<div style={{ position: "absolute", inset: 0, backgroundColor: "#00000088", display: "flex", alignItems: "center", justifyContent: "center" }}><WordSlam text="Founder trick" from={4} size={130} /></div>} />
      <Panel />
      {pts.map((p, i) => <Spray key={i} text={p.text} at={ats[i]} top={ST + 30 + i * 96} size={62} color={i % 2 ? "#FFFFFF" : PAINT} />)}
    </Line>
  );
};

export const AssemblyScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.al?.mode ?? "hook";
  const M = { hook: Hook, photos: PhotosMode, duel: Duel, meter: Meter, poll: TagAsk, tag: TagAsk, heart: Heart, lesson: Lesson }[mode];
  return <M {...props} />;
};
