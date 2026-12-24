// "sk" scenes: a pencil sketch studio. The frame is a sketchbook page (spiral binding, paper grain, graphite
// lines drawn stroke by stroke). A pencil at the top draws a graphite line from sk.p0 to sk.p1 across the reel;
// when it reaches the end the founder trick is ready. Photos are taped on, always whole (FullImg). Modes:
//   hook    the line handwritten, "YE LINE YAAD HAI?", taped photo + logo, two covered sketches (open loop)
//   stat    a big pencilled number, a note, a taped photo, crossed-out "model" then many figures
//   easels  two sheets drawn live: A (her own description) vs B (a stranger's)
//   poll    both sketches, A/B, comment bait
//   reveal  red pencil circles B, banner, stat cards
//   tear    one sketch large, a tear drawn, handwritten lines
//   lesson  points + brand asset + taped photo
// No emojis, no sound effects.
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { FullImg } from "../../components/FullImg";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { SkStep, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const MINT = "#32CEAD";
const BLUE = "#1A88D9";
const INK = "#2E2E33";
const PAPER = "#F6F2E8";
const RED = "#C8102E";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const PX = 60;
const PW = 960;

const useSk = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const sk = props.scene.sk as SkStep;
  const color = sk.color ?? "#1E3A6E";
  const gold = sk.gold ?? "#D9B26F";
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const words = props.words as Word[] | undefined;
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  return { frame, fps, dur: durationInFrames, theme, sk, color, gold, src, cue };
};

// ── face line art ──
const FACE: Record<"self" | "stranger", string[]> = {
  self: [
    "M150 40 C 80 40 60 110 62 180 C 64 262 100 330 150 348 C 200 330 236 262 238 180 C 240 110 220 40 150 40 Z",
    "M62 180 C 38 96 82 18 150 20 C 218 18 262 96 238 180 C 250 262 244 330 224 372 M62 180 C 50 262 56 330 76 372",
    "M94 146 Q114 132 136 148 M164 148 Q186 132 206 146",
    "M100 168 Q117 160 132 168 Q117 174 100 168 M168 168 Q183 160 200 168 Q183 174 168 168",
    "M102 184 Q117 192 132 184 M168 184 Q183 192 198 184",
    "M150 172 Q144 214 138 228 Q150 238 164 228",
    "M124 246 Q112 264 116 284 M176 246 Q188 264 184 284",
    "M120 284 Q150 274 180 284",
    "M112 92 Q150 84 188 92 M118 106 Q150 100 182 106",
  ],
  stranger: [
    "M150 40 C 84 40 62 110 64 178 C 66 256 102 322 150 340 C 198 322 234 256 236 178 C 238 110 216 40 150 40 Z",
    "M64 178 C 40 92 84 16 150 18 C 216 16 260 92 236 178 C 252 256 250 334 232 376 M64 178 C 48 256 50 334 68 376",
    "M96 138 Q116 126 136 136 M164 136 Q184 126 204 138",
    "M98 164 Q117 150 134 164 Q117 176 98 164 M166 164 Q183 150 202 164 Q183 176 166 164",
    "M112 164 a5 5 0 1 0 0.1 0 M182 164 a5 5 0 1 0 0.1 0",
    "M150 170 Q146 208 142 222 Q150 230 160 222",
    "M116 266 Q150 296 184 266",
    "M124 270 Q150 282 176 270",
  ],
};

