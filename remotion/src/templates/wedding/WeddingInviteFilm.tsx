// WeddingInviteFilm: 1920x1080 @ 30fps long-form animated invitation for #Praharsh (Harsh & Pragyi).
// 20 scenes from the invitation storyboard, every one built as a multi-plane parallax stage:
//   sky / wall (depth ~0.1) → colonnade / skyline (0.3) → subject (1) → sandstone jharokha frame (1.15)
//   → pink floral clusters (1.5) → bokeh + petals (1.8+).
// A virtual camera trucks and dollies through each scene; layers move by depth, so the frame, flowers
// and bokeh slide faster than the wall behind them. Scenes change by flying *through* the arch: the
// outgoing stage scales past the lens (foreground fastest, blurring) while the next one grows in behind.
// All art is vector, drawn in code, except the couple cut-out (reel/el/couple_walk.png) and the gold
// flower cut-outs. Music: original synth score (workspace/wedding-invite/film/make_score.py), 100 BPM,
// one bar = 72 frames; every scene starts on a bar. No sound effects.
import { loadFont as loadCinzel } from "@remotion/google-fonts/Cinzel";
import { loadFont as loadCormorant } from "@remotion/google-fonts/CormorantGaramond";
import { loadFont as loadGreatVibes } from "@remotion/google-fonts/GreatVibes";
import { loadFont as loadAmita } from "@remotion/google-fonts/Amita";
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, random, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  BhopalScene, EventIcon, Flame, Gold, GoldDefs, IconKind, Lantern, MandapScene, Mandala, Monogram, PalaceScene, PrayagrajScene, Sparkles, Sweep,
} from "./WeddingInviteReel";
import {
  BhopalPainting, DholIcon, DiyaIcon, Elephant, FruitThali, HaldiBowl, Havan, Horse, Kalash, LIT_PALACE, MehendiHands, Mandap, PaintedPalace, PrayagrajPainting, RED_FORT, RamBook, ReceptionPalace, RingBox,
} from "./StoryboardArt";

const CINZEL = loadCinzel("normal", { weights: ["600", "700"], subsets: ["latin"] }).fontFamily;
const CORM_R = loadCormorant("normal", { weights: ["500", "600", "700"], subsets: ["latin"] }).fontFamily;
const CORM = loadCormorant("italic", { weights: ["500", "600", "700"], subsets: ["latin"] }).fontFamily;
const VIBES = loadGreatVibes("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const AMITA = loadAmita("normal", { weights: ["700"], subsets: ["devanagari"] }).fontFamily;

const W = 1920;
const H = 1080;
const T = 26; // fly-through overlap (frames)
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const MAROON = "#7a1c2c";
const INK = "#4a2a1a";
const NAVY = "#0f1d47";
const CREAM = "#f8eedb";
const el = (n: string) => staticFile(`wedding-invite/reel/el/${n}.png`);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const useSp = (at: number, damping = 14, stiffness = 110) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - at, fps, config: { damping, stiffness } });
};
const ease = (f: number, a: number, b: number, e: (t: number) => number = Easing.out(Easing.cubic)) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });

// =====================================================================================
// Camera + parallax layers
// =====================================================================================
type Cam = { x: [number, number]; y: [number, number]; z: [number, number] };
type SceneCtxT = { dur: number; cam: Cam; focus: [number, number]; enter: boolean };
const SceneCtx = React.createContext<SceneCtxT>({ dur: 300, cam: { x: [0, 0], y: [0, 0], z: [1, 1] }, focus: [W / 2, H / 2], enter: true });

const useCam = () => {
  const f = useCurrentFrame();
  const { dur, cam } = React.useContext(SceneCtx);
  const p = interpolate(f, [0, dur + T], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  return { cx: lerp(cam.x[0], cam.x[1], p), cy: lerp(cam.y[0], cam.y[1], p), z: lerp(cam.z[0], cam.z[1], p) };
};

const Layer: React.FC<{ depth: number; children: React.ReactNode; blur?: boolean; style?: React.CSSProperties }> = ({ depth, children, blur = false, style }) => {
  const f = useCurrentFrame();
  const { dur, focus, enter: hasEnter } = React.useContext(SceneCtx);
  const { cx, cy, z } = useCam();
  const enter = hasEnter ? ease(f, 0, T + 10, Easing.out(Easing.cubic)) : 1;
  const exit = interpolate(f, [dur, dur + T], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const scale = (1 + (z - 1) * depth) * (1 - (1 - enter) * 0.22 * Math.min(depth, 1.6)) * (1 + exit * exit * 2.6 * depth ** 1.4);
  const b = blur && exit > 0 ? exit * 14 * depth : 0;
  return (
    <AbsoluteFill
      style={{
        transformOrigin: `${focus[0]}px ${focus[1]}px`,
        transform: `translate(${-cx * depth}px, ${-cy * depth}px) scale(${scale})`,
        filter: b > 0.2 ? `blur(${b}px)` : undefined,
        ...style,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

const Scene: React.FC<{ dur: number; cam?: Cam; focus?: [number, number]; enter?: boolean; children: React.ReactNode }> = ({
  dur, cam = { x: [40, -40], y: [0, 0], z: [1, 1.06] }, focus = [W / 2, H / 2], enter = true, children,
}) => {
  const f = useCurrentFrame();
  const op = interpolate(f, [dur + 4, dur + T], [1, 0], clamp);
  return (
    <SceneCtx.Provider value={{ dur, cam, focus, enter }}>
      <AbsoluteFill style={{ opacity: op, overflow: "hidden" }}>{children}</AbsoluteFill>
    </SceneCtx.Provider>
  );
};

// =====================================================================================
// Typography
// =====================================================================================
type Align = "left" | "center" | "right";
const boxStyle = (x: number, y: number, w: number, align: Align): React.CSSProperties => ({
  position: "absolute", left: x, top: y, width: w, display: "flex", justifyContent: align === "center" ? "center" : align === "left" ? "flex-start" : "flex-end",
});

// gradient fill for script titles: maroon with a travelling crimson sheen, or shiny gold
const fillFor = (tone: "maroon" | "gold" | "cream", f: number): React.CSSProperties => {
  const pos = ((f * 1.4) % 300) - 50;
  const bg =
    tone === "maroon"
      ? "linear-gradient(105deg,#5e1220 0%,#7a1c2c 30%,#b83a50 42%,#e0778a 47%,#b83a50 52%,#7a1c2c 64%,#5e1220 100%)"
      : tone === "gold"
        ? "linear-gradient(105deg,#a8741f 0%,#e9c46a 18%,#fff6cf 28%,#f3d277 36%,#b8862b 50%,#f6e27a 64%,#fffbe6 72%,#d9a441 84%,#a8741f 100%)"
        : "linear-gradient(105deg,#f8eedb 0%,#fff 30%,#f8eedb 60%)";
  return {
    backgroundImage: bg, backgroundSize: "300% 100%", backgroundPosition: `${pos}% 50%`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
    filter: tone === "gold" ? "drop-shadow(0 0 16px rgba(255,214,120,0.45)) drop-shadow(0 3px 2px rgba(0,0,0,0.45))" : tone === "maroon" ? "drop-shadow(0 2px 0 rgba(255,255,255,0.7))" : "drop-shadow(0 2px 8px rgba(0,0,0,0.5))",
  };
};

// handwritten script: clip-path reveal led by a glowing nib
const Script: React.FC<{ text: string; at: number; x: number; y: number; w: number; size: number; align?: Align; tone?: "maroon" | "gold" | "cream"; dur?: number }> = ({
  text, at, x, y, w, size, align = "center", tone = "maroon", dur,
}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const d = dur ?? Math.max(24, text.length * 2.2);
  const p = interpolate(f, [at, at + d], [0, 100], { ...clamp, easing: Easing.inOut(Easing.sin) });
  return (
    <div style={boxStyle(x, y, w, align)}>
      <div style={{ position: "relative" }}>
        <div style={{ clipPath: `inset(-40% ${100 - p}% -40% 0)` }}>
          <span style={{ fontFamily: VIBES, fontSize: size, lineHeight: 1.25, whiteSpace: "nowrap", padding: "0.1em 0.3em", display: "inline-block", ...fillFor(tone, f) }}>{text}</span>
        </div>
        {p < 100 && (
          <div style={{ position: "absolute", left: `${p}%`, top: "52%", width: 16, height: 16, borderRadius: 8, transform: "translate(-50%,-50%)", background: "#fffbe6", boxShadow: "0 0 22px 9px rgba(255,214,120,0.95)" }} />
        )}
      </div>
    </div>
  );
};

// words rise out of a mask one after another
const Words: React.FC<{
  text: string; at: number; x: number; y: number; w: number; size: number; align?: Align; font?: string; weight?: number; color?: string; spacing?: number; stagger?: number; gold?: boolean; shadow?: string;
}> = ({ text, at, x, y, w, size, align = "center", font = CORM, weight = 600, color = INK, spacing = 0, stagger = 3, gold, shadow }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(" ");
  return (
    <div style={{ ...boxStyle(x, y, w, align), flexWrap: "wrap", gap: `0 ${size * 0.26}px`, fontFamily: font, fontSize: size, fontWeight: weight, letterSpacing: spacing, lineHeight: 1.18 }}>
      {words.map((wd, i) => {
        const s = spring({ frame: f - at - i * stagger, fps, config: { damping: 16, stiffness: 120 } });
        return (
          <span key={i} style={{ display: "inline-block", overflow: "hidden", paddingBottom: size * 0.08 }}>
            <span style={{ display: "inline-block", transform: `translateY(${(1 - s) * 110}%)`, opacity: s, color: gold ? undefined : color, textShadow: shadow, ...(gold ? fillFor("gold", f) : {}) }}>{wd}</span>
          </span>
        );
      })}
    </div>
  );
};

// tracked capitals that close in from wide spacing
const Caps: React.FC<{ text: string; at: number; x: number; y: number; w: number; size: number; color?: string; gold?: boolean; spacing?: number; align?: Align }> = ({
  text, at, x, y, w, size, color = MAROON, gold, spacing = 10, align = "center",
}) => {
  const f = useCurrentFrame();
  const p = ease(f, at, at + 30);
  if (f < at) return null;
  return (
    <div style={boxStyle(x, y, w, align)}>
      <span style={{ fontFamily: CINZEL, fontWeight: 700, fontSize: size, letterSpacing: spacing + (1 - p) * 40, opacity: p, color: gold ? undefined : color, whiteSpace: "nowrap", paddingLeft: spacing, ...(gold ? fillFor("gold", f) : {}) }}>{text}</span>
    </div>
  );
};

// ornamental rule: lines grow out of a spinning diamond
const Rule: React.FC<{ at: number; cx: number; y: number; w?: number; color?: string }> = ({ at, cx, y, w = 420, color = "#b8862b" }) => {
  const f = useCurrentFrame();
  const p = ease(f, at, at + 22);
  if (f < at) return null;
  const half = w / 2 - 30;
  return (
    <svg width={w} height={30} viewBox={`0 0 ${w} 30`} style={{ position: "absolute", left: cx - w / 2, top: y, overflow: "visible" }}>
      <line x1={w / 2 - 26} y1={15} x2={w / 2 - 26 - half * p} y2={15} stroke={color} strokeWidth={2} strokeLinecap="round" />
      <line x1={w / 2 + 26} y1={15} x2={w / 2 + 26 + half * p} y2={15} stroke={color} strokeWidth={2} strokeLinecap="round" />
      <circle cx={w / 2 - 26 - half * p} cy={15} r={3 * p} fill={color} />
      <circle cx={w / 2 + 26 + half * p} cy={15} r={3 * p} fill={color} />
      <g transform={`translate(${w / 2},15) scale(${p}) rotate(${(1 - p) * 180})`}>
        <path d="M0,-12 L8,0 L0,12 L-8,0Z" fill={color} />
        <circle cx={-16} r={3.2} fill={color} />
        <circle cx={16} r={3.2} fill={color} />
      </g>
    </svg>
  );
};

// maroon plaque with gold double border (times, dates, cities)
const Plaque: React.FC<{ text: string; sub?: string; at: number; cx: number; y: number; size?: number; navy?: boolean }> = ({ text, sub, at, cx, y, size = 40, navy }) => {
  const f = useCurrentFrame();
  const sp = useSp(at, 12, 150);
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: cx - 500, top: y, width: 1000, display: "flex", justifyContent: "center" }}>
      <div style={{
        position: "relative", overflow: "hidden", transform: `scaleX(${sp})`, padding: `${size * 0.24}px ${size * 0.95}px`, borderRadius: size * 0.35,
        background: navy ? "linear-gradient(180deg,#1c2f66,#0c1838)" : "linear-gradient(180deg,#962a3c,#6a1424)",
        border: "2.5px solid #e2b85a", boxShadow: "0 10px 24px rgba(80,20,20,0.35), inset 0 0 0 5px rgba(0,0,0,0.12), inset 0 0 0 6.5px rgba(242,206,120,0.6)",
        textAlign: "center", whiteSpace: "nowrap",
      }}>
        <div style={{ opacity: ease(f, at + 6, at + 16), fontFamily: CORM_R, fontWeight: 700, fontSize: size, color: "#fff3dc", lineHeight: 1.1 }}>{text}</div>
        {sub && <div style={{ opacity: ease(f, at + 10, at + 20), fontFamily: CORM, fontWeight: 600, fontSize: size * 0.62, color: "#f3d9a0", lineHeight: 1.15 }}>{sub}</div>}
        <Sweep at={at + 16} dur={24} blend="screen" />
      </div>
    </div>
  );
};

// a big date with an ordinal superscript ("15th January 2027") that types in by parts
const DateLine: React.FC<{ day: string; sup: string; rest: string; at: number; cx: number; y: number; size?: number; color?: string }> = ({ day, sup, rest, at, cx, y, size = 54, color = INK }) => {
  const f = useCurrentFrame();
  const sp = useSp(at, 15, 120);
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: cx - 500, top: y, width: 1000, textAlign: "center", fontFamily: CORM_R, fontWeight: 600, fontSize: size, color, opacity: sp, transform: `translateY(${(1 - sp) * 26}px)`, letterSpacing: 1 }}>
      {day}
      <sup style={{ fontSize: size * 0.5, marginLeft: 2, marginRight: 10 }}>{sup}</sup>
      {rest}
    </div>
  );
};

