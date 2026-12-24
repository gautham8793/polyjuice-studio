// "sig" scenes: a night street at a traffic signal. Neon skyline, a road with moving lane dashes and tail lights,
// a lit billboard that flips (tri-vision slats) between real photos (FullImg, never cropped), road signs for text.
// Retention: the signal's RED countdown runs down across the reel (sig.s0 → sig.s1 seconds), YELLOW for the last
// 8, GREEN = founder trick; "AAGE: …" teaser at the end of each scene; camera punches on cue words; neon confetti
// burst at each scene start; the hook line slams in word by word. Modes:
//   hook   line on the green road sign, YE LINE YAAD HAI?, brand sign, promise, honk bursts
//   wall   headline sign + chips
//   twist  headline sign + a flip card (from → to) + chips
//   stats  round speed-limit style number signs + a quote sign
//   poll   two direction signs A / B
//   heart  headline + stamp
//   lesson GREEN: points + brand asset
// No emojis, no sound effects.
import { AbsoluteFill, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { FullImg } from "../../components/FullImg";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { SigStep, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const INK = "#0E0E14";
const MINT = "#32CEAD";
const RED = "#FF3B30";
const YEL = "#FFD400";
const GREEN = "#0B7A43";
const NEON = ["#FF2E88", "#7C4DFF", "#00E5FF", "#FFD400", MINT, "#FF6D00"];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const BX = 50;
const BY = 120;
const BW = 830;
const BH = 600;

const useSig = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const sig = props.scene.sig as SigStep;
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const words = props.words as Word[] | undefined;
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  return { frame, fps, dur: durationInFrames, theme, sig, src, cue };
};

const seq = (items: { cue?: string }[] | undefined, cue: (c: string | undefined, a: number, f: number) => number, first = 6, gap = 30) => {
  const ats: number[] = [];
  (items ?? []).forEach((it, i) => ats.push(Math.max(i ? ats[i - 1] + 4 : first, cue(it.cue, i ? ats[i - 1] : 0, i ? ats[i - 1] + gap : first + 4))));
  return ats;
};

// ── the street ──
const Sky: React.FC<{ acc: string }> = ({ acc }) => {
  const frame = useCurrentFrame();
  const sig = 0;
  void sig;
  return (
    <svg width="1080" height="1560" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#090818" />
          <stop offset="0.6" stopColor="#2A1450" />
          <stop offset="1" stopColor="#4A1E5E" />
        </linearGradient>
        <linearGradient id="road" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1A1626" />
          <stop offset="1" stopColor="#2E2A3A" />
        </linearGradient>
      </defs>
      <rect width="1080" height="1560" fill="url(#sky)" />
      {Array.from({ length: 40 }, (_, i) => <circle key={`st${i}`} cx={random(`sx${i}`) * 1080} cy={random(`sy${i}`) * 500} r={1 + random(`sr${i}`) * 1.5} fill="#FFFFFF" opacity={0.3 + 0.5 * Math.abs(Math.sin(frame / 15 + i))} />)}
      {/* skyline */}
      {Array.from({ length: 12 }, (_, i) => {
        const w = 70 + random(`bw${i}`) * 80;
        const x = i * 92 - 20;
        const h = 260 + random(`bh${i}`) * 420;
        const y = 1000 - h;
        const neon = NEON[i % NEON.length];
        return (
          <g key={`b${i}`}>
            <rect x={x} y={y} width={w} height={h} fill="#14102A" />
            <rect x={x} y={y} width={w} height={5} fill={neon} opacity={0.9} style={{ filter: `drop-shadow(0 0 6px ${neon})` }} />
            {Array.from({ length: Math.floor(h / 46) * 3 }, (_, k) => {
              const cx = x + 12 + (k % 3) * (w / 3.2);
              const cy = y + 22 + Math.floor(k / 3) * 46;
              const on = random(`w${i}_${k}`) < 0.45 + 0.15 * Math.sin(frame / 20 + k);
              return on ? <rect key={k} x={cx} y={cy} width={12} height={16} fill={k % 7 === 0 ? acc : "#FFD98A"} opacity={0.8} /> : null;
            })}
          </g>
        );
      })}
      {/* road */}
      <path d="M 0 1000 L 1080 1000 L 1080 1560 L 0 1560 Z" fill="url(#road)" />
      <path d="M 300 1000 L 780 1000 L 1180 1560 L -100 1560 Z" fill="#221E30" />
      {Array.from({ length: 8 }, (_, i) => {
        const t = ((i / 8 + frame / 60) % 1);
        const y = 1000 + t * t * 560;
        const h = 8 + t * 60;
        const w = 4 + t * 16;
        return <rect key={`ln${i}`} x={540 - w / 2} y={y} width={w} height={h} fill="#F2F2F2" opacity={0.85} />;
      })}
      {/* tail lights */}
      {Array.from({ length: 7 }, (_, i) => {
        const t = 0.15 + ((i * 0.37 + frame / 400) % 0.8);
        const y = 1000 + t * t * 560;
        const lane = i % 2 ? 1 : -1;
        const x = 540 + lane * (60 + t * 300) + Math.sin(frame / 20 + i) * 3;
        const s = 0.4 + t * 1.6;
        return (
          <g key={`car${i}`} opacity={0.95}>
            <rect x={x - 46 * s} y={y - 10 * s} width={92 * s} height={30 * s} rx={8 * s} fill="#0B0A12" />
            <circle cx={x - 34 * s} cy={y} r={7 * s} fill={RED} style={{ filter: `drop-shadow(0 0 ${8 * s}px ${RED})` }} />
            <circle cx={x + 34 * s} cy={y} r={7 * s} fill={RED} style={{ filter: `drop-shadow(0 0 ${8 * s}px ${RED})` }} />
          </g>
        );
      })}
    </svg>
  );
};

const Signal: React.FC<{ sig: SigStep }> = ({ sig }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const sf = (f: number) => Math.ceil(interpolate(f, [0, durationInFrames - 1], [sig.s0 ?? 0, sig.s1 ?? 0], clamp));
  const s = sf(frame);
  let since = 99;
  for (let d = 0; d < 8; d++) if (sf(frame - d) !== sf(frame - d - 1)) { since = d; break; }
  const tick = since < 8 ? interpolate(since, [0, 8], [1.3, 1], clamp) : 1;
  const state = s <= 0 ? "G" : s <= 8 ? "Y" : "R";
  const col = state === "G" ? "#2BFF88" : state === "Y" ? YEL : RED;
  const blink = Math.floor(frame / 10) % 2 === 0;
  const lamp = (c: string, on: boolean, y: number) => (
    <div style={{ position: "absolute", left: 17, top: y, width: 106, height: 106, borderRadius: 53, backgroundColor: on ? c : "#2A2A30", boxShadow: on ? `0 0 40px ${c}, 0 0 90px ${c}88, inset 0 -8px 0 #00000033` : "inset 0 6px 12px #000" }} />
  );
  return (
    <div style={{ position: "absolute", left: 900, top: 110, width: 140, height: 900 }}>
      <div style={{ position: "absolute", left: 58, top: 300, width: 24, height: 600, backgroundColor: "#3A3A44" }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 140, height: 400, borderRadius: 26, backgroundColor: "#16161C", border: "5px solid #2E2E38" }}>
        {lamp(RED, state === "R", 20)}
        {lamp(YEL, state === "Y", 147)}
        {lamp("#2BFF88", state === "G", 274)}
      </div>
      <div style={{ position: "absolute", left: -10, top: 412, width: 160, padding: "8px 0", borderRadius: 14, backgroundColor: "#050507", border: `4px solid ${state === "Y" && blink ? YEL : "#2E2E38"}`, textAlign: "center" }}>
        <div style={{ fontFamily: "'Courier New', monospace", fontWeight: 900, fontSize: 22, color: "#BBBBBB" }}>{state === "G" ? "GO!" : state === "Y" ? "BAS AUR" : "RED"}</div>
        <div style={{ fontFamily: "'Courier New', monospace", fontWeight: 900, fontSize: 64, lineHeight: 1, color: col, textShadow: `0 0 16px ${col}`, transform: `scale(${tick})` }}>{state === "G" ? "00" : String(s).padStart(2, "0")}</div>
      </div>
      <div style={{ position: "absolute", left: -20, top: 545, width: 180, padding: "6px 0", borderRadius: 10, backgroundColor: state === "G" ? "#2BFF88" : "#FFFFFF", textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 22, lineHeight: 1.05, color: INK }}>GREEN =<br />TRICK</div>
    </div>
  );
};

