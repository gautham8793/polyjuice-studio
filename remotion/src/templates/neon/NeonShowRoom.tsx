// The Neon Stack, Reel 3 v3: an illustrated room per show (client reference, 14 Dec 2026). A real
// photo-scanned wall texture (Poly Haven, CC0) tinted to the show's mood, string lights with themed
// polaroids, a neon sign whose SHAPE and MATERIAL fit the line (slate banner, acrylic speech bubble, rusty
// steel plate, acrylic comic burst, plywood clipboard, walnut TV), the show's props as hints on the wall,
// a shelf and a desk, and the logo in a dark strip at the bottom. No answers are shown.
import React from "react";
import { AbsoluteFill, Img, interpolate, random, staticFile } from "remotion";
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";
import { BrandMark, BrandWordmark, clamp, mix, NeonText, pulse } from "./NeonBrand";
import { NamedIcon } from "./NeonShowIcons";

const HAND = loadCaveat("normal", { weights: ["600", "700"], subsets: ["latin"] }).fontFamily;
const TEX = "projects/2026-12-neon-stack-reels/images/r3/tex/";
const tex = (n: string) => staticFile(`${TEX}${n}.jpg`);

export type RoomTheme = "got" | "friends" | "bb" | "bbt" | "office" | "den" | "wall";
export type SignShape = "banner" | "bubble" | "plate" | "burst" | "clipboard" | "tv";
export type SignLine = { t: string; c: string };
export type SignSpec = {
  shape: SignShape;
  lines: SignLine[];
  icons?: { name: string; x: number; y: number; size: number; color?: string }[];
  path?: { d: string; color: string };
  tint?: string; // acrylic tint
};

type Theme = { wall: string; tint: string; tintK: number; bright: number; lamp: string; pics: string[]; bulb: string };
const THEMES: Record<RoomTheme, Theme> = {
  got: { wall: "castle_wall_slates", tint: "#3d6aa8", tintK: 0.55, bright: 0.62, lamp: "#bfe3ff", pics: ["snowPeak", "castle", "moon", "pines"], bulb: "#ffd89a" },
  friends: { wall: "red_brick", tint: "#ff8a4c", tintK: 0.25, bright: 0.72, lamp: "#ffcf8a", pics: ["skyline", "coffee", "taxi", "fountain"], bulb: "#ffd58a" },
  bb: { wall: "yellow_plaster", tint: "#b8cf4a", tintK: 0.3, bright: 0.72, lamp: "#fff0a0", pics: ["desert", "cactus", "rv", "mesa"], bulb: "#ffe28a" },
  bbt: { wall: "blue_plaster_wall", tint: "#2f49c8", tintK: 0.55, bright: 0.7, lamp: "#bcd0ff", pics: ["saturn", "rocket", "galaxy", "moon"], bulb: "#fff2c0" },
  office: { wall: "painted_plaster_wall", tint: "#e0c690", tintK: 0.45, bright: 0.78, lamp: "#fff4d6", pics: ["tower", "plane", "trophy", "plant"], bulb: "#ffe3a8" },
  den: { wall: "red_plaster_weathered", tint: "#a02a78", tintK: 0.5, bright: 0.62, lamp: "#ffb8e6", pics: ["tvPic", "popcorn", "film", "stars"], bulb: "#ffd9a0" },
  wall: { wall: "dark_brick_wall", tint: "#6a3cc8", tintK: 0.35, bright: 0.7, lamp: "#d8c8ff", pics: ["skyline", "castle", "saturn", "desert"], bulb: "#ffd89a" },
};

// ---------- wall ----------
const TexWall: React.FC<{ theme: RoomTheme; glow: string; on: number }> = ({ theme, glow, on }) => {
  const T = THEMES[theme];
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Img src={tex(T.wall)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: `brightness(${T.bright}) saturate(1.15) contrast(1.05)` }} />
      <AbsoluteFill style={{ background: T.tint, mixBlendMode: "multiply", opacity: T.tintK }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 40% at 50% 8%, ${T.lamp}55, transparent 70%)`, mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 26% at 50% 38%, ${glow}55, transparent 78%)`, mixBlendMode: "screen", opacity: on }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 45%, transparent 52%, rgba(0,0,0,0.5) 100%)" }} />
    </AbsoluteFill>
  );
};