// =====================================================================================
// Florals (vector) — the pink blossoms that carry through every scene
// =====================================================================================
const BLOSSOM_PAL = [
  ["#fbd3df", "#f08aa8", "#d94d79"],
  ["#ffe1ea", "#f6a6bf", "#e0698f"],
  ["#fff1f4", "#f7c3d2", "#ea8fae"],
  ["#ffe7d6", "#f8b79a", "#e98a6b"],
];
const Blossom: React.FC<{ x: number; y: number; r: number; rot: number; pal: number; bloom: number; id: string; petals?: number }> = ({ x, y, r, rot, pal, bloom, id, petals = 5 }) => {
  if (bloom <= 0) return null;
  const P = BLOSSOM_PAL[pal % BLOSSOM_PAL.length];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot + (1 - bloom) * -60}) scale(${bloom})`}>
      {Array.from({ length: petals }).map((_, i) => (
        <g key={i} transform={`rotate(${(i * 360) / petals})`}>
          <path d={`M0,0 C${-r * 0.55},${-r * 0.25} ${-r * 0.62},${-r * 0.95} ${-r * 0.12},${-r * 1.02} Q0,${-r * 0.86} ${r * 0.12},${-r * 1.02} C${r * 0.62},${-r * 0.95} ${r * 0.55},${-r * 0.25} 0,0Z`} fill={`url(#${id}p${pal % 4})`} stroke={P[2]} strokeWidth={0.8} strokeOpacity={0.5} />
          <path d={`M0,${-r * 0.2} L0,${-r * 0.7}`} stroke={P[2]} strokeWidth={0.9} opacity={0.45} />
        </g>
      ))}
      <circle r={r * 0.24} fill="#e9b949" />
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return <circle key={i} cx={Math.cos(a) * r * 0.3} cy={Math.sin(a) * r * 0.3} r={r * 0.05} fill="#a8741f" />;
      })}
    </g>
  );
};
const Leaf: React.FC<{ x: number; y: number; s: number; rot: number; g: number }> = ({ x, y, s, rot, g }) =>
  g <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * g})`}>
      <path d="M0,0 C10,-8 30,-8 44,0 C30,8 10,8 0,0Z" fill="#7ba35a" stroke="#4f7a38" strokeWidth={1} />
      <path d="M2,0 L40,0" stroke="#4f7a38" strokeWidth={0.8} />
    </g>
  );

// a corner spray of blossoms on a vine; corner sets the mirror
const FloralCorner: React.FC<{ corner: "tl" | "tr" | "bl" | "br"; at: number; scale?: number; seed?: string; gold?: boolean }> = ({ corner, at, scale = 1, seed = "fc", gold = true }) => {
  const f = useCurrentFrame();
  const id = React.useId().replace(/:/g, "");
  const sx = corner === "tr" || corner === "br" ? -1 : 1;
  const sy = corner === "bl" || corner === "br" ? -1 : 1;
  const tx = sx === 1 ? 0 : W;
  const ty = sy === 1 ? 0 : H;
  const sway = Math.sin((f + random(seed) * 100) / 38) * 1.4;
  // blossoms laid out along two vines from the corner
  const items = React.useMemo(() => {
    const out: { x: number; y: number; r: number; rot: number; pal: number; d: number }[] = [];
    const vines = [
      { ang: 0.18, len: 560 },
      { ang: 1.28, len: 430 },
    ];
    vines.forEach((v, vi) => {
      const n = vi === 0 ? 8 : 6;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1);
        const d = v.len * u * (0.9 + random(`${seed}d${vi}${i}`) * 0.2);
        const ang = v.ang + Math.sin(u * 4 + vi) * 0.12;
        const r = (78 - u * 46) * (0.8 + random(`${seed}r${vi}${i}`) * 0.4);
        out.push({ x: 40 + Math.cos(ang) * d, y: 40 + Math.sin(ang) * d, r, rot: random(`${seed}o${vi}${i}`) * 72, pal: Math.floor(random(`${seed}p${vi}${i}`) * 4), d: u });
      }
    });
    out.push({ x: 70, y: 70, r: 96, rot: 10, pal: 0, d: 0 });
    return out.sort((a, b) => a.r - b.r);
  }, [seed]);
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
      <defs>
        {BLOSSOM_PAL.map((P, i) => (
          <radialGradient key={i} id={`${id}p${i}`} cx="0" cy="0" r="1" gradientUnits="objectBoundingBox" fx="0.5" fy="1">
            <stop offset="0" stopColor={P[2]} />
            <stop offset="0.45" stopColor={P[1]} />
            <stop offset="1" stopColor={P[0]} />
          </radialGradient>
        ))}
      </defs>
      <g transform={`translate(${tx} ${ty}) scale(${sx * scale} ${sy * scale}) rotate(${sway})`} style={{ filter: "drop-shadow(0 10px 12px rgba(60,20,20,0.35))" }}>
        {[0.18, 1.28].map((a, i) => {
          const g = ease(f, at, at + 30);
          const len = i === 0 ? 560 : 430;
          return <path key={i} d={`M40,40 Q${40 + Math.cos(a + 0.2) * len * 0.5},${40 + Math.sin(a + 0.2) * len * 0.5} ${40 + Math.cos(a) * len},${40 + Math.sin(a) * len}`} fill="none" stroke="#6f8f4a" strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - g} />;
        })}
        {items.map((it, i) => (
          <React.Fragment key={i}>
            <Leaf x={it.x + it.r * 0.6} y={it.y + it.r * 0.4} s={it.r / 60} rot={it.rot + 30} g={ease(f, at + 6 + it.d * 22, at + 22 + it.d * 22)} />
            <Leaf x={it.x - it.r * 0.4} y={it.y + it.r * 0.7} s={it.r / 70} rot={it.rot + 140} g={ease(f, at + 8 + it.d * 22, at + 24 + it.d * 22)} />
          </React.Fragment>
        ))}
        {items.map((it, i) => (
          <Blossom key={i} id={id} x={it.x} y={it.y} r={it.r} rot={it.rot + Math.sin((f + i * 11) / 30) * 4} pal={it.pal}
            bloom={interpolate(f, [at + 4 + it.d * 26, at + 22 + it.d * 26], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) })} />
        ))}
        {gold && items.filter((_, i) => i % 3 === 1).map((it, i) => (
          <circle key={`g${i}`} cx={it.x + it.r} cy={it.y - it.r * 0.6} r={4} fill="#f6e27a" opacity={ease(f, at + 30, at + 40) * (0.5 + 0.5 * Math.sin((f + i * 9) / 7))} />
        ))}
      </g>
    </svg>
  );
};

// soft out-of-focus bokeh for the nearest plane
const Bokeh: React.FC<{ seed: string; count?: number; warm?: boolean }> = ({ seed, count = 14, warm = true }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const r = 18 + random(`${seed}r${i}`) * 46;
        const x = random(`${seed}x${i}`) * W + Math.sin((f + i * 40) / 70) * 30;
        const y = random(`${seed}y${i}`) * H - f * (0.15 + random(`${seed}v${i}`) * 0.3);
        const yy = ((y % (H + 200)) + H + 200) % (H + 200) - 100;
        const tw = 0.35 + 0.35 * Math.sin((f + i * 23) / 24);
        const c = warm ? (i % 3 === 0 ? "255,190,210" : "255,226,150") : "200,220,255";
        return <div key={i} style={{ position: "absolute", left: x - r, top: yy - r, width: r * 2, height: r * 2, borderRadius: "50%", background: `radial-gradient(circle, rgba(${c},${tw}) 0%, rgba(${c},${tw * 0.5}) 45%, rgba(${c},0) 70%)` }} />;
      })}
    </AbsoluteFill>
  );
};

// falling petals over everything (screen space)
const Petals: React.FC<{ count?: number; colors?: string[]; seed?: string }> = ({ count = 16, colors = ["#f6a6bf", "#fbd3df", "#f08aa8", "#ffe1ea", "#f3c26b"], seed = "pt" }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const sp = 1.4 + random(`${seed}v${i}`) * 1.8;
        const y = -80 + ((random(`${seed}y${i}`) * 1300 + f * sp) % 1300);
        const x = random(`${seed}x${i}`) * (W + 200) - 100 + Math.sin((f + i * 30) / 34) * 80 + f * 0.4;
        const s = 18 + random(`${seed}s${i}`) * 20;
        return (
          <svg key={i} width={s} height={s * 1.3} viewBox="-10 -13 20 26"
            style={{ position: "absolute", left: x % (W + 100), top: y, transform: `rotate(${f * (1 + random(`${seed}r${i}`) * 2.5) + i * 40}deg) scaleX(${Math.cos((f + i * 17) / 16)})`, opacity: 0.85, filter: "drop-shadow(0 4px 4px rgba(60,20,20,0.25))" }}>
            <path d="M0,-12 C9,-6 9,6 0,12 C-9,6 -9,-6 0,-12Z" fill={colors[i % colors.length]} />
          </svg>
        );
      })}
    </AbsoluteFill>
  );
};

// =====================================================================================
// Architecture
// =====================================================================================
// pointed Mughal arch as an absolute path (x,y = top-left of its box)
const arch = (x: number, y: number, w: number, h: number) => {
  const sp = Math.min(h * 0.36, w * 0.55);
  const P = (px: number, py: number) => `${(x + px).toFixed(1)},${(y + py).toFixed(1)}`;
  return `M${P(0, h)} L${P(0, sp)} C${P(0, sp * 0.45)} ${P(w * 0.22, sp * 0.22)} ${P(w * 0.36, sp * 0.12)} C${P(w * 0.44, sp * 0.07)} ${P(w * 0.485, sp * 0.03)} ${P(w / 2, 0)} C${P(w * 0.515, sp * 0.03)} ${P(w * 0.56, sp * 0.07)} ${P(w * 0.64, sp * 0.12)} C${P(w * 0.78, sp * 0.22)} ${P(w, sp * 0.45)} ${P(w, sp)} L${P(w, h)} Z`;
};

const SandDefs: React.FC<{ id: string }> = ({ id }) => (
  <defs>
    <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#f7e9cf" />
      <stop offset="0.6" stopColor="#ecd6ad" />
      <stop offset="1" stopColor="#dcc093" />
    </linearGradient>
    <linearGradient id={`${id}p`} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#d9bf92" />
      <stop offset="0.35" stopColor="#f8ecd3" />
      <stop offset="0.7" stopColor="#eed9b2" />
      <stop offset="1" stopColor="#cdb084" />
    </linearGradient>
    <linearGradient id={`${id}gl`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#a8741f" />
      <stop offset="0.4" stopColor="#f3d277" />
      <stop offset="0.6" stopColor="#c9963a" />
      <stop offset="1" stopColor="#a8741f" />
    </linearGradient>
  </defs>
);

// foreground sandstone jharokha: pillars + pointed arch with bead moulding; we fly through it at scene exits
const JharokhaFrame: React.FC<{ at?: number; open?: [number, number, number, number]; tint?: string }> = ({ at = 0, open = [170, 46, 1580, 1140], tint }) => {
  const f = useCurrentFrame();
  const id = React.useId().replace(/:/g, "");
  const draw = ease(f, at, at + 34, Easing.inOut(Easing.cubic));
  const [ox, oy, ow, oh] = open;
  const sp = Math.min(oh * 0.36, ow * 0.55);
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <SandDefs id={id} />
      <path d={`M-200,-200 H${W + 200} V${H + 200} H-200 Z ${arch(ox, oy, ow, oh)}`} fillRule="evenodd" fill={`url(#${id}s)`} />
      {tint && <path d={`M-200,-200 H${W + 200} V${H + 200} H-200 Z ${arch(ox, oy, ow, oh)}`} fillRule="evenodd" fill={tint} />}
      {/* pillars */}
      {[ox - 120, ox + ow + 20].map((px, i) => (
        <g key={i}>
          <rect x={px} y={oy + sp - 10} width={100} height={H} fill={`url(#${id}p)`} />
          <rect x={px - 12} y={oy + sp - 34} width={124} height={26} rx={4} fill="#efdcb5" stroke={`url(#${id}gl)`} strokeWidth={2} />
          <rect x={px - 6} y={oy + sp - 8} width={112} height={14} fill="#e2c899" />
          {[22, 50, 78].map((dx) => <line key={dx} x1={px + dx} y1={oy + sp + 20} x2={px + dx} y2={H} stroke="#c9ab7c" strokeWidth={3} opacity={0.6} />)}
          <path d={`M${px + 50},${oy + sp + 70} l18,26 l-18,26 l-18,-26z`} fill="none" stroke={`url(#${id}gl)`} strokeWidth={2} opacity={draw} />
        </g>
      ))}
      {/* inner shadow along the opening, moulding, bead line, gold hairline */}
      <path d={arch(ox, oy, ow, oh)} fill="none" stroke="rgba(110,70,30,0.35)" strokeWidth={26} style={{ filter: "blur(10px)" }} />
      <path d={arch(ox - 16, oy - 16, ow + 32, oh + 32)} fill="none" stroke="#e3c896" strokeWidth={14} />
      <path d={arch(ox - 16, oy - 16, ow + 32, oh + 32)} fill="none" stroke="#fff6e2" strokeWidth={14} strokeDasharray="0.1 22" strokeLinecap="round" opacity={0.9} />
      <path d={arch(ox, oy, ow, oh)} fill="none" stroke={`url(#${id}gl)`} strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
      <path d={arch(ox - 34, oy - 32, ow + 68, oh + 60)} fill="none" stroke={`url(#${id}gl)`} strokeWidth={2} opacity={0.8} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
      {/* keystone finial */}
      <g transform={`translate(${ox + ow / 2} ${oy - 30}) scale(${draw})`}>
        <path d="M-22,10 C-22,-14 22,-14 22,10 Z" fill={`url(#${id}gl)`} />
        <path d="M0,-14 L0,-40" stroke={`url(#${id}gl)`} strokeWidth={4} />
        <circle cy={-44} r={7} fill={`url(#${id}gl)`} />
      </g>
    </svg>
  );
};