// billboard with tri-vision slat flips between photos
const Billboard: React.FC<{ photos: { asset: string; label?: string }[]; ats: number[]; src: (a?: string | null) => string | undefined; acc: string }> = ({ photos, ats, src, acc }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  const idx = Math.max(0, ats.filter((a) => frame >= a).length - 1);
  const N = 9;
  const sw = BW / N;
  const cur = photos[idx];
  const prev = idx > 0 ? photos[idx - 1] : undefined;
  const a = ats[idx] ?? 0;
  const slice = (p: { asset: string }, i: number) => (
    <div style={{ position: "absolute", left: -i * sw, top: 0, width: BW, height: BH }}>
      <FullImg src={src(p.asset)!} from={a} />
    </div>
  );
  const bulbs = Math.floor(frame / 4);
  return (
    <>
      <div style={{ position: "absolute", left: BX + 120, top: BY + BH, width: 26, height: 300, backgroundColor: "#2A2A34" }} />
      <div style={{ position: "absolute", left: BX + BW - 146, top: BY + BH, width: 26, height: 300, backgroundColor: "#2A2A34" }} />
      <div style={{ position: "absolute", left: BX - 16, top: BY - 16, width: BW + 32, height: BH + 32, borderRadius: 10, backgroundColor: "#111118", boxShadow: `0 0 50px ${acc}66` }} />
      {Array.from({ length: 22 }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: BX + 10 + i * 37.5, top: BY - 12, width: 10, height: 10, borderRadius: 5, backgroundColor: (i + bulbs) % 3 === 0 ? "#FFE9A0" : "#7A6A3A", boxShadow: (i + bulbs) % 3 === 0 ? "0 0 10px #FFE9A0" : "none" }} />
      ))}
      <div style={{ position: "absolute", left: BX, top: BY, width: BW, height: BH, overflow: "hidden", backgroundColor: "#000", perspective: 1400 }}>
        {cur && (!prev || frame >= a + N * 1.5 + 9) ? (
          <FullImg src={src(cur.asset)!} from={a} />
        ) : cur && prev ? (
          Array.from({ length: N }, (_, i) => {
            const ang = interpolate(frame, [a + i * 1.5, a + i * 1.5 + 9], [0, 180], clamp);
            const showNew = ang >= 90;
            return (
              <div key={i} style={{ position: "absolute", left: i * sw, top: 0, width: sw + 1, height: BH, overflow: "hidden", transform: `rotateY(${showNew ? ang - 180 : ang}deg)`, transformOrigin: "50% 50%" }}>
                {slice(showNew ? cur : prev, i)}
              </div>
            );
          })
        ) : null}
        {cur?.label && (
          <div key={idx} style={{ position: "absolute", left: 20, bottom: 20, padding: "6px 16px", borderRadius: 8, backgroundColor: YEL, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32, color: INK, textTransform: "uppercase", transform: `scale(${interpolate(frame, [a + 10, a + 18], [0, 1], clamp)})`, transformOrigin: "left" }}>{cur.label}</div>
        )}
      </div>
    </>
  );
};