// ---------- polaroid mini pictures (126 x 120) ----------
const Pic: React.FC<{ k: string }> = ({ k }) => {
  const sky = (a: string, b: string) => (
    <>
      <defs>
        <linearGradient id={`sk-${k}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect width={126} height={120} fill={`url(#sk-${k})`} />
    </>
  );
  switch (k) {
    case "snowPeak":
      return (<>{sky("#7fa8d8", "#d9e8f6")}<path d="M0 120 L40 50 L60 75 L85 35 L126 120 Z" fill="#5d6f86" /><path d="M40 50 L52 70 L46 66 L36 72 Z M85 35 L98 60 L90 56 L80 62 Z" fill="#fff" /></>);
    case "castle":
      return (<>{sky("#3b4f7a", "#9fb2d6")}<path d="M15 120 V60 h12 v-8 h8 v8 h10 V40 h10 v-8 h8 v8 h10 v28 h12 v-8 h8 v8 h12 v60 Z" fill="#263247" /><rect x={58} y={80} width={10} height={14} fill="#ffcf6a" /></>);
    case "moon":
      return (<>{sky("#0d1530", "#2b3d70")}<circle cx={80} cy={40} r={20} fill="#f4f0d8" /><circle cx={88} cy={34} r={18} fill="#16214a" />{[[20, 20], [40, 60], [100, 80], [60, 30], [15, 90]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.6} fill="#fff" />)}</>);
    case "pines":
      return (<>{sky("#a9c3df", "#eef4fa")}{[10, 40, 70, 100].map((x, i) => <path key={i} d={`M${x} 120 L${x + 14} ${50 + (i % 2) * 14} L${x + 28} 120 Z`} fill={i % 2 ? "#2e4b3e" : "#38594a"} />)}<rect y={110} width={126} height={10} fill="#fff" /></>);
    case "skyline":
      return (<>{sky("#ff8e6e", "#ffd28a")}{[[5, 60], [25, 40], [45, 70], [60, 25], [80, 55], [100, 45]].map(([x, y], i) => <rect key={i} x={x} y={y} width={20} height={120 - y} fill="#3a2440" />)}<rect x={66} y={10} width={4} height={16} fill="#3a2440" /></>);
    case "coffee":
      return (<>{sky("#f3d9b8", "#e8c49a")}<rect x={38} y={45} width={46} height={50} rx={8} fill="#fff" /><path d="M84 55 q18 4 12 20 q-4 10 -12 8" fill="none" stroke="#fff" strokeWidth={6} /><ellipse cx={61} cy={47} rx={22} ry={5} fill="#6b3b1e" /><ellipse cx={61} cy={100} rx={36} ry={6} fill="#c9a47c" /></>);
    case "taxi":
      return (<>{sky("#9cc3e6", "#e4eef6")}<rect y={95} width={126} height={25} fill="#555" /><path d="M14 95 v-18 q0 -6 6 -6 h14 l10 -14 h36 l10 14 h16 q6 0 6 6 v18 Z" fill="#f5c518" /><circle cx={36} cy={96} r={8} fill="#222" /><circle cx={92} cy={96} r={8} fill="#222" /><rect x={50} y={60} width={26} height={11} fill="#bfe1f5" /></>);
    case "fountain":
      return (<>{sky("#8fc6ea", "#dff0fa")}<ellipse cx={63} cy={104} rx={50} ry={10} fill="#7fa7c4" /><rect x={58} y={60} width={10} height={44} fill="#c7c2b8" /><path d="M63 58 q-24 -16 -36 14 M63 58 q24 -16 36 14 M63 58 v-26" fill="none" stroke="#ffffff" strokeWidth={4} strokeLinecap="round" /></>);
    case "desert":
      return (<>{sky("#ffb067", "#ffe2a6")}<circle cx={90} cy={42} r={14} fill="#fff4c8" /><path d="M0 120 L0 88 Q40 78 70 90 T126 84 V120 Z" fill="#d98a3a" /><path d="M58 120 L63 90 L68 120 Z" fill="#555" /></>);
    case "cactus":
      return (<>{sky("#7cc4f0", "#d8eefb")}<rect y={100} width={126} height={20} fill="#e2b26a" /><path d="M55 100 V40 q8 -10 16 0 V100 Z M55 70 h-14 V55 q0 -6 6 -6 h0 v15 M71 62 h14 V45 q0 -6 -6 -6" fill="#3f8a4a" stroke="#3f8a4a" strokeWidth={6} strokeLinejoin="round" /></>);
    case "rv":
      return (<>{sky("#f8c37a", "#fde7b8")}<rect y={98} width={126} height={22} fill="#d6a15c" /><rect x={18} y={56} width={84} height={38} rx={6} fill="#f3efe4" /><rect x={18} y={74} width={84} height={6} fill="#8a6a3a" /><rect x={84} y={62} width={14} height={12} fill="#8fc3e0" /><circle cx={36} cy={96} r={8} fill="#333" /><circle cx={86} cy={96} r={8} fill="#333" /></>);
    case "mesa":
      return (<>{sky("#ff8f5a", "#ffd08a")}<path d="M0 120 V92 h20 l8 -30 h40 l8 30 h20 l6 -14 h24 V120 Z" fill="#a24a2a" /></>);
    case "saturn":
      return (<>{sky("#0a0f2e", "#2a1f5e")}<circle cx={63} cy={60} r={24} fill="#f2c66a" /><ellipse cx={63} cy={62} rx={46} ry={12} fill="none" stroke="#e7d7a8" strokeWidth={5} transform="rotate(-14 63 62)" />{[[15, 20], [110, 30], [20, 100], [100, 100]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.8} fill="#fff" />)}</>);
    case "rocket":
      return (<>{sky("#1a1a4a", "#4a3a8a")}<path d="M63 18 q16 18 16 52 h-32 q0 -34 16 -52 Z" fill="#f4f4f8" /><circle cx={63} cy={50} r={7} fill="#6fc3ff" /><path d="M47 70 l-10 16 h10 Z M79 70 l10 16 h-10 Z" fill="#ff5a5a" /><path d="M55 72 q8 30 16 0" fill="#ffb23a" /></>);
    case "galaxy":
      return (<>{sky("#08061a", "#251050")}<ellipse cx={63} cy={60} rx={44} ry={16} fill="#8a5cff" opacity={0.5} transform="rotate(-20 63 60)" /><circle cx={63} cy={60} r={10} fill="#fff0d0" />{Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={10 + random(`g${i}`) * 106} cy={8 + random(`gy${i}`) * 104} r={1.4} fill="#fff" />)}</>);
    case "tower":
      return (<>{sky("#bcd7ee", "#eef5fb")}<rect x={40} y={26} width={46} height={94} fill="#6e7f92" />{Array.from({ length: 12 }).map((_, i) => <rect key={i} x={46 + (i % 3) * 13} y={34 + Math.floor(i / 3) * 20} width={8} height={12} fill="#cfe5f7" />)}</>);
    case "plane":
      return (<>{sky("#f6f2e6", "#e6e0cc")}<path d="M20 70 L106 40 L60 88 L56 72 Z" fill="#ffffff" stroke="#9a9a9a" strokeWidth={2} /><path d="M56 72 L106 40" stroke="#9a9a9a" strokeWidth={2} /></>);
    case "trophy":
      return (<>{sky("#f2e8d6", "#e2d2b2")}<path d="M42 30 h42 v18 q0 24 -21 28 q-21 -4 -21 -28 Z" fill="#e8b93a" /><rect x={58} y={76} width={10} height={14} fill="#c9962a" /><rect x={46} y={90} width={34} height={10} fill="#7a5a2a" /></>);
    case "plant":
      return (<>{sky("#eaf3e6", "#d7e8d0")}<path d="M50 100 h26 l-4 18 h-18 Z" fill="#c8693a" /><path d="M63 100 q-30 -20 -20 -60 q20 20 20 60 q0 -40 22 -56 q6 40 -22 56" fill="#3f8a4a" /></>);
    case "tvPic":
      return (<>{sky("#2a1240", "#5a2a7a")}<rect x={26} y={34} width={74} height={56} rx={8} fill="#1a1a22" stroke="#c8a070" strokeWidth={5} /><rect x={34} y={42} width={58} height={40} rx={4} fill="#6fd3ff" opacity={0.7} /></>);
    case "popcorn":
      return (<>{sky("#ffe6b8", "#ffd08a")}<path d="M40 50 h46 l-8 60 h-30 Z" fill="#fff" />{[0, 1, 2].map((i) => <rect key={i} x={46 + i * 13} y={50} width={6} height={60} fill="#e8323a" transform={`skewX(${-4 + i * 4})`} />)}{[[46, 44], [58, 38], [70, 42], [82, 46], [64, 48]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={9} fill="#fff6dc" />)}</>);
    case "film":
      return (<>{sky("#1d1d28", "#3a3a4a")}<rect x={10} y={38} width={106} height={44} fill="#0c0c10" />{Array.from({ length: 8 }).map((_, i) => <rect key={i} x={14 + i * 13} y={42} width={7} height={6} fill="#ddd" />)}{Array.from({ length: 8 }).map((_, i) => <rect key={`b${i}`} x={14 + i * 13} y={72} width={7} height={6} fill="#ddd" />)}</>);
    case "stars":
      return (<>{sky("#24104a", "#6a2a8a")}{[[30, 40, 10], [80, 30, 14], [60, 80, 12], [100, 90, 8]].map(([x, y, r], i) => <path key={i} d={`M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3} Z`} fill="#ffe7a0" />)}</>);
    default:
      return sky("#888", "#aaa");
  }
};