export const Face: React.FC<{ kind: "self" | "stranger"; t: number; w: number; tear?: number }> = ({ kind, t, w, tear = 0 }) => {
  const paths = FACE[kind];
  const n = paths.length;
  const hatch = kind === "self" ? 18 : 7;
  return (
    <svg width={w} height={w * 1.3} viewBox="0 0 300 390">
      {paths.map((d, i) => {
        const k = interpolate(t, [i / (n + 1), (i + 1.6) / (n + 1)], [0, 1], clamp);
        return <path key={i} d={d} pathLength={1} fill="none" stroke={INK} strokeWidth={i < 2 ? 3.2 : 2.6} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - k} opacity={0.88} />;
      })}
      {Array.from({ length: hatch }, (_, i) => {
        const k = interpolate(t, [0.75 + (i / hatch) * 0.2, 0.8 + (i / hatch) * 0.2], [0, 1], clamp);
        const side = i % 2 ? 1 : -1;
        const x = 150 + side * (58 + random(`hx${kind}${i}`) * 30);
        const y = 200 + random(`hy${kind}${i}`) * 100;
        return <line key={`h${i}`} x1={x} y1={y} x2={x + side * 14} y2={y + 22} stroke={INK} strokeWidth={1.4} opacity={0.35 * k} />;
      })}
      {tear > 0 && (
        <path d={`M200 ${182 + tear * 70} q -7 12 0 18 q 7 -6 0 -18 Z`} fill="#9CC7EA" stroke={INK} strokeWidth="1.5" opacity={Math.min(1, tear * 3)} />
      )}
    </svg>
  );
};

// ── page chrome ──
const Page: React.FC<{ sk: SkStep; color: string; gold: string; children: React.ReactNode }> = ({ sk, color, gold, children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const p = interpolate(frame, [0, durationInFrames], [sk.p0 ?? 0, sk.p1 ?? 0], clamp);
  const done = p >= 0.995;
  const LX = 90;
  const LW = 900;
  return (
    <AbsoluteFill style={{ backgroundColor: "#3B2F26", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 24, right: 24, top: 24, bottom: 330, backgroundColor: PAPER, borderRadius: 10, boxShadow: "0 20px 50px #00000066", overflow: "hidden" }}>
        <svg width="1032" height="1566" style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 260 }, (_, i) => (
            <circle key={i} cx={random(`gx${i}`) * 1032} cy={random(`gy${i}`) * 1566} r={0.6 + random(`gr${i}`) * 1.2} fill="#8A7F6A" opacity={0.18} />
          ))}
        </svg>
      </div>
      {/* spiral binding */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 10, height: 40, display: "flex", justifyContent: "space-between" }}>
        {Array.from({ length: 18 }, (_, i) => (
          <div key={i} style={{ width: 16, height: 40, borderRadius: 8, border: "4px solid #8F959C", backgroundColor: "#3B2F26" }} />
        ))}
      </div>
      {/* header */}
      <div style={{ position: "absolute", left: 50, right: 50, top: 66, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ padding: "8px 20px", backgroundColor: color, borderRadius: 8, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 36, color: "#FFFFFF", letterSpacing: 2 }}>
          AEM <span style={{ color: gold }}>SKETCH STUDIO</span>
        </div>
        <div style={{ fontFamily: theme.handFont, fontWeight: 700, fontSize: 44, color: done ? "#0A7F66" : INK }}>{done ? "Trick ready!" : "Trick: last page"}</div>
      </div>
      {/* pencil progress */}
      <div style={{ position: "absolute", left: LX, top: 150, width: LW, height: 4, backgroundColor: "#D8D1C2", borderRadius: 2 }} />
      <svg width={LW} height="16" style={{ position: "absolute", left: LX, top: 144 }}>
        <path d={`M0 8 ${Array.from({ length: 60 }, (_, i) => `L${(i + 1) * (LW / 60)} ${8 + Math.sin(i * 1.7) * 2.5}`).join(" ")}`} pathLength={1} fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - p} />
      </svg>
      <svg width="150" height="40" viewBox="0 0 150 40" style={{ position: "absolute", left: LX + LW * p - 4, top: 132, transform: "rotate(-14deg)", transformOrigin: "0 24px" }}>
        <path d="M0 24 L26 14 L26 34 Z" fill="#E8C99A" />
        <path d="M0 24 L9 20.5 L9 27.5 Z" fill={INK} />
        <rect x="26" y="14" width="96" height="20" fill={gold} />
        <rect x="26" y="20" width="96" height="3" fill="#00000022" />
        <rect x="122" y="14" width="10" height="20" fill="#A7ABB0" />
        <rect x="132" y="14" width="16" height="20" rx="3" fill="#E89AA0" />
      </svg>
      <div style={{ position: "absolute", left: LX + LW - 4, top: 136, width: 26, height: 30, borderRadius: 6, border: `4px solid ${done ? MINT : INK}`, backgroundColor: done ? MINT : "transparent" }} />
      {children}
      {/* caption desk */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 300, background: "linear-gradient(180deg, #3B2F26, #241C16)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 14, display: "flex" }}>
        <div style={{ flex: 1, backgroundColor: color }} />
        <div style={{ flex: 1, backgroundColor: gold }} />
        <div style={{ flex: 1, background: `linear-gradient(90deg, ${BLUE}, ${MINT})` }} />
      </div>
    </AbsoluteFill>
  );
};