const Burst: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame > 26) return null;
  const k = interpolate(frame, [0, 26], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: 36 }, (_, i) => {
        const ang = random(`ga${i}`) * Math.PI * 2;
        const v = 500 + random(`gv${i}`) * 700;
        const x = 540 + Math.cos(ang) * v * k;
        const y = 700 + Math.sin(ang) * v * k + 900 * k * k;
        const c = NEON[i % NEON.length];
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 24 + (i % 3) * 8, height: 12, backgroundColor: c, boxShadow: `0 0 10px ${c}`, opacity: 1 - k * 0.7, transform: `rotate(${frame * (12 + i) + i * 30}deg)` }} />;
      })}
    </div>
  );
};

const Street: React.FC<{ sig: SigStep; photos?: { asset: string; label?: string }[]; pAts?: number[]; src: (a?: string | null) => string | undefined; punches?: number[]; children?: React.ReactNode }> = ({ sig, photos = [], pAts = [], src, punches = [], children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const acc = sig.accent ?? "#FF2E88";
  const punch = punches.reduce((m, p) => Math.max(m, frame >= p ? interpolate(frame - p, [0, 3, 14], [0, 1, 0], clamp) : 0), 0);
  const push = interpolate(frame, [0, 14], [1.06, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) }) + punch * 0.06;
  const nextAt = durationInFrames - 50;
  return (
    <AbsoluteFill style={{ backgroundColor: INK, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: "540px 700px" }}>
        <Sky acc={acc} />
        {photos.length > 0 && <Billboard photos={photos} ats={pAts} src={src} acc={acc} />}
        <Signal sig={sig} />
        {children}
      </div>
      <Burst />
      {/* street name sign */}
      <div style={{ position: "absolute", left: 50, top: 40, display: "flex", gap: 0, borderRadius: 10, overflow: "hidden", border: "4px solid #FFFFFF", boxShadow: "0 6px 14px #00000077" }}>
        <div style={{ padding: "4px 16px", backgroundColor: "#1F4FBF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: "#FFFFFF" }}>AEM SIGNAL</div>
        <div style={{ padding: "4px 16px", backgroundColor: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: "#1F4FBF" }}>INDIRANAGAR</div>
      </div>
      {sig.next && frame >= nextAt && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1450, zIndex: 5, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 28px", borderRadius: 40, backgroundColor: YEL, border: `5px solid ${INK}`, boxShadow: "0 12px 26px #00000077", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: INK, textTransform: "uppercase", transform: `rotate(-3deg) scale(${pop(frame, nextAt, 30, 9)}) translateY(${Math.sin(frame / 4) * 4}px)` }}>
            <span style={{ padding: "2px 12px", borderRadius: 20, backgroundColor: "#E53935", color: "#FFFFFF", fontSize: 30 }}>AAGE</span>
            <EmphasisText text={sig.next} emphasisColor="#E53935" />
            <span style={{ width: 0, height: 0, borderTop: "14px solid transparent", borderBottom: "14px solid transparent", borderLeft: `20px solid ${INK}` }} />
          </div>
        </div>
      )}
      {/* caption strip */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, bottom: 0, background: "linear-gradient(180deg, #120C22, #06040C)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, height: 14, display: "flex" }}>
        {NEON.map((c, i) => <div key={i} style={{ flex: 1, backgroundColor: NEON[(i + Math.floor(frame / 10)) % NEON.length] }} />)}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 14, display: "flex" }}>
        <div style={{ flex: 1, backgroundColor: "#6A1B9A" }} />
        <div style={{ flex: 1, backgroundColor: "#E53935" }} />
        <div style={{ flex: 1, background: `linear-gradient(90deg, #1A88D9, ${MINT})` }} />
      </div>
    </AbsoluteFill>
  );
};