// ---------- string lights with polaroids ----------
const wireY = (t: number) => (1 - t) * (1 - t) * 110 + 2 * t * (1 - t) * 330 + t * t * 110;
const wireX = (t: number) => -20 + 1120 * t;
export const FairyLights: React.FC<{ f: number; theme: RoomTheme }> = ({ f, theme }) => {
  const T = THEMES[theme];
  const bulbs = Array.from({ length: 19 }).map((_, i) => (i + 0.5) / 19);
  const pols = [0.08, 0.22, 0.78, 0.92];
  return (
    <AbsoluteFill>
      <svg width={1080} height={520} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <path d="M -20 110 Q 540 330 1100 110" fill="none" stroke="#1b1612" strokeWidth={3} />
        {bulbs.map((t, i) => {
          const x = wireX(t);
          const y = wireY(t);
          const tw = 0.75 + 0.25 * Math.sin(f / 7 + i * 1.7);
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <circle cx={0} cy={16} r={26} fill={T.bulb} opacity={0.16 * tw} />
              <rect x={-4} y={0} width={8} height={7} fill="#3a3128" />
              <ellipse cx={0} cy={15} rx={7} ry={10} fill={mix("#ffffff", T.bulb, 0.5)} opacity={0.7 + 0.3 * tw} style={{ filter: `drop-shadow(0 0 6px ${T.bulb})` }} />
            </g>
          );
        })}
      </svg>
      {pols.map((t, i) => {
        const x = wireX(t);
        const y = wireY(t);
        const rot = (i % 2 ? 5 : -6) + Math.sin(f / 38 + i) * 1.4;
        return (
          <div key={i} style={{ position: "absolute", left: x - 78, top: y - 4, width: 156, height: 184, transform: `rotate(${rot}deg)`, transformOrigin: "78px 4px" }}>
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(170deg, #fbf9f3, #e9e4d6)", borderRadius: 4, boxShadow: "0 14px 22px rgba(0,0,0,0.45)" }} />
            <svg width={130} height={124} viewBox="0 0 126 120" style={{ position: "absolute", left: 13, top: 13 }}>
              <Pic k={T.pics[i]} />
            </svg>
            <div style={{ position: "absolute", left: 66, top: -14, width: 24, height: 34, borderRadius: 4, background: "linear-gradient(90deg, #c89a62, #e6c08a, #b8854c)", boxShadow: "0 2px 4px rgba(0,0,0,0.4)" }} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// The Neon Stack logo, top left, on a dark pill so it reads on every wall.
export const RoomLogo: React.FC = () => (
  <div style={{ position: "absolute", left: 40, top: 40, display: "flex", alignItems: "center", gap: 14, padding: "12px 26px 12px 18px", borderRadius: 999, background: "rgba(10,8,14,0.78)", border: "1.5px solid rgba(255,255,255,0.14)", boxShadow: "0 10px 24px rgba(0,0,0,0.4)" }}>
    <BrandMark height={62} glowK={0.5} />
    <BrandWordmark width={250} glowK={0.45} />
  </div>
);

// ---------- desk + bottom strip ----------
export const DESK_TOP = 1660;
const Desk: React.FC = () => (
  <>
    <div style={{ position: "absolute", left: 0, right: 0, top: DESK_TOP, height: 1830 - DESK_TOP, overflow: "hidden", boxShadow: "0 -16px 40px rgba(0,0,0,0.45)" }}>
      <Img src={tex("wood_table")} style={{ position: "absolute", left: 0, top: -400, width: 1080, height: 1080, objectFit: "cover", filter: "brightness(0.82) saturate(1.1)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,230,190,0.22) 0px, rgba(255,230,190,0.05) 10px, transparent 30px, rgba(0,0,0,0.35) 100%)" }} />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1830, bottom: 0, background: "#0c0910" }} />
  </>
);

const Shelf: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: 22, overflow: "hidden", borderRadius: 3, boxShadow: "0 18px 22px rgba(0,0,0,0.45)" }}>
    <Img src={tex("wood_table")} style={{ position: "absolute", left: 0, top: -300, width: w, height: w, objectFit: "cover", filter: "brightness(1)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,255,255,0.25), transparent 35%, rgba(0,0,0,0.35))" }} />
  </div>
);

// ---------- props per show (hints, never the answer) ----------
const shade = (id: string, a: string, b: string, vertical = true) => (
  <linearGradient id={id} x1="0" y1="0" x2={vertical ? "0" : "1"} y2={vertical ? "1" : "0"}>
    <stop offset="0" stopColor={a} />
    <stop offset="1" stopColor={b} />
  </linearGradient>
);
const Flame: React.FC<{ x: number; y: number; f: number; s?: number; i?: number }> = ({ x, y, f, s = 1, i = 0 }) => {
  const k = 1 + 0.1 * Math.sin(f / 3 + i * 2) + 0.05 * Math.sin(f / 1.7 + i);
  return (
    <g transform={`translate(${x} ${y}) scale(${s} ${s * k})`}>
      <circle cx={0} cy={-14} r={34} fill="#ffb347" opacity={0.18} />
      <path d="M0 -34 C 10 -18 12 -8 0 0 C -12 -8 -10 -18 0 -34 Z" fill="#ffcf5a" />
      <path d="M0 -22 C 5 -12 5 -6 0 -2 C -5 -6 -5 -12 0 -22 Z" fill="#fff6d0" />
    </g>
  );
};
const Steam: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => (
  <g>
    {[0, 1].map((i) => (
      <path key={i} d={`M ${x + i * 18} ${y} q -12 -20 0 -38 q 12 -18 0 -38`} fill="none" stroke="#ffffff" strokeOpacity={0.22 + 0.12 * Math.sin(f / 9 + i)} strokeWidth={5} strokeLinecap="round" transform={`translate(0 ${-((f * 0.6 + i * 14) % 18)})`} />
    ))}
  </g>
);
const Plant: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-50, -25, 0, 25, 50].map((a, i) => (
      <path key={i} d="M0 0 C -14 -40 -8 -80 0 -110 C 8 -80 14 -40 0 0 Z" fill={i % 2 ? "#3f9a52" : "#2f7d43"} transform={`rotate(${a})`} />
    ))}
    <path d="M-34 0 h68 l-8 56 h-52 Z" fill="#f1ede4" />
    <path d="M-34 0 h68 l-2 10 h-64 Z" fill="#d9d3c6" />
  </g>
);
const Books: React.FC<{ x: number; y: number; cols: string[] }> = ({ x, y, cols }) => (
  <g>
    {cols.map((c, i) => {
      const h = 110 + ((i * 37) % 40);
      const w = 30 + ((i * 13) % 14);
      const xx = x + cols.slice(0, i).reduce((s, _, j) => s + 30 + ((j * 13) % 14) + 4, 0);
      return (
        <g key={i}>
          <rect x={xx} y={y - h} width={w} height={h} rx={3} fill={c} />
          <rect x={xx} y={y - h + 14} width={w} height={5} fill="#e8c46a" opacity={0.7} />
          <rect x={xx} y={y - 22} width={w} height={5} fill="#e8c46a" opacity={0.7} />
          <rect x={xx} y={y - h} width={5} height={h} fill="#ffffff" opacity={0.12} />
        </g>
      );
    })}
  </g>
);
const Pin: React.FC<{ x: number; y: number; c?: string }> = ({ x, y, c = "#e8c24a" }) => (
  <g>
    <circle cx={x} cy={y + 3} r={8} fill="rgba(0,0,0,0.35)" />
    <circle cx={x} cy={y} r={8} fill={c} />
    <circle cx={x - 2.5} cy={y - 2.5} r={2.5} fill="#fff" opacity={0.7} />
  </g>
);