// ivory back wall: warm radial light, damask, a faint colonnade of arches
const IvoryWall: React.FC<{ glow?: string }> = ({ glow = "rgba(255,238,205,1)" }) => {
  const id = React.useId().replace(/:/g, "");
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, ${glow} 0%, #f4e4c6 45%, #e6cfa5 100%)` }}>
      <svg width={W + 400} height={H + 300} style={{ position: "absolute", left: -200, top: -150 }}>
        <defs>
          <pattern id={`${id}d`} width={120} height={120} patternUnits="userSpaceOnUse">
            <g fill="none" stroke="#c9a46a" strokeWidth={1.2} opacity={0.32}>
              <path d="M60,18 C72,34 72,46 60,60 C48,46 48,34 60,18Z" />
              <path d="M60,60 C72,74 72,86 60,102 C48,86 48,74 60,60Z" />
              <path d="M18,60 C34,48 46,48 60,60 C46,72 34,72 18,60Z" />
              <path d="M60,60 C74,48 86,48 102,60 C86,72 74,72 60,60Z" />
              <circle cx={0} cy={0} r={4} />
              <circle cx={120} cy={0} r={4} />
              <circle cx={0} cy={120} r={4} />
              <circle cx={120} cy={120} r={4} />
            </g>
          </pattern>
        </defs>
        <rect width={W + 400} height={H + 300} fill={`url(#${id}d)`} />
      </svg>
    </AbsoluteFill>
  );
};

// a row of receding arches (mid-ground) — sandstone niches with warm inner shade
const Colonnade: React.FC<{ y?: number; n?: number; opacity?: number }> = ({ y = 250, n = 7, opacity = 0.55 }) => {
  const id = React.useId().replace(/:/g, "");
  const w = (W + 600) / n;
  return (
    <svg width={W + 600} height={H} style={{ position: "absolute", left: -300, top: 0, opacity }}>
      <defs>
        <linearGradient id={`${id}n`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d8b98a" />
          <stop offset="1" stopColor="#ecd8b4" />
        </linearGradient>
      </defs>
      {Array.from({ length: n }).map((_, i) => (
        <g key={i}>
          <path d={arch(i * w + w * 0.16, y, w * 0.68, H - y + 20)} fill={`url(#${id}n)`} stroke="#c59a5a" strokeWidth={2.5} />
          <path d={arch(i * w + w * 0.16 + 12, y + 14, w * 0.68 - 24, H - y)} fill="none" stroke="#e8cfa0" strokeWidth={2} />
        </g>
      ))}
      <rect x={0} y={y - 40} width={W + 600} height={10} fill="#d2b17c" opacity={0.7} />
      <rect x={0} y={H - 70} width={W + 600} height={70} fill="#d9be93" />
      <rect x={0} y={H - 70} width={W + 600} height={4} fill="#b8862b" opacity={0.6} />
    </svg>
  );
};

// navy jewel window: arch-shaped night panel with gold frame; children are drawn inside (clipped)
const JewelWindow: React.FC<{ at: number; x: number; y: number; w: number; h: number; children?: React.ReactNode; sky?: string; inner?: number }> = ({
  at, x, y, w, h, children, sky = "radial-gradient(ellipse at 50% 38%, #2a4486 0%, #14275a 45%, #0a1534 100%)", inner = 0.4,
}) => {
  const f = useCurrentFrame();
  const id = React.useId().replace(/:/g, "");
  const { cx, cy } = useCam();
  const sp = useSp(at, 15, 90);
  const draw = ease(f, at, at + 34, Easing.inOut(Easing.cubic));
  if (f < at) return null;
  const local = arch(0, 0, w, h);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: interpolate(sp, [0, 0.35], [0, 1], clamp), transform: `translateY(${(1 - sp) * 90}px) scale(${0.9 + 0.1 * sp})`, filter: "drop-shadow(0 26px 40px rgba(70,35,15,0.45))" }}>
      <div style={{ position: "absolute", inset: 0, clipPath: `path('${local}')`, background: sky, overflow: "hidden" }}>
        {/* inner parallax: contents of the window drift against the camera */}
        <div style={{ position: "absolute", inset: 0, transform: `translate(${cx * inner}px, ${cy * inner}px)` }}>{children}</div>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(0,0,0,0) 75%, rgba(5,10,30,0.45))" }} />
      </div>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <GoldDefs id={id} />
        <path d={arch(-14, -14, w + 28, h + 14)} fill="none" stroke="#f0dcb4" strokeWidth={16} />
        <path d={arch(-14, -14, w + 28, h + 14)} fill="none" stroke="#fffaf0" strokeWidth={10} strokeDasharray="0.1 18" strokeLinecap="round" />
        <path d={local} fill="none" stroke={`url(#${id}g)`} strokeWidth={6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
        <path d={arch(14, 16, w - 28, h - 16)} fill="none" stroke="rgba(242,206,120,0.7)" strokeWidth={1.6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
      </svg>
    </div>
  );
};

const StarField: React.FC<{ seed: string; w: number; h: number; n?: number }> = ({ seed, w, h, n = 40 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: n }).map((_, i) => {
        const k = (Math.sin((f + random(`${seed}p${i}`) * 80) / (14 + random(`${seed}q${i}`) * 20)) + 1) / 2;
        return <circle key={i} cx={random(`${seed}x${i}`) * w} cy={random(`${seed}y${i}`) * h * 0.7} r={0.8 + random(`${seed}r${i}`) * 1.8} fill="#fff6dc" opacity={0.25 + 0.75 * k} />;
      })}
    </svg>
  );
};

// =====================================================================================
// Landscapes (hero + closing): dusk lake, palace, ghats, boats — all layered for parallax
// =====================================================================================
const dome = (cx: number, by: number, r: number) =>
  `M${cx - r},${by} C${cx - r},${by - r * 1.15} ${cx - r * 0.25},${by - r * 1.3} ${cx},${by - r * 2.05} C${cx + r * 0.25},${by - r * 1.3} ${cx + r},${by - r * 1.15} ${cx + r},${by} Z`;
const palacePath = (x: number, by: number, s: number) => {
  const parts: string[] = [];
  const R = (px: number, py: number, w: number, h: number) => parts.push(`M${x + px * s},${by - py * s} h${w * s} v${-h * s} h${-w * s} Z`);
  R(0, 0, 520, 120);
  R(60, 120, 400, 70);
  R(150, 190, 220, 60);
  parts.push(dome(x + 260 * s, by - 250 * s, 70 * s));
  [[30, 120, 26], [490, 120, 26], [110, 190, 22], [410, 190, 22]].forEach(([px, py, r]) => {
    R(px - r, py, r * 2, r * 0.9);
    parts.push(dome(x + px * s, by - (py + r * 0.9) * s, r * s));
  });
  [[-20, 0, 18, 230], [522, 0, 18, 230]].forEach(([px, py, w, h]) => {
    R(px, py, w, h);
    parts.push(dome(x + (px + w / 2) * s, by - h * s, w * 0.8 * s));
  });
  return parts.join(" ");
};
const palaceWindows = (x: number, by: number, s: number) => {
  const out: [number, number, number, number][] = [];
  for (let i = 0; i < 11; i++) out.push([x + (30 + i * 44) * s, by - 80 * s, 16 * s, 34 * s]);
  for (let i = 0; i < 8; i++) out.push([x + (88 + i * 46) * s, by - 165 * s, 14 * s, 28 * s]);
  for (let i = 0; i < 4; i++) out.push([x + (180 + i * 46) * s, by - 232 * s, 12 * s, 24 * s]);
  return out;
};

const DuskSky: React.FC<{ night?: boolean }> = ({ night }) => (
  <AbsoluteFill style={{
    background: night
      ? "linear-gradient(180deg, #070f2c 0%, #13235a 40%, #3b3577 66%, #8a5a8c 82%, #d98f7e 100%)"
      : "linear-gradient(180deg, #2b2f6e 0%, #5b4b8f 30%, #b06a9c 55%, #f09a86 74%, #fbd09a 90%, #fde6b8 100%)",
  }}>
    <StarField seed={night ? "sn" : "sd"} w={W} h={H * 0.6} n={night ? 90 : 40} />
    <div style={{ position: "absolute", left: 1440, top: 120, width: 90, height: 90, borderRadius: "50%", background: "radial-gradient(circle at 40% 40%, #fffaf0, #f7e7c4 60%, #e8cf9c)", boxShadow: "0 0 60px 20px rgba(255,240,210,0.35)" }} />
  </AbsoluteFill>
);

const Hills: React.FC<{ y: number; color: string; seed: string; amp?: number }> = ({ y, color, seed, amp = 60 }) => {
  const pts: string[] = [];
  for (let i = 0; i <= 24; i++) {
    const x = -300 + (i * (W + 600)) / 24;
    pts.push(`${x},${y - amp * (0.4 + 0.6 * random(`${seed}${i}`))}`);
  }
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <path d={`M-300,${H} L${pts.join(" L")} L${W + 300},${H} Z`} fill={color} />
    </svg>
  );
};

// palace silhouette (left) + Prayagraj ghat temples (right) with lit windows; mirrored into the lake
const Skyline: React.FC<{ waterY: number; reflect?: boolean; night?: boolean }> = ({ waterY, reflect = true, night }) => {
  const f = useCurrentFrame();
  const sil = night ? "#1a1840" : "#3a2b5c";
  const body = (
    <g>
      <path d={palacePath(120, waterY, 1.15)} fill={sil} />
      {palaceWindows(120, waterY, 1.15).map(([x, y, w, h], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} rx={w / 2} fill="#ffcf7a" opacity={0.55 + 0.45 * Math.sin((f + i * 13) / 11)} />
      ))}
      {/* right: ghat temples (shikhara) + steps */}
      {[[1300, 230, 70], [1450, 300, 90], [1610, 210, 64], [1740, 260, 70]].map(([x, h, w], i) => (
        <g key={i}>
          <path d={`M${x - w},${waterY} L${x - w},${waterY - h * 0.45} Q${x - w * 0.8},${waterY - h * 0.9} ${x},${waterY - h} Q${x + w * 0.8},${waterY - h * 0.9} ${x + w},${waterY - h * 0.45} L${x + w},${waterY} Z`} fill={sil} />
          <path d={`M${x},${waterY - h} L${x},${waterY - h - 50}`} stroke={sil} strokeWidth={4} />
          {i === 1 && <path d={`M${x},${waterY - h - 50} L${x + 46 + Math.sin(f / 8) * 4},${waterY - h - 40} L${x},${waterY - h - 28} Z`} fill="#f08a3a" />}
          <rect x={x - 10} y={waterY - h * 0.38} width={20} height={34} rx={10} fill="#ffcf7a" opacity={0.8} />
        </g>
      ))}
      {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={1180 + i * 10} y={waterY - 12 - i * 8} width={700 - i * 20} height={8} fill={sil} opacity={0.9} />)}
    </g>
  );
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {body}
      {reflect && (
        <g transform={`translate(0 ${waterY * 2}) scale(1 -1)`} opacity={0.32} style={{ filter: "blur(3px)" }}>
          {body}
        </g>
      )}
    </svg>
  );
};

const Water: React.FC<{ y: number; night?: boolean }> = ({ y, night }) => {
  const f = useCurrentFrame();
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <linearGradient id="wtr" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={night ? "#4a3a78" : "#e9a58e"} stopOpacity={0.55} />
          <stop offset="0.4" stopColor={night ? "#1c2860" : "#7a5a9a"} stopOpacity={0.75} />
          <stop offset="1" stopColor={night ? "#0a1436" : "#2b2f6e"} />
        </linearGradient>
      </defs>
      <rect x={-300} y={y} width={W + 600} height={H - y + 300} fill="url(#wtr)" />
      {Array.from({ length: 34 }).map((_, i) => {
        const yy = y + 8 + (i * i * 0.35) + i * 4;
        const len = 40 + random(`wl${i}`) * 160;
        const x = ((random(`wx${i}`) * (W + 400) + f * (0.6 + random(`wv${i}`))) % (W + 400)) - 200;
        return <rect key={i} x={x} y={yy} width={len} height={2 + i * 0.06} rx={1} fill="#ffe3b0" opacity={0.18 + 0.25 * Math.sin((f + i * 7) / 12) ** 2} />;
      })}
      {/* moon path glitter */}
      {Array.from({ length: 16 }).map((_, i) => (
        <rect key={`m${i}`} x={1485 - 30 - i * 3 + Math.sin((f + i * 5) / 6) * 10} y={y + 10 + i * 16} width={60 + i * 6} height={3} rx={1.5} fill="#fff6dc" opacity={0.25 + 0.3 * Math.sin((f + i * 9) / 5) ** 2} />
      ))}
    </svg>
  );
};

const Boat: React.FC<{ x: number; y: number; s: number; drift: number; seed: number }> = ({ x, y, s, drift, seed }) => {
  const f = useCurrentFrame();
  const bob = Math.sin((f + seed * 30) / 20) * 4;
  const xx = x + f * drift;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <g transform={`translate(${xx} ${y + bob}) scale(${s}) rotate(${Math.sin((f + seed * 30) / 24) * 1.5})`}>
        <ellipse cx={0} cy={30} rx={120} ry={10} fill="rgba(255,220,160,0.18)" />
        <path d="M-110,0 Q-120,-14 -132,-20 L-96,14 Q0,26 96,14 L132,-20 Q120,-14 110,0 Z" fill="#2a1a30" />
        <path d="M-60,0 L-60,-50 Q0,-74 60,-50 L60,0" fill="#3d2440" stroke="#d9a441" strokeWidth={2} />
        <circle cx={0} cy={-34} r={18} fill="rgba(255,200,100,0.35)" />
        <circle cx={0} cy={-34} r={5} fill="#ffe6a8" />
      </g>
    </svg>
  );
};

const FloatingDiyas: React.FC<{ y: number; n?: number; seed?: string }> = ({ y, n = 9, seed = "fd" }) => {
  const f = useCurrentFrame();
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {Array.from({ length: n }).map((_, i) => {
        const s = 0.6 + random(`${seed}s${i}`) * 0.7;
        const x = ((random(`${seed}x${i}`) * (W + 200) + f * (0.4 + random(`${seed}v${i}`) * 0.5)) % (W + 200)) - 100;
        const yy = y + random(`${seed}y${i}`) * 140 * s + Math.sin((f + i * 20) / 18) * 3;
        return (
          <g key={i} transform={`translate(${x} ${yy}) scale(${s})`}>
            <ellipse cx={0} cy={-10} rx={34} ry={30} fill="rgba(255,176,60,0.3)" />
            <path d="M-20,0 C-15,12 15,12 20,0 C10,4 -10,4 -20,0 Z" fill="#c9852b" />
            <Flame x={0} y={-2} s={0.45} t={f} seed={i} />
          </g>
        );
      })}
    </svg>
  );
};