// ── signs ──
const RoadSign: React.FC<{ at: number; y?: number; children: React.ReactNode; bg?: string }> = ({ at, y = 790, children, bg = GREEN }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const q = pop(frame, at, fps, 11);
  return (
    <div style={{ position: "absolute", left: 50, top: y, width: 980, padding: "26px 34px", borderRadius: 22, backgroundColor: bg, border: "7px solid #FFFFFF", boxShadow: "0 18px 36px #000000AA, inset 0 0 0 4px " + bg, transform: `rotateX(${(1 - q) * 80}deg)`, transformOrigin: "top" }}>
      {children}
    </div>
  );
};

const Head: React.FC<{ text: string; size?: number }> = ({ text, size = 76 }) => {
  const theme = useTheme();
  return (
    <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1.02, color: "#FFFFFF", textTransform: "uppercase" }}>
      <EmphasisText text={text} emphasisColor={YEL} />
    </div>
  );
};

const WordSlam: React.FC<{ text: string; from: number; gap?: number; size: number }> = ({ text, from, gap = 5, size }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  let emph = false;
  const toks = text.split(" ").map((w) => {
    if (w.startsWith("*")) emph = true;
    const t = { w: w.replace(/\*/g, ""), e: emph };
    if (w.replace(/[!?.,]+$/, "").endsWith("*")) emph = false;
    return t;
  });
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0 22px", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1.02, textTransform: "uppercase" }}>
      {toks.map((t, i) => {
        const a = from + i * gap;
        if (frame < a) return <span key={i} style={{ opacity: 0 }}>{t.w}</span>;
        const k = interpolate(frame, [a, a + 6], [0, 1], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
        return <span key={i} style={{ display: "inline-block", color: frame < a + 4 ? "#FFFFFF" : t.e ? YEL : "#FFFFFF", transform: `scale(${2.4 - 1.4 * k}) rotate(${(1 - k) * (i % 2 ? 8 : -8)}deg)`, textShadow: t.e ? `0 0 26px ${YEL}` : "0 5px 0 #00000055" }}>{t.w}</span>;
      })}
    </div>
  );
};