const GotProps: React.FC<{ f: number }> = ({ f }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs>
      {shade("parch", "#efdfb4", "#cbb07a")}
      {shade("iron", "#4a4f57", "#1d2024", false)}
      {shade("blade", "#f2f5f8", "#9aa3ad")}
      {shade("gold", "#f6d47a", "#b8862e", false)}
      {shade("helm", "#c9ced6", "#5c636c", false)}
    </defs>
    {/* old map pinned on the wall */}
    <g transform="rotate(-2 260 1370)">
      <rect x={44} y={1262} width={440} height={250} rx={6} fill="rgba(0,0,0,0.35)" transform="translate(8 12)" />
      <rect x={44} y={1262} width={440} height={250} rx={6} fill="url(#parch)" stroke="#8a6a3a" strokeWidth={4} />
      <path d="M90 1300 q60 -10 90 20 q30 40 0 70 q-20 30 10 60 q-60 20 -110 -10 q-20 -60 10 -140 Z" fill="#c9a96a" stroke="#6b5432" strokeWidth={3} />
      <path d="M260 1290 q80 10 120 50 q40 50 -10 90 q-50 40 -120 20 q-40 -40 -10 -80 q10 -50 20 -80 Z" fill="#c9a96a" stroke="#6b5432" strokeWidth={3} />
      {[[120, 1350], [150, 1330], [300, 1330], [330, 1360], [350, 1320]].map(([x, y], i) => <path key={i} d={`M${x} ${y} l10 -16 l10 16 Z`} fill="#6b5432" />)}
      <path d="M140 1440 Q 220 1380 330 1400" fill="none" stroke="#a52a2a" strokeWidth={4} strokeDasharray="10 8" />
      <circle cx={140} cy={1440} r={7} fill="#a52a2a" />
      <circle cx={330} cy={1400} r={7} fill="#a52a2a" />
      <Pin x={62} y={1278} c="#9aa3ad" />
      <Pin x={466} y={1278} c="#9aa3ad" />
    </g>
    {/* iron candle stand */}
    <g transform="translate(355 0)">
      <ellipse cx={210} cy={1700} rx={90} ry={16} fill="rgba(0,0,0,0.45)" />
      <path d="M150 1700 L200 1630 L210 1630 L270 1700" fill="none" stroke="url(#iron)" strokeWidth={10} strokeLinecap="round" />
      <rect x={200} y={1440} width={14} height={200} fill="url(#iron)" />
      <path d="M140 1450 Q 207 1490 280 1450" fill="none" stroke="url(#iron)" strokeWidth={10} strokeLinecap="round" />
      {[150, 207, 268].map((x, i) => (
        <g key={i}>
          <rect x={x - 12} y={1384 - (i === 1 ? 26 : 0)} width={24} height={70 + (i === 1 ? 26 : 0)} rx={4} fill="#f1e7cf" />
          <rect x={x - 12} y={1384 - (i === 1 ? 26 : 0)} width={6} height={70} fill="#ffffff" opacity={0.4} />
          <Flame x={x} y={1382 - (i === 1 ? 26 : 0)} f={f} i={i} />
        </g>
      ))}
    </g>
    {/* shelf: old books, knight helmet, candle */}
    <Books x={662} y={1490} cols={["#5a1e1e", "#2e3f2a", "#3b2a1a", "#4a2a3a"]} />
    <g transform="translate(860 1490)">
      <path d="M-56 0 V-70 Q-56 -130 0 -134 Q56 -130 56 -70 V0 Z" fill="url(#helm)" />
      <rect x={-40} y={-80} width={80} height={10} rx={4} fill="#1c1f24" />
      <rect x={-4} y={-74} width={8} height={70} fill="#1c1f24" opacity={0.7} />
      <path d="M0 -134 q10 -30 40 -40" fill="none" stroke="#7a1e1e" strokeWidth={10} strokeLinecap="round" />
    </g>
    <rect x={960} y={1430} width={26} height={60} rx={4} fill="#efe4c8" />
    <Flame x={973} y={1428} f={f} s={0.8} i={4} />
    {/* on the desk: sword, goblet, scroll */}
    <g transform="rotate(-4 700 1700)">
      <path d="M470 1700 L900 1690 L930 1700 L900 1712 L470 1714 Z" fill="url(#blade)" />
      <rect x={440} y={1676} width={18} height={60} rx={6} fill="url(#gold)" />
      <rect x={370} y={1696} width={70} height={18} rx={8} fill="#4a2c1a" />
      <circle cx={364} cy={1705} r={13} fill="url(#gold)" />
    </g>
    <g transform="translate(260 1690)">
      <path d="M-34 -110 h68 q0 50 -30 60 v34 h26 v12 h-60 v-12 h26 v-34 q-30 -10 -30 -60 Z" fill="url(#gold)" />
      <ellipse cx={0} cy={-110} rx={34} ry={8} fill="#7a1e2e" />
    </g>
  </svg>
);

const FriendsProps: React.FC<{ f: number }> = ({ f }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs>
      {shade("gframe", "#f6d47a", "#a8782a")}
      {shade("dusk", "#ff8e6e", "#ffd28a")}
      {shade("brass", "#e8c46a", "#8a6420", false)}
      {shade("cup", "#ffffff", "#dcd6cc", false)}
    </defs>
    {/* gold framed city print */}
    <rect x={52} y={1250} width={400} height={280} fill="rgba(0,0,0,0.4)" transform="translate(10 14)" />
    <rect x={52} y={1250} width={400} height={280} fill="url(#gframe)" />
    <rect x={74} y={1272} width={356} height={236} fill="url(#dusk)" />
    {[[80, 1420], [118, 1380], [160, 1440], [196, 1350], [240, 1400], [282, 1330], [330, 1410], [372, 1370]].map(([x, y], i) => (
      <g key={i}>
        <rect x={x} y={y} width={38} height={1508 - y} fill="#3a2440" />
        {Array.from({ length: Math.floor((1500 - y) / 26) }).map((_, j) => <rect key={j} x={x + 8 + (j % 2) * 14} y={y + 10 + j * 26} width={8} height={10} fill={random(`w${i}${j}`) > 0.4 ? "#ffd27a" : "#5a3a5a"} />)}
      </g>
    ))}
    {/* umbrella stand */}
    <g>
      <ellipse cx={200} cy={1702} rx={80} ry={14} fill="rgba(0,0,0,0.45)" />
      <path d="M152 1560 h96 l-8 140 h-80 Z" fill="url(#brass)" />
      <path d="M180 1560 L150 1380 q-30 -10 -24 40 L176 1560" fill="#e23a3a" />
      <path d="M150 1380 L142 1350" stroke="#3a2a1a" strokeWidth={6} strokeLinecap="round" />
      <path d="M224 1560 L262 1400 q26 -4 20 40 L232 1560" fill="#f5c518" />
      <path d="M262 1400 q10 -30 -10 -36" fill="none" stroke="#3a2a1a" strokeWidth={6} strokeLinecap="round" />
    </g>
    {/* shelf: mugs + plant */}
    {[["#ff6b6b", 680], ["#ffd34d", 760], ["#6fc3ff", 840]].map(([c, x], i) => (
      <g key={i}>
        <rect x={Number(x)} y={1420} width={58} height={70} rx={8} fill={String(c)} />
        <path d={`M${Number(x) + 58} 1436 q22 4 16 24 q-4 12 -16 10`} fill="none" stroke={String(c)} strokeWidth={8} />
        <rect x={Number(x)} y={1420} width={12} height={70} fill="#ffffff" opacity={0.25} />
      </g>
    ))}
    <Plant x={960} y={1436} s={0.8} />
    {/* desk: big coffee cup, saucer, magazines */}
    <rect x={640} y={1690} width={260} height={30} rx={4} fill="#e8473a" transform="rotate(-3 770 1705)" />
    <rect x={650} y={1668} width={240} height={26} rx={4} fill="#3a6ad8" transform="rotate(2 770 1680)" />
    <ellipse cx={380} cy={1712} rx={120} ry={22} fill="url(#cup)" />
    <path d="M300 1580 h160 l-14 120 h-132 Z" fill="url(#cup)" />
    <ellipse cx={380} cy={1580} rx={80} ry={16} fill="#6b3b1e" />
    <path d="M458 1600 q50 6 40 50 q-8 30 -46 26" fill="none" stroke="#e8e2d6" strokeWidth={14} />
    <Steam x={360} y={1560} f={f} />
  </svg>
);