// navy arch plaque that holds the title cards (hero, closing)
const NavyPlaque: React.FC<{ at: number; cx: number; y: number; w: number; h: number; children: React.ReactNode }> = ({ at, cx, y, w, h, children }) => {
  const f = useCurrentFrame();
  const id = React.useId().replace(/:/g, "");
  const sp = useSp(at, 16, 80);
  const draw = ease(f, at + 4, at + 44, Easing.inOut(Easing.cubic));
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: cx - w / 2, top: y, width: w, height: h, opacity: interpolate(sp, [0, 0.3], [0, 1], clamp), transform: `translateY(${(1 - sp) * 60}px) scale(${0.94 + 0.06 * sp})`, filter: "drop-shadow(0 30px 50px rgba(5,10,30,0.6))" }}>
      <div style={{ position: "absolute", inset: 0, clipPath: `path('${arch(0, 0, w, h)}')`, background: "radial-gradient(ellipse at 50% 30%, rgba(31,52,110,0.97), rgba(12,24,60,0.97) 60%, rgba(6,12,34,0.98))" }}>
        <div style={{ position: "absolute", left: w / 2 - 500, top: h / 2 - 520, width: 1000, height: 1000, display: "flex", alignItems: "center", justifyContent: "center" }}><Mandala size={1000} opacity={0.12} /></div>
        <Sweep at={at + 50} dur={40} blend="screen" />
      </div>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <GoldDefs id={id} />
        <path d={arch(0, 0, w, h)} fill="none" stroke={`url(#${id}g)`} strokeWidth={6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
        <path d={arch(16, 18, w - 32, h - 34)} fill="none" stroke="rgba(242,206,120,0.75)" strokeWidth={1.8} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
        <path d={arch(-14, -16, w + 28, h + 16)} fill="none" stroke="rgba(242,206,120,0.45)" strokeWidth={1.4} strokeDasharray="2 9" opacity={draw} />
      </svg>
      <div style={{ position: "absolute", inset: 0 }}>{children}</div>
    </div>
  );
};

// =====================================================================================
// Ornaments
// =====================================================================================
const GoldFlowers: React.FC<{ corner: "tl" | "tr" | "bl" | "br"; at: number; w: number }> = ({ corner, at, w }) => {
  const f = useCurrentFrame();
  const sp = useSp(at, 14, 90);
  const src = corner === "tl" || corner === "tr" ? "flowers_tl" : "flowers_br";
  const aspect = src === "flowers_tl" ? 356 / 442 : 491 / 495;
  const h = w * aspect;
  const flip = corner === "tr" || corner === "bl" ? -1 : 1;
  const left = corner === "tl" || corner === "bl" ? -24 : W - w + 24;
  const top = corner === "tl" || corner === "tr" ? -24 : H - h + 24;
  const origin = corner === "tl" ? "0% 0%" : corner === "tr" ? "100% 0%" : corner === "bl" ? "0% 100%" : "100% 100%";
  return (
    <div style={{ position: "absolute", left, top, width: w, height: h, transformOrigin: origin, opacity: Math.min(1, sp * 2), transform: `scaleX(${flip}) scale(${sp}) rotate(${(1 - sp) * 25 + Math.sin(f / 34) * 1.2}deg)` }}>
      <Img src={el(src)} style={{ width: w, height: h, filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.35))" }} />
      <Sweep at={at + 24} dur={34} mask={el(src)} blend="screen" />
    </div>
  );
};

// swinging temple bell
const Bell: React.FC<{ x: number; at: number; len: number; s?: number }> = ({ x, at, len, s = 1 }) => {
  const f = useCurrentFrame();
  const id = React.useId().replace(/:/g, "");
  const sp = useSp(at, 8, 80);
  const sw = Math.sin((f - at) / 14) * 9 * Math.exp(-(f - at) / 160) + Math.sin(f / 30) * 2;
  if (f < at) return null;
  return (
    <svg width={200} height={len + 200} viewBox={`-100 0 200 ${len + 200}`} style={{ position: "absolute", left: x - 100, top: -20 - (1 - sp) * 300, transformOrigin: "50% 0%", transform: `rotate(${sw}deg) scale(${s})`, overflow: "visible" }}>
      <GoldDefs id={id} />
      <line x1={0} y1={0} x2={0} y2={len} stroke="#9a6a1a" strokeWidth={3} />
      {Array.from({ length: Math.floor(len / 26) }).map((_, i) => <circle key={i} cx={0} cy={i * 26 + 12} r={4} fill={`url(#${id}g)`} />)}
      <g transform={`translate(0 ${len})`}>
        <circle cy={4} r={10} fill={`url(#${id}g)`} />
        <path d="M-14,14 C-14,0 14,0 14,14 C26,30 30,62 44,78 L-44,78 C-30,62 -26,30 -14,14 Z" fill={`url(#${id}g)`} stroke="#8a5a12" strokeWidth={1.5} />
        <path d="M-40,72 L40,72" stroke="#fff3c4" strokeWidth={2} opacity={0.6} />
        <circle cy={88} r={9} fill="#8a5a12" />
      </g>
    </svg>
  );
};