const Chip: React.FC<{ text: string; at: number; x: number; y: number; bg?: string; fg?: string; size?: number; tilt?: number }> = ({ text, at, x, y, bg = YEL, fg = INK, size = 58, tilt = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, padding: "16px 30px", borderRadius: 14, backgroundColor: bg, border: `5px solid ${fg === INK ? INK : "#FFFFFF"}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, color: fg, textTransform: "uppercase", whiteSpace: "nowrap", boxShadow: "0 10px 22px #00000088", transform: `rotate(${tilt}deg) scale(${pop(frame, at, fps, 10)})`, transformOrigin: "left" }}>
      <EmphasisText text={text} emphasisColor={fg === INK ? "#E53935" : YEL} />
    </div>
  );
};

const Honk: React.FC<{ at: number; x: number; y: number; c: string; text?: string }> = ({ at, x, y, c, text = "PEEP!" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at || frame > at + 40) return null;
  const pts = Array.from({ length: 24 }, (_, i) => {
    const r = i % 2 ? 70 : 120;
    const a = (i / 24) * Math.PI * 2;
    return `${130 + Math.cos(a) * r},${130 + Math.sin(a) * r}`;
  }).join(" ");
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 260, height: 260, transform: `scale(${pop(frame, at, fps, 8)}) rotate(${Math.sin(frame / 2) * 6}deg)`, opacity: interpolate(frame, [at + 30, at + 40], [1, 0], clamp) }}>
      <svg width="260" height="260" style={{ position: "absolute", inset: 0 }}><polygon points={pts} fill={c} stroke={INK} strokeWidth="6" /></svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 48, color: INK }}>{text}</div>
    </div>
  );
};

// ── modes ──
const Hook: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, sig, src, cue, dur } = useSig(props);
  const yaadAt = cue("ye", 14, 50);
  const brandAt = cue(sig.cue ?? "brand", yaadAt + 20, yaadAt + 60);
  const promAt = cue(sig.endCue ?? "trick", yaadAt + 6, dur - 40);
  const photos = sig.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  return (
    <Street sig={sig} photos={photos} pAts={pAts} src={src} punches={[yaadAt, brandAt, promAt]}>
      <RoadSign at={2}>
        <WordSlam text={sig.line ?? ""} from={4} gap={5} size={84} />
      </RoadSign>
      <Honk at={yaadAt - 6} x={640} y={420} c={YEL} />
      <Honk at={yaadAt + 4} x={40} y={300} c="#FF2E88" text="HONK!" />
      <Chip text="Ye line yaad hai?" at={yaadAt} x={60} y={1110} size={52} />
      {frame >= brandAt && (
        <div style={{ position: "absolute", left: 600, top: 1100, padding: "10px 34px", borderRadius: 16, backgroundColor: "#000000", border: "4px solid #FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 64, letterSpacing: 10, color: "#FFFFFF", boxShadow: "0 0 30px #FFFFFF55", transform: `scale(${pop(frame, brandAt, fps, 10)})` }}>{sig.brand ?? ""}</div>
      )}
      <Chip text="Green signal = *aapki trick*" at={promAt} x={60} y={1270} bg={MINT} size={52} tilt={-2} />
    </Street>
  );
};

const Wall: React.FC<SceneProps> = (props) => {
  const { sig, src, cue } = useSig(props);
  const photos = sig.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const hAt = cue(sig.cue, 4, 10);
  const chips = sig.chips ?? [];
  const ats = seq(chips, cue, hAt + 20, 24);
  return (
    <Street sig={sig} photos={photos} pAts={pAts} src={src} punches={[hAt, ...ats, ...pAts.slice(1)]}>
      <RoadSign at={hAt}><Head text={sig.headline ?? ""} /></RoadSign>
      {chips.map((c, i) => <Chip key={i} text={c.text} at={ats[i]} x={i % 2 ? 330 : 60} y={1130 + i * 160} bg={i % 2 ? "#FF2E88" : YEL} fg={i % 2 ? "#FFFFFF" : INK} tilt={i % 2 ? 2 : -2} />)}
    </Street>
  );
};

const Twist: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, sig, src, cue } = useSig(props);
  const photos = sig.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const hAt = cue(sig.cue, 4, 10);
  const fl = sig.flip;
  const flipAt = cue(fl?.cue, hAt + 10, hAt + 90);
  const ang = interpolate(frame, [flipAt, flipAt + 12], [0, 180], { ...clamp, easing: (t) => t * t * (3 - 2 * t) });
  const chips = sig.chips ?? [];
  const ats = seq(chips, cue, hAt + 20, 24);
  return (
    <Street sig={sig} photos={photos} pAts={pAts} src={src} punches={[hAt, flipAt, ...ats, ...pAts.slice(1)]}>
      <RoadSign at={hAt}><Head text={sig.headline ?? ""} size={70} /></RoadSign>
      {chips.map((c, i) => <Chip key={i} text={c.text} at={ats[i]} x={60} y={1330 + i * 140} bg={YEL} tilt={-2} />)}
      {fl && frame >= hAt + 10 && (
        <div style={{ position: "absolute", left: 600, top: 1090, width: 400, height: 190, perspective: 1000, transform: `scale(${pop(frame, hAt + 10, fps, 10)}) rotate(3deg)` }}>
          <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `rotateX(${ang}deg)` }}>
            <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", borderRadius: 18, backgroundColor: "#FFFFFF", border: `6px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 72, color: "#1F4FBF" }}>{fl.from}</div>
            <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", transform: "rotateX(180deg)", borderRadius: 18, backgroundColor: "#E53935", border: `6px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 80, color: "#FFFFFF", boxShadow: "0 0 40px #E53935" }}>{fl.to}</div>
          </div>
        </div>
      )}
    </Street>
  );
};