const Hand: React.FC<{ text: string; at: number; x: number; y: number; w: number; size?: number; color?: string; align?: "left" | "center"; tilt?: number; wipe?: number }> = ({ text, at, x, y, w, size = 64, color = INK, align = "center", tilt = 0, wipe = 12 }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  if (frame < at) return null;
  const k = interpolate(frame, [at, at + wipe], [0, 100], clamp);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, textAlign: align, fontFamily: theme.handFont, fontWeight: 700, fontSize: size, lineHeight: 1.05, color, clipPath: `inset(-20px ${100 - k}% -20px -20px)`, transform: `rotate(${tilt}deg)` }}>
      <EmphasisText text={text} emphasisColor={RED} />
    </div>
  );
};

const Taped: React.FC<{ src: string; at: number; x: number; y: number; w: number; h: number; tilt?: number; note?: string }> = ({ src, at, x, y, w, h, tilt = -2, note }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  const q = pop(frame, at, fps, 11);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, transform: `rotate(${tilt}deg) scale(${q})` }}>
      <div style={{ position: "relative", width: w, height: h, border: "10px solid #FFFFFF", boxShadow: "6px 10px 20px #00000035", backgroundColor: "#FFFFFF", overflow: "hidden" }}>
        <FullImg src={src} from={at} />
      </div>
      <div style={{ position: "absolute", top: -16, left: w / 2 - 60, width: 120, height: 34, backgroundColor: "#F3E7B9CC", transform: "rotate(3deg)" }} />
      {note && <div style={{ marginTop: 6, textAlign: "center", fontFamily: theme.handFont, fontWeight: 700, fontSize: 36, color: INK }}>{note}</div>}
    </div>
  );
};

const Sheet: React.FC<{ kind: "self" | "stranger"; t: number; x: number; y: number; w: number; label: string; sub?: string; covered?: boolean; tear?: number; at?: number }> = ({ kind, t, x, y, w, label, sub, covered, tear, at = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  const q = at > 0 ? pop(frame, at, fps, 11) : 1;
  if (frame < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, transform: `scale(${q})` }}>
      <div style={{ position: "relative", width: w, height: w * 1.3 + 20, backgroundColor: "#FFFFFF", border: "2px solid #D9D2C3", boxShadow: "4px 8px 18px #00000025", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Face kind={kind} t={t} w={w - 30} tear={tear} />
        {covered && (
          <div style={{ position: "absolute", inset: 0, backgroundColor: "#EDE6D6", display: "flex", alignItems: "center", justifyContent: "center", backgroundImage: "repeating-linear-gradient(45deg, #00000008 0 10px, transparent 10px 20px)" }}>
            <div style={{ fontFamily: theme.handFont, fontWeight: 700, fontSize: w * 0.5, color: "#B5AC98" }}>?</div>
          </div>
        )}
        <div style={{ position: "absolute", top: -14, left: w / 2 - 14, width: 28, height: 28, borderRadius: 14, backgroundColor: RED, boxShadow: "0 3px 6px #00000044" }} />
      </div>
      <div style={{ marginTop: 10, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 38, color: INK, whiteSpace: "nowrap" }}>{label}</div>
      {sub && <div style={{ textAlign: "center", fontFamily: theme.handFont, fontWeight: 700, fontSize: 34, color: "#5D5648" }}>{sub}</div>}
    </div>
  );
};

const Card: React.FC<{ text: string; at: number; x: number; y: number; w: number; color: string; size?: number; tilt?: number }> = ({ text, at, x, y, w, color, size = 50, tilt = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, padding: "16px 22px", backgroundColor: color, borderRadius: 14, boxShadow: "0 10px 22px #00000030", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1.04, color: "#FFFFFF", textTransform: "uppercase", textAlign: "center", transform: `rotate(${tilt}deg) scale(${pop(frame, at, fps, 10)})` }}>
      <EmphasisText text={text} emphasisColor={MINT} />
    </div>
  );
};