const BbProps: React.FC<{ f: number }> = ({ f }) => {
  const cells: React.ReactNode[] = [];
  const pal = ["#ff8a5a", "#ffd34d", "#7ed957", "#5ac8fa", "#b18cff", "#ff6fa8"];
  for (let r = 0; r < 7; r++)
    for (let c = 0; c < 18; c++) {
      if (r === 0 && c > 0 && c < 17) continue;
      if ((r === 1 || r === 2) && c > 1 && c < 12) continue;
      cells.push(<rect key={`${r}-${c}`} x={70 + c * 21} y={1310 + r * 26} width={18} height={22} rx={2} fill={pal[(c + r) % pal.length]} opacity={0.85} />);
    }
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        {shade("barrel", "#ffd23a", "#b88a10", false)}
        {shade("glass", "rgba(220,255,250,0.25)", "rgba(220,255,250,0.08)", false)}
        {shade("blue", "#8ee8ff", "#1aa6d8")}
        {shade("steel", "#d8dde2", "#7d858d", false)}
      </defs>
      {/* periodic table poster */}
      <rect x={52} y={1256} width={420} height={262} fill="rgba(0,0,0,0.35)" transform="translate(8 12)" />
      <rect x={52} y={1256} width={420} height={262} rx={4} fill="#f6f3ea" />
      <rect x={52} y={1256} width={420} height={34} fill="#2d3a4a" />
      <rect x={140} y={1268} width={240} height={10} rx={5} fill="#ffffff" opacity={0.7} />
      {cells}
      <Pin x={66} y={1270} c="#d33" />
      <Pin x={458} y={1270} c="#d33" />
      {/* chemical barrel */}
      <g>
        <ellipse cx={210} cy={1704} rx={110} ry={18} fill="rgba(0,0,0,0.45)" />
        <rect x={110} y={1440} width={200} height={260} rx={14} fill="url(#barrel)" />
        {[1480, 1570, 1660].map((y) => <rect key={y} x={106} y={y} width={208} height={12} rx={6} fill="#a87c10" />)}
        <ellipse cx={210} cy={1440} rx={100} ry={18} fill="#e8b820" />
        <path d="M210 1522 l34 58 h-68 Z" fill="#1a1a1a" />
        <path d="M210 1534 l22 38 h-44 Z" fill="#ffd23a" />
        <rect x={207} y={1545} width={6} height={16} fill="#1a1a1a" />
      </g>
      {/* shelf: flasks, beaker, goggles */}
      <g>
        <path d="M690 1400 h24 v28 l34 62 h-92 l34 -62 Z" fill="url(#glass)" stroke="rgba(230,255,250,0.7)" strokeWidth={3} />
        <path d="M668 1470 h68 l12 20 h-92 Z" fill="url(#blue)" opacity={0.9} />
        <circle cx={820} cy={1448} r={40} fill="url(#glass)" stroke="rgba(230,255,250,0.7)" strokeWidth={3} />
        <path d="M782 1458 a40 40 0 0 0 76 0 Z" fill="url(#blue)" opacity={0.9} />
        <rect x={810} y={1380} width={20} height={30} fill="url(#glass)" stroke="rgba(230,255,250,0.7)" strokeWidth={3} />
        <rect x={890} y={1416} width={62} height={74} rx={4} fill="url(#glass)" stroke="rgba(230,255,250,0.7)" strokeWidth={3} />
        <rect x={892} y={1450} width={58} height={38} fill="#7ed957" opacity={0.75} />
        {[0, 1, 2, 3].map((i) => <circle key={i} cx={700 + i * 8} cy={1480 - ((f * (1 + i * 0.3) + i * 9) % 40)} r={3} fill="none" stroke="#fff" strokeOpacity={0.6} strokeWidth={1.5} />)}
      </g>
      {/* desk: bunsen burner, crystals, hat */}
      <g>
        <rect x={500} y={1610} width={26} height={70} fill="url(#steel)" />
        <ellipse cx={513} cy={1684} rx={44} ry={10} fill="#5d656d" />
        <path d={`M513 ${1606 - 4 * Math.sin(f / 3)} C 528 1590 524 1570 513 1548 C 502 1570 498 1590 513 1606 Z`} fill="#3aa0ff" opacity={0.85} />
        <path d="M513 1604 C 520 1594 518 1584 513 1576 C 508 1584 506 1594 513 1604 Z" fill="#c8ecff" />
      </g>
      <g>
        <rect x={600} y={1676} width={170} height={20} rx={4} fill="#9aa2aa" />
        {Array.from({ length: 9 }).map((_, i) => (
          <path key={i} d={`M${614 + i * 17} 1676 l8 -${18 + (i % 3) * 8} l8 ${18 + (i % 3) * 8} Z`} fill={i % 2 ? "#6fd3ff" : "#a8ecff"} style={{ filter: "drop-shadow(0 0 6px #6fd3ff)" }} />
        ))}
      </g>
      <g transform="translate(880 1700)">
        <ellipse cx={0} cy={0} rx={110} ry={20} fill="#141414" />
        <path d="M-64 -4 q0 -70 64 -74 q64 4 64 74 Z" fill="#1d1d1d" />
        <rect x={-64} y={-26} width={128} height={16} fill="#3a3a3a" />
      </g>
    </svg>
  );
};

const BbtProps: React.FC<{ f: number }> = ({ f }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs>
      {shade("alu", "#e6e9ee", "#9aa1aa", false)}
      {shade("scope", "#f4f4f8", "#a8adb8")}
      {shade("lap", "#3a3f48", "#1a1d22")}
    </defs>
    {/* whiteboard with equations */}
    <rect x={44} y={1240} width={450} height={290} rx={8} fill="rgba(0,0,0,0.35)" transform="translate(8 12)" />
    <rect x={44} y={1240} width={450} height={290} rx={8} fill="url(#alu)" />
    <rect x={56} y={1252} width={426} height={266} rx={4} fill="#fbfcfd" />
    <g fontFamily={HAND} fontWeight={700}>
      <text x={78} y={1306} fontSize={46} fill="#1d3fbf">E = mc²</text>
      <text x={270} y={1300} fontSize={38} fill="#c8302a">F = ma</text>
      <text x={78} y={1370} fontSize={40} fill="#1a1a1a">∫ψ*ψ dx = 1</text>
      <text x={300} y={1372} fontSize={36} fill="#1d3fbf">a²+b²=c²</text>
      <text x={78} y={1430} fontSize={36} fill="#c8302a">ΔxΔp ≥ ħ/2</text>
      <path d="M300 1440 q40 -60 80 0 q40 60 80 0" fill="none" stroke="#1a1a1a" strokeWidth={4} />
      <text x={86} y={1490} fontSize={34} fill="#1a1a1a">λ = h / p</text>
    </g>
    <rect x={150} y={1518} width={240} height={10} rx={4} fill="#9aa1aa" />
    {/* telescope on a tripod */}
    <g>
      <ellipse cx={210} cy={1704} rx={110} ry={16} fill="rgba(0,0,0,0.4)" />
      <path d="M210 1560 L120 1700 M210 1560 L300 1700 M210 1560 L210 1700" stroke="#3a3f48" strokeWidth={10} strokeLinecap="round" />
      <g transform="rotate(-28 210 1550)">
        <rect x={110} y={1520} width={240} height={56} rx={14} fill="url(#scope)" />
        <rect x={330} y={1512} width={34} height={72} rx={8} fill="#2a2f38" />
        <rect x={80} y={1534} width={36} height={28} rx={6} fill="#2a2f38" />
        <rect x={180} y={1520} width={20} height={56} fill="#d9b44a" />
      </g>
    </g>
    {/* shelf: comics, cube, rocket */}
    {[["#e23a3a", 0], ["#3a6ad8", 1], ["#f5c518", 2], ["#7ed957", 3], ["#b18cff", 4]].map(([c, i]) => (
      <rect key={String(i)} x={660 + Number(i) * 3} y={1474 - Number(i) * 18} width={150} height={16} rx={2} fill={String(c)} />
    ))}
    <g transform="translate(850 1420)">
      {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={(i % 3) * 22} y={Math.floor(i / 3) * 22} width={20} height={20} rx={3} fill={["#e23a3a", "#f5c518", "#3a6ad8", "#7ed957", "#ffffff", "#ff8a3a"][(i * 5) % 6]} />)}
      <rect x={-2} y={-2} width={70} height={70} rx={6} fill="none" stroke="#111" strokeWidth={4} />
    </g>
    <g transform="translate(965 1490)">
      <path d="M0 -150 q24 30 24 100 h-48 q0 -70 24 -100 Z" fill="#f4f4f8" />
      <circle cx={0} cy={-90} r={10} fill="#6fc3ff" />
      <path d="M-24 -50 l-16 46 h16 Z M24 -50 l16 46 h-16 Z" fill="#e23a3a" />
      <rect x={-14} y={-50} width={28} height={46} fill="#d8dce4" />
    </g>
    {/* desk: laptop + mug */}
    <g>
      <path d="M560 1700 h320 l30 16 h-380 Z" fill="#2a2f38" />
      <rect x={590} y={1520} width={260} height={180} rx={10} fill="url(#lap)" />
      <rect x={604} y={1534} width={232} height={152} rx={4} fill="#5ab0ff" opacity={0.85} />
      <circle cx={720} cy={1610} r={34} fill="none" stroke="#ffffff" strokeWidth={4} opacity={0.8} />
      <ellipse cx={720} cy={1610} rx={56} ry={18} fill="none" stroke="#ffffff" strokeWidth={3} opacity={0.6} transform={`rotate(${f * 2} 720 1610)`} />
    </g>
    <rect x={380} y={1620} width={70} height={84} rx={10} fill="#f5c518" />
    <path d="M450 1636 q28 4 22 30 q-4 16 -22 14" fill="none" stroke="#f5c518" strokeWidth={10} />
    <Steam x={400} y={1610} f={f} />
  </svg>
);