const Stats: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, sig, src, cue } = useSig(props);
  const photos = sig.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const rows = sig.rows ?? [];
  const ats = seq(rows, cue, 10, 40);
  const qAt = cue(sig.quoteCue, (ats[ats.length - 1] ?? 30) + 8, 120);
  return (
    <Street sig={sig} photos={photos} pAts={pAts} src={src} punches={[...ats, qAt]}>
      <div style={{ position: "absolute", left: 40, top: 770, width: 1000, display: "flex", justifyContent: "center", gap: 30 }}>
        {rows.map((r, i) => {
          if (frame < ats[i]) return <div key={i} style={{ width: 300 }} />;
          const q = pop(frame, ats[i], fps, 9);
          const k = interpolate(frame, [ats[i], ats[i] + 20], [0, 1], clamp);
          const n = r.value !== undefined ? Math.round(r.value * k) : null;
          return (
            <div key={i} style={{ width: 300, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${q}) rotate(${(1 - q) * 90}deg)` }}>
              <div style={{ width: 280, height: 280, borderRadius: 140, backgroundColor: "#FFFFFF", border: `30px solid ${["#E53935", "#FF2E88", "#7C4DFF"][i % 3]}`, boxShadow: `0 0 34px ${["#E53935", "#FF2E88", "#7C4DFF"][i % 3]}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: r.big ?? 84, lineHeight: 0.95, color: INK, textAlign: "center" }}>
                {r.pre}{n !== null ? n : ""}{r.post}
              </div>
              <div style={{ marginTop: 12, padding: "6px 14px", borderRadius: 10, backgroundColor: YEL, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: INK, textTransform: "uppercase", textAlign: "center" }}>{r.label}</div>
            </div>
          );
        })}
      </div>
      {sig.quote && frame >= qAt && (
        <div style={{ position: "absolute", left: 60, top: 1180, width: 960, padding: "20px 30px", borderRadius: 22, backgroundColor: "#1F4FBF", border: "6px solid #FFFFFF", boxShadow: "0 14px 30px #00000099", transform: `scale(${pop(frame, qAt, fps, 10)})` }}>
          <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 26, letterSpacing: 3, color: "#FFFFFFBB" }}>{sig.quoteBy}</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 50, lineHeight: 1.05, color: "#FFFFFF" }}>
            <EmphasisText text={sig.quote} emphasisColor={YEL} />
          </div>
        </div>
      )}
    </Street>
  );
};