const seq = (items: { cue?: string }[] | undefined, cue: (c: string | undefined, a: number, f: number) => number, first = 6, gap = 30) => {
  const ats: number[] = [];
  (items ?? []).forEach((it, i) => ats.push(Math.max(i ? ats[i - 1] + 4 : first, cue(it.cue, i ? ats[i - 1] : 0, i ? ats[i - 1] + gap : first + 4))));
  return ats;
};

// ── modes ──
const Hook: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, sk, color, gold, src, cue, dur } = useSk(props);
  const yaadAt = cue("ye", 14, 60);
  const photoAt = cue(sk.cue ?? "soap", yaadAt + 8, yaadAt + 60);
  const promAt = cue(sk.endCue ?? "trick", yaadAt + 8, dur - 50);
  const logo = props.scene.logo;
  return (
    <Page sk={sk} color={color} gold={gold}>
      <Hand text={sk.line ?? ""} at={0} x={PX + 20} y={210} w={PW - 40} size={112} wipe={22} />
      {frame >= yaadAt && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center" }}>
          <div style={{ padding: "12px 34px", backgroundColor: color, borderRadius: 999, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 54, color: "#FFFFFF", transform: `scale(${pop(frame, yaadAt, fps, 9)}) rotate(-2deg)` }}>YE LINE YAAD HAI?</div>
        </div>
      )}
      {src(sk.photo) && <Taped src={src(sk.photo)!} at={photoAt} x={PX + 40} y={700} w={430} h={330} tilt={-3} />}
      {logo && frame >= photoAt && <Img src={src(logo.asset)!} style={{ position: "absolute", left: 560, top: 740, width: 400, transform: `scale(${pop(frame, photoAt + 4, fps, 10)})` }} />}
      <div style={{ opacity: interpolate(frame, [promAt, promAt + 8], [0, 1], clamp) }}>
        <Sheet kind="self" t={1} x={PX + 90} y={1110} w={260} label="" covered />
        <Sheet kind="stranger" t={1} x={PX + 520} y={1110} w={260} label="" covered />
        <div style={{ position: "absolute", left: PX + 90, top: 1170, width: 690, textAlign: "center" }} />
        <Hand text="Kaunsa zyada *sundar*? End mein!" at={promAt + 4} x={PX} y={1060} w={PW} size={50} wipe={14} />
      </div>
    </Page>
  );
};