// lotus with a lit diya in its heart
const LotusDiya: React.FC<{ cx: number; cy: number; s: number; at: number }> = ({ cx, cy, s, at }) => {
  const f = useCurrentFrame();
  const id = React.useId().replace(/:/g, "");
  const open = ease(f, at, at + 40, Easing.out(Easing.back(1.3)));
  const lit = ease(f, at + 34, at + 46);
  if (f < at) return null;
  const petal = (rot: number, len: number, wid: number, fill: string, k: number) => (
    <path key={`${rot}-${len}`} transform={`rotate(${rot * open})`} d={`M0,0 C${-wid},${-len * 0.4} ${-wid * 0.5},${-len * 0.9} 0,${-len} C${wid * 0.5},${-len * 0.9} ${wid},${-len * 0.4} 0,0Z`} fill={fill} stroke="#c94f78" strokeWidth={1.2} opacity={k} />
  );
  return (
    <svg width={600} height={460} viewBox="-300 -330 600 460" style={{ position: "absolute", left: cx - 300 * s, top: cy - 330 * s, width: 600 * s, height: 460 * s, overflow: "visible" }}>
      <defs>
        <linearGradient id={`${id}a`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#e0698f" /><stop offset="1" stopColor="#ffe6ee" /></linearGradient>
        <linearGradient id={`${id}b`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#d94d79" /><stop offset="1" stopColor="#fbd3df" /></linearGradient>
        <radialGradient id={`${id}h`}><stop offset="0" stopColor="rgba(255,220,140,0.9)" /><stop offset="1" stopColor="rgba(255,200,120,0)" /></radialGradient>
      </defs>
      <ellipse cx={0} cy={-120} rx={260} ry={220} fill={`url(#${id}h)`} opacity={lit * (0.75 + 0.25 * Math.sin(f / 7))} />
      <ellipse cx={0} cy={40} rx={230} ry={28} fill="#5f8a4a" opacity={0.85} />
      {[-78, -54, -28, 28, 54, 78].map((r) => petal(r, 190, 64, `url(#${id}b)`, 1))}
      {[-40, -14, 14, 40].map((r) => petal(r, 200, 58, `url(#${id}a)`, 1))}
      {petal(0, 210, 58, `url(#${id}a)`, 1)}
      <g transform="translate(0 -40)">
        <path d="M-60,0 C-46,30 46,30 60,0 C30,10 -30,10 -60,0 Z" fill="#c9852b" stroke="#8a5a12" strokeWidth={2} />
        <g opacity={lit}><Flame x={0} y={-4} s={1.3} t={f} seed={3} /></g>
      </g>
    </svg>
  );
};

// peacock: body + fanned eye-feather tail
const Peacock: React.FC<{ x: number; y: number; s: number; at: number; flip?: boolean }> = ({ x, y, s, at, flip }) => {
  const f = useCurrentFrame();
  const id = React.useId().replace(/:/g, "");
  const fan = ease(f, at + 8, at + 50, Easing.out(Easing.back(1.2)));
  const sp = useSp(at, 14, 90);
  if (f < at) return null;
  const n = 13;
  return (
    <svg width={700} height={700} viewBox="-350 -500 700 700" style={{ position: "absolute", left: x - 350 * s, top: y - 500 * s, width: 700 * s, height: 700 * s, overflow: "visible", transform: `scaleX(${flip ? -1 : 1}) translateY(${(1 - sp) * 80}px)`, opacity: sp }}>
      <defs>
        <radialGradient id={`${id}e`}>
          <stop offset="0" stopColor="#0b2f6b" /><stop offset="0.35" stopColor="#1f6fb5" /><stop offset="0.55" stopColor="#d9a441" /><stop offset="0.75" stopColor="#2f8f6a" /><stop offset="1" stopColor="rgba(40,120,80,0)" />
        </radialGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2563b8" /><stop offset="1" stopColor="#0c3a7a" /></linearGradient>
      </defs>
      <g transform="translate(-40 40)">
        {Array.from({ length: n }).map((_, i) => {
          const a = (-150 + (i / (n - 1)) * 120) * fan + (1 - fan) * -95;
          const sw = Math.sin((f + i * 6) / 26) * 1.4;
          return (
            <g key={i} transform={`rotate(${a + sw})`}>
              <path d="M0,0 C30,-6 180,-10 300,0" stroke="#2f7f5a" strokeWidth={3} fill="none" />
              {[110, 170, 230].map((d, k) => <path key={k} d={`M${d},0 l26,-14 M${d},0 l26,14`} stroke="#3f9a6a" strokeWidth={2} opacity={0.7} />)}
              <ellipse cx={300} cy={0} rx={40} ry={26} fill={`url(#${id}e)`} />
              <ellipse cx={298} cy={0} rx={11} ry={8} fill="#0b2f6b" />
            </g>
          );
        })}
      </g>
      <path d="M-70,60 C-90,20 -60,-30 -10,-20 C10,-60 0,-120 20,-150 C34,-170 60,-166 62,-146 C64,-130 40,-120 38,-96 C36,-60 60,-20 40,40 C20,90 -50,100 -70,60 Z" fill={`url(#${id}b)`} stroke="#d9a441" strokeWidth={2} />
      <circle cx={46} cy={-150} r={3.5} fill="#fff" />
      <path d="M60,-148 L82,-142 L60,-138 Z" fill="#d9a441" />
      {[-12, 0, 12].map((d, i) => (
        <g key={i} transform={`translate(${36 + d * 0.6} -168) rotate(${d * 1.5})`}>
          <line x1={0} y1={0} x2={0} y2={-28} stroke="#2563b8" strokeWidth={1.6} />
          <circle cy={-30} r={4} fill="#1f6fb5" stroke="#d9a441" strokeWidth={1} />
        </g>
      ))}
      <path d="M-20,90 L-24,140 M10,92 L14,140" stroke="#8a5a12" strokeWidth={4} />
    </svg>
  );
};

// small vector icons (journey, RSVP)
const LineIcon: React.FC<{ kind: "laptop" | "scales" | "heart" | "envelope" | "pin" | "megaphone" | "chart"; cx: number; cy: number; size: number; at: number; color?: string }> = ({ kind, cx, cy, size, at, color = "#9a6a1a" }) => {
  const f = useCurrentFrame();
  const sp = useSp(at, 12, 140);
  const d = ease(f, at, at + 26, Easing.inOut(Easing.cubic));
  if (f < at) return null;
  const st = { fill: "none", stroke: color, strokeWidth: 3.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - d };
  const paths: Record<string, string[]> = {
    laptop: ["M-34,-24 H34 V16 H-34 Z", "M-46,16 H46 L40,26 H-40 Z", "M-22,-10 L-10,0 L-22,10 M-4,10 H14"],
    scales: ["M0,-38 V30", "M-26,30 H26", "M-40,-24 H40", "M-40,-24 L-52,6 H-28 Z", "M40,-24 L28,6 H52 Z", "M-12,-38 H12"],
    heart: ["M0,30 C-50,-4 -36,-44 0,-22 C36,-44 50,-4 0,30 Z"],
    envelope: ["M-44,-28 H44 V30 H-44 Z", "M-44,-28 L0,8 L44,-28"],
    pin: ["M0,40 C0,40 -30,6 -30,-12 A30,30 0 1 1 30,-12 C30,6 0,40 0,40 Z", "M0,-22 A10,10 0 1 1 -0.1,-22"],
    megaphone: ["M-30,-10 L10,-30 V30 L-30,10 Z", "M-30,-10 H-42 V10 H-30", "M18,-12 Q28,0 18,12"],
    chart: ["M-40,30 H40", "M-30,20 L-10,0 L6,10 L34,-24", "M22,-24 H34 V-12"],
  };
  return (
    <svg width={size} height={size} viewBox="-60 -60 120 120" style={{ position: "absolute", left: cx - size / 2, top: cy - size / 2, overflow: "visible", transform: `scale(${sp})` }}>
      <circle r={56} fill="rgba(255,248,232,0.9)" stroke="#d9b36a" strokeWidth={2} />
      <circle r={50} fill="none" stroke="#e9cf98" strokeWidth={1} />
      {paths[kind].map((p, i) => <path key={i} d={p} {...st} fill={kind === "heart" ? `rgba(200,60,90,${0.85 * d})` : "none"} stroke={kind === "heart" ? "#b8344f" : color} />)}
    </svg>
  );
};

// fireworks for night windows/skies
const Fireworks: React.FC<{ at: number; bursts: { x: number; y: number; t: number; r: number; c?: string }[]; period?: number }> = ({ at, bursts, period = 90 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {bursts.map((b, bi) => {
        const local = f - at - b.t;
        if (local < 0) return null;
        const k = (local % period) / 36;
        if (k > 1) return null;
        const e = 1 - (1 - k) ** 3;
        const fade = k < 0.65 ? 1 : 1 - (k - 0.65) / 0.35;
        const rays = 24;
        return (
          <g key={bi} opacity={fade}>
            <circle cx={b.x} cy={b.y} r={b.r * 0.5 * e} fill={b.c ?? "#ffd77a"} opacity={0.12} />
            {Array.from({ length: rays }).map((_, i) => {
              const a = (i / rays) * Math.PI * 2 + bi;
              const r1 = b.r * e;
              const r0 = Math.max(0, r1 - 46);
              const sag = 24 * k * k;
              return (
                <g key={i}>
                  <line x1={b.x + Math.cos(a) * r0} y1={b.y + Math.sin(a) * r0 + sag * 0.5} x2={b.x + Math.cos(a) * r1} y2={b.y + Math.sin(a) * r1 + sag} stroke={i % 3 === 0 ? "#fff3c4" : b.c ?? "#f2c255"} strokeWidth={2.6} strokeLinecap="round" />
                  <circle cx={b.x + Math.cos(a) * r1} cy={b.y + Math.sin(a) * r1 + sag} r={3.4} fill="#fffbe6" />
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
};

// a garland of fairy lights strung across the top of the frame
const FairyLights: React.FC<{ at: number; y: number; sag?: number }> = ({ at, y, sag = 120 }) => {
  const f = useCurrentFrame();
  const p = ease(f, at, at + 30);
  if (f < at) return null;
  const n = 34;
  const pt = (u: number) => [-60 + (W + 120) * u, y + sag * 4 * u * (1 - u)];
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <path d={`M${pt(0).join(",")} Q${W / 2},${y + sag * 2} ${pt(1).join(",")}`} fill="none" stroke="rgba(150,110,50,0.7)" strokeWidth={2} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      {Array.from({ length: n }).map((_, i) => {
        const u = (i + 0.5) / n;
        if (u > p) return null;
        const [x, yy] = pt(u);
        const chase = (Math.sin(f / 5 - i * 0.8) + 1) / 2;
        return (
          <g key={i}>
            <circle cx={x} cy={yy + 10} r={14 + 8 * chase} fill={i % 2 ? "rgba(255,200,90,0.35)" : "rgba(255,160,190,0.35)"} />
            <circle cx={x} cy={yy + 10} r={4} fill="#fff6d8" />
          </g>
        );
      })}
    </svg>
  );
};

// toran of mango leaves and marigolds
const Toran: React.FC<{ at: number; y: number; x0?: number; x1?: number }> = ({ at, y, x0 = 120, x1 = W - 120 }) => {
  const f = useCurrentFrame();
  const n = 22;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <path d={`M${x0},${y} Q${(x0 + x1) / 2},${y + 70} ${x1},${y}`} fill="none" stroke="#c97a1e" strokeWidth={6} strokeDasharray="1 10" strokeLinecap="round" opacity={ease(f, at, at + 10)} />
      {Array.from({ length: n }).map((_, i) => {
        const u = (i + 0.5) / n;
        const x = x0 + (x1 - x0) * u;
        const yy = y + 70 * 4 * u * (1 - u) * 0.5;
        const g = ease(f, at + i * 1.2, at + 14 + i * 1.2, Easing.out(Easing.back(2)));
        const sw = Math.sin((f + i * 8) / 18) * 6;
        return (
          <g key={i} transform={`translate(${x} ${yy}) rotate(${sw}) scale(${g})`}>
            <path d="M0,0 C12,20 10,50 0,70 C-10,50 -12,20 0,0Z" fill={i % 2 ? "#5f8f3e" : "#6fa14a"} stroke="#3f6a2a" strokeWidth={1} />
            <circle cy={-2} r={10} fill={i % 3 ? "#f59e1b" : "#f7c53a"} />
          </g>
        );
      })}
    </svg>
  );
};

// =====================================================================================
// Scenes
// =====================================================================================
// ---------- 01 Hero ----------
const Hero: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Scene dur={dur} cam={{ x: [0, 0], y: [-160, 20], z: [1.22, 1.0] }} focus={[960, 470]} enter={false}>
      <Layer depth={0.06}><DuskSky /></Layer>
      <Layer depth={0.16}><Hills y={700} color="#6a5590" seed="h1" amp={90} /></Layer>
      <Layer depth={0.28}><Hills y={735} color="#4b3b74" seed="h2" amp={50} /></Layer>
      <Layer depth={0.4}><LitSkyline waterY={760} /></Layer>
      <Layer depth={0.55}><Water y={760} /></Layer>
      <Layer depth={0.75}><Boat x={300} y={880} s={0.9} drift={0.5} seed={1} /><Boat x={1420} y={930} s={1.1} drift={-0.35} seed={2} /></Layer>
      <Layer depth={0.9}><FloatingDiyas y={940} n={10} /></Layer>
      <Layer depth={1}>
        <NavyPlaque at={24} cx={960} y={130} w={760} h={790}>
          <div style={{ position: "absolute", left: 380 - 70, top: 120 }}><MonoStamp at={44} size={140} /></div>
          <Caps text="#PRAHARSH" at={70} x={0} y={290} w={760} size={34} gold spacing={14} />
          <Script text="Harsh & Pragyi" at={92} x={0} y={350} w={760} size={100} tone="gold" dur={44} />
          <Rule at={140} cx={380} y={515} w={420} color="#d9a441" />
          <Caps text="WEDDING CELEBRATIONS" at={150} x={0} y={560} w={760} size={30} color={CREAM} spacing={9} />
          <Words text="Two Cities. One Love. A Lifetime Together." at={186} x={40} y={640} w={680} size={38} color="#f3dcae" stagger={4} />
          <Sparkles seed="hero" count={8} box={[60, 200, 640, 500]} size={16} />
        </NavyPlaque>
      </Layer>
      <Layer depth={1.4} blur>
        <FloralCorner corner="tl" at={6} seed="h-tl" scale={1.05} />
        <FloralCorner corner="tr" at={14} seed="h-tr" scale={1.05} />
        <FloralCorner corner="bl" at={22} seed="h-bl" scale={0.8} />
        <FloralCorner corner="br" at={30} seed="h-br" scale={0.8} />
      </Layer>
      <Layer depth={1.8}><Bokeh seed="hb" count={12} /></Layer>
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [0, 30], [1, 0], clamp), pointerEvents: "none" }} />
    </Scene>
  );
};

const MonoStamp: React.FC<{ at: number; size: number }> = ({ at, size }) => {
  const f = useCurrentFrame();
  const sp = useSp(at, 10, 120);
  if (f < at) return null;
  return (
    <div style={{ width: size, height: size, transform: `scale(${sp}) rotate(${(1 - sp) * -40}deg)`, position: "relative" }}>
      <div style={{ position: "absolute", left: "50%", top: "50%", width: size * 1.8, height: size * 1.8, transform: "translate(-50%,-50%)", background: "radial-gradient(circle, rgba(255,220,130,0.4) 0%, rgba(255,220,130,0) 60%)" }} />
      <div style={{ position: "relative" }}><Monogram size={size} at={at} /></div>
    </div>
  );
};

// ---------- 02 Interactive entry: carved doors open ----------
const Door: React.FC<{ side: "l" | "r"; open: number; w: number; h: number }> = ({ side, open, w, h }) => {
  const id = React.useId().replace(/:/g, "");
  const L = side === "l";
  return (
    <div style={{ position: "absolute", left: L ? 0 : w, top: 0, width: w, height: h, transformOrigin: L ? "0% 50%" : "100% 50%", transform: `perspective(2200px) rotateY(${(L ? -1 : 1) * open * 108}deg)`, backfaceVisibility: "hidden" }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", inset: 0 }}>
        <GoldDefs id={id} />
        <defs>
          <linearGradient id={`${id}w`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={L ? "#4a1d0e" : "#7a3a1a"} />
            <stop offset="0.5" stopColor="#8f4a22" />
            <stop offset="1" stopColor={L ? "#7a3a1a" : "#4a1d0e"} />
          </linearGradient>
        </defs>
        <rect width={w} height={h} fill={`url(#${id}w)`} />
        {Array.from({ length: 18 }).map((_, i) => <line key={i} x1={(i * w) / 18} y1={0} x2={(i * w) / 18 + 6} y2={h} stroke="#3a160a" strokeWidth={1} opacity={0.25} />)}
        <rect x={24} y={24} width={w - 48} height={h - 48} fill="none" stroke={`url(#${id}g)`} strokeWidth={5} />
        {[[50, 60, h * 0.36], [50, h * 0.36 + 90, h * 0.24], [50, h * 0.62 + 50, h * 0.3]].map(([px, py, ph], i) => (
          <g key={i}>
            <rect x={px} y={py} width={w - 100} height={ph} rx={10} fill="rgba(40,14,4,0.35)" stroke={`url(#${id}g)`} strokeWidth={2.5} />
            <rect x={px + 14} y={py + 14} width={w - 128} height={ph - 28} rx={6} fill="none" stroke="rgba(242,206,120,0.5)" strokeWidth={1.2} />
          </g>
        ))}
        {Array.from({ length: 7 }).flatMap((_, r) => [0, 1].map((c) => <circle key={`${r}${c}`} cx={c ? w - 36 : 36} cy={80 + r * ((h - 160) / 6)} r={7} fill={`url(#${id}g)`} />))}
        <circle cx={L ? w - 40 : 40} cy={h * 0.5} r={16} fill="none" stroke={`url(#${id}g)`} strokeWidth={5} />
      </svg>
      <div style={{ position: "absolute", left: w / 2 - 70, top: h * 0.16, opacity: 0.95 }}><Monogram size={140} /></div>
      <Sweep at={14} dur={36} blend="screen" />
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(${L ? 90 : 270}deg, rgba(0,0,0,0) 40%, rgba(0,0,0,${0.5 * open}))` }} />
    </div>
  );
};

const Entry: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const open = ease(f, 70, 140, Easing.inOut(Easing.cubic));
  const light = ease(f, 74, 150);
  const DW = 330, DH = 700, DX = 960 - DW, DY = 240;
  const tap = f >= 26 && f < 70;
  const tapK = ((f - 26) % 22) / 22;
  return (
    <Scene dur={dur} cam={{ x: [0, 0], y: [0, 30], z: [1.0, 1.32] }} focus={[960, 600]}>
      <Layer depth={0.1}><IvoryWall /></Layer>
      <Layer depth={0.3}><Colonnade y={330} n={9} opacity={0.4} /></Layer>
      <Layer depth={0.85}>
        {/* the doorway: warm light behind the doors */}
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <path d={arch(DX - 40, DY - 160, DW * 2 + 80, DH + 160)} fill="#2a1408" />
        </svg>
        <div style={{ position: "absolute", left: DX - 40, top: DY - 160, width: DW * 2 + 80, height: DH + 160, clipPath: `path('${arch(0, 0, DW * 2 + 80, DH + 160)}')`, overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 60%, #fffaf0 0%, #ffe3a0 30%, #f2a84a 65%, #8a3a12 100%)", opacity: light }} />
          <div style={{ position: "absolute", left: "50%", top: "60%", width: 1600, height: 1600, marginLeft: -800, marginTop: -800, opacity: light * 0.6, transform: `rotate(${f * 0.4}deg)`, background: "repeating-conic-gradient(from 0deg, rgba(255,255,255,0.5) 0deg 4deg, rgba(255,255,255,0) 4deg 14deg)" }} />
        </div>
        <div style={{ position: "absolute", left: DX, top: DY, width: DW * 2, height: DH }}>
          <Door side="l" open={open} w={DW} h={DH} />
          <Door side="r" open={open} w={DW} h={DH} />
        </div>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <path d={arch(DX - 40, DY - 160, DW * 2 + 80, DH + 160)} fill="none" stroke="#d9b36a" strokeWidth={10} />
          <path d={arch(DX - 62, DY - 182, DW * 2 + 124, DH + 182)} fill="none" stroke="#f3e3c0" strokeWidth={18} />
          <path d={arch(DX - 62, DY - 182, DW * 2 + 124, DH + 182)} fill="none" stroke="#fff" strokeWidth={10} strokeDasharray="0.1 20" strokeLinecap="round" />
        </svg>
        {tap && (
          <div style={{ position: "absolute", left: 960 - 60, top: 560 - 60, width: 120, height: 120 }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: "3px solid #ffe9b0", transform: `scale(${0.4 + tapK})`, opacity: 1 - tapK }} />
            <div style={{ position: "absolute", inset: 40, borderRadius: "50%", background: "rgba(255,240,200,0.9)", boxShadow: "0 0 20px #ffd77a" }} />
          </div>
        )}
        <Lantern at={6} x={DX - 170} len={180} size={80} />
        <Lantern at={12} x={DX + DW * 2 + 170} len={180} size={80} dir={-1} />
      </Layer>
      <Layer depth={1}>
        <Words text="You are cordially invited" at={8} x={0} y={110} w={W} size={48} color={MAROON} stagger={4} />
        <div style={{ opacity: interpolate(f, [60, 80], [1, 0], clamp) }}>
          <Caps text="OPEN THE DOORS" at={30} x={0} y={980} w={W} size={26} color="#8a5a2a" spacing={10} />
        </div>
      </Layer>
      <Layer depth={1.4} blur>
        <FloralCorner corner="tl" at={0} seed="e-tl" scale={0.9} />
        <FloralCorner corner="tr" at={4} seed="e-tr" scale={0.9} />
        <FloralCorner corner="bl" at={8} seed="e-bl" scale={0.75} />
        <FloralCorner corner="br" at={12} seed="e-br" scale={0.75} />
      </Layer>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 55%, #fffaf0, rgba(255,240,200,0.8) 40%, rgba(255,230,180,0))", opacity: interpolate(f, [150, dur + 6, dur + T], [0, 0.9, 0], clamp), pointerEvents: "none" }} />
    </Scene>
  );
};

// ---------- 03 Divine blessings ----------
const Blessings: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Scene dur={dur} cam={{ x: [0, 0], y: [30, -20], z: [1.0, 1.07] }} focus={[960, 520]}>
      <Layer depth={0.1}><IvoryWall glow="#fff6e0" /></Layer>
      <Layer depth={0.3}><Colonnade y={300} n={7} opacity={0.35} /></Layer>
      <Layer depth={0.9}>
        <Lantern at={4} x={420} len={150} size={86} />
        <Lantern at={10} x={W - 420} len={150} size={86} dir={-1} />
        <Lantern at={16} x={250} len={60} size={64} />
        <Lantern at={20} x={W - 250} len={60} size={64} dir={-1} />
      </Layer>
      <Layer depth={1}>
        <Script text="Om Ganeshaaye Namah" at={22} x={0} y={210} w={W} size={104} dur={40} />
        <Script text="Om Chitrguptaye Namah" at={62} x={0} y={345} w={W} size={104} dur={40} />
        <Rule at={98} cx={960} y={505} w={460} />
        <LotusDiya cx={960} cy={900} s={0.9} at={40} />
        <Sparkles seed="bl" count={10} box={[600, 520, 720, 300]} size={16} />
      </Layer>
      <Layer depth={1.15} blur><JharokhaFrame at={0} /></Layer>
      <Layer depth={1.5} blur>
        <FloralCorner corner="tl" at={2} seed="b-tl" scale={0.85} />
        <FloralCorner corner="tr" at={6} seed="b-tr" scale={0.85} />
        <FloralCorner corner="bl" at={10} seed="b-bl" scale={0.85} />
        <FloralCorner corner="br" at={14} seed="b-br" scale={0.85} />
      </Layer>
      <Layer depth={1.9}><Bokeh seed="blk" count={10} /></Layer>
    </Scene>
  );
};

// ---------- 04 Our journey ----------
const Journey: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const coupleSp = useSp(20, 18, 60);
  const heartPath = ease(f, 120, 170, Easing.inOut(Easing.cubic));
  return (
    <Scene dur={dur} cam={{ x: [60, -60], y: [0, 0], z: [1.0, 1.06] }} focus={[640, 560]}>
      <Layer depth={0.1}><IvoryWall /></Layer>
      <Layer depth={0.3}><Colonnade y={280} n={8} opacity={0.35} /></Layer>
      <Layer depth={0.4}>
        <div style={{ position: "absolute", left: -200, top: -100, width: 1300, height: H + 200, background: "linear-gradient(180deg,#5a5aa0 0%,#b07aa8 40%,#f2a483 70%,#fbd7a0 100%)", WebkitMaskImage: "linear-gradient(90deg, black 70%, transparent 100%)", maskImage: "linear-gradient(90deg, black 70%, transparent 100%)" }}>
          <svg width={1300} height={H + 200} style={{ position: "absolute", inset: 0 }}>
            <circle cx={720} cy={640} r={150} fill="#ffe7b8" opacity={0.7} />
            <g opacity={0.55}><PaintedPalace x={360} by={860} s={1.0} st={{ ...LIT_PALACE, wall: "#9a7aa8", dome: "#a888b4", shade: "#7a5a8a", win: "#ffd890" }} /></g>
            <rect x={0} y={860} width={1300} height={340} fill="#e9c7a0" opacity={0.85} />
          </svg>
        </div>
      </Layer>
      <Layer depth={0.8}>
        <Img src={el("couple_walk")} style={{ position: "absolute", left: 180, top: 300 + (1 - coupleSp) * 140, width: 620, height: 671, opacity: coupleSp, transform: "scaleX(-1)", filter: "drop-shadow(0 20px 24px rgba(40,10,30,0.4))" }} />
      </Layer>
      <Layer depth={1}>
        <Script text="Our Journey" at={30} x={960} y={190} w={820} size={128} dur={34} />
        <Rule at={64} cx={1330} y={375} w={420} />
        <LineIcon kind="laptop" cx={1080} cy={540} size={150} at={78} />
        <Words text="Engineer" at={92} x={930} y={632} w={300} size={42} weight={700} color={INK} />
        <Words text="to" at={98} x={930} y={682} w={300} size={32} color="#8a5a2a" />
        <Words text="Digital Marketer" at={104} x={890} y={722} w={380} size={42} weight={700} color={INK} />
        <LineIcon kind="scales" cx={1580} cy={540} size={150} at={96} />
        <Words text="Lawyer" at={110} x={1430} y={632} w={300} size={42} weight={700} color={INK} />
        <Words text="to" at={116} x={1430} y={682} w={300} size={32} color="#8a5a2a" />
        <Words text="Stock Trader" at={122} x={1390} y={722} w={380} size={42} weight={700} color={INK} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <path d="M1160,540 Q1330,440 1500,540" fill="none" stroke="#b8862b" strokeWidth={3} strokeDasharray="2 12" strokeLinecap="round" opacity={heartPath} />
        </svg>
        <LineIcon kind="heart" cx={1330} cy={490} size={96} at={134} />
        <Words text="Two paths, one destination." at={170} x={900} y={850} w={860} size={44} color={MAROON} stagger={4} />
      </Layer>
      <Layer depth={1.15} blur><JharokhaFrame at={0} /></Layer>
      <Layer depth={1.5} blur>
        <FloralCorner corner="tl" at={4} seed="j-tl" scale={0.8} />
        <FloralCorner corner="br" at={10} seed="j-br" scale={0.85} />
        <FloralCorner corner="bl" at={14} seed="j-bl" scale={0.6} />
      </Layer>
      <Layer depth={1.9}><Bokeh seed="jb" count={10} /></Layer>
    </Scene>
  );
};

// ---------- 05 Meet the families ----------
const Niche: React.FC<{ at: number; cx: number; title: string; sub: string }> = ({ at, cx, title, sub }) => {
  const f = useCurrentFrame();
  const id = React.useId().replace(/:/g, "");
  const sp = useSp(at, 15, 90);
  const draw = ease(f, at, at + 30, Easing.inOut(Easing.cubic));
  const w = 560, h = 700;
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: cx - w / 2, top: 230, width: w, height: h, opacity: interpolate(sp, [0, 0.3], [0, 1], clamp), transform: `translateY(${(1 - sp) * 80}px)` }}>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible", filter: "drop-shadow(0 20px 30px rgba(90,50,20,0.3))" }}>
        <GoldDefs id={id} />
        <defs>
          <radialGradient id={`${id}n`} cx="50%" cy="40%" r="70%"><stop offset="0" stopColor="#fff8ea" /><stop offset="1" stopColor="#ead3a8" /></radialGradient>
        </defs>
        <path d={arch(-22, -22, w + 44, h + 22)} fill="#f3e3c0" />
        <path d={arch(-22, -22, w + 44, h + 22)} fill="none" stroke="#fff" strokeWidth={10} strokeDasharray="0.1 18" strokeLinecap="round" />
        <path d={arch(0, 0, w, h)} fill={`url(#${id}n)`} />
        <path d={arch(0, 0, w, h)} fill="none" stroke={`url(#${id}g)`} strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
        <path d={arch(18, 22, w - 36, h - 22)} fill="none" stroke="#d9b36a" strokeWidth={1.5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
        <g transform={`translate(${w / 2} 250) scale(${draw})`}>
          <path d="M0,-30 C14,-14 14,6 0,22 C-14,6 -14,-14 0,-30Z" fill={`url(#${id}g)`} />
          <path d="M-8,14 C-34,8 -44,-14 -40,-26 C-26,-18 -14,-4 -8,14Z M8,14 C34,8 44,-14 40,-26 C26,-18 14,-4 8,14Z" fill={`url(#${id}g)`} opacity={0.75} />
          <path d="M-90,18 H-50 M50,18 H90" stroke={`url(#${id}g)`} strokeWidth={2} />
          <circle cx={-96} cy={18} r={4} fill={`url(#${id}g)`} /><circle cx={96} cy={18} r={4} fill={`url(#${id}g)`} />
        </g>
      </svg>
      <Script text={title} at={at + 22} x={0} y={300} w={w} size={76} dur={30} />
      <Words text={sub} at={at + 50} x={0} y={420} w={w} size={44} color={INK} weight={600} />
      <Rule at={at + 60} cx={w / 2} y={500} w={240} />
    </div>
  );
};
const Families: React.FC<{ dur: number }> = ({ dur }) => (
  <Scene dur={dur} cam={{ x: [-40, 40], y: [0, 0], z: [1.0, 1.06] }}>
    <Layer depth={0.1}><IvoryWall /></Layer>
    <Layer depth={0.3}><Colonnade y={320} n={8} opacity={0.35} /></Layer>
    <Layer depth={0.75}>
      <Lantern at={4} x={420} len={120} size={70} />
      <Lantern at={10} x={W - 420} len={120} size={70} dir={-1} />
      <Lantern at={16} x={960} len={60} size={60} />
    </Layer>
    <Layer depth={1}>
      <Caps text="MEET THE FAMILIES" at={4} x={0} y={120} w={W} size={34} spacing={12} />
      <Niche at={14} cx={640} title="Pragyi's Family" sub="(Shrivastava)" />
      <Niche at={30} cx={1280} title="Harsh's Family" sub="(Srivastava)" />
    </Layer>
    <Layer depth={1.2}>
      <Peacock x={190} y={960} s={0.62} at={40} />
    </Layer>
    <Layer depth={1.5} blur>
      <FloralCorner corner="tl" at={0} seed="f-tl" scale={0.75} />
      <FloralCorner corner="tr" at={6} seed="f-tr" scale={0.75} />
    </Layer>
    <Layer depth={1.9}><Bokeh seed="fb" count={10} /></Layer>
  </Scene>
);

// ---------- 06 Two cities ----------
const Cities: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { cx } = useCamLocal(dur, [-50, 50]);
  const seam = ease(f, 6, 40, Easing.inOut(Easing.cubic));
  const travel = ease(f, 150, 230, Easing.inOut(Easing.sin));
  const half = (side: "l" | "r") => (
    <div style={{ position: "absolute", left: side === "l" ? 0 : W / 2, top: 0, width: W / 2, height: H, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -60, background: side === "l" ? "radial-gradient(ellipse at 50% 40%, #24407e, #0c1a42 70%)" : "radial-gradient(ellipse at 50% 40%, #3a2a6e, #121a46 70%)", transform: `translateX(${(side === "l" ? -1 : 1) * cx * 0.2}px)` }} />
            <div style={{ position: "absolute", left: 0, top: 0, width: W / 2, height: H, transform: `translateX(${(side === "l" ? 1 : -1) * cx * 0.6}px) scale(${1 + f / 3000})` }}>
        <div style={{ position: "absolute", left: (W / 2 - 1080) / 2, top: 0, width: 1080 }}>
          {side === "l" ? <BhopalPainting w={1080} h={H} /> : <PrayagrajPainting w={1080} h={H} />}
        </div>
      </div>
    </div>
  );
  return (
    <Scene dur={dur} cam={{ x: [-50, 50], y: [0, 0], z: [1.0, 1.05] }}>
      <Layer depth={0.3}>
        <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${50 + 50 * (1 - seam)}% 0 0)` }}>{half("l")}</div>
        <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 0 0 ${50 + 50 * (1 - seam)}%)` }}>{half("r")}</div>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <linearGradient id="seam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff6cf" /><stop offset="0.5" stopColor="#e2b04a" /><stop offset="1" stopColor="#fff6cf" /></linearGradient>
          </defs>
          <path d={`M${W / 2 + 60},0 L${W / 2 - 60},${H}`} stroke="url(#seam)" strokeWidth={8} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - seam} />
        </svg>
      </Layer>
      <Layer depth={0.9}>
        <div style={{ position: "absolute", left: 960 - 420, top: 40, width: 840, height: 90, borderRadius: 45, background: "rgba(8,16,44,0.85)", border: "2px solid rgba(226,184,90,0.8)", opacity: ease(f, 6, 20) }} />
        <Caps text="TWO CITIES · OUR ROOTS" at={10} x={0} y={64} w={W} size={34} gold spacing={12} />
        <OvalLabel text="Bhopal" sub="The Lake City" at={60} cx={480} y={880} />
        <OvalLabel text="Prayagraj" sub="The Sangam City" at={76} cx={1440} y={880} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <path id="cityroute" d="M560,860 C800,700 1120,700 1360,860" fill="none" stroke="#f3d277" strokeWidth={3} strokeDasharray="3 12" strokeLinecap="round" opacity={ease(f, 140, 160)} />
        </svg>
        {f > 150 && (() => {
          const u = travel;
          const x = (1 - u) ** 3 * 560 + 3 * (1 - u) ** 2 * u * 800 + 3 * (1 - u) * u * u * 1120 + u ** 3 * 1360;
          const y = (1 - u) ** 3 * 860 + 3 * (1 - u) ** 2 * u * 700 + 3 * (1 - u) * u * u * 700 + u ** 3 * 860;
          return <LineIcon kind="heart" cx={x} cy={y - 30} size={80} at={150} />;
        })()}
      </Layer>
      <Layer depth={1.4} blur>
        <FloralCorner corner="tl" at={4} seed="ci-tl" scale={0.7} />
        <FloralCorner corner="tr" at={10} seed="ci-br" scale={0.6} />
      </Layer>
      <Layer depth={1.9}><Bokeh seed="cb" count={12} warm /></Layer>
    </Scene>
  );
};
const useCamLocal = (dur: number, x: [number, number]) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, dur + T], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  return { cx: lerp(x[0], x[1], p) };
};

// ---------- 07 Celebrations by numbers ----------
const StatCard: React.FC<{ at: number; cx: number; n: number; label: string; icon: "diya" | "dhol" | "elephant" }> = ({ at, cx, n, label, icon }) => {
  const f = useCurrentFrame();
  const id = React.useId().replace(/:/g, "");
  const sp = useSp(at, 12, 100);
  const cnt = Math.round(interpolate(f, [at + 20, at + 50], [0, n], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const w = 400, h = 520;
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: cx - w / 2, top: 400, width: w, height: h, transform: `translateY(${(1 - sp) * 260}px) rotate(${(1 - sp) * 6}deg)`, opacity: Math.min(1, sp * 2) }}>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible", filter: "drop-shadow(0 22px 26px rgba(90,40,20,0.3))" }}>
        <GoldDefs id={id} />
        <path d={arch(0, 0, w, h)} fill="#fff8ea" />
        <path d={arch(0, 0, w, h)} fill="none" stroke={`url(#${id}g)`} strokeWidth={5} />
        <path d={arch(14, 18, w - 28, h - 18)} fill="none" stroke="#e0c08a" strokeWidth={1.5} />
      </svg>
      {icon === "diya" ? <DiyaIcon x={w / 2} y={260} s={0.85} at={at + 10} /> : icon === "dhol" ? <DholIcon x={w / 2} y={262} s={0.8} at={at + 10} /> : <Elephant x={w / 2} y={264} s={0.72} at={at + 10} />}
      <div style={{ position: "absolute", top: 280, width: w, textAlign: "center", fontFamily: CORM_R, fontWeight: 700, fontSize: 120, color: MAROON, lineHeight: 1 }}>{cnt}</div>
      <div style={{ position: "absolute", top: 410, width: w, textAlign: "center" }}><Words text={label} at={at + 40} x={20} y={0} w={w - 40} size={42} weight={700} color={INK} /></div>
    </div>
  );
};
const Numbers: React.FC<{ dur: number }> = ({ dur }) => (
  <Scene dur={dur} cam={{ x: [0, 0], y: [-30, 20], z: [1.0, 1.06] }}>
    <Layer depth={0.1}><IvoryWall /></Layer>
    <Layer depth={0.3}><Colonnade y={300} n={7} opacity={0.3} /></Layer>
    <Layer depth={1}>
      <Script text="India 7 – 9" at={6} x={0} y={70} w={W} size={140} dur={30} />
      <Words text="A Journey Through Our Celebrations" at={40} x={0} y={265} w={W} size={46} color={INK} stagger={3} />
      <StatCard at={60} cx={960 - 470} n={7} label="Rituals" icon="diya" />
      <StatCard at={80} cx={960} n={8} label="Ceremonies" icon="dhol" />
      <StatCard at={100} cx={960 + 470} n={9} label="Reasons to Celebrate" icon="elephant" />
    </Layer>
    <Layer depth={1.15} blur><JharokhaFrame at={0} open={[110, 30, 1700, 1140]} /></Layer>
    <Layer depth={1.5} blur>
      <FloralCorner corner="tl" at={2} seed="n-tl" scale={0.7} />
      <FloralCorner corner="tr" at={6} seed="n-tr" scale={0.7} />
      <FloralCorner corner="bl" at={10} seed="n-bl" scale={0.6} />
      <FloralCorner corner="br" at={14} seed="n-br" scale={0.6} />
    </Layer>
    <Layer depth={1.9}><Petals count={12} seed="np" /></Layer>
  </Scene>
);