const Poll: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, sig, src, cue } = useSig(props);
  const photos = sig.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const opts = sig.options ?? [];
  const ats = opts.map((o, i) => cue(o.cue, 10, 30 + i * 20));
  const cAt = cue(sig.endCue, (ats[ats.length - 1] ?? 30) + 6, 100);
  return (
    <Street sig={sig} photos={photos} pAts={pAts} src={src} punches={[...ats, cAt]}>
      <RoadSign at={2}><Head text={sig.question ?? ""} size={80} /></RoadSign>
      {opts.map((o, i) => {
        if (frame < ats[i]) return null;
        const q = pop(frame, ats[i], fps, 10);
        const left = i === 0;
        const wob = frame >= cAt ? Math.sin(frame / 3 + i * 3) * 3 : 0;
        return (
          <div key={i} style={{ position: "absolute", left: left ? 50 : 550, top: 1010, width: 480, height: 200, transform: `translateX(${(1 - q) * (left ? -500 : 500)}px) rotate(${wob}deg)` }}>
            <svg width="480" height="200" style={{ position: "absolute", inset: 0 }}>
              <path d={left ? "M 0 100 L 80 0 L 480 0 L 480 200 L 80 200 Z" : "M 480 100 L 400 0 L 0 0 L 0 200 L 400 200 Z"} fill={left ? "#1F4FBF" : "#E53935"} stroke="#FFFFFF" strokeWidth="8" />
            </svg>
            <div style={{ position: "absolute", left: left ? 90 : 20, right: left ? 20 : 90, top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, color: "#FFFFFF", textTransform: "uppercase" }}>
              <div style={{ fontSize: 60, lineHeight: 1, color: YEL }}>{left ? "A" : "B"}</div>
              <div style={{ fontSize: 40, lineHeight: 1.02 }}>{o.text}</div>
            </div>
          </div>
        );
      })}
      <Chip text="Comment: *A ya B?*" at={cAt} x={300} y={1260} bg={MINT} size={46} />
    </Street>
  );
};