const Stat: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, sk, color, gold, src, cue } = useSk(props);
  const numAt = cue(sk.numCue, 4, 20);
  const noteAt = cue(sk.noteCue, numAt + 6, numAt + 30);
  const modelAt = cue(sk.cue, noteAt + 6, noteAt + 40);
  const figs = sk.figures ?? [];
  const figAts = seq(figs, cue, modelAt + 10, 8);
  const cross = interpolate(frame, [modelAt + 10, modelAt + 20], [0, 1], clamp);
  return (
    <Page sk={sk} color={color} gold={gold}>
      <Hand text={sk.year ?? ""} at={0} x={PX + 30} y={190} w={400} size={90} align="left" color={color} wipe={8} />
      <Hand text={sk.num ?? ""} at={numAt} x={PX + 20} y={260} w={500} size={300} align="left" color={RED} wipe={14} />
      <Hand text={sk.note ?? ""} at={noteAt} x={PX + 20} y={600} w={480} size={58} align="left" wipe={16} />
      {src(sk.photo) && <Taped src={src(sk.photo)!} at={Math.max(6, numAt + 4)} x={560} y={260} w={400} h={300} tilt={3} />}
      {/* the "perfect model" figure, crossed out */}
      {frame >= modelAt && (
        <div style={{ position: "absolute", left: PX + 30, top: 860, width: 220, textAlign: "center", transform: `scale(${pop(frame, modelAt, fps, 10)})` }}>
          <Figure h={420} w={0.75} />
          <svg width="220" height="420" style={{ position: "absolute", left: 0, top: 0 }}>
            <path d="M20 40 L200 380 M200 40 L20 380" pathLength={1} stroke={RED} strokeWidth="10" strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - cross} fill="none" />
          </svg>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 34, color: RED }}>"PERFECT"</div>
        </div>
      )}
      <div style={{ position: "absolute", left: 300, top: 860, width: 680, display: "flex", justifyContent: "space-around", alignItems: "flex-end", height: 470 }}>
        {figs.map((f, i) => (
          frame >= figAts[i] ? (
            <div key={i} style={{ textAlign: "center", transform: `scale(${pop(frame, figAts[i], fps, 11)})`, transformOrigin: "bottom" }}>
              <Figure h={f.h ?? 400} w={f.w ?? 1} hair={i} />
              <div style={{ fontFamily: theme.handFont, fontWeight: 700, fontSize: 44, color: color }}>{f.text}</div>
            </div>
          ) : <div key={i} style={{ width: 160 }} />
        ))}
      </div>
    </Page>
  );
};

const Figure: React.FC<{ h: number; w: number; hair?: number }> = ({ h, w, hair = 0 }) => {
  const frame = useCurrentFrame();
  const k = interpolate(frame % 1000, [0, 1], [1, 1]);
  const W = 160 * w;
  return (
    <svg width={Math.max(120, W + 40)} height={h} viewBox={`0 0 ${Math.max(120, W + 40)} ${h}`} style={{ opacity: k }}>
      <g transform={`translate(${Math.max(120, W + 40) / 2} 0)`} fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round">
        <circle cx="0" cy={h * 0.1} r={h * 0.075} />
        {hair === 1 && <path d={`M${-h * 0.08} ${h * 0.09} Q 0 ${h * -0.02} ${h * 0.08} ${h * 0.09} L ${h * 0.09} ${h * 0.2}`} />}
        {hair === 2 && <path d={`M${-h * 0.075} ${h * 0.08} Q ${-h * 0.12} ${h * 0.25} ${-h * 0.05} ${h * 0.26} M${h * 0.075} ${h * 0.08} Q ${h * 0.12} ${h * 0.25} ${h * 0.05} ${h * 0.26}`} />}
        <path d={`M${-W * 0.28} ${h * 0.22} Q 0 ${h * 0.18} ${W * 0.28} ${h * 0.22} L ${W * 0.36} ${h * 0.62} L ${-W * 0.36} ${h * 0.62} Z`} />
        <path d={`M${-W * 0.18} ${h * 0.62} L ${-W * 0.16} ${h * 0.98} M${W * 0.18} ${h * 0.62} L ${W * 0.16} ${h * 0.98}`} />
        <path d={`M${-W * 0.3} ${h * 0.24} L ${-W * 0.42} ${h * 0.5} M${W * 0.3} ${h * 0.24} L ${W * 0.42} ${h * 0.5}`} />
      </g>
    </svg>
  );
};