const OfficeProps: React.FC<{ f: number }> = ({ f }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs>
      {shade("cork", "#c9935a", "#a8743e")}
      {shade("frameW", "#8a5a2a", "#5a3a1a", false)}
      {shade("crt", "#e8e2d2", "#bdb5a0", false)}
      {shade("cooler", "#a8dcff", "#3a9ee0", false)}
    </defs>
    {/* corkboard with sticky notes */}
    <rect x={44} y={1244} width={440} height={280} rx={6} fill="rgba(0,0,0,0.35)" transform="translate(8 12)" />
    <rect x={44} y={1244} width={440} height={280} rx={6} fill="url(#frameW)" />
    <rect x={60} y={1260} width={408} height={248} fill="url(#cork)" />
    {Array.from({ length: 140 }).map((_, i) => <circle key={i} cx={62 + random(`c${i}`) * 404} cy={1262 + random(`cy${i}`) * 244} r={1.6} fill="#7a5028" opacity={0.5} />)}
    {[
      [84, 1284, "#fff27a", "Sales call", "3 pm", -4],
      [222, 1296, "#ff9ec4", "Order more", "PAPER!", 3],
      [352, 1280, "#9ee0ff", "Fire drill", "Friday", -2],
      [150, 1404, "#b8f28a", "Best boss", "mug?", 4],
      [300, 1402, "#ffffff", "Team", "meeting", -3],
    ].map(([x, y, c, a, b, r], i) => (
      <g key={i} transform={`rotate(${r} ${Number(x) + 50} ${Number(y) + 50})`}>
        <rect x={Number(x)} y={Number(y)} width={104} height={96} fill={String(c)} style={{ filter: "drop-shadow(0 4px 4px rgba(0,0,0,0.35))" }} />
        <text x={Number(x) + 52} y={Number(y) + 42} fontFamily={HAND} fontWeight={700} fontSize={24} textAnchor="middle" fill="#2a2a2a">{String(a)}</text>
        <text x={Number(x) + 52} y={Number(y) + 72} fontFamily={HAND} fontWeight={700} fontSize={26} textAnchor="middle" fill="#c8302a">{String(b)}</text>
        <circle cx={Number(x) + 52} cy={Number(y) + 8} r={6} fill="#d33" />
      </g>
    ))}
    {/* water cooler */}
    <g>
      <ellipse cx={210} cy={1704} rx={86} ry={14} fill="rgba(0,0,0,0.4)" />
      <rect x={150} y={1520} width={120} height={180} rx={8} fill="#f1efe8" />
      <rect x={196} y={1560} width={28} height={18} rx={4} fill="#3a9ee0" />
      <path d="M160 1520 q-6 -110 50 -118 q56 8 50 118 Z" fill="url(#cooler)" opacity={0.85} />
      <rect x={196} y={1390} width={28} height={16} rx={4} fill="#3a9ee0" />
      <circle cx={190 + 8 * Math.sin(f / 20)} cy={1470 - ((f * 1.4) % 60)} r={5} fill="#ffffff" opacity={0.6} />
    </g>
    {/* shelf: binders + plant */}
    {["#3a6ad8", "#e23a3a", "#f5c518", "#2e7d43", "#6a6a7a"].map((c, i) => (
      <g key={i}>
        <rect x={664 + i * 44} y={1362} width={40} height={128} rx={3} fill={c} />
        <rect x={672 + i * 44} y={1388} width={24} height={34} rx={2} fill="#ffffff" opacity={0.85} />
        <circle cx={684 + i * 44} cy={1462} r={6} fill="#ffffff" opacity={0.7} />
      </g>
    ))}
    <Plant x={960} y={1436} s={0.8} />
    {/* desk: beige monitor, paper reams, jello with a stapler, mug */}
    <g>
      <rect x={560} y={1500} width={300} height={190} rx={14} fill="url(#crt)" />
      <rect x={580} y={1518} width={260} height={150} rx={8} fill="#2a6a8a" />
      <rect x={580} y={1518} width={260} height={150} rx={8} fill="#7fd8ff" opacity={0.25 + 0.05 * Math.sin(f / 4)} />
      <rect x={672} y={1690} width={76} height={20} fill="#bdb5a0" />
    </g>
    {[0, 1, 2].map((i) => <rect key={i} x={890} y={1684 - i * 26} width={150} height={24} fill={i % 2 ? "#f6f6f0" : "#ffffff"} stroke="#d8d8d0" />)}
    <g transform="translate(400 1706)">
      <path d="M-70 0 v-80 q0 -10 10 -12 h120 q10 2 10 12 v80 Z" fill="#ffd34d" opacity={0.78} />
      <rect x={-44} y={-58} width={88} height={22} rx={6} fill="#c8302a" />
      <rect x={-44} y={-40} width={88} height={10} rx={3} fill="#555" />
      <path d="M-60 -86 h110" stroke="#fff6a8" strokeWidth={6} opacity={0.6} strokeLinecap="round" />
    </g>
  </svg>
);