// ---------- 08 Itinerary ----------
const STOPS = [
  { d: "15 Jan", c: "Bhopal", s: "Rituals & Mehendi" },
  { d: "17 Jan", c: "Prayagraj", s: "Mandap & Sangeet" },
  { d: "18 Jan", c: "Wedding Day", s: "Prayagraj" },
  { d: "23 Jan", c: "Bhopal", s: "Reception" },
];
const Itinerary: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const line = ease(f, 40, 150, Easing.inOut(Easing.cubic));
  const X0 = 300, X1 = 1620, Y = 470;
  return (
    <Scene dur={dur} cam={{ x: [-80, 80], y: [0, 0], z: [1.02, 1.07] }}>
      <Layer depth={0.1}><IvoryWall /></Layer>
      <Layer depth={0.25}>
        <div style={{ position: "absolute", left: 960 - 540, top: 520, width: 1080, opacity: 0.28 }}><PalaceScene at={0} top={0} width={1000} /></div>
      </Layer>
      <Layer depth={1}>
        <Script text="Celebration Itinerary" at={6} x={0} y={110} w={W} size={120} dur={40} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <line x1={X0} y1={Y} x2={X0 + (X1 - X0) * line} y2={Y} stroke="#9a6a1a" strokeWidth={4} strokeLinecap="round" />
          <circle cx={X0 + (X1 - X0) * line} cy={Y} r={10} fill="#fff6cf" opacity={line < 1 ? 1 : 0} style={{ filter: "drop-shadow(0 0 10px #f6c95a)" }} />
        </svg>
        {STOPS.map((s, i) => {
          const x = X0 + ((X1 - X0) * i) / 3;
          const at = 40 + Math.round(((i / 3) * 110)) ;
          return (
            <React.Fragment key={i}>
              <Pin at={at} x={x} y={Y} />
              <Hanger at={at + 6} x={x} y={Y + 30} d={s.d} c={s.c} s={s.s} big={i === 2} />
            </React.Fragment>
          );
        })}
      </Layer>
      <Layer depth={1.5} blur>
        <FloralCorner corner="bl" at={6} seed="i-bl" scale={0.7} />
        <FloralCorner corner="tr" at={2} seed="i-tr" scale={0.7} />
        <FloralCorner corner="br" at={12} seed="i-br" scale={0.6} />
      </Layer>
      <Layer depth={1.9}><Bokeh seed="ib" count={10} /></Layer>
    </Scene>
  );
};
const Pin: React.FC<{ at: number; x: number; y: number }> = ({ at, x, y }) => {
  const f = useCurrentFrame();
  const sp = useSp(at, 9, 160);
  if (f < at) return null;
  const ring = ((((f - at) % 40) + 40) % 40) / 40;
  return (
    <svg width={80} height={80} viewBox="-40 -40 80 80" style={{ position: "absolute", left: x - 40, top: y - 40, overflow: "visible" }}>
      <circle r={16 + ring * 24} fill="none" stroke="#d9a441" strokeWidth={2} opacity={1 - ring} />
      <circle r={16 * sp} fill="#fff8ea" stroke="#9a6a1a" strokeWidth={4} />
      <circle r={6 * sp} fill={MAROON} />
    </svg>
  );
};
const Hanger: React.FC<{ at: number; x: number; y: number; d: string; c: string; s: string; big?: boolean }> = ({ at, x, y, d, c, s, big }) => {
  const f = useCurrentFrame();
  const sp = useSp(at, 8, 90);
  if (f < at) return null;
  const sw = Math.sin((f - at) / 12) * 6 * Math.exp(-(f - at) / 50);
  const w = 270;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, transformOrigin: "50% 0%", transform: `rotate(${sw}deg) scaleY(${sp})` }}>
      <div style={{ margin: "0 auto", width: 2, height: 50, background: "#9a6a1a" }} />
      <div style={{
        position: "relative", overflow: "hidden", borderRadius: 18, padding: "18px 10px 20px", textAlign: "center",
        background: big ? "linear-gradient(180deg,#a8303f,#6a1424)" : "linear-gradient(180deg,#8f2638,#5e1220)", border: "2.5px solid #e2b85a",
        boxShadow: "0 16px 30px rgba(80,20,20,0.35), inset 0 0 0 5px rgba(0,0,0,0.1), inset 0 0 0 6.5px rgba(242,206,120,0.55)",
      }}>
        <div style={{ fontFamily: CORM_R, fontWeight: 700, fontSize: 56, color: "#fff3dc", lineHeight: 1 }}>{d}</div>
        <div style={{ width: 120, height: 1.5, background: "#e2b85a", margin: "10px auto" }} />
        <div style={{ fontFamily: CORM_R, fontWeight: 700, fontSize: 38, color: "#ffe3a8", lineHeight: 1.1 }}>{c}</div>
        <div style={{ fontFamily: CORM, fontWeight: 600, fontSize: 28, color: "#f3d9c0", lineHeight: 1.2, marginTop: 4 }}>{s}</div>
        <Sweep at={at + 20} dur={24} blend="screen" />
      </div>
    </div>
  );
};