const Easels: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, sk, color, gold, cue, dur } = useSk(props);
  const aAt = cue(sk.cue, 10, 50);
  const bAt = cue(sk.endCue, aAt + 20, aAt + 70);
  const ta = interpolate(frame, [aAt, bAt - 4], [0, 1], clamp);
  const tb = interpolate(frame, [bAt, dur - 10], [0, 1], clamp);
  return (
    <Page sk={sk} color={color} gold={gold}>
      <Hand text={sk.year ?? "2013"} at={0} x={PX + 30} y={190} w={300} size={90} align="left" color={color} wipe={8} />
      <div style={{ position: "absolute", left: 360, top: 210, padding: "10px 22px", backgroundColor: INK, borderRadius: 10, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: "#FFFFFF", transform: `scale(${pop(frame, 6, fps, 10)})` }}>
          FBI-TRAINED ARTIST
      </div>
      <Hand text="Bina dekhe, sirf *sunkar*" at={12} x={360} y={290} w={620} size={54} align="left" />
      {/* curtain */}
      <svg width="80" height="900" style={{ position: "absolute", left: 506, top: 400 }}>
        {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${8 + i * 12} 0 Q ${14 + i * 12 + Math.sin(frame / 20 + i) * 4} 450 ${8 + i * 12} 900`} stroke="#B9AE98" strokeWidth="8" fill="none" />)}
      </svg>
      <Sheet kind="self" t={ta} x={PX + 10} y={450} w={430} label="SKETCH A" sub="uske apne description se" />
      <Sheet kind="stranger" t={tb} x={PX + 520} y={450} w={430} label="SKETCH B" sub="stranger ke description se" at={Math.max(1, bAt - 6)} />
      <Hand text="Ek hi aurat. *Do* sketch." at={bAt + 20} x={PX} y={1250} w={PW} size={76} wipe={14} />
    </Page>
  );
};

const Poll: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, sk, color, gold, cue } = useSk(props);
  const opts = sk.options ?? [];
  const ats = opts.map((o, i) => cue(o.cue, 10, 30 + i * 20));
  const cAt = cue(sk.endCue, (ats[ats.length - 1] ?? 30) + 6, 100);
  return (
    <Page sk={sk} color={color} gold={gold}>
      <Hand text={sk.question ?? ""} at={0} x={PX} y={200} w={PW} size={84} wipe={16} />
      {[0, 1].map((i) => (
        <div key={i} style={{ position: "absolute", left: PX + 10 + i * 500, top: 470, width: 440, filter: frame >= (ats[i] ?? 9999) ? `drop-shadow(0 0 18px ${i ? gold : BLUE})` : undefined }}>
          <Sheet kind={i ? "stranger" : "self"} t={1} x={0} y={0} w={440} label={`${String.fromCharCode(65 + i)}. ${opts[i]?.text ?? ""}`} />
        </div>
      ))}
      {frame >= cAt && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1300, display: "flex", justifyContent: "center" }}>
          <div style={{ padding: "16px 40px", backgroundColor: MINT, borderRadius: 999, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, color: INK, transform: `scale(${pop(frame, cAt, fps, 9)})` }}>COMMENT: A YA B?</div>
        </div>
      )}
    </Page>
  );
};

const Reveal: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, sk, color, gold, cue } = useSk(props);
  const circ = interpolate(frame, [4, 20], [0, 1], clamp);
  const msgAt = cue(sk.cue, 10, 40);
  const cards = sk.cards ?? [];
  const ats = seq(cards, cue, msgAt + 10, 30);
  return (
    <Page sk={sk} color={color} gold={gold}>
      <div style={{ opacity: 0.5 }}>
        <Sheet kind="self" t={1} x={PX + 30} y={230} w={300} label="A" />
      </div>
      <Sheet kind="stranger" t={1} x={PX + 440} y={200} w={420} label="B" />
      <svg width="560" height="700" style={{ position: "absolute", left: PX + 370, top: 150 }}>
        <ellipse cx="280" cy="340" rx="255" ry="320" pathLength={1} fill="none" stroke={RED} strokeWidth="9" strokeDasharray="1 1" strokeDashoffset={1 - circ} transform="rotate(-4 280 340)" />
      </svg>
      <Hand text="Zyada *sundar*!" at={14} x={PX + 380} y={800} w={560} size={74} tilt={-4} wipe={10} />
      {frame >= msgAt && (
        <div style={{ position: "absolute", left: PX, top: 940, width: PW, padding: "18px 20px", backgroundColor: color, transform: `rotate(-1.5deg) scale(${pop(frame, msgAt, fps, 10)})`, textAlign: "center" }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, color: "#FFFFFF", lineHeight: 1.05, whiteSpace: "nowrap" }}>
            AAP KHUD KO <span style={{ color: gold }}>KAM AANKTE</span> HO
          </div>
        </div>
      )}
      {cards.map((c, i) => (
        <Card key={i} text={c.text} at={ats[i]} x={PX + 20 + i * 470} y={1150} w={440} color={i ? gold : INK} size={46} tilt={i ? 2 : -2} />
      ))}
    </Page>
  );
};

const Tear: React.FC<SceneProps> = (props) => {
  const { frame, sk, color, gold, cue } = useSk(props);
  const lines = sk.lines ?? [];
  const ats = seq(lines, cue, 4, 30);
  const tearAt = cue(sk.cue, 10, 50);
  const tear = interpolate(frame, [tearAt, tearAt + 40], [0, 1], clamp);
  return (
    <Page sk={sk} color={color} gold={gold}>
      <div style={{ transform: `scale(${interpolate(frame, [0, 120], [1, 1.04], clamp)})` }}>
        <Sheet kind="stranger" t={1} x={PX + 240} y={200} w={480} label="" tear={tear} />
      </div>
      {lines.map((l, i) => (
        <Hand key={i} text={l.text} at={ats[i]} x={PX} y={900 + i * 110} w={PW} size={i === lines.length - 1 ? 84 : 66} wipe={12} />
      ))}
    </Page>
  );
};

const Lesson: React.FC<SceneProps> = (props) => {
  const { frame, fps, dur, theme, sk, color, gold, src, cue } = useSk(props);
  const pts = sk.points ?? [];
  const ats = seq(pts, cue, 12, 30);
  const assetAt = cue(sk.assetCue, ats[ats.length - 1] ?? 20, dur - 50);
  return (
    <Page sk={sk} color={color} gold={gold}>
      <Hand text="Trick: *emotion* > features" at={0} x={PX} y={200} w={PW} size={96} wipe={12} />
      <div style={{ position: "absolute", left: PX + 20, top: 400, width: 500, display: "flex", flexDirection: "column", gap: 34 }}>
        {pts.map((p, i) => {
          const q = pop(frame, ats[i], fps, 12);
          return (
            <div key={i} style={{ padding: "16px 20px", backgroundColor: "#FFFFFF", borderLeft: `10px solid ${i % 2 ? gold : color}`, boxShadow: "0 8px 18px #00000020", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 46, lineHeight: 1.05, color: INK, textTransform: "uppercase", opacity: Math.min(1, q * 2), transform: `translateX(${(1 - q) * -160}px)` }}>
              <EmphasisText text={p.text} emphasisColor={RED} />
            </div>
          );
        })}
      </div>
      {src(sk.photo) && <Taped src={src(sk.photo)!} at={cue(sk.cue, 10, 40)} x={590} y={380} w={380} h={560} tilt={3} note={sk.photoNote} />}
      {sk.assetName && (
        <div style={{ position: "absolute", left: PX + 20, top: 1130, width: PW - 40, padding: "22px 30px", borderRadius: 20, backgroundColor: color, border: `5px solid ${gold}`, transform: `scale(${pop(frame, assetAt, fps, 10)})` }}>
          <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 28, letterSpacing: 4, color: gold }}>BRAND ASSET: {(sk.assetType ?? "").toUpperCase()}</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 64, color: "#FFFFFF", textTransform: "uppercase" }}>{sk.assetName}</div>
        </div>
      )}
    </Page>
  );
};

export const SketchScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.sk?.mode ?? "hook";
  const M = { hook: Hook, stat: Stat, easels: Easels, poll: Poll, reveal: Reveal, tear: Tear, lesson: Lesson }[mode];
  return <M {...props} />;
};