const DenProps: React.FC<{ f: number }> = ({ f }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs>
      {shade("gframe2", "#f6d47a", "#a8782a")}
      {shade("stool", "#6a3a20", "#3a1e10")}
    </defs>
    {/* framed clapperboard print */}
    <rect x={52} y={1250} width={400} height={280} fill="rgba(0,0,0,0.4)" transform="translate(10 14)" />
    <rect x={52} y={1250} width={400} height={280} fill="url(#gframe2)" />
    <rect x={74} y={1272} width={356} height={236} fill="#1d1d28" />
    <g transform="translate(150 1320) rotate(-6)">
      <rect x={0} y={40} width={200} height={130} rx={6} fill="#2a2a34" stroke="#ffffff" strokeWidth={4} />
      <g transform={`rotate(${-18 + 8 * Math.sin(f / 10)} 0 40)`}>
        <rect x={0} y={10} width={200} height={30} fill="#ffffff" />
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${10 + i * 40} 10 l20 0 l-14 30 l-20 0 Z`} fill="#1d1d28" />)}
      </g>
      <rect x={20} y={70} width={160} height={8} rx={4} fill="#ffffff" opacity={0.6} />
      <rect x={20} y={100} width={110} height={8} rx={4} fill="#ffffff" opacity={0.6} />
    </g>
    {/* popcorn on a stool */}
    <g>
      <ellipse cx={210} cy={1704} rx={90} ry={14} fill="rgba(0,0,0,0.45)" />
      <rect x={140} y={1560} width={140} height={22} rx={6} fill="url(#stool)" />
      <path d="M156 1582 L140 1700 M264 1582 L280 1700" stroke="#3a1e10" strokeWidth={12} strokeLinecap="round" />
      <path d="M150 1440 h120 l-14 120 h-92 Z" fill="#ffffff" />
      {[0, 1, 2].map((i) => <path key={i} d={`M${164 + i * 34} 1440 h16 l-4 120 h-14 Z`} fill="#e8323a" />)}
      {[[160, 1430], [186, 1418], [214, 1424], [242, 1416], [264, 1432], [200, 1404], [230, 1400]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={16} fill="#fff6dc" stroke="#f0d890" strokeWidth={2} />)}
    </g>
    {/* shelf: film reels + remote */}
    {[700, 800].map((x, i) => (
      <g key={i} transform={`translate(${x} 1430) rotate(${f * (i ? -1.2 : 1)})`}>
        <circle r={54} fill="#2a2a34" stroke="#9aa1aa" strokeWidth={6} />
        {[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={30 * Math.cos((k * 2 * Math.PI) / 5)} cy={30 * Math.sin((k * 2 * Math.PI) / 5)} r={11} fill="#0c0c10" />)}
        <circle r={8} fill="#9aa1aa" />
      </g>
    ))}
    <Plant x={960} y={1436} s={0.8} />
    {/* desk: remote, 3D glasses, bowl */}
    <rect x={600} y={1676} width={180} height={34} rx={14} fill="#1d1d24" transform="rotate(-8 690 1693)" />
    {[0, 1, 2].map((i) => <circle key={i} cx={630 + i * 30} cy={1690 - i * 4} r={6} fill={["#e8323a", "#7ed957", "#5ac8fa"][i]} />)}
    <g transform="translate(870 1700)">
      <rect x={-90} y={-46} width={180} height={12} fill="#ffffff" />
      <rect x={-84} y={-40} width={74} height={40} rx={8} fill="#ff3a5a" opacity={0.85} />
      <rect x={10} y={-40} width={74} height={40} rx={8} fill="#3ad0ff" opacity={0.85} />
    </g>
    <path d="M340 1630 h160 q0 70 -80 76 q-80 -6 -80 -76 Z" fill="#e8323a" />
    {[[360, 1626], [392, 1612], [424, 1620], [456, 1610], [480, 1626]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={15} fill="#fff6dc" />)}
  </svg>
);

const Snow: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill>
    {Array.from({ length: 46 }).map((_, i) => {
      const sp = 1 + random(`sn${i}`) * 2;
      const yy = ((random(`sy${i}`) * 2000 + f * sp) % 2000) - 40;
      const xx = random(`sx${i}`) * 1080 + Math.sin(f / 30 + i) * 16;
      const s = 3 + random(`sz${i}`) * 5;
      return <div key={i} style={{ position: "absolute", left: xx, top: yy, width: s, height: s, borderRadius: s, background: "#eef7ff", opacity: 0.25 + random(`so${i}`) * 0.4 }} />;
    })}
  </AbsoluteFill>
);

const PROPS: Partial<Record<RoomTheme, React.FC<{ f: number }>>> = { got: GotProps, friends: FriendsProps, bb: BbProps, bbt: BbtProps, office: OfficeProps, den: DenProps };

// The whole room behind a sign: wall, lights, shelf, props, desk, logo strip.
export const ShowRoom: React.FC<{ theme: RoomTheme; f: number; glow: string; on: number; lights?: boolean; props?: boolean }> = ({ theme, f, glow, on, lights = true, props = true }) => {
  const P = PROPS[theme];
  return (
    <AbsoluteFill>
      <TexWall theme={theme} glow={glow} on={on} />
      {lights ? (
        <AbsoluteFill style={{ transform: "translateY(64px)" }}>
          <FairyLights f={f} theme={theme} />
        </AbsoluteFill>
      ) : null}
      <Desk />
      {props ? <Shelf x={640} y={1490} w={400} /> : null}
      {props && P ? <P f={f} /> : null}
      {theme === "got" ? <Snow f={f} /> : null}
      <RoomLogo />
    </AbsoluteFill>
  );
};

// ---------- the sign: shape + material ----------
export const SIGN_W = 920;
export const SIGN_H = 560;
type Box = { x: number; y: number; w: number; h: number };
const burstPath = () => {
  const pts: string[] = [];
  const n = 18;
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
    const out = i % 2 === 0;
    const rx = out ? 452 : 384;
    const ry = out ? 272 : 222;
    pts.push(`${(460 + rx * Math.cos(a)).toFixed(1)} ${(280 + ry * Math.sin(a)).toFixed(1)}`);
  }
  return `M ${pts.join(" L ")} Z`;
};
const SHAPES: Record<SignShape, { d: string; box: Box; mat: "acrylic" | "slate" | "rust" | "plywood" | "walnut" }> = {
  banner: { d: "M60 40 H860 V420 L460 540 L60 420 Z", box: { x: 110, y: 70, w: 700, h: 330 }, mat: "slate" },
  bubble: { d: "M120 30 H800 Q880 30 880 110 V360 Q880 440 800 440 H330 L150 548 L220 440 H120 Q40 440 40 360 V110 Q40 30 120 30 Z", box: { x: 90, y: 60, w: 740, h: 350 }, mat: "acrylic" },
  plate: { d: "M70 70 L110 30 H810 L850 70 V480 L810 520 H110 L70 480 Z", box: { x: 120, y: 80, w: 680, h: 400 }, mat: "rust" },
  burst: { d: burstPath(), box: { x: 170, y: 120, w: 580, h: 320 }, mat: "acrylic" },
  clipboard: { d: "M70 60 H850 Q880 60 880 90 V530 Q880 560 850 560 H70 Q40 560 40 530 V90 Q40 60 70 60 Z", box: { x: 90, y: 130, w: 740, h: 390 }, mat: "plywood" },
  tv: { d: "M90 60 H830 Q890 60 890 120 V500 Q890 560 830 560 H90 Q30 560 30 500 V120 Q30 60 90 60 Z", box: { x: 95, y: 110, w: 600, h: 400 }, mat: "walnut" },
};
const MAT_TEX: Record<string, string> = { slate: "slate_floor", rust: "rusty_metal_sheet", plywood: "plywood", walnut: "walnut_veneer" };

const Screw: React.FC<{ x: number; y: number; brass?: boolean }> = ({ x, y, brass }) => (
  <g>
    <circle cx={x} cy={y + 2} r={11} fill="rgba(0,0,0,0.4)" />
    <circle cx={x} cy={y} r={11} fill={brass ? "#d6a84a" : "#b9bec6"} />
    <circle cx={x} cy={y} r={11} fill="url(#screwShine)" />
    <path d={`M${x - 6} ${y} H${x + 6}`} stroke="rgba(0,0,0,0.45)" strokeWidth={2.5} />
  </g>
);
const Chain: React.FC<{ x1: number; y1: number; x2: number; y2: number; c?: string }> = ({ x1, y1, x2, y2, c = "#8a8f96" }) => {
  const n = Math.max(4, Math.round(Math.hypot(x2 - x1, y2 - y1) / 22));
  const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const t = (i + 0.5) / n;
        return <ellipse key={i} cx={x1 + (x2 - x1) * t} cy={y1 + (y2 - y1) * t} rx={13} ry={7} fill="none" stroke={i % 2 ? c : mix(c, "#ffffff", 0.3)} strokeWidth={4} transform={`rotate(${ang + (i % 2 ? 90 : 0)} ${x1 + (x2 - x1) * t} ${y1 + (y2 - y1) * t})`} />;
      })}
    </g>
  );
};

export const ShapedSign: React.FC<{ spec: SignSpec; on: number; f: number; scale?: number; swapColor?: string }> = ({ spec, on, f, scale = 1, swapColor }) => {
  const S = SHAPES[spec.shape];
  const k = on >= 1 ? pulse(f, 46, 0.12) : on;
  const longest = Math.max(...spec.lines.map((l) => l.t.length));
  let fs = Math.min(130, Math.floor((S.box.w * 1.62) / Math.max(4, longest)));
  fs = Math.min(fs, Math.floor((S.box.h * 0.86) / (spec.lines.length * 1.04)));
  const tint = spec.tint ?? "#ffffff";
  const sway = spec.shape === "plate" ? Math.sin(f / 42) * 0.8 - 1.5 : spec.shape === "banner" ? Math.sin(f / 50) * 0.5 : 0;
  const pathAnim = (f * 1.2) % 64;
  return (
    <div style={{ position: "relative", width: SIGN_W, height: SIGN_H, transform: `scale(${scale}) rotate(${sway}deg)`, transformOrigin: "50% 0%" }}>
      {/* hangers behind */}
      <svg width={SIGN_W} height={SIGN_H} viewBox={`0 0 ${SIGN_W} ${SIGN_H}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <radialGradient id="screwShine" cx="0.35" cy="0.35" r="0.7">
            <stop offset="0" stopColor="#ffffff" stopOpacity={0.8} />
            <stop offset="0.5" stopColor="#ffffff" stopOpacity={0} />
            <stop offset="1" stopColor="#000000" stopOpacity={0.35} />
          </radialGradient>
          <linearGradient id="rod" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6a7078" />
            <stop offset="1" stopColor="#1d2024" />
          </linearGradient>
        </defs>
        {spec.shape === "banner" ? (
          <g>
            <rect x={10} y={-6} width={900} height={20} rx={10} fill="url(#rod)" />
            <circle cx={10} cy={4} r={18} fill="url(#rod)" />
            <circle cx={910} cy={4} r={18} fill="url(#rod)" />
            {[150, 770].map((x) => <ellipse key={x} cx={x} cy={22} rx={18} ry={24} fill="none" stroke="#2a2e34" strokeWidth={7} />)}
            <Chain x1={460} y1={-6} x2={460} y2={-120} c="#5a6068" />
          </g>
        ) : null}
        {spec.shape === "plate" ? (
          <g>
            <Chain x1={460} y1={-110} x2={150} y2={40} />
            <Chain x1={460} y1={-110} x2={770} y2={40} />
            <circle cx={460} cy={-112} r={12} fill="#6a6f76" />
          </g>
        ) : null}
        {spec.shape === "tv" ? (
          <g stroke="#2a2a30" strokeWidth={7} strokeLinecap="round">
            <path d="M460 62 L330 -80" />
            <path d="M460 62 L610 -90" />
            <circle cx={330} cy={-80} r={11} fill="#c8c8d0" />
            <circle cx={610} cy={-90} r={11} fill="#c8c8d0" />
          </g>
        ) : null}
        {spec.shape === "bubble" ? (
          <g>
            <path d="M120 -60 L250 34 M800 -60 L670 34" stroke="#c8a060" strokeWidth={3} />
            <circle cx={120} cy={-62} r={8} fill="#c8a060" />
            <circle cx={800} cy={-62} r={8} fill="#c8a060" />
          </g>
        ) : null}
      </svg>
      {/* body: drop shadow onto the wall + material */}
      <div style={{ position: "absolute", inset: 0, filter: "drop-shadow(0 26px 26px rgba(0,0,0,0.55))" }}>
        <div style={{ position: "absolute", inset: 0, clipPath: `path('${S.d}')` }}>
          {S.mat === "acrylic" ? (
            <>
              <AbsoluteFill style={{ background: `linear-gradient(150deg, ${tint}40, ${tint}18 45%, ${tint}30)` }} />
              <AbsoluteFill style={{ background: "rgba(10,8,14,0.38)" }} />
              <AbsoluteFill style={{ background: "linear-gradient(120deg, transparent 20%, rgba(255,255,255,0.14) 28%, transparent 36%)" }} />
            </>
          ) : (
            <>
              <Img src={tex(MAT_TEX[S.mat])} style={{ position: "absolute", left: 0, top: -180, width: SIGN_W, height: SIGN_W, objectFit: "cover", filter: S.mat === "slate" ? "brightness(0.75) saturate(0.6)" : S.mat === "rust" ? "brightness(0.6) saturate(1.1)" : S.mat === "plywood" ? "brightness(0.42) saturate(1.1)" : "brightness(0.7) saturate(1.2)" }} />
              <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,255,255,0.12), transparent 30%, rgba(0,0,0,0.4))" }} />
            </>
          )}
          {/* neon light washing the panel */}
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 50% at 50% 50%, ${spec.lines[spec.lines.length - 1].c}33, transparent 75%)`, opacity: on }} />
        </div>
      </div>
      {/* edges, screws, rivets, clip, TV knobs */}
      <svg width={SIGN_W} height={SIGN_H} viewBox={`0 0 ${SIGN_W} ${SIGN_H}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d={S.d} fill="none" stroke={S.mat === "acrylic" ? "rgba(255,255,255,0.65)" : S.mat === "slate" ? "#23272c" : S.mat === "rust" ? "#3a2418" : S.mat === "plywood" ? "#5a3a1e" : "#3a2414"} strokeWidth={S.mat === "acrylic" ? 3 : S.mat === "slate" ? 12 : 6} />
        {S.mat === "acrylic" ? <path d={S.d} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={10} transform="translate(460 280) scale(0.985) translate(-460 -280)" /> : null}
        {spec.shape === "banner" ? [[90, 70], [830, 70], [90, 400], [830, 400], [460, 505]].map(([x, y], i) => <Screw key={i} x={x} y={y} />) : null}
        {spec.shape === "bubble" ? [[110, 90], [810, 90], [110, 380], [810, 380]].map(([x, y], i) => <Screw key={i} x={x} y={y} brass />) : null}
        {spec.shape === "plate" ? Array.from({ length: 16 }).map((_, i) => {
          const side = Math.floor(i / 4);
          const t = ((i % 4) + 0.5) / 4;
          const [x, y] = side === 0 ? [110 + 700 * t, 54] : side === 1 ? [826, 100 + 360 * t] : side === 2 ? [110 + 700 * t, 496] : [94, 100 + 360 * t];
          return <Screw key={i} x={x} y={y} />;
        }) : null}
        {spec.shape === "burst" ? [[300, 170], [620, 170], [300, 390], [620, 390]].map(([x, y], i) => <Screw key={i} x={x} y={y} />) : null}
        {spec.shape === "clipboard" ? (
          <g>
            <rect x={340} y={20} width={240} height={86} rx={16} fill="#c9ced6" stroke="#7d848d" strokeWidth={4} />
            <rect x={352} y={30} width={216} height={22} rx={8} fill="#ffffff" opacity={0.45} />
            <ellipse cx={460} cy={20} rx={46} ry={26} fill="none" stroke="#9aa1aa" strokeWidth={10} />
          </g>
        ) : null}
        {spec.shape === "tv" ? (
          <g>
            <rect x={80} y={100} width={630} height={420} rx={46} fill="rgba(8,10,16,0.82)" stroke="#1a1410" strokeWidth={10} />
            <path d="M120 130 Q 250 110 330 140" stroke="rgba(255,255,255,0.18)" strokeWidth={14} fill="none" strokeLinecap="round" />
            {[200, 320].map((y) => (
              <g key={y}>
                <circle cx={800} cy={y} r={38} fill="#2a2018" />
                <circle cx={800} cy={y} r={30} fill="#d8c8a0" />
                <rect x={796} y={y - 26} width={8} height={22} rx={3} fill="#2a2018" transform={`rotate(${y === 200 ? 30 : -60} 800 ${y})`} />
              </g>
            ))}
            {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={760} y={400 + i * 18} width={80} height={8} rx={4} fill="#2a2018" />)}
          </g>
        ) : null}
        {spec.path ? (
          <path d={spec.path.d} fill="none" stroke={mix("#ffffff", spec.path.color, 0.5)} strokeWidth={6} strokeDasharray="20 14" strokeDashoffset={-pathAnim} strokeLinecap="round" opacity={0.3 + 0.7 * k} style={{ filter: on > 0.05 ? `drop-shadow(0 0 2px ${spec.path.color}) drop-shadow(0 0 6px ${spec.path.color}aa)` : "none" }} />
        ) : null}
      </svg>
      {/* neon text */}
      <div style={{ position: "absolute", left: S.box.x, top: S.box.y, width: S.box.w, height: S.box.h, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        {spec.lines.map((l, i) => {
          const c = swapColor ?? l.c;
          return (
            <NeonText key={i} color={c} size={fs} on={k} style={{ whiteSpace: "nowrap", color: on > 0.05 ? mix("#ffffff", c, 0.35) : `${c}33`, WebkitTextStroke: on > 0.05 ? `1.5px ${mix("#ffffff", c, 0.7)}` : undefined, textShadow: on > 0.05 ? `0 0 1px #fff, 0 0 3px ${c}, 0 0 7px ${c}, 0 0 14px ${c}99` : "none" }}>
              {l.t}
            </NeonText>
          );
        })}
      </div>
      {spec.icons?.map((ic, i) => (
        <div key={i} style={{ position: "absolute", left: ic.x - ic.size / 2, top: ic.y - ic.size / 2 }}>
          <NamedIcon name={ic.name} size={ic.size} color={ic.color ?? spec.lines[spec.lines.length - 1].c} on={Math.min(1, on) * k} crisp />
        </div>
      ))}
    </div>
  );
};

// small helpers used by the reel
export const roomLightOn = (f: number, at: number) => interpolate(f, [at, at + 16], [0.25, 1], clamp);