// ---------- 09–18 Event scenes (storyboard layout: illustration left on the ivory set, text right) ----------
type Ev = {
  day: string; sup: string; month: string; title: string; title2?: string; time: string; note?: string; venue?: string;
  art: (at: number) => React.ReactNode; glow: string; accent?: "lights" | "haldi" | "night";
};
const AX = 600; // art centre x
const AY = 960; // art baseline
const EVENTS: Ev[] = [
  { day: "15", sup: "th", month: "January 2027", title: "Mata Poojan", time: "10:00 AM onwards", glow: "rgba(255,200,90,0.45)", art: (at) => <Kalash x={AX} y={AY} s={1.55} at={at} /> },
  { day: "15", sup: "th", month: "January 2027", title: "Sundar Kaand", time: "5:30 PM onwards", glow: "rgba(255,190,110,0.5)", art: (at) => <RamBook x={AX} y={AY - 40} s={1.4} at={at} /> },
  { day: "15", sup: "th", month: "January 2027", title: "Mehendi", title2: "Ceremony", time: "6:30 PM onwards", glow: "rgba(140,190,100,0.45)", art: (at) => <MehendiHands x={AX} y={AY} s={1.55} at={at} /> },
  { day: "17", sup: "th", month: "January 2027", title: "Mandap", title2: "Ceremony", time: "11:00 AM onwards", glow: "rgba(245,160,190,0.45)", art: (at) => <Mandap x={AX} y={AY + 10} s={1.35} at={at} /> },
  { day: "17", sup: "th", month: "January 2027", title: "God Bharai &", title2: "Phaldan", time: "4:00 PM onwards", glow: "rgba(255,190,110,0.45)", art: (at) => <FruitThali x={AX} y={AY - 20} s={1.4} at={at} /> },
  { day: "17", sup: "th", month: "January 2027", title: "Engagement &", title2: "Sangeet", time: "5:00 PM onwards", note: "Followed by Dinner", glow: "rgba(150,90,200,0.5)", accent: "lights", art: (at) => <RingBox x={AX} y={AY - 30} s={1.45} at={at} /> },
  { day: "18", sup: "th", month: "January 2027", title: "Haldi", title2: "Carnival", time: "11:00 AM onwards", glow: "rgba(255,210,60,0.55)", accent: "haldi", art: (at) => <HaldiBowl x={AX} y={AY - 30} s={1.4} at={at} /> },
  { day: "18", sup: "th", month: "January 2027", title: "Baraat", title2: "Swagat", time: "8:00 PM onwards", note: "Followed by Dinner", glow: "rgba(255,190,110,0.45)", art: (at) => <Horse x={AX} y={AY + 20} s={1.3} at={at} /> },
  { day: "18", sup: "th", month: "January 2027", title: "Panigrahan", title2: "Ceremony", time: "11:00 PM onwards", glow: "rgba(255,120,60,0.45)", art: (at) => <Havan x={AX} y={AY + 30} s={1.45} at={at} /> },
  { day: "23", sup: "rd", month: "January 2027", title: "Wedding", title2: "Reception", time: "8:00 PM onwards", venue: "Hotel SapphireBlue, Bhopal", glow: "rgba(255,200,120,0.3)", accent: "night", art: (at) => <ReceptionPalace x={AX} y={AY - 10} s={1.25} at={at} /> },
];

const NightWall: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 35% 40%, #24407e 0%, #13235a 45%, #070f2c 100%)" }}>
    <StarField seed="nw" w={W} h={H} n={110} />
    <div style={{ position: "absolute", left: 1500, top: 110, width: 80, height: 80, borderRadius: "50%", background: "radial-gradient(circle at 40% 40%, #fffaf0, #f7e7c4 60%, #e8cf9c)", boxShadow: "0 0 60px 20px rgba(255,240,210,0.3)" }} />
  </AbsoluteFill>
);

const EventScene: React.FC<{ dur: number; ev: Ev; idx: number }> = ({ dur, ev, idx }) => {
  const f = useCurrentFrame();
  const dir = idx % 2 ? -1 : 1;
  const night = ev.accent === "night";
  const TX = 900;
  const TW = 880;
  const tc = TX + TW / 2;
  const ink = night ? "#f3dcae" : INK;
  const titleTone = night ? "gold" : "maroon";
  const size = ev.title.length > 11 ? 120 : 136;
  const y0 = ev.title2 ? 310 : 390;
  return (
    <Scene dur={dur} cam={{ x: [60 * dir, -60 * dir], y: [10, -10], z: [1.0, 1.07] }} focus={[AX, 640]}>
      <Layer depth={0.1}>{night ? <NightWall /> : <IvoryWall glow={ev.accent === "haldi" ? "#fff3c2" : ev.accent === "lights" ? "#f4e2f4" : "#fff2dc"} />}</Layer>
      <Layer depth={0.3}>{!night && <Colonnade y={300} n={8} opacity={0.32} />}</Layer>
      <Layer depth={0.55}>
        <div style={{ position: "absolute", left: AX - 520, top: 260, width: 1040, height: 820, borderRadius: "50%", background: `radial-gradient(ellipse, ${ev.glow} 0%, rgba(255,255,255,0) 65%)`, transform: `scale(${1 + 0.04 * Math.sin(f / 14)})` }} />
      </Layer>
      {ev.accent === "lights" && <Layer depth={1.05}><FairyLights at={6} y={40} sag={90} /><FairyLights at={14} y={110} sag={70} /></Layer>}
      <Layer depth={0.85}>{ev.art(8)}</Layer>
      <Layer depth={1}>
        <DateLine day={ev.day} sup={ev.sup} rest={ev.month} at={14} cx={tc} y={y0 - 90} size={58} color={ink} />
        <Rule at={22} cx={tc} y={y0 - 10} w={380} color={night ? "#d9a441" : "#b8862b"} />
        <Script text={ev.title} at={28} x={TX} y={y0 + 20} w={TW} size={size} dur={30} tone={titleTone} />
        {ev.title2 && <Script text={ev.title2} at={50} x={TX} y={y0 + 175} w={TW} size={size} dur={26} tone={titleTone} />}
        <Words text={ev.time} at={ev.title2 ? 72 : 60} x={TX} y={ev.title2 ? y0 + 365 : y0 + 200} w={TW} size={54} color={ink} font={CORM_R} weight={600} />
        {ev.note && <Words text={`(${ev.note})`} at={84} x={TX} y={y0 + 440} w={TW} size={38} color={night ? "#e8cfa0" : "#7a4a2a"} />}
        {ev.venue && <Words text={ev.venue} at={84} x={TX} y={y0 + 445} w={TW} size={46} color={night ? "#f6e27a" : INK} weight={700} />}
      </Layer>
      <Layer depth={1.15} blur><JharokhaFrame at={0} /></Layer>
      <Layer depth={1.5} blur>
        <FloralCorner corner="tl" at={4} seed={`e${idx}a`} scale={0.8} />
        <FloralCorner corner="br" at={10} seed={`e${idx}b`} scale={0.75} />
        <FloralCorner corner="tr" at={14} seed={`e${idx}c`} scale={0.55} />
      </Layer>
      <Layer depth={1.9}>
        {ev.accent === "haldi" ? <Petals count={22} seed={`hp${idx}`} colors={["#f7c53a", "#f59e1b", "#ffd76a", "#ffe9a0", "#f6a6bf"]} /> : <Bokeh seed={`eb${idx}`} count={9} />}
      </Layer>
    </Scene>
  );
};