const Heart: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, sig, src, cue } = useSig(props);
  const photos = sig.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const hAt = cue(sig.cue, 4, 10);
  const chips = sig.chips ?? [];
  const ats = seq(chips, cue, hAt + 20, 24);
  const stampAt = cue(sig.stampCue, (ats[ats.length - 1] ?? hAt) + 10, 150);
  return (
    <Street sig={sig} photos={photos} pAts={pAts} src={src} punches={[hAt, ...ats, stampAt, ...pAts.slice(1)]}>
      <RoadSign at={hAt} bg="#7C2A8C"><Head text={sig.headline ?? ""} size={70} /></RoadSign>
      {chips.map((c, i) => <Chip key={i} text={c.text} at={ats[i]} x={60 + i * 60} y={1150 + i * 130} bg={i % 2 ? "#FF2E88" : "#FFFFFF"} fg={i % 2 ? "#FFFFFF" : INK} tilt={i % 2 ? 2 : -2} />)}
      {sig.stamp && frame >= stampAt && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 430, display: "flex", justifyContent: "center", zIndex: 3 }}>
          <div style={{ padding: "12px 34px", border: "10px solid #E53935", color: "#E53935", backgroundColor: "#FFFFFFEE", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 76, transform: `rotate(-6deg) scale(${interpolate(pop(frame, stampAt, fps, 8), [0, 1], [2, 1])})`, whiteSpace: "nowrap" }}>{sig.stamp}</div>
        </div>
      )}
    </Street>
  );
};

const Lesson: React.FC<SceneProps> = (props) => {
  const { frame, fps, dur, theme, sig, src, cue } = useSig(props);
  const photos = sig.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const pts = sig.points ?? [];
  const ats = seq(pts, cue, 12, 30);
  const assetAt = cue(sig.assetCue, ats[ats.length - 1] ?? 20, dur - 40);
  const go = interpolate(frame, [0, 6, 18], [0, 1, 0], clamp);
  return (
    <Street sig={sig} photos={photos} pAts={pAts} src={src} punches={[2, ...ats, assetAt]}>
      <div style={{ position: "absolute", inset: 0, backgroundColor: "#2BFF88", opacity: go * 0.45 }} />
      <div style={{ position: "absolute", left: 50, top: 780, width: 980, display: "flex", flexDirection: "column", gap: 18 }}>
        {pts.map((p, i) => {
          const q = pop(frame, ats[i], fps, 12);
          return (
            <div key={i} style={{ padding: "18px 26px", borderRadius: 18, backgroundColor: GREEN, border: "6px solid #FFFFFF", boxShadow: "0 12px 26px #000000AA", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 54, lineHeight: 1.05, color: "#FFFFFF", textTransform: "uppercase", opacity: frame >= ats[i] ? Math.min(1, q * 2) : 0, transform: `translateX(${(1 - q) * -300}px)` }}>
              <EmphasisText text={p.text} emphasisColor={YEL} />
            </div>
          );
        })}
      </div>
      {sig.assetName && frame >= assetAt && (
        <div style={{ position: "absolute", left: 50, top: 1200, width: 980, padding: "22px 30px", borderRadius: 22, backgroundColor: "#FFFFFF", border: `6px solid ${YEL}`, boxShadow: `0 0 40px ${YEL}88`, transform: `scale(${pop(frame, assetAt, fps, 10)})` }}>
          <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 28, letterSpacing: 4, color: "#E53935" }}>BRAND ASSET: {(sig.assetType ?? "").toUpperCase()}</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 64, lineHeight: 1.05, color: INK, textTransform: "uppercase" }}>{sig.assetName}</div>
        </div>
      )}
    </Street>
  );
};

export const SignalScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.sig?.mode ?? "hook";
  const M = { hook: Hook, wall: Wall, twist: Twist, stats: Stats, poll: Poll, tag: Poll, heart: Heart, lesson: Lesson }[mode];
  return <M {...props} />;
};