const VenueLine: React.FC<{ at: number; cx: number; y: number; text: string }> = ({ at, cx, y, text }) => {
  const f = useCurrentFrame();
  const sp = useSp(at, 14, 120);
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: cx - 500, top: y, width: 1000, display: "flex", justifyContent: "center", alignItems: "center", gap: 14, opacity: sp, transform: `translateY(${(1 - sp) * 20}px)` }}>
      <svg width={30} height={38} viewBox="0 0 60 76" style={{ transform: `translateY(${(1 - sp) * -30}px)` }}>
        <path d="M30,74 C30,74 4,44 4,28 A26,26 0 1 1 56,28 C56,44 30,74 30,74Z" fill={MAROON} />
        <circle cx={30} cy={28} r={10} fill="#f3d277" />
      </svg>
      <span style={{ fontFamily: CORM, fontWeight: 700, fontSize: 40, color: INK }}>{text}</span>
    </div>
  );
};

// ---------- 19 RSVP & directions ----------
const RsvpCard: React.FC<{ at: number; cx: number; kind: "rsvp" | "map" }> = ({ at, cx, kind }) => {
  const f = useCurrentFrame();
  const id = React.useId().replace(/:/g, "");
  const sp = useSp(at, 13, 100);
  const w = 560, h = 680;
  const flap = ease(f, at + 30, at + 50, Easing.inOut(Easing.cubic));
  const letter = ease(f, at + 46, at + 70, Easing.out(Easing.back(1.4)));
  const route = ease(f, at + 30, at + 80, Easing.inOut(Easing.cubic));
  const nudge = Math.max(0, Math.sin((f - at) / 6)) * 8;
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: cx - w / 2, top: 250, width: w, height: h, transform: `translateY(${(1 - sp) * 200}px)`, opacity: Math.min(1, sp * 2) }}>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible", filter: "drop-shadow(0 22px 28px rgba(90,40,20,0.3))" }}>
        <GoldDefs id={id} />
        <path d={arch(0, 0, w, h)} fill="#fff8ea" />
        <path d={arch(0, 0, w, h)} fill="none" stroke={`url(#${id}g)`} strokeWidth={5} />
        <path d={arch(16, 20, w - 32, h - 20)} fill="none" stroke="#e0c08a" strokeWidth={1.5} />
        {kind === "rsvp" ? (
          <g transform={`translate(${w / 2} 280)`}>
            {flap >= 0.5 && <path d={`M-130,-40 L0,${-40 + 90 * (1 - 2 * flap)} L130,-40 Z`} fill="#a8303f" stroke="#e2b85a" strokeWidth={3} />}
            <g transform={`translate(0 ${-letter * 90})`}>
              <rect x={-110} y={-70} width={220} height={130} rx={6} fill="#fffdf6" stroke="#d9b36a" strokeWidth={2} />
              <text x={0} y={-22} textAnchor="middle" fontFamily={VIBES} fontSize={36} fill={MAROON}>Harsh & Pragyi</text>
              <line x1={-60} y1={4} x2={60} y2={4} stroke="#d9b36a" strokeWidth={2} />
              <line x1={-50} y1={22} x2={50} y2={22} stroke="#d9b36a" strokeWidth={2} />
            </g>
            <rect x={-130} y={-40} width={260} height={150} rx={8} fill="#8f2638" stroke="#e2b85a" strokeWidth={3} />
            <path d="M-130,110 L0,30 L130,110" fill="none" stroke="#e2b85a" strokeWidth={2} />
            {flap < 0.5 && <path d={`M-130,-40 L0,${-40 + 90 * (1 - 2 * flap)} L130,-40 Z`} fill="#a8303f" stroke="#e2b85a" strokeWidth={3} />}
            <circle cx={0} cy={50 - 8} r={18} fill="#c9963a" opacity={1 - Math.min(1, flap * 3)} />
          </g>
        ) : (
          <g transform={`translate(${w / 2} 280)`}>
            <rect x={-170} y={-110} width={340} height={220} rx={14} fill="#f1e2c2" stroke="#d9b36a" strokeWidth={2} />
            {[-60, 0, 60].map((y) => <path key={y} d={`M-170,${y} Q-60,${y - 20} 40,${y + 10} T170,${y}`} stroke="#e4cfa4" strokeWidth={6} fill="none" />)}
            <path d="M-110,50 C-40,-60 40,80 110,-40" stroke={MAROON} strokeWidth={4} strokeDasharray="0.02 0.025" fill="none" pathLength={1} opacity={route} />
            <circle cx={-110} cy={50} r={10} fill={MAROON} />
            <circle cx={110} cy={-40} r={10} fill={MAROON} opacity={route} />
            <g transform={`translate(110 ${-40 - 40 - (1 - ease(f, at + 70, at + 84, Easing.out(Easing.bounce))) * 120})`} opacity={f > at + 70 ? 1 : 0}>
              <path d="M0,40 C0,40 -26,10 -26,-6 A26,26 0 1 1 26,-6 C26,10 0,40 0,40 Z" fill="#c9963a" stroke="#8a5a12" strokeWidth={2} />
              <circle cy={-6} r={9} fill="#fff8ea" />
            </g>
          </g>
        )}
      </svg>
      <div style={{ position: "absolute", top: 450, width: w, textAlign: "center", fontFamily: CINZEL, fontWeight: 700, fontSize: 50, color: MAROON, letterSpacing: 4 }}>{kind === "rsvp" ? "RSVP" : "Get Directions"}</div>
      <div style={{ position: "absolute", top: 530, width: w, textAlign: "center", fontFamily: CORM, fontWeight: 700, fontSize: 40, color: INK }}>
        {kind === "rsvp" ? "Confirm Your Presence" : "Bhopal  |  Prayagraj"}
        <span style={{ display: "inline-block", marginLeft: 12, transform: `translateX(${nudge}px)`, color: "#b8862b" }}>→</span>
      </div>
    </div>
  );
};
const Rsvp: React.FC<{ dur: number }> = ({ dur }) => (
  <Scene dur={dur} cam={{ x: [40, -40], y: [0, 0], z: [1.0, 1.06] }}>
    <Layer depth={0.1}><IvoryWall /></Layer>
    <Layer depth={0.3}><Colonnade y={300} n={8} opacity={0.3} /></Layer>
    <Layer depth={1}>
      <Script text="Kindly Respond" at={6} x={0} y={70} w={W} size={110} dur={30} />
      <RsvpCard at={20} cx={640} kind="rsvp" />
      <RsvpCard at={36} cx={1280} kind="map" />
    </Layer>
    <Layer depth={1.15} blur><JharokhaFrame at={0} open={[110, 30, 1700, 1140]} /></Layer>
    <Layer depth={1.5} blur>
      <FloralCorner corner="tl" at={2} seed="r-tl" scale={0.7} />
      <FloralCorner corner="br" at={8} seed="r-br" scale={0.75} />
    </Layer>
    <Layer depth={1.9}><Bokeh seed="rb" count={10} /></Layer>
  </Scene>
);

// ---------- 20 Closing ----------
const Closing: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Scene dur={dur} cam={{ x: [0, 0], y: [40, -60], z: [1.0, 1.12] }} focus={[960, 520]}>
      <Layer depth={0.1}><IvoryWall glow="#fff4e0" /></Layer>
      <Layer depth={0.3}><Colonnade y={280} n={8} opacity={0.4} /></Layer>
      <Layer depth={0.7}>
        <Lantern at={4} x={360} len={120} size={80} />
        <Lantern at={10} x={W - 360} len={120} size={80} dir={-1} />
      </Layer>
      <Layer depth={1}>
        <NavyPlaque at={10} cx={960} y={110} w={820} h={830}>
          <div style={{ position: "absolute", left: 410 - 60, top: 120 }}><MonoStamp at={30} size={120} /></div>
          <Words text="Looking Forward to" at={50} x={0} y={270} w={820} size={50} color="#f3dcae" stagger={4} />
          <Words text="Welcoming You" at={60} x={0} y={330} w={820} size={58} gold weight={700} stagger={4} />
          <Script text="Harsh & Pragyi" at={86} x={0} y={420} w={820} size={106} tone="gold" dur={44} />
          <Rule at={134} cx={410} y={585} w={400} color="#d9a441" />
          <Caps text="#PRAHARSH" at={140} x={0} y={625} w={820} size={34} gold spacing={14} />
          <Words text="15 – 23 January 2027 · Bhopal · Prayagraj" at={160} x={40} y={690} w={740} size={36} color="#f3dcae" stagger={3} />
        </NavyPlaque>
      </Layer>
      <Layer depth={1.25}>
        <Peacock x={230} y={960} s={0.6} at={60} />
        <Peacock x={W - 230} y={960} s={0.6} at={66} flip />
      </Layer>
      <Layer depth={1.35}><ClosingDiyas at={70} /></Layer>
      <Layer depth={1.5}>
        <FloralCorner corner="tl" at={0} seed="c-tl" scale={0.9} />
        <FloralCorner corner="tr" at={6} seed="c-tr" scale={0.9} />
      </Layer>
      <Layer depth={1.9}><Petals count={20} seed="cp" /></Layer>
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [dur - 40, dur], [0, 1], clamp), pointerEvents: "none" }} />
    </Scene>
  );
};

const OvalLabel: React.FC<{ text: string; sub: string; at: number; cx: number; y: number }> = ({ text, sub, at, cx, y }) => {
  const f = useCurrentFrame();
  const sp = useSp(at, 12, 140);
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: cx - 190, top: y, width: 380, height: 150, borderRadius: "50%", background: "radial-gradient(ellipse, #fffaf0 0%, #f6e7c8 100%)", border: "3px solid #c9963a", boxShadow: "0 14px 30px rgba(40,20,10,0.35), inset 0 0 0 7px rgba(255,250,240,0.9), inset 0 0 0 8.5px #e2b85a", transform: `scale(${sp})`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
      <div style={{ fontFamily: VIBES, fontSize: 64, color: MAROON, lineHeight: 1 }}>{text}</div>
      <div style={{ fontFamily: CORM, fontWeight: 700, fontSize: 28, color: INK, marginTop: 2 }}>{sub}</div>
      <Sweep at={at + 14} dur={24} blend="screen" />
    </div>
  );
};

const ClosingDiyas: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {[560, 660, 760, 1160, 1260, 1360].map((x, i) => {
        const g = ease(f, at + i * 4, at + 14 + i * 4, Easing.out(Easing.back(2)));
        return (
          <g key={i} transform={`translate(${x} 1040) scale(${g * 1.4})`}>
            <ellipse cx={0} cy={-24} rx={40} ry={36} fill="rgba(255,176,60,0.35)" />
            <path d="M-30,0 C-24,16 24,16 30,0 C14,6 -14,6 -30,0 Z" fill="#d9a441" stroke="#8a5a12" />
            <Flame x={0} y={-4} s={0.55} t={f} seed={i} />
          </g>
        );
      })}
    </svg>
  );
};

// palaces lit at dusk (hero): Bhopal lake palace left, Prayagraj fort right, mirrored in the lake
const LitSkyline: React.FC<{ waterY: number }> = ({ waterY }) => {
  const f = useCurrentFrame();
  const st = { ...LIT_PALACE, winOp: (i: number) => 0.7 + 0.3 * Math.sin(f / 9 + i) };
  const body = (
    <g>
      <PaintedPalace x={70} by={waterY} s={1.05} st={st} lights t={f} />
      <PaintedPalace x={1300} by={waterY} s={0.95} st={{ ...RED_FORT, win: "#ffc864", winOp: st.winOp }} />
      <line x1={1547} y1={waterY - 400} x2={1547} y2={waterY - 470} stroke="#7a3014" strokeWidth={4} />
      <path d={`M1547,${waterY - 470} L${1600 + Math.sin(f / 8) * 5},${waterY - 455} L1547,${waterY - 440}Z`} fill="#f08a1e" />
    </g>
  );
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {body}
      <g transform={`translate(0 ${waterY * 2}) scale(1 -1)`} opacity={0.3} style={{ filter: "blur(3px)" }}>{body}</g>
    </svg>
  );
};

// =====================================================================================
// Timeline (frames; one bar = 72)
// =====================================================================================
type Slot = { dur: number; render: (dur: number) => React.ReactNode };
const SLOTS: Slot[] = [
  { dur: 360, render: (d) => <Hero dur={d} /> },
  { dur: 216, render: (d) => <Entry dur={d} /> },
  { dur: 216, render: (d) => <Blessings dur={d} /> },
  { dur: 288, render: (d) => <Journey dur={d} /> },
  { dur: 216, render: (d) => <Families dur={d} /> },
  { dur: 288, render: (d) => <Cities dur={d} /> },
  { dur: 288, render: (d) => <Numbers dur={d} /> },
  { dur: 288, render: (d) => <Itinerary dur={d} /> },
  ...EVENTS.slice(0, 9).map((ev, i) => ({ dur: 216, render: (d: number) => <EventScene dur={d} ev={ev} idx={i} /> })),
  { dur: 288, render: (d) => <EventScene dur={d} ev={EVENTS[9]} idx={9} /> },
  { dur: 216, render: (d) => <Rsvp dur={d} /> },
  { dur: 360, render: (d) => <Closing dur={d} /> },
];
export const WEDDING_FILM_FRAMES = SLOTS.reduce((s, x) => s + x.dur, 0); // 4968 = 69 bars

export const WeddingInviteFilm: React.FC = () => {
  const f = useCurrentFrame();
  let start = 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SLOTS.map((s, i) => {
        const from = start;
        start += s.dur;
        const last = i === SLOTS.length - 1;
        return (
          <Sequence key={i} from={from} durationInFrames={last ? s.dur : s.dur + T} style={{ zIndex: 100 - i }}>
            {s.render(s.dur)}
          </Sequence>
        );
      })}
      <AbsoluteFill style={{ zIndex: 200, pointerEvents: "none", boxShadow: "inset 0 0 220px 40px rgba(40,15,5,0.35)" }} />
    </AbsoluteFill>
  );
};
