// WeddingInviteReel: 1080x1920 @ 30fps motion-graphics wedding invitation (#Praharsh, Harsh & Pragyi).
// No invitation page is used as a picture: every card, frame, divider and line of text is drawn and
// animated in code. Only single elements cut out of the invitation are used (workspace/wedding-invite/
// reel/el/*.png: monogram, ceremony icons, couples, flowers). Original synthesized score (shehnai +
// dhol, 100 BPM → 18 frames per beat; 108 s); every scene starts on the beat grid.
import { loadFont as loadCinzel } from "@remotion/google-fonts/Cinzel";
import { loadFont as loadCormorant } from "@remotion/google-fonts/CormorantGaramond";
import { loadFont as loadGreatVibes } from "@remotion/google-fonts/GreatVibes";
import { loadFont as loadAmita } from "@remotion/google-fonts/Amita";
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  random,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const CINZEL = loadCinzel("normal", { weights: ["600", "700"], subsets: ["latin"] }).fontFamily;
loadCormorant("normal", { weights: ["600", "700"], subsets: ["latin"] });
const CORM = loadCormorant("italic", { weights: ["500", "600", "700"], subsets: ["latin"] }).fontFamily;
const VIBES = loadGreatVibes("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const AMITA = loadAmita("normal", { weights: ["700"], subsets: ["devanagari"] }).fontFamily;

const BASE = "wedding-invite/reel/";
// soundtrack (108 s). To use another song, drop it in reel/audio/ and point this at it.
const MUSIC = "audio/shaadi-shehnai-long.mp3";
const el = (n: string) => staticFile(`${BASE}el/${n}.png`);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const NAVY = "#13224d";
const CREAM = "#f7ecd2";

// Scene starts (frames). 144 = 8 beats.
const S = { hook: 0, p2: 216, p3: 504, p4: 936, p5: 1368, p6: 1800, p7: 2232, p8: 2592, outro: 2952 };
export const WEDDING_REEL_FRAMES = 3240;

// Each scene is authored on its own short timeline and played slower: inside a <Stretch k>, every
// animation (typing included) runs at 1/k speed. Outside a scene (background, dust) k = 1.
const StretchCtx = React.createContext(1);
const useF = () => useCurrentFrame() / React.useContext(StretchCtx);
const Stretch: React.FC<{ k: number; children: React.ReactNode }> = ({ k, children }) => <StretchCtx.Provider value={k}>{children}</StretchCtx.Provider>;

const GOLD_GRAD =
  "linear-gradient(105deg,#a8741f 0%,#e9c46a 18%,#fff6cf 28%,#f3d277 36%,#b8862b 50%,#f6e27a 64%,#fffbe6 72%,#d9a441 84%,#a8741f 100%)";

const useSpring = (at: number, damping = 13, stiffness = 120) => {
  const f = useF();
  const { fps } = useVideoConfig();
  return spring({ frame: f - at, fps, config: { damping, stiffness } });
};

// ---------------- shiny gold text ----------------
export const Gold: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; dark?: boolean }> = ({ children, style, dark }) => {
  const f = useF();
  const pos = ((f * 1.6) % 300) - 50;
  return (
    <span
      style={{
        backgroundImage: dark
          ? "linear-gradient(105deg,#7a4f0e 0%,#b07a1e 25%,#f3d277 33%,#a06a14 45%,#8a5a12 60%,#e0b04a 70%,#7a4f0e 100%)"
          : GOLD_GRAD,
        backgroundSize: "300% 100%",
        backgroundPosition: `${pos}% 50%`,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        WebkitBoxDecorationBreak: "clone",
        color: "transparent",
        filter: dark ? "drop-shadow(0 1px 0 rgba(255,255,255,0.6))" : "drop-shadow(0 0 14px rgba(255,214,120,0.45)) drop-shadow(0 3px 2px rgba(0,0,0,0.5))",
        ...style,
      }}
    >
      {children}
    </span>
  );
};

// ---------------- typewriter (layout fixed from frame 1: the unrevealed rest is invisible) ----------------
type TypeProps = {
  text: string;
  at: number;
  top: number;
  cps?: number;
  size: number;
  font?: string;
  weight?: number;
  italic?: boolean;
  spacing?: number;
  gold?: boolean;
  darkGold?: boolean;
  color?: string;
  width?: number;
  caret?: boolean;
  lh?: number;
  left?: number;
  outAt?: number;
};
const Type: React.FC<TypeProps> = ({
  text, at, top, cps = 24, size, font = CORM, weight = 600, italic = false, spacing = 0, gold = false, darkGold = false,
  color = CREAM, width = 980, caret = true, lh = 1.22, left, outAt,
}) => {
  const f = useF();
  const { fps } = useVideoConfig();
  const t = f - at;
  if (t < 0) return null;
  const rate = caret ? cps * 0.85 : cps;
  const n = Math.min(text.length, Math.floor((t * rate) / fps));
  const doneAt = at + Math.ceil((text.length * fps) / rate);
  const showCaret = caret && f < doneAt + 20 && Math.floor(f / 7) % 2 === 0;
  const op = outAt !== undefined ? interpolate(f, [outAt, outAt + 10], [1, 0], clamp) : 1;
  const vis = text.slice(0, n);
  const st: React.CSSProperties = { fontFamily: font, fontSize: size, fontWeight: weight, fontStyle: italic ? "italic" : "normal", letterSpacing: spacing };
  return (
    <div
      style={{
        position: "absolute", top, left: left ?? (1080 - width) / 2, width, textAlign: "center", whiteSpace: "pre-line",
        lineHeight: lh, opacity: op, ...st,
      }}
    >
      {gold || darkGold ? (
        <Gold dark={darkGold} style={st}>{vis}</Gold>
      ) : (
        <span style={{ color, textShadow: color === CREAM ? "0 2px 12px rgba(0,0,0,0.55)" : undefined }}>{vis}</span>
      )}
      <span
        style={{
          display: "inline-block", width: Math.max(3, size * 0.05), height: size * 0.8, marginLeft: 2, verticalAlign: "middle",
          background: "linear-gradient(#fff6cf,#d9a441)", boxShadow: "0 0 10px #f6e27a", opacity: showCaret ? 1 : 0,
        }}
      />
      <span style={{ opacity: 0 }}>{text.slice(n)}</span>
    </div>
  );
};

// ---------------- handwriting reveal for script names ----------------
const Write: React.FC<{ text: string; at: number; top: number; size: number; dur?: number; dark?: boolean; outAt?: number; left?: number }> = ({ text, at, top, size, dur = 34, dark, outAt, left }) => {
  const f = useF();
  if (f < at) return null;
  const p = interpolate(f, [at, at + dur], [0, 100], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const op = outAt !== undefined ? interpolate(f, [outAt, outAt + 10], [1, 0], clamp) : 1;
  return (
    <div style={{ position: "absolute", top, left: left ?? 0, width: left === undefined ? 1080 : 1080 - left, display: "flex", justifyContent: left === undefined ? "center" : "flex-start", opacity: op }}>
      <div style={{ position: "relative" }}>
        <div style={{ clipPath: `inset(-30% ${100 - p}% -30% 0)` }}>
          <Gold dark={dark} style={{ fontFamily: VIBES, fontSize: size, lineHeight: 1.3, whiteSpace: "nowrap", padding: "0.12em 0.32em" }}>{text}</Gold>
        </div>
        {p < 100 && (
          <div
            style={{
              position: "absolute", left: `${p}%`, top: "45%", width: 18, height: 18, borderRadius: 9, transform: "translate(-50%,-50%)",
              background: "#fffbe6", boxShadow: "0 0 20px 8px rgba(255,220,130,0.9)",
            }}
          />
        )}
      </div>
    </div>
  );
};

// ---------------- ornaments ----------------
const Divider: React.FC<{ at: number; top: number; width?: number; color?: string; dur?: number }> = ({ at, top, width = 560, color = "#d9a441", dur = 18 }) => {
  const f = useF();
  const p = interpolate(f, [at, at + dur], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  if (f < at) return null;
  const half = width / 2 - 26;
  return (
    <svg width={width} height={30} viewBox={`0 0 ${width} 30`} style={{ position: "absolute", top, left: (1080 - width) / 2, overflow: "visible" }}>
      <line x1={width / 2 - 24} y1={15} x2={width / 2 - 24 - half * p} y2={15} stroke={color} strokeWidth={2.5} strokeLinecap="round" />
      <line x1={width / 2 + 24} y1={15} x2={width / 2 + 24 + half * p} y2={15} stroke={color} strokeWidth={2.5} strokeLinecap="round" />
      <g transform={`translate(${width / 2},15) scale(${p}) rotate(${(1 - p) * 180})`}>
        <path d="M0,-13 L9,0 L0,13 L-9,0Z" fill={color} />
        <circle cx={-17} r={3.5} fill={color} />
        <circle cx={17} r={3.5} fill={color} />
      </g>
    </svg>
  );
};

export const Star: React.FC<{ x: number; y: number; size: number; phase: number; period?: number }> = ({ x, y, size, phase, period = 40 }) => {
  const f = useF();
  const k = (Math.sin(((f + phase) / period) * Math.PI * 2) + 1) / 2;
  const s = size * (0.2 + 0.8 * k ** 3);
  return (
    <svg width={s * 2} height={s * 2} viewBox="-1 -1 2 2"
      style={{ position: "absolute", left: x - s, top: y - s, opacity: 0.25 + 0.75 * k, transform: `rotate(${f * 1.5 + phase}deg)`, filter: "drop-shadow(0 0 6px #fff3b0)" }}>
      <path d="M0,-1 Q0.12,-0.12 1,0 Q0.12,0.12 0,1 Q-0.12,0.12 -1,0 Q-0.12,-0.12 0,-1Z" fill="#fff8dc" />
    </svg>
  );
};
export const Sparkles: React.FC<{ seed: string; count: number; box: [number, number, number, number]; size?: number }> = ({ seed, count, box, size = 22 }) => (
  <>
    {Array.from({ length: count }).map((_, i) => (
      <Star key={i} x={box[0] + random(`${seed}x${i}`) * box[2]} y={box[1] + random(`${seed}y${i}`) * box[3]}
        size={size * (0.5 + random(`${seed}s${i}`))} phase={random(`${seed}p${i}`) * 60} period={30 + random(`${seed}q${i}`) * 30} />
    ))}
  </>
);

// diagonal light band, either over a box or masked to an element's own shape
export const Sweep: React.FC<{ at: number; dur?: number; mask?: string; blend?: React.CSSProperties["mixBlendMode"] }> = ({ at, dur = 26, mask, blend = "overlay" }) => {
  const f = useF();
  if (f < at || f > at + dur) return null;
  const t = interpolate(f, [at, at + dur], [-60, 160], { ...clamp, easing: Easing.inOut(Easing.quad) });
  return (
    <div
      style={{
        position: "absolute", inset: 0, pointerEvents: "none", mixBlendMode: blend,
        background: `linear-gradient(110deg, rgba(255,255,255,0) ${t - 22}%, rgba(255,250,225,0.95) ${t}%, rgba(255,255,255,0) ${t + 22}%)`,
        ...(mask ? { WebkitMaskImage: `url(${mask})`, WebkitMaskSize: "100% 100%", maskImage: `url(${mask})`, maskSize: "100% 100%" } : {}),
      }}
    />
  );
};

// a cut-out element that pops in, breathes, gets a halo and a shine that follows its shape
const Pop: React.FC<{
  name: string; at: number; cx: number; cy: number; w: number; aspect: number; halo?: boolean; shineEvery?: number;
  from?: "pop" | "up" | "left" | "right" | "drop"; swing?: number; bob?: number; outAt?: number;
}> = ({ name, at, cx, cy, w, aspect, halo = true, shineEvery = 70, from = "pop", swing = 0, bob = 6, outAt }) => {
  const f = useF();
  const sp = useSpring(at, 11, 130);
  if (f < at) return null;
  const h = w * aspect;
  let tf = "";
  if (from === "pop") tf = `scale(${sp}) rotate(${(1 - sp) * -25}deg)`;
  if (from === "up") tf = `translateY(${(1 - sp) * 500}px)`;
  if (from === "left") tf = `translateX(${(1 - sp) * -700}px)`;
  if (from === "right") tf = `translateX(${(1 - sp) * 700}px)`;
  if (from === "drop") tf = `translateY(${(1 - sp) * -600}px)`;
  const sw = swing ? Math.sin((f - at) / 16) * swing : 0;
  const by = Math.sin((f - at) / 20) * bob;
  const op = interpolate(f, [at, at + 6], [0, 1], clamp) * (outAt !== undefined ? interpolate(f, [outAt, outAt + 10], [1, 0], clamp) : 1);
  const src = el(name);
  const k = f - at;
  return (
    <div style={{ position: "absolute", left: cx - w / 2, top: cy - h / 2, width: w, height: h, opacity: op, transform: tf }}>
      {halo && (
        <div style={{
          position: "absolute", left: "50%", top: "50%", width: w * 1.6, height: w * 1.6, transform: `translate(-50%,-50%) scale(${0.9 + 0.1 * Math.sin(f / 10)})`,
          background: "radial-gradient(circle, rgba(255,220,130,0.35) 0%, rgba(255,220,130,0) 60%)",
        }} />
      )}
      <div style={{ position: "absolute", inset: 0, transformOrigin: swing ? "50% 0%" : "50% 50%", transform: `translateY(${by}px) rotate(${sw}deg)` }}>
        <Img src={src} style={{ width: w, height: h, filter: "drop-shadow(0 10px 18px rgba(0,0,0,0.45))" }} />
        <Sweep at={at + 8 + Math.floor(Math.max(0, k - 8) / shineEvery) * shineEvery} dur={24} mask={src} blend="screen" />
      </div>
    </div>
  );
};

// corner flower cluster that blooms in and sways
const Flowers: React.FC<{ corner: "tl" | "br" | "tr" | "bl"; at: number; w: number; x?: number; y?: number }> = ({ corner, at, w, x, y }) => {
  const f = useF();
  const sp = useSpring(at, 14, 90);
  const src = corner === "tl" || corner === "tr" ? "flowers_tl" : "flowers_br";
  const aspect = src === "flowers_tl" ? 356 / 442 : 491 / 495;
  const h = w * aspect;
  const flip = corner === "tr" || corner === "bl" ? -1 : 1;
  const left = x ?? (corner === "tl" || corner === "bl" ? -20 : 1080 - w + 20);
  const top = y ?? (corner === "tl" || corner === "tr" ? -20 : 1920 - h + 20);
  const origin = corner === "tl" ? "0% 0%" : corner === "tr" ? "100% 0%" : corner === "bl" ? "0% 100%" : "100% 100%";
  return (
    <div style={{
      position: "absolute", left, top, width: w, height: h, transformOrigin: origin,
      transform: `scaleX(${flip}) scale(${sp}) rotate(${(1 - sp) * 30 + Math.sin(f / 30) * 1.5}deg)`, opacity: Math.min(1, sp * 2),
    }}>
      <Img src={el(src)} style={{ width: w, height: h, filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.4))" }} />
      <Sweep at={at + 20} dur={30} mask={el(src)} blend="screen" />
    </div>
  );
};

// pill chip with text
const Chip: React.FC<{ text: string; at: number; top: number; size?: number; dark?: boolean; left?: number }> = ({ text, at, top, size = 40, dark, left }) => {
  const f = useF();
  const sp = useSpring(at, 12, 160);
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", top, left: left ?? 0, width: left === undefined ? 1080 : 1080 - left, display: "flex", justifyContent: left === undefined ? "center" : "flex-start" }}>
      <div style={{
        position: "relative", transform: `scaleX(${sp})`, transformOrigin: left === undefined ? "50% 50%" : "0% 50%", padding: `${size * 0.22}px ${size * 0.9}px`, borderRadius: 999,
        border: "2.5px solid #e2b85a", background: dark ? "rgba(255,248,230,0.85)" : "rgba(13,26,62,0.75)",
        boxShadow: "0 0 24px rgba(246,201,90,0.35), inset 0 0 14px rgba(246,201,90,0.25)",
        fontFamily: CORM, fontWeight: 700, fontSize: size, color: dark ? NAVY : CREAM, whiteSpace: "nowrap", overflow: "hidden",
      }}>
        <span style={{ opacity: interpolate(f, [at + 6, at + 14], [0, 1], clamp) }}>{text}</span>
        <Sweep at={at + 14} dur={22} blend="screen" />
      </div>
    </div>
  );
};

// gold map pin that drops in and sends out a ripple (inline, sits next to the venue name)
const PinIcon: React.FC<{ at: number; size?: number }> = ({ at, size = 56 }) => {
  const f = useF();
  const sp = useSpring(at, 8, 160);
  const ring = (((f - at) % 36) + 36) % 36 / 36;
  return (
    <div style={{ position: "relative", width: size, height: size * 1.25, flexShrink: 0, opacity: f < at ? 0 : 1 }}>
      <div style={{ position: "absolute", left: size * 0.1, top: size * 1.08, width: size * 0.8, height: size * 0.26, borderRadius: "50%", border: "3px solid #f6e27a", transform: `scale(${0.5 + ring})`, opacity: (1 - ring) * 0.9 }} />
      <svg width={size} height={size * 1.25} viewBox="0 0 60 76" style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - sp) * -160}px)`, filter: "drop-shadow(0 6px 8px rgba(0,0,0,0.5))" }}>
        <defs>
          <linearGradient id="pg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#fff6cf" /><stop offset="0.5" stopColor="#e2b04a" /><stop offset="1" stopColor="#9a6a1a" /></linearGradient>
        </defs>
        <path d="M30,74 C30,74 4,44 4,28 A26,26 0 1 1 56,28 C56,44 30,74 30,74Z" fill="url(#pg)" />
        <circle cx={30} cy={28} r={10} fill={NAVY} />
      </svg>
    </div>
  );
};

// small typewriter span for use inside flex layouts (layout fixed: the rest is invisible)
const TypeSpan: React.FC<{ text: string; at: number; cps?: number; style: React.CSSProperties }> = ({ text, at, cps = 26, style }) => {
  const f = useF();
  const { fps } = useVideoConfig();
  const n = f < at ? 0 : Math.min(text.length, Math.floor(((f - at) * cps) / fps));
  return (
    <span style={{ whiteSpace: "pre-line", ...style }}>
      {text.slice(0, n)}
      <span style={{ opacity: 0 }}>{text.slice(n)}</span>
    </span>
  );
};

// venue card: glass navy panel, gold double frame, VENUE header with ornaments, pin + name + address
const Venue: React.FC<{ at: number; top: number; name: string; address?: string; width?: number }> = ({ at, top, name, address, width = 860 }) => {
  const f = useF();
  const sp = useSpring(at, 13, 120);
  if (f < at) return null;
  const line = interpolate(f, [at + 6, at + 22], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ position: "absolute", top, left: (1080 - width) / 2, width, opacity: interpolate(sp, [0, 0.4], [0, 1], clamp), transform: `translateY(${(1 - sp) * 60}px) scale(${0.92 + 0.08 * sp})` }}>
      <div style={{
        position: "relative", borderRadius: 30, padding: "26px 40px 32px", overflow: "hidden",
        background: "linear-gradient(160deg, rgba(27,47,99,0.92), rgba(9,18,46,0.92))",
        border: "2.5px solid #e2b85a", boxShadow: "0 24px 60px rgba(0,0,0,0.55), 0 0 40px rgba(246,201,90,0.22), inset 0 0 0 8px rgba(13,26,62,0.9), inset 0 0 0 9.5px rgba(226,184,90,0.55)",
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>
          <div style={{ width: 150 * line, height: 2, background: "linear-gradient(90deg, rgba(226,184,90,0), #e2b85a)" }} />
          <svg width={16} height={16} viewBox="-8 -8 16 16"><path d="M0,-7 L5,0 L0,7 L-5,0Z" fill="#e2b85a" /></svg>
          <Gold style={{ fontFamily: CINZEL, fontWeight: 700, fontSize: 32, letterSpacing: 12, paddingLeft: 12 }}>VENUE</Gold>
          <svg width={16} height={16} viewBox="-8 -8 16 16"><path d="M0,-7 L5,0 L0,7 L-5,0Z" fill="#e2b85a" /></svg>
          <div style={{ width: 150 * line, height: 2, background: "linear-gradient(90deg, #e2b85a, rgba(226,184,90,0))" }} />
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20, marginTop: 18 }}>
          <PinIcon at={at + 10} size={50} />
          <TypeSpan text={name} at={at + 16} cps={22} style={{ fontFamily: CORM, fontWeight: 700, fontSize: 58, color: CREAM, lineHeight: 1.1 }} />
        </div>
        {address && (
          <div style={{ textAlign: "center", marginTop: 10 }}>
            <TypeSpan text={address} at={at + 16 + Math.ceil((name.length * 30) / 22)} cps={30} style={{ fontFamily: CORM, fontStyle: "italic", fontWeight: 600, fontSize: 40, color: "rgba(247,236,210,0.85)", lineHeight: 1.2 }} />
          </div>
        )}
        <Sweep at={at + 30} dur={30} blend="screen" />
      </div>
    </div>
  );
};

// reception night: draped fairy-light garlands with chasing twinkle + gold fireworks
const Garlands: React.FC<{ at: number }> = ({ at }) => {
  const f = useF();
  if (f < at) return null;
  const strings = [
    { y0: 1460, sag: 150, n: 22, grow: 0 },
    { y0: 1560, sag: 170, n: 24, grow: 8 },
    { y0: 1670, sag: 150, n: 22, grow: 16 },
  ];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <radialGradient id="bulb"><stop offset="0" stopColor="#fffbe6" /><stop offset="0.35" stopColor="#ffd36b" /><stop offset="1" stopColor="rgba(255,190,70,0)" /></radialGradient>
      </defs>
      {strings.map((st, si) => {
        const p = interpolate(f, [at + st.grow, at + st.grow + 24], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
        const pts = Array.from({ length: 41 }, (_, i) => {
          const x = -40 + (1160 * i) / 40;
          const u = (x - 540) / 600;
          return [x, st.y0 + st.sag * (1 - u * u)];
        });
        const d = pts.map((q, i) => `${i ? "L" : "M"}${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" ");
        return (
          <g key={si}>
            <path d={d} fill="none" stroke="rgba(226,184,90,0.6)" strokeWidth={2} strokeDasharray={1400} strokeDashoffset={1400 * (1 - p)} />
            {Array.from({ length: st.n }).map((_, i) => {
              const t = (i + 0.5) / st.n;
              if (t > p) return null;
              const x = -40 + 1160 * t;
              const u = (x - 540) / 600;
              const y = st.y0 + st.sag * (1 - u * u) + 10;
              const chase = (Math.sin((f - at) / 5 - i * 0.9 + si * 2) + 1) / 2;
              const r = 15 + 9 * chase;
              return (
                <g key={i}>
                  <circle cx={x} cy={y} r={r} fill="url(#bulb)" opacity={0.45 + 0.55 * chase} />
                  <circle cx={x} cy={y} r={3.6} fill="#fff6d8" />
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
};

const Fireworks: React.FC<{ at: number }> = ({ at }) => {
  const f = useF();
  const bursts = [
    { x: 250, y: 1330, t: 0, r: 150 },
    { x: 820, y: 1290, t: 20, r: 170 },
    { x: 540, y: 1380, t: 42, r: 130 },
    { x: 150, y: 1500, t: 64, r: 110 },
    { x: 930, y: 1480, t: 80, r: 120 },
  ];
  const period = 100;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {bursts.map((b, bi) => {
        const local = f - at - b.t;
        if (local < 0) return null;
        const k = (local % period) / 34;
        if (k > 1) return null;
        const e = 1 - (1 - k) ** 3;
        const fade = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
        const rays = 22;
        return (
          <g key={bi} opacity={fade}>
                        {Array.from({ length: rays }).map((_, i) => {
              const a = (i / rays) * Math.PI * 2 + bi;
              const r1 = b.r * e, r0 = Math.max(0, r1 - 50);
              const sag = 26 * k * k;
              return (
                <g key={i}>
                  <line x1={b.x + Math.cos(a) * r0} y1={b.y + Math.sin(a) * r0 + sag * 0.5} x2={b.x + Math.cos(a) * r1} y2={b.y + Math.sin(a) * r1 + sag}
                    stroke={i % 3 === 0 ? "#fff3c4" : "#f2c255"} strokeWidth={3} strokeLinecap="round" />
                  <circle cx={b.x + Math.cos(a) * r1} cy={b.y + Math.sin(a) * r1 + sag} r={4} fill="#fffbe6" />
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
};


// ---------------- vector artwork (crisp at any size) ----------------
// Gold gradient that slowly slides, so every icon carries the same moving shine.
export const GoldDefs: React.FC<{ id: string }> = ({ id }) => {
  const f = useF();
  const shift = ((f / 45) % 2) - 1;
  return (
    <defs>
      <linearGradient id={`${id}g`} x1="-50" y1="-50" x2="50" y2="50" gradientUnits="userSpaceOnUse" spreadMethod="reflect" gradientTransform={`translate(${shift * 100} ${shift * 100})`}>
        <stop offset="0" stopColor="#a8741f" />
        <stop offset="0.3" stopColor="#f3d277" />
        <stop offset="0.42" stopColor="#fffbe6" />
        <stop offset="0.55" stopColor="#e2b04a" />
        <stop offset="1" stopColor="#a8741f" />
      </linearGradient>
      <radialGradient id={`${id}m`} cx="0" cy="-10" r="60" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#24407e" />
        <stop offset="1" stopColor="#0b1638" />
      </radialGradient>
    </defs>
  );
};

export type IconKind = "kalash" | "book" | "mehendi" | "mandap" | "thali" | "rings" | "haldi" | "dhol" | "agni" | "glasses";
// each icon: stroked line art (drawn on) + soft accent fills (fade in after)
export const ICONS: Record<IconKind, { lines: string[]; fills?: string[]; dots?: [number, number, number][] }> = {
  kalash: {
    lines: [
      "M-21,0 C-33,8 -31,30 -13,35 L13,35 C31,30 33,8 21,0 Z",
      "M-15,0 L-17,-8 L17,-8 L15,0",
      "M-19,-8 L19,-8",
      "M-10,-9 C-12,-26 12,-26 10,-9",
      "M0,-23 L0,-30",
      "M-11,-10 C-24,-20 -33,-15 -38,-8 C-29,-7 -20,-8 -11,-10 Z",
      "M11,-10 C24,-20 33,-15 38,-8 C29,-7 20,-8 11,-10 Z",
      "M-27,15 C-10,22 10,22 27,15",
    ],
    fills: ["M-10,-9 C-12,-26 12,-26 10,-9 Z", "M-21,0 C-33,8 -31,30 -13,35 L13,35 C31,30 33,8 21,0 Z"],
    dots: [[-12, 24, 2.2], [0, 26, 2.2], [12, 24, 2.2]],
  },
  book: {
    lines: [
      "M0,-16 C-14,-24 -31,-22 -40,-18 L-40,24 C-31,20 -14,20 0,27 Z",
      "M0,-16 C14,-24 31,-22 40,-18 L40,24 C31,20 14,20 0,27 Z",
      "M-33,-8 C-23,-11 -13,-9 -6,-6", "M-33,0 C-23,-3 -13,-1 -6,2", "M-33,8 C-23,5 -13,7 -6,10",
      "M33,-8 C23,-11 13,-9 6,-6", "M33,0 C23,-3 13,-1 6,2", "M33,8 C23,5 13,7 6,10",
      "M0,-26 C-4,-31 -2,-36 0,-40 C2,-36 4,-31 0,-26 Z",
    ],
    fills: ["M0,-26 C-4,-31 -2,-36 0,-40 C2,-36 4,-31 0,-26 Z"],
  },
  mehendi: {
    lines: [
      "M8,36 C-26,36 -38,8 -24,-12 C-14,-26 6,-32 12,-44 C18,-28 34,-8 32,12 C30,26 22,36 8,36 Z",
      "M7,25 C-13,25 -21,7 -13,-7 C-7,-17 5,-23 9,-30 C13,-18 21,-4 19,8 C17,18 13,25 7,25 Z",
      "M4,10 C-4,10 -5,0 2,-1 C8,-2 9,6 4,7",
    ],
    fills: ["M7,25 C-13,25 -21,7 -13,-7 C-7,-17 5,-23 9,-30 C13,-18 21,-4 19,8 C17,18 13,25 7,25 Z"],
    dots: [[-30, 14, 2.2], [-31, 0, 2.2], [-24, -16, 2.2], [-12, -28, 2.2], [24, -18, 2.2], [36, 2, 2.2], [32, 22, 2.2], [20, 38, 2.2], [-12, 36, 2.2]],
  },
  mandap: {
    lines: [
      "M-36,-14 C-30,-34 30,-34 36,-14", "M0,-31 L0,-40",
      "M-41,-14 L41,-14 L41,-8 L-41,-8 Z",
      "M-34,-8 L-34,34", "M-29,-8 L-29,34", "M29,-8 L29,34", "M34,-8 L34,34",
      "M-29,-8 C-20,12 -10,6 -5,-8", "M29,-8 C20,12 10,6 5,-8",
      "M-43,34 L43,34 L43,40 L-43,40 Z",
      "M0,30 C-7,22 -3,15 0,9 C3,15 7,22 0,30 Z",
    ],
    fills: ["M-36,-14 C-30,-34 30,-34 36,-14 Z", "M0,30 C-7,22 -3,15 0,9 C3,15 7,22 0,30 Z"],
    dots: [[0, -42, 3]],
  },
  thali: {
    lines: [
      "M-42,14 A42,13 0 1,0 42,14 A42,13 0 1,0 -42,14 Z",
      "M-33,14 A33,8 0 1,0 33,14 A33,8 0 1,0 -33,14 Z",
      "M-13,4 A13,13 0 1,1 13,4", "M0,-9 C-2,-16 3,-20 6,-22",
      "M-30,8 A9,9 0 1,1 -14,8", "M14,8 A9,9 0 1,1 30,8",
      "M-6,-22 C-16,-30 -24,-26 -28,-20 C-20,-19 -13,-20 -6,-22 Z",
    ],
    fills: ["M-13,4 A13,13 0 1,1 13,4 Z", "M-30,8 A9,9 0 1,1 -14,8 Z", "M14,8 A9,9 0 1,1 30,8 Z"],
  },
  rings: {
    lines: [
      "M-28,12 A17,17 0 1,0 6,12 A17,17 0 1,0 -28,12 Z",
      "M-6,12 A17,17 0 1,0 28,12 A17,17 0 1,0 -6,12 Z",
      "M-9,-22 L9,-22 L14,-15 L0,-3 L-14,-15 Z",
      "M-14,-15 L14,-15", "M-4,-22 L-6,-15 L0,-3 L6,-15 L4,-22",
      "M-24,-30 L-19,-24", "M24,-30 L19,-24", "M0,-36 L0,-29",
    ],
    fills: ["M-9,-22 L9,-22 L14,-15 L0,-3 L-14,-15 Z"],
  },
  haldi: {
    lines: [
      "M-34,2 C-30,28 30,28 34,2 Z",
      "M-26,2 C-18,-12 18,-12 26,2",
      "M-34,2 C-40,-10 -36,-26 -24,-32 C-26,-20 -30,-10 -34,2 Z",
      "M34,2 C40,-10 36,-26 24,-32 C26,-20 30,-10 34,2 Z",
      "M-14,34 L14,34",
    ],
    fills: ["M-26,2 C-18,-12 18,-12 26,2 Z", "M-34,2 C-30,28 30,28 34,2 Z"],
    dots: [[-8, -18, 2.6], [6, -22, 2.2], [14, -14, 2], [0, -28, 1.8]],
  },
  dhol: {
    lines: [
      "M-28,-16 L28,-16 C35,-16 35,16 28,16 L-28,16 C-35,-16 -35,16 -28,-16",
      "M-28,-16 C-35,-16 -35,16 -28,16 C-21,16 -21,-16 -28,-16 Z",
      "M28,-16 C35,-16 35,16 28,16 C21,16 21,-16 28,-16 Z",
      "M-22,-16 L-13,16 L-4,-16 L5,16 L14,-16 L22,16",
      "M-28,-16 C-18,-42 18,-42 28,-16",
      "M-44,-36 L-32,-20", "M44,-36 L32,-20",
    ],
    fills: ["M-28,-16 L28,-16 L28,16 L-28,16 Z"],
    dots: [[-45, -37, 3], [45, -37, 3]],
  },
  agni: {
    lines: [
      "M-26,10 L26,10 L20,30 L-20,30 Z",
      "M-33,30 L33,30 L33,37 L-33,37 Z",
      "M0,8 C-15,-6 -9,-22 0,-36 C4,-22 15,-14 11,-2 C9,4 5,8 0,8 Z",
      "M-12,8 C-21,0 -18,-10 -14,-16 C-12,-8 -6,-4 -8,4",
      "M12,8 C21,0 18,-10 14,-16 C12,-8 6,-4 8,4",
      "M-44,4 A44,14 0 0,0 44,4",
    ],
    fills: ["M0,8 C-15,-6 -9,-22 0,-36 C4,-22 15,-14 11,-2 C9,4 5,8 0,8 Z", "M-26,10 L26,10 L20,30 L-20,30 Z"],
  },
  glasses: {
    lines: [
      "M-31,-30 L-13,-34 L-10,-6 C-9,3 -20,6 -23,-2 Z", "M-17,1 L-13,24", "M-21,25 L-5,22",
      "M31,-30 L13,-34 L10,-6 C9,3 20,6 23,-2 Z", "M17,1 L13,24", "M21,25 L5,22",
      "M0,-40 L0,-46", "M-7,-38 L-11,-43", "M7,-38 L11,-43",
    ],
    fills: ["M-29,-20 L-12,-23 L-10,-6 C-9,3 -20,6 -23,-2 Z", "M29,-20 L12,-23 L10,-6 C9,3 20,6 23,-2 Z"],
  },
};

// medallion: navy disc + double gold ring + halo; the icon draws itself in gold, then fills glow in
export const EventIcon: React.FC<{ kind: IconKind; at: number; cx: number; cy: number; size: number; medallion?: boolean }> = ({ kind, at, cx, cy, size, medallion = true }) => {
  const f = useF();
  const id = React.useId().replace(/:/g, "");
  const sp = useSpring(at, 11, 140);
  if (f < at) return null;
  const draw = interpolate(f, [at + 4, at + 28], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const fill = interpolate(f, [at + 22, at + 36], [0, 1], clamp);
  const ring = interpolate(f, [at, at + 20], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const ic = ICONS[kind];
  const glow = 0.5 + 0.5 * Math.sin((f - at) / 10);
  return (
    <svg width={size} height={size} viewBox="-60 -60 120 120"
      style={{ position: "absolute", left: cx - size / 2, top: cy - size / 2, overflow: "visible", transform: `scale(${sp}) rotate(${(1 - sp) * -30}deg)` }}>
      <GoldDefs id={id} />
      <circle r={58} fill="rgba(255,214,120,0.10)" opacity={0.6 + 0.4 * glow} />
      {medallion && (
        <>
          <circle r={52} fill={`url(#${id}m)`} />
          <circle r={52} fill="none" stroke={`url(#${id}g)`} strokeWidth={3} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ring} transform="rotate(-90)" />
          <circle r={46.5} fill="none" stroke="rgba(226,184,90,0.55)" strokeWidth={1} />
        </>
      )}
      <g transform={medallion ? "scale(0.88)" : undefined}>
        {(ic.fills ?? []).map((d, i) => <path key={`f${i}`} d={d} fill={`url(#${id}g)`} opacity={0.3 * fill} />)}
        {ic.lines.map((d, i) => (
          <path key={i} d={d} fill="none" stroke={`url(#${id}g)`} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"
            pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
        ))}
        {(ic.dots ?? []).map(([x, y, r], i) => <circle key={`d${i}`} cx={x} cy={y} r={r * fill} fill="#f6e27a" />)}
      </g>
    </svg>
  );
};

// PH monogram drawn in vector (seal, opening card, closing, outro)
export const Monogram: React.FC<{ size: number; at?: number }> = ({ size, at = 0 }) => {
  const f = useF();
  const id = React.useId().replace(/:/g, "");
  const leaf = interpolate(f, [at + 10, at + 30], [0, 1], clamp);
  return (
    <svg width={size} height={size} viewBox="-60 -60 120 120" style={{ display: "block", overflow: "visible", filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.5))" }}>
      <GoldDefs id={id} />
      <circle r={57} fill={`url(#${id}g)`} />
      <circle r={52} fill={`url(#${id}m)`} />
      <circle r={48} fill="none" stroke="rgba(226,184,90,0.6)" strokeWidth={1} />
      <text x={-13} y={4} textAnchor="middle" fontFamily={CORM} fontWeight={700} fontStyle="normal" fontSize={50} fill={`url(#${id}g)`}>P</text>
      <text x={13} y={33} textAnchor="middle" fontFamily={CORM} fontWeight={700} fontStyle="normal" fontSize={50} fill={`url(#${id}g)`}>H</text>
      <path d="M-30,30 C-14,22 -2,6 2,-8 C6,-22 18,-28 26,-30" fill="none" stroke={`url(#${id}g)`} strokeWidth={1.6} strokeLinecap="round" />
      <g opacity={leaf} transform={`translate(22,-24) scale(${0.6 + 0.4 * leaf})`}>
        <path d="M0,0 L10,-14" stroke={`url(#${id}g)`} strokeWidth={1.4} />
        {[[2, -3, -40], [5, -7, 30], [7, -10, -40], [9, -13, 30]].map(([x, y, r], i) => (
          <ellipse key={i} cx={x} cy={y} rx={4.2} ry={1.8} transform={`rotate(${r} ${x} ${y})`} fill={`url(#${id}g)`} />
        ))}
      </g>
    </svg>
  );
};

// hanging lantern (vector) that swings on its chain
export const Lantern: React.FC<{ at: number; x: number; len: number; size: number; dir?: number }> = ({ at, x, len, size, dir = 1 }) => {
  const f = useF();
  const id = React.useId().replace(/:/g, "");
  const sp = useSpring(at, 9, 90);
  if (f < at) return null;
  const sw = Math.sin((f - at) / 18) * 7 * dir;
  const glow = 0.6 + 0.4 * Math.sin((f - at) / 6 + x);
  return (
    <svg width={size} height={len + size * 1.6} viewBox={`-30 0 60 ${((len + size * 1.6) / size) * 60}`}
      style={{ position: "absolute", left: x - size / 2, top: -10 - (1 - sp) * 300, overflow: "visible", transformOrigin: "50% 0%", transform: `rotate(${sw}deg)` }}>
      <GoldDefs id={id} />
      {(() => {
        const L = (len / size) * 60;
        return (
          <g>
            <line x1={0} y1={0} x2={0} y2={L} stroke={`url(#${id}g)`} strokeWidth={1.6} strokeDasharray="3 2" />
            <circle cx={0} cy={L + 40} r={34} fill="rgba(255,200,90,0.25)" opacity={glow} />
            <path d={`M-12,${L + 14} C-14,${L + 4} 14,${L + 4} 12,${L + 14} Z`} fill={`url(#${id}g)`} />
            <path d={`M-16,${L + 16} L16,${L + 16} L20,${L + 40} L12,${L + 64} L-12,${L + 64} L-20,${L + 40} Z`} fill="rgba(255,190,80,0.35)" stroke={`url(#${id}g)`} strokeWidth={2.2} />
            <path d={`M-18,${L + 40} L18,${L + 40} M0,${L + 16} L0,${L + 64} M-10,${L + 16} L-14,${L + 64} M10,${L + 16} L14,${L + 64}`} stroke={`url(#${id}g)`} strokeWidth={1.2} opacity={0.8} />
            <circle cx={0} cy={L + 40} r={6} fill="#fff3c4" opacity={glow} />
            <path d={`M-8,${L + 64} L8,${L + 64} L0,${L + 80} Z`} fill={`url(#${id}g)`} />
          </g>
        );
      })()}
    </svg>
  );
};

// row of lit diyas with flickering flames
const Diyas: React.FC<{ at: number; top: number; count?: number }> = ({ at, top, count = 5 }) => {
  const f = useF();
  const id = React.useId().replace(/:/g, "");
  if (f < at) return null;
  return (
    <svg width={1080} height={200} viewBox="0 0 1080 200" style={{ position: "absolute", left: 0, top, overflow: "visible" }}>
      <GoldDefs id={id} />
      {Array.from({ length: count }).map((_, i) => {
        const x = 1080 * ((i + 1) / (count + 1));
        const a = at + i * 5;
        const sp = interpolate(f, [a, a + 14], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
        const lit = interpolate(f, [a + 10, a + 18], [0, 1], clamp);
        const fl = Math.sin((f + i * 7) / 3) * 0.08 + Math.sin((f + i * 13) / 5) * 0.06;
        return (
          <g key={i} transform={`translate(${x} 130) scale(${sp * 1.9})`}>
            <ellipse cx={0} cy={-22} rx={26} ry={30} fill="rgba(255,176,60,0.35)" opacity={lit * (0.7 + 0.3 * Math.sin((f + i * 9) / 4))} style={{ filter: "blur(6px)" }} />
            <path d="M-26,0 C-20,16 20,16 26,0 C12,6 -12,6 -26,0 Z" fill={`url(#${id}g)`} />
            <path d="M-26,0 C-12,-6 12,-6 26,0" fill="none" stroke={`url(#${id}g)`} strokeWidth={2} />
            <g opacity={lit} transform={`translate(0 -4) scale(${1 + fl} ${1 - fl})`}>
              <path d="M0,0 C-7,-8 -5,-18 0,-28 C5,-18 7,-8 0,0 Z" fill="#ffb53d" />
              <path d="M0,-2 C-3,-7 -2,-13 0,-18 C2,-13 3,-7 0,-2 Z" fill="#fff6cf" />
            </g>
          </g>
        );
      })}
    </svg>
  );
};

// monogram that pops in with a halo and gently floats
const MonoPop: React.FC<{ at: number; cx: number; cy: number; size: number }> = ({ at, cx, cy, size }) => {
  const f = useF();
  const sp = useSpring(at, 11, 130);
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: cx - size / 2, top: cy - size / 2, width: size, height: size, transform: `translateY(${Math.sin((f - at) / 20) * 3}px) scale(${sp}) rotate(${(1 - sp) * -25}deg)` }}>
      <div style={{ position: "absolute", left: "50%", top: "50%", width: size * 1.6, height: size * 1.6, transform: "translate(-50%,-50%)", background: "radial-gradient(circle, rgba(255,220,130,0.35) 0%, rgba(255,220,130,0) 60%)" }} />
      <div style={{ position: "relative" }}><Monogram size={size} at={at} /></div>
    </div>
  );
};

// one centred layout for every function on every day: medallion icon, script name, time pill
const EventRow: React.FC<{ kind: IconKind; name: string; time: string; at: number; y: number }> = ({ kind, name, time, at, y }) => (
  <>
    <EventIcon kind={kind} at={at} cx={540} cy={y + 58} size={116} />
    <Write text={name} at={at + 10} top={y + 104} size={name.length > 17 ? 72 : 80} dur={26} />
    <Chip text={time} at={at + 28} top={y + 222} size={34} />
  </>
);

// pointed (Mughal) arch outline for a w x h window
export const archPath = (w: number, h: number) => {
  const sp = h * 0.36;
  return `M0,${h} L0,${sp} C0,${sp * 0.45} ${w * 0.22},${sp * 0.22} ${w * 0.36},${sp * 0.12} C${w * 0.44},${sp * 0.07} ${w * 0.485},${sp * 0.03} ${w / 2},0 C${w * 0.515},${sp * 0.03} ${w * 0.56},${sp * 0.07} ${w * 0.64},${sp * 0.12} C${w * 0.78},${sp * 0.22} ${w},${sp * 0.45} ${w},${sp} L${w},${h} Z`;
};

// a scene from the invitation shown through a gold Mughal arch: frame draws on, slow push-in, shine
const ArchWindow: React.FC<{ src: string; at: number; top: number; w: number; h: number; imgW: number; aspect: number; sky: string }> = ({ src, at, top, w, h, imgW, aspect, sky }) => {
  const f = useF();
  const id = React.useId().replace(/:/g, "");
  const sp = useSpring(at, 14, 100);
  if (f < at) return null;
  const draw = interpolate(f, [at, at + 30], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const zoom = 1 + interpolate(f, [at, at + 140], [0, 0.07], clamp);
  const imgH = imgW * aspect;
  const shift = ((f / 45) % 2) - 1;
  const left = (1080 - w) / 2;
  return (
    <div style={{ position: "absolute", left, top, width: w, height: h, opacity: interpolate(sp, [0, 0.3], [0, 1], clamp), transform: `translateY(${(1 - sp) * 140}px) scale(${0.88 + 0.12 * sp})`, filter: "drop-shadow(0 30px 50px rgba(0,0,0,0.6)) drop-shadow(0 0 30px rgba(246,201,90,0.25))" }}>
      <div style={{ position: "absolute", inset: 0, clipPath: `path('${archPath(w, h)}')`, background: `linear-gradient(${sky}, ${sky})`, overflow: "hidden" }}>
        <Img src={src} style={{
          position: "absolute", width: imgW, height: imgH, left: (w - imgW) / 2, top: h - imgH, transformOrigin: "50% 85%", transform: `scale(${zoom})`,
          WebkitMaskImage: "linear-gradient(to bottom, transparent 0px, black 70px)", maskImage: "linear-gradient(to bottom, transparent 0px, black 70px)",
        }} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 35%, rgba(255,236,190,0.25), rgba(0,0,0,0) 60%), linear-gradient(to bottom, rgba(0,0,0,0) 70%, rgba(10,20,50,0.35))" }} />
        <Sweep at={at + 32} dur={34} blend="screen" />
      </div>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id={`${id}f`} x1="0" y1="0" x2="1" y2="1" spreadMethod="reflect" gradientTransform={`translate(${shift} ${shift})`}>
            <stop offset="0" stopColor="#a8741f" /><stop offset="0.3" stopColor="#f3d277" /><stop offset="0.42" stopColor="#fffbe6" /><stop offset="0.55" stopColor="#e2b04a" /><stop offset="1" stopColor="#a8741f" />
          </linearGradient>
        </defs>
        <path d={archPath(w, h)} fill="none" stroke={`url(#${id}f)`} strokeWidth={10} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
        <path d={archPath(w - 36, h - 30)} transform="translate(18 26)" fill="none" stroke="rgba(242,206,120,0.8)" strokeWidth={2} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
        <g opacity={draw} transform={`translate(${w / 2} -6)`}>
          <path d="M-14,0 C-14,-16 14,-16 14,0 Z" fill={`url(#${id}f)`} />
          <path d="M0,-14 L0,-34" stroke={`url(#${id}f)`} strokeWidth={3} />
          <circle cy={-37} r={5} fill={`url(#${id}f)`} />
        </g>
      </svg>
    </div>
  );
};

// ---------------- illustrated gold-line scenes (vector, same style as the function icons) ----------------
const SceneGold: React.FC<{ id: string; w: number; h: number }> = ({ id, w, h }) => {
  const f = useF();
  const shift = ((f / 70) % 2) - 1;
  return (
    <defs>
      <linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={w} y2={h} spreadMethod="reflect" gradientTransform={`translate(${shift * w} 0)`}>
        <stop offset="0" stopColor="#b8862b" />
        <stop offset="0.3" stopColor="#f3d277" />
        <stop offset="0.42" stopColor="#fffbe6" />
        <stop offset="0.55" stopColor="#e2b04a" />
        <stop offset="1" stopColor="#a8741f" />
      </linearGradient>
      <radialGradient id={`${id}w`}>
        <stop offset="0" stopColor="#fff3c4" />
        <stop offset="0.45" stopColor="#ffb347" />
        <stop offset="1" stopColor="rgba(255,140,40,0)" />
      </radialGradient>
      <linearGradient id={`${id}win`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffe9a8" />
        <stop offset="1" stopColor="#f29a2e" />
      </linearGradient>
    </defs>
  );
};

const useDraw = (at: number) => {
  const f = useF();
  const t = f - at;
  const d = (a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return { t, d };
};

export const Flame: React.FC<{ x: number; y: number; s: number; t: number; seed: number }> = ({ x, y, s, t, seed }) => {
  const fl = Math.sin(t / 2.6 + seed) * 0.09 + Math.sin(t / 4.1 + seed * 2) * 0.07;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * (1 + fl)} ${s * (1 - fl)})`}>
      <path d="M0,0 C-16,-10 -14,-30 -2,-52 C2,-36 14,-30 12,-14 C11,-6 6,0 0,0 Z" fill="#ff9a2e" />
      <path d="M0,-2 C-8,-8 -8,-20 0,-34 C4,-24 9,-16 7,-9 C6,-4 3,-2 0,-2 Z" fill="#ffd36b" />
      <path d="M0,-4 C-3,-8 -3,-13 0,-19 C2,-14 3,-9 0,-4 Z" fill="#fffbe6" />
    </g>
  );
};

// 17 Jan: ornate wedding mandap — dome, pillars, drapes, marigold garlands, bells, sacred fire
export const MandapScene: React.FC<{ at: number; top: number; width: number }> = ({ at, top, width }) => {
  const id = React.useId().replace(/:/g, "");
  const { t, d } = useDraw(at);
  const sp = useSpring(at, 15, 100);
  if (t < 0) return null;
  const W = 600, H = 520;
  const g = `url(#${id}g)`;
  const st = (p: number, w = 2.6) => ({ fill: "none", stroke: g, strokeWidth: w, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p });
  const fillOp = d(36, 56);
  const pDraw = d(0, 22), pillars = d(6, 32), dome = d(16, 44), drapes = d(28, 52), deco = d(40, 60);
  const pillar = (x: number, w: number) => `M${x - w / 2},218 V440 M${x + w / 2},218 V440 M${x - w / 2 - 8},205 H${x + w / 2 + 8} L${x + w / 2 + 4},218 H${x - w / 2 - 4} Z M${x - w / 2 - 6},440 H${x + w / 2 + 6} V450 H${x - w / 2 - 6} Z M${x - w / 2},270 H${x + w / 2} M${x - w / 2},330 H${x + w / 2} M${x - w / 2},390 H${x + w / 2}`;
  const scallop = Array.from({ length: 16 }, () => "q12.5,14 25,0").join(" ");
  const drapeL = "M140,206 C150,280 140,330 150,372 C158,360 165,330 176,300 C190,262 225,236 262,214";
  const mirror = (p: string) => p.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, x, y) => `${600 - Number(x)},${y}`);
  const glow = 0.75 + 0.25 * Math.sin(t / 5);
  return (
    <svg width={width} height={(width * H) / W} viewBox={`0 0 ${W} ${H}`}
      style={{ position: "absolute", left: (1080 - width) / 2, top, overflow: "visible", opacity: interpolate(sp, [0, 0.3], [0, 1], clamp), transform: `translateY(${(1 - sp) * 80}px)`, filter: "drop-shadow(0 0 18px rgba(246,201,90,0.25))" }}>
      <SceneGold id={id} w={W} h={H} />
      <ellipse cx={300} cy={400} rx={170} ry={120} fill={`url(#${id}w)`} opacity={0.35 * fillOp * glow} />
      {/* platform */}
      <path d="M60,470 H540 V492 H60 Z" {...st(pDraw)} />
      <path d="M95,450 H505 V470 H95 Z" {...st(pDraw)} />
      <path d="M60,470 H540 V492 H60 Z M95,450 H505 V470 H95 Z" fill="#c9962f" opacity={0.14 * fillOp * 1.4} />
      {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={80 + i * 40} cy={481} r={3 * fillOp} fill="#f6e27a" />)}
      {/* back pillars, then front pillars */}
      <g opacity={0.5}><path d={pillar(205, 12)} {...st(pillars, 2)} /><path d={pillar(395, 12)} {...st(pillars, 2)} /></g>
      <path d={pillar(125, 22)} {...st(pillars)} />
      <path d={pillar(475, 22)} {...st(pillars)} />
      {/* beam, scallops, dome, chhatris, finial */}
      <path d="M92,185 H508 V205 H92 Z" {...st(dome)} />
      <path d="M92,185 H508 V205 H92 Z" fill="#c9962f" opacity={0.18 * fillOp * 1.4} />
      <path d={`M100,205 ${scallop}`} {...st(dome, 2)} />
      <path d="M175,185 C175,135 235,122 268,98 C284,86 295,74 300,58 C305,74 316,86 332,98 C365,122 425,135 425,185 Z" {...st(dome)} />
      <path d="M175,185 C175,135 235,122 268,98 C284,86 295,74 300,58 C305,74 316,86 332,98 C365,122 425,135 425,185 Z" fill="#c9962f" opacity={0.16 * fillOp * 1.4} />
      <path d="M300,62 C290,100 272,150 264,185 M300,62 C310,100 328,150 336,185 M300,62 V185" {...st(dome, 1.4)} opacity={0.7} />
      <path d="M291,56 C284,44 316,44 309,56 Z M300,44 V28" {...st(dome, 2.2)} />
      <circle cx={300} cy={23} r={4.5 * fillOp} fill={g} />
      {[118, 482].map((x) => (
        <g key={x}>
          <path d={`M${x - 22},185 C${x - 22},162 ${x - 6},156 ${x},140 C${x + 6},156 ${x + 22},162 ${x + 22},185 M${x},140 V128`} {...st(dome, 2.2)} />
          <circle cx={x} cy={124} r={3 * fillOp} fill={g} />
        </g>
      ))}
      {/* drapes */}
      <path d={drapeL} {...st(drapes)} />
      <path d={mirror(drapeL)} {...st(drapes)} />
      <path d="M262,214 C285,232 315,232 338,214" {...st(drapes, 2.2)} />
      <path d={`${drapeL} L140,206 Z`} fill="#f3d277" opacity={0.16 * fillOp} />
      <path d={`${mirror(drapeL)} L460,206 Z`} fill="#f3d277" opacity={0.16 * fillOp} />
      {[150, 450].map((x) => <circle key={x} cx={x} cy={374} r={5 * fillOp} fill="#f6e27a" />)}
      {/* marigold garlands */}
      {[158, 176, 424, 442].map((x, gi) => (
        <g key={x}>
          {Array.from({ length: 11 }, (_, i) => {
            const y = 212 + i * 9;
            if (deco < i / 11) return null;
            const sw = Math.sin(t / 18 + gi) * 3 * ((y - 205) / 100);
            return <circle key={i} cx={x + sw} cy={y} r={4.6} fill={i % 2 ? "#f7c948" : "#f08a24"} />;
          })}
        </g>
      ))}
      {/* bells */}
      {[240, 300, 360].map((x, bi) => {
        const rot = Math.sin(t / 12 + bi * 1.7) * 10 * deco;
        return (
          <g key={x} transform={`rotate(${rot} ${x} 205)`} opacity={deco}>
            <line x1={x} y1={205} x2={x} y2={236} stroke={g} strokeWidth={1.6} />
            <path d={`M${x - 9},250 C${x - 9},236 ${x + 9},236 ${x + 9},250 L${x + 11},256 H${x - 11} Z`} fill={g} />
            <circle cx={x} cy={259} r={2.6} fill="#fff3c4" />
          </g>
        );
      })}
      {/* kalash on either side + sacred fire */}
      {[225, 375].map((x) => (
        <g key={x} transform={`translate(${x} 428) scale(0.42)`}>
          {ICONS.kalash.lines.map((p, i) => <path key={i} d={p} {...st(deco, 5)} />)}
        </g>
      ))}
      <path d="M255,425 H345 L338,450 H262 Z" {...st(deco)} />
      <path d="M255,425 H345 L338,450 H262 Z" fill="#c9962f" opacity={0.25 * fillOp * 1.4} />
      {t > 46 && (
        <g opacity={interpolate(t, [46, 56], [0, 1], clamp)}>
          <Flame x={300} y={426} s={1.15} t={t} seed={0} />
          <Flame x={282} y={427} s={0.7} t={t} seed={2} />
          <Flame x={318} y={427} s={0.75} t={t} seed={4} />
        </g>
      )}
    </svg>
  );
};

// 18 Jan: royal palace gate for the baraat — dome, chhatris, minarets, glowing windows, string lights, sky lanterns
export const PalaceScene: React.FC<{ at: number; top: number; width: number }> = ({ at, top, width }) => {
  const id = React.useId().replace(/:/g, "");
  const { t, d } = useDraw(at);
  const sp = useSpring(at, 15, 100);
  if (t < 0) return null;
  const W = 600, H = 520;
  const g = `url(#${id}g)`;
  const st = (p: number, w = 2.6) => ({ fill: "none", stroke: g, strokeWidth: w, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p });
  const fillOp = d(36, 56);
  const body = d(0, 26), gate = d(10, 36), dome = d(18, 46), towers = d(8, 38), lights = d(44, 66);
  const merlons = (x0: number, x1: number) => {
    let p = `M${x0},250`;
    for (let x = x0; x + 18 <= x1; x += 19) p += ` V240 Q${x + 9},232 ${x + 18},240 V250 H${x + 19}`;
    return p;
  };
  const win = (x: number, y: number) => `M${x - 12},${y + 32} V${y + 8} C${x - 12},${y} ${x - 2},${y - 4} ${x},${y - 10} C${x + 2},${y - 4} ${x + 12},${y} ${x + 12},${y + 8} V${y + 32} Z`;
  const windows: [number, number][] = [[140, 300], [190, 300], [140, 395], [190, 395], [410, 300], [460, 300], [410, 395], [460, 395]];
  const gateOpen = "M250,476 V380 C250,350 280,335 300,318 C320,335 350,350 350,380 V476 Z";
  const cat = (x0: number, y0: number, x1: number, y1: number, sag: number, n: number) =>
    Array.from({ length: n }, (_, i) => {
      const u = (i + 0.5) / n;
      return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + sag * 4 * u * (1 - u)] as [number, number];
    });
  const strings = [cat(66, 214, 228, 232, 40, 9), cat(372, 232, 534, 214, 40, 9), cat(110, 252, 490, 252, 26, 16)];
  return (
    <svg width={width} height={(width * H) / W} viewBox={`0 0 ${W} ${H}`}
      style={{ position: "absolute", left: (1080 - width) / 2, top, overflow: "visible", opacity: interpolate(sp, [0, 0.3], [0, 1], clamp), transform: `translateY(${(1 - sp) * 80}px)`, filter: "drop-shadow(0 0 18px rgba(246,201,90,0.25))" }}>
      <SceneGold id={id} w={W} h={H} />
      {/* moon */}
      <path d="M520,46 a26,26 0 1,0 20,44 a20,20 0 1,1 -20,-44 Z" fill="#c9962f" opacity={0.8 * fillOp * 1.4} />
      {/* sky lanterns rising behind the palace */}
      {Array.from({ length: 8 }, (_, i) => {
        const start = 50 + i * 14;
        if (t < start) return null;
        const k = ((t - start) % 220) / 220;
        const x = 60 + ((i * 137) % 480) + Math.sin((t + i * 40) / 30) * 14;
        const y = 470 - k * 520;
        const op = Math.min(1, k * 6) * (1 - Math.max(0, (k - 0.75) / 0.25));
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${0.8 + (i % 3) * 0.2})`} opacity={op}>
            <ellipse cx={0} cy={0} rx={22} ry={22} fill={`url(#${id}w)`} opacity={0.55} />
            <path d="M-8,-11 H8 L6,11 H-6 Z" fill={`url(#${id}win)`} />
          </g>
        );
      })}
      <path d="M20,492 H580" {...st(body, 2)} />
      {/* minarets */}
      {[66, 534].map((x) => (
        <g key={x}>
          <path d={`M${x - 12},492 V214 M${x + 12},492 V214 M${x - 18},300 H${x + 18} M${x - 18},390 H${x + 18} M${x - 16},214 H${x + 16}`} {...st(towers)} />
          <path d={`M${x - 12},214 C${x - 12},194 ${x - 2},188 ${x},176 C${x + 2},188 ${x + 12},194 ${x + 12},214 M${x},176 V164`} {...st(towers, 2.2)} />
          <path d={`M${x - 12},492 V214 H${x + 12} V492 Z`} fill="#c9962f" opacity={0.1 * fillOp * 1.4} />
          <circle cx={x} cy={160} r={3 * fillOp} fill={g} />
        </g>
      ))}
      {/* facade + parapet */}
      <path d="M110,250 H490 V492 H110 Z" {...st(body)} />
      <path d="M110,250 H490 V492 H110 Z" fill="#c9962f" opacity={0.1 * fillOp * 1.4} />
      <path d={merlons(110, 216)} {...st(body, 2)} />
      <path d={merlons(384, 490)} {...st(body, 2)} />
      {/* chhatris */}
      {[160, 440].map((x) => (
        <g key={x}>
          <path d={`M${x - 20},250 V214 M${x + 20},250 V214 M${x - 26},214 H${x + 26}`} {...st(dome, 2.2)} />
          <path d={`M${x - 20},214 C${x - 20},196 ${x - 4},190 ${x},178 C${x + 4},190 ${x + 20},196 ${x + 20},214 M${x},178 V168`} {...st(dome, 2.2)} />
          <path d={`M${x - 20},214 C${x - 20},196 ${x - 4},190 ${x},178 C${x + 4},190 ${x + 20},196 ${x + 20},214 Z`} fill="#c9962f" opacity={0.18 * fillOp * 1.4} />
        </g>
      ))}
      {/* main dome */}
      <path d="M215,250 V232 H385 V250" {...st(dome)} />
      <path d="M228,232 C228,180 272,166 290,140 C296,130 299,120 300,108 C301,120 304,130 310,140 C328,166 372,180 372,232 Z" {...st(dome)} />
      <path d="M228,232 C228,180 272,166 290,140 C296,130 299,120 300,108 C301,120 304,130 310,140 C328,166 372,180 372,232 Z" fill="#c9962f" opacity={0.18 * fillOp * 1.4} />
      <path d="M300,112 C292,150 280,200 276,232 M300,112 C308,150 320,200 324,232" {...st(dome, 1.4)} opacity={0.7} />
      <path d="M292,106 C286,96 314,96 308,106 Z M300,96 V80" {...st(dome, 2.2)} />
      <circle cx={300} cy={76} r={4.5 * fillOp} fill={g} />
      {/* gate */}
      <path d="M232,476 V372 C232,336 270,316 300,296 C330,316 368,336 368,372 V476" {...st(gate)} />
      <path d={gateOpen} fill={`url(#${id}win)`} opacity={0.85 * fillOp * (0.85 + 0.15 * Math.sin(t / 6))} />
      <path d={gateOpen} {...st(gate, 2)} />
      <path d="M235,492 H365 V484 H235 Z M245,484 H355 V476 H245 Z" {...st(gate, 2)} />
      {/* windows */}
      {windows.map(([x, y], i) => (
        <g key={i}>
          <path d={win(x, y)} fill={`url(#${id}win)`} opacity={fillOp * (0.55 + 0.45 * ((Math.sin(t / 7 + i * 1.3) + 1) / 2))} />
          <path d={win(x, y)} {...st(body, 2)} />
        </g>
      ))}
      {/* string lights */}
      {strings.map((pts, si) => pts.map(([x, y], i) => {
        if (lights < (i + 1) / pts.length) return null;
        const tw = (Math.sin(t / 5 - i * 0.9 + si * 2) + 1) / 2;
        return (
          <g key={`${si}-${i}`}>
            <circle cx={x} cy={y} r={7 + 4 * tw} fill={`url(#${id}w)`} opacity={0.5 + 0.5 * tw} />
            <circle cx={x} cy={y} r={2.2} fill="#fff6d8" />
          </g>
        );
      }))}
    </svg>
  );
};

// ---------------- city scenes: Prayagraj (18 Jan) and Bhopal (23 Jan) ----------------
// soft edges for water layers: fade in from the left/right sides and out at the bottom
const FadeMasks: React.FC<{ id: string }> = ({ id }) => (
  <>
    <linearGradient id={`${id}hx`} x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stopColor="#000" /><stop offset="0.1" stopColor="#fff" /><stop offset="0.9" stopColor="#fff" /><stop offset="1" stopColor="#000" />
    </linearGradient>
    <linearGradient id={`${id}hy`} x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#fff" /><stop offset="0.86" stopColor="#fff" /><stop offset="1" stopColor="#000" />
    </linearGradient>
    <mask id={`${id}fx`} maskUnits="userSpaceOnUse" x={-20} y={0} width={640} height={560}><rect x={0} y={0} width={600} height={560} fill={`url(#${id}hx)`} /></mask>
    <mask id={`${id}fy`} maskUnits="userSpaceOnUse" x={-20} y={0} width={640} height={560}><rect x={-20} y={0} width={640} height={540} fill={`url(#${id}hy)`} /></mask>
  </>
);
const wavePath = (y: number, amp: number, len: number, phase: number, x0 = -20, x1 = 620) => {
  let p = "";
  for (let x = x0; x <= x1; x += 10) p += `${x === x0 ? "M" : "L"}${x},${(y + amp * Math.sin((x / len) * Math.PI * 2 + phase)).toFixed(1)} `;
  return p;
};

const Shikhara: React.FC<{ cx: number; by: number; w: number; h: number; st: (p: number, w?: number) => object; p: number; g: string; fillOp: number; t: number; flag?: boolean }> = ({ cx, by, w, h, st, p, g, fillOp, t, flag }) => {
  const outline = `M${cx - w / 2},${by} V${by - h * 0.28} C${cx - w / 2},${by - h * 0.62} ${cx - w * 0.24},${by - h * 0.88} ${cx},${by - h} C${cx + w * 0.24},${by - h * 0.88} ${cx + w / 2},${by - h * 0.62} ${cx + w / 2},${by - h * 0.28} V${by}`;
  const ribs = `M${cx},${by - h} C${cx - w * 0.1},${by - h * 0.75} ${cx - w * 0.22},${by - h * 0.45} ${cx - w * 0.24},${by} M${cx},${by - h} C${cx + w * 0.1},${by - h * 0.75} ${cx + w * 0.22},${by - h * 0.45} ${cx + w * 0.24},${by} M${cx},${by - h} V${by}`;
  const tiers = [0.35, 0.5, 0.65].map((k) => `M${cx - w * (0.5 - k * 0.32)},${by - h * k} H${cx + w * (0.5 - k * 0.32)}`).join(" ");
  const fw = Math.sin(t / 5) * 4;
  const top = by - h;
  return (
    <g>
      <path d={`${outline} Z`} fill="#c9962f" opacity={0.2 * fillOp} />
      <path d={outline} {...st(p)} />
      <path d={`${ribs} ${tiers}`} {...st(p, 1.3)} opacity={0.75} />
      <ellipse cx={cx} cy={top - 3} rx={w * 0.17} ry={4} {...st(p, 2)} />
      <path d={`M${cx - 5},${top - 7} C${cx - 8},${top - 15} ${cx + 8},${top - 15} ${cx + 5},${top - 7} Z`} fill={g} opacity={fillOp} />
      {flag && (
        <g opacity={fillOp}>
          <line x1={cx} y1={top - 14} x2={cx} y2={top - 46} stroke={g} strokeWidth={1.8} />
          <path d={`M${cx},${top - 46} Q${cx + 14},${top - 44 + fw} ${cx + 28},${top - 38 + fw * 0.6} L${cx},${top - 30} Z`} fill="#ff8a1f" />
        </g>
      )}
      <path d={`M${cx - 8},${by} V${by - 16} C${cx - 8},${by - 24} ${cx + 8},${by - 24} ${cx + 8},${by - 16} V${by} Z`} fill="url(#glowdoor)" opacity={fillOp * (0.75 + 0.25 * Math.sin(t / 6))} />
    </g>
  );
};

const FloatingDiya: React.FC<{ x: number; y: number; t: number; seed: number; s?: number }> = ({ x, y, t, seed, s = 1 }) => (
  <g transform={`translate(${x} ${y + Math.sin(t / 14 + seed) * 2}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={22} ry={5} fill="rgba(255,190,80,0.35)" />
    <path d="M-12,0 C-9,7 9,7 12,0 C6,3 -6,3 -12,0 Z" fill="#e2b04a" />
    <Flame x={0} y={-1} s={0.32} t={t} seed={seed} />
  </g>
);

const Bird: React.FC<{ x: number; y: number; s: number; t: number; seed: number; g: string }> = ({ x, y, s, t, seed, g }) => {
  const flap = 0.3 + 0.7 * Math.abs(Math.sin(t / 4 + seed));
  return <path d={`M${x - 9 * s},${y} Q${x - 4 * s},${y - 6 * s * flap} ${x},${y} Q${x + 4 * s},${y - 6 * s * flap} ${x + 9 * s},${y}`} fill="none" stroke={g} strokeWidth={1.6} strokeLinecap="round" />;
};

const CityLabel: React.FC<{ text: string; fillOp: number; g: string }> = ({ text, fillOp, g }) => (
  <g opacity={fillOp}>
    <text x={300} y={30} textAnchor="middle" fontFamily={CINZEL} fontWeight={700} fontSize={22} letterSpacing={9} fill={g}>{text}</text>
    <path d="M180,22 L186,28 L180,34 L174,28 Z M420,22 L426,28 L420,34 L414,28 Z" fill={g} />
  </g>
);

const useScene = (at: number) => {
  const id = React.useId().replace(/:/g, "");
  const { t, d } = useDraw(at);
  const sp = useSpring(at, 15, 100);
  const g = `url(#${id}g)`;
  const st = (p: number, w = 2.4) => ({ fill: "none", stroke: g, strokeWidth: w, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p });
  return { id, t, d, sp, g, st };
};

const sceneBox = (width: number, top: number, sp: number): React.CSSProperties => ({
  position: "absolute", left: (1080 - width) / 2, top, overflow: "visible",
  opacity: interpolate(sp, [0, 0.3], [0, 1], clamp), transform: `translateY(${(1 - sp) * 80}px)`, filter: "drop-shadow(0 0 18px rgba(246,201,90,0.22))",
});

// 18 Jan — Prayagraj: Triveni Sangam, ghat temple with saffron flag, aarti lamp, boats, floating diyas, Naini cable bridge, gulls
export const PrayagrajScene: React.FC<{ at: number; top: number; width: number }> = ({ at, top, width }) => {
  const { id, t, d, sp, g, st } = useScene(at);
  if (t < 0) return null;
  const W = 600, H = 540;
  const fillOp = d(34, 56);
  const bridge = d(0, 30), ghat = d(8, 34), temple = d(16, 46), boats = d(30, 52);
  const cables = (px: number) => [-1, 1].flatMap((dir) => [1, 2, 3, 4, 5].map((k) => `M${px},${186 + k * 4} L${px + dir * k * 22},300`)).join(" ");
  const steps = Array.from({ length: 8 }, (_, i) => `M${384 + i * 28},${330 + i * 16} H600`).join(" ");
  return (
    <svg width={width} height={(width * H) / W} viewBox={`0 0 ${W} ${H}`} style={sceneBox(width, top, sp)}>
      <SceneGold id={id} w={W} h={H} />
      <defs>
        <radialGradient id="glowdoor"><stop offset="0" stopColor="#fff3c4" /><stop offset="1" stopColor="#f29a2e" /></radialGradient>
        <clipPath id={`${id}water`}><path d="M0,330 H384 L600,458 V540 H0 Z" /></clipPath>
        <FadeMasks id={id} />
      </defs>
      <CityLabel text="PRAYAGRAJ" fillOp={fillOp} g={g} />
      <path d="M498,64 a24,24 0 1,0 18,40 a18,18 0 1,1 -18,-40 Z" fill={g} opacity={0.85 * fillOp} />
      {[[60, 90], [250, 70], [560, 170], [380, 120], [130, 160]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={1.8 + 1.2 * ((Math.sin(t / 7 + i * 2) + 1) / 2)} fill="#fff3c4" opacity={fillOp} />
      ))}
      {/* New Yamuna (cable-stayed) bridge in the distance */}
      <g opacity={0.55}>
        <path d="M-10,300 H420 M-10,307 H420" {...st(bridge, 2)} />
        {[110, 290].map((px) => <path key={px} d={`M${px - 7},300 V180 M${px + 7},300 V180 M${px - 7},180 H${px + 7} M${px - 7},230 H${px + 7}`} {...st(bridge, 2)} />)}
        <path d={`${cables(110)} ${cables(290)}`} {...st(bridge, 0.9)} />
      </g>
      {/* gulls of the Sangam */}
      {Array.from({ length: 5 }, (_, i) => {
        const x = 640 - (((t * (1.1 + i * 0.15) + i * 130) % 720));
        return <Bird key={i} x={x} y={130 + i * 16 + Math.sin((t + i * 20) / 18) * 6} s={0.9 + (i % 2) * 0.3} t={t} seed={i} g={g} />;
      })}
      {/* the two rivers meeting: Yamuna (deep) and Ganga (pale) */}
      <g mask={`url(#${id}fx)`}><g mask={`url(#${id}fy)`}><g clipPath={`url(#${id}water)`}>
        <path d="M0,330 H300 C262,400 232,460 212,540 H0 Z" fill="rgba(36,86,120,0.55)" opacity={fillOp} />
        <path d="M300,330 H620 V540 H212 C232,460 262,400 300,330 Z" fill="rgba(236,206,150,0.16)" opacity={fillOp} />
        {[350, 380, 412, 444, 476, 506, 532].map((y, i) => (
          <path key={y} d={wavePath(y, 2.5 + i * 0.3, 70 + i * 6, t / (14 + i) + i)} fill="none" stroke={g} strokeWidth={1.1} opacity={0.35 * fillOp} />
        ))}
        <path d="M300,330 C262,400 232,460 212,540" fill="none" stroke="#f3d277" strokeWidth={1.4} strokeDasharray="4 7" strokeDashoffset={-t / 2} opacity={0.6 * fillOp} />
        {/* floating diyas drifting down the river (inside the water only) */}
        {t > 40 && Array.from({ length: 9 }, (_, i) => {
          const y = 360 + ((i * 47) % 170);
          const xr = ((i * 83 + (t - 40) * (0.35 + (i % 3) * 0.12)) % 440) - 20;
          return <FloatingDiya key={i} x={xr} y={y} t={t} seed={i} s={0.8 + (y - 360) / 400} />;
        })}
      </g></g></g>
      <path d="M0,330 H384" {...st(bridge, 2)} />
      {/* ghat steps */}
      <path d="M384,330 L600,458 V330 Z" fill="#c9962f" opacity={0.16 * fillOp} />
      <path d={`M384,330 L600,458 ${steps}`} {...st(ghat, 1.8)} />
      {/* temple on the ghat */}
      <path d="M418,330 V312 H592 V330" {...st(temple, 2)} />
      <path d="M432,312 V276 M452,312 V276 M472,312 V276 M426,276 H478" {...st(temple, 2)} />
      <path d="M430,276 C430,256 448,250 452,236 C456,250 474,256 474,276 Z" fill="#c9962f" opacity={0.2 * fillOp} />
      <path d="M430,276 C430,256 448,250 452,236 C456,250 474,256 474,276 M452,236 V226" {...st(temple, 2)} />
      <Shikhara cx={532} by={312} w={74} h={150} st={st} p={temple} g={g} fillOp={fillOp} t={t} flag />
      {/* aarti lamp stand on the steps */}
      <g opacity={fillOp}>
        <path d="M402,350 V282 M386,346 H418 M384,312 H420 M388,298 H416 M392,284 H412" stroke={g} strokeWidth={2} fill="none" />
        {[[-14, 312], [-5, 312], [5, 312], [14, 312], [-9, 298], [0, 298], [9, 298], [-4, 284], [4, 284]].map(([dx, y], i) => (
          <Flame key={i} x={402 + dx} y={y} s={0.2} t={t} seed={i * 1.7} />
        ))}
        <circle cx={402} cy={300} r={38} fill="url(#glowdoor)" opacity={0.22 + 0.08 * Math.sin(t / 4)} />
      </g>
      {/* boats */}
      {[[110, 402, 0], [262, 468, 1]].map(([bx, by, k]) => {
        const bob = Math.sin(t / 16 + k * 2) * 3;
        const drift = Math.sin(t / 60 + k) * 10;
        return (
          <g key={k} transform={`translate(${bx + drift} ${by + bob}) rotate(${Math.sin(t / 20 + k) * 2})`}>
            <ellipse cx={0} cy={16} rx={52} ry={6} fill="rgba(0,0,0,0.25)" />
            <path d="M-55,0 C-45,16 45,16 55,0 Z" fill="#c9962f" opacity={0.25 * fillOp} />
            <path d="M-55,0 C-45,16 45,16 55,0 Z M-30,0 V-22 M30,0 V-22 M-38,-22 C-20,-34 20,-34 38,-22 Z" {...st(boats, 2)} />
            <circle cx={0} cy={-12} r={12} fill="url(#glowdoor)" opacity={0.6 * fillOp} />
            {k === 1 && <path d={`M30,-22 V-46 M30,-46 L48,${-41 + Math.sin(t / 5) * 2} L30,-36 Z`} fill="#ff8a1f" stroke={g} strokeWidth={1.2} opacity={fillOp} />}
          </g>
        );
      })}
    </svg>
  );
};

// 23 Jan — Bhopal: Upper Lake with Raja Bhoj statue and sailboats, Birla Mandir on the hill, lake-front lamps, fireworks,
// marigold toran with bells, kalash and "शुभ विवाह"
export const BhopalScene: React.FC<{ at: number; top: number; width: number }> = ({ at, top, width }) => {
  const { id, t, d, sp, g, st } = useScene(at);
  if (t < 0) return null;
  const W = 600, H = 540;
  const fillOp = d(34, 56);
  const hill = d(0, 26), temple = d(10, 44), lake = d(6, 30), statue = d(18, 44), toran = d(26, 52);
  const swag = (x0: number, x1: number, y: number, sag: number) => `M${x0},${y} Q${(x0 + x1) / 2},${y + sag} ${x1},${y}`;
  const onSwag = (x0: number, x1: number, y: number, sag: number, u: number) => {
    const x = x0 + (x1 - x0) * u;
    return [x, y + 2 * sag * u * (1 - u)] as [number, number];
  };
  const swags: [number, number][] = [[0, 200], [200, 400], [400, 600]];
  const bursts = [{ x: 120, y: 150, d: 0, r: 60 }, { x: 300, y: 120, d: 26, r: 72 }, { x: 240, y: 200, d: 52, r: 46 }, { x: 360, y: 190, d: 70, r: 52 }];
  return (
    <svg width={width} height={(width * H) / W} viewBox={`0 0 ${W} ${H}`} style={sceneBox(width, top, sp)}>
      <SceneGold id={id} w={W} h={H} />
      <defs>
        <radialGradient id="glowdoor"><stop offset="0" stopColor="#fff3c4" /><stop offset="1" stopColor="#f29a2e" /></radialGradient>
        <clipPath id={`${id}lake`}><rect x={0} y={360} width={600} height={180} /></clipPath>
        <FadeMasks id={id} />
      </defs>
      {/* fireworks over the lake */}
      {t > 50 && bursts.map((b, bi) => {
        const k = ((t - 50 - b.d + 400) % 90) / 30;
        if (k > 1 || t - 50 - b.d < 0) return null;
        const e = 1 - (1 - k) ** 3;
        return (
          <g key={bi} opacity={k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3}>
            {Array.from({ length: 18 }, (_, i) => {
              const a = (i / 18) * Math.PI * 2 + bi;
              const r1 = b.r * e, r0 = Math.max(0, r1 - 22);
              return <line key={i} x1={b.x + Math.cos(a) * r0} y1={b.y + Math.sin(a) * r0 + 8 * k * k} x2={b.x + Math.cos(a) * r1} y2={b.y + Math.sin(a) * r1 + 12 * k * k} stroke={i % 3 ? "#f2c255" : "#fff3c4"} strokeWidth={2} strokeLinecap="round" />;
            })}
          </g>
        );
      })}
      {/* Arera hill + Birla Mandir (Lakshmi Narayan temple) */}
      <path d="M250,362 C320,310 380,262 470,252 C540,246 580,268 600,284 V362 Z" fill="#c9962f" opacity={0.12 * fillOp} />
      <path d="M250,362 C320,310 380,262 470,252 C540,246 580,268 600,284" {...st(hill, 2)} />
      <path d="M392,254 H548 V244 H392 Z" {...st(temple, 2)} />
      <path d="M404,244 V222 M424,244 V222 M516,244 V222 M536,244 V222 M398,222 H430 M510,222 H542" {...st(temple, 1.8)} />
      <Shikhara cx={414} by={222} w={30} h={54} st={st} p={temple} g={g} fillOp={fillOp} t={t} />
      <Shikhara cx={526} by={222} w={30} h={54} st={st} p={temple} g={g} fillOp={fillOp} t={t} />
      <Shikhara cx={470} by={244} w={66} h={132} st={st} p={temple} g={g} fillOp={fillOp} t={t} flag />
      {/* lake-front promenade lamps */}
      <path d="M0,362 H600" {...st(lake, 2)} />
      {Array.from({ length: 7 }, (_, i) => {
        const x = 18 + i * 36;
        const tw = 0.7 + 0.3 * Math.sin(t / 6 + i);
        return (
          <g key={i} opacity={lake}>
            <path d={`M${x},362 V334`} stroke={g} strokeWidth={1.6} />
            <circle cx={x} cy={331} r={9} fill="url(#glowdoor)" opacity={0.5 * tw} />
            <circle cx={x} cy={331} r={2.6} fill="#fff6d8" />
          </g>
        );
      })}
      {/* Upper Lake water, reflections */}
      <g mask={`url(#${id}fx)`}><g mask={`url(#${id}fy)`}><g clipPath={`url(#${id}lake)`}>
        <rect x={0} y={362} width={600} height={180} fill="rgba(36,70,130,0.45)" opacity={fillOp} />
        {[380, 404, 430, 456, 482, 508, 532].map((y, i) => (
          <path key={y} d={wavePath(y, 2 + i * 0.3, 80 + i * 5, t / (15 + i) + i * 1.3)} fill="none" stroke={g} strokeWidth={1.1} opacity={0.32 * fillOp} />
        ))}
        {Array.from({ length: 7 }, (_, i) => (
          <rect key={i} x={10 + i * 36} y={370 + (i % 2) * 6} width={16 + 6 * Math.sin(t / 5 + i)} height={2} rx={1} fill="#ffd36b" opacity={0.35 * fillOp} />
        ))}
        {[470, 414, 526].map((x, i) => <rect key={x} x={x - 10} y={372 + i * 10} width={20 + 8 * Math.sin(t / 6 + i)} height={2} rx={1} fill="#ffe39a" opacity={0.3 * fillOp} />)}
      </g></g></g>
      {/* Raja Bhoj statue on its pillar in the lake */}
      <g>
        <path d="M110,436 H190 V446 H110 Z M122,436 V334 M178,436 V334 M114,334 H186 V324 H114 Z M136,436 V334 M164,436 V334" {...st(statue, 2)} />
        <path d="M122,436 V334 H178 V436 Z" fill="#c9962f" opacity={0.14 * fillOp} />
        <g opacity={fillOp}>
          <path d="M140,324 L144,282 H156 L160,324 Z" fill={g} />
          <circle cx={150} cy={274} r={7} fill={g} />
          <path d="M143,268 L145,259 L150,265 L155,259 L157,268 Z" fill={g} />
          <path d="M144,288 L136,306 M156,288 L168,272" stroke={g} strokeWidth={3} strokeLinecap="round" />
          <path d="M168,272 L182,244" stroke="#fff3c4" strokeWidth={2} strokeLinecap="round" />
        </g>
      </g>
      {/* sailboats (Boat Club) */}
      {[[240, 428, 0], [372, 458, 1]].map(([bx, by, k]) => (
        <g key={k} transform={`translate(${bx + Math.sin(t / 50 + k) * 14} ${by + Math.sin(t / 15 + k) * 2}) scale(${0.85 + (by - 430) / 300})`} opacity={d(30 + k * 6, 50 + k * 6)}>
          <path d="M-24,0 C-17,8 17,8 24,0 Z" fill="#c9962f" opacity={0.4} />
          <path d="M-24,0 C-17,8 17,8 24,0 Z M0,0 V-50" stroke={g} strokeWidth={1.8} fill="none" />
          <path d="M2,-48 L26,-6 H2 Z" fill={g} opacity={0.75} />
          <path d="M-2,-42 L-18,-6 H-2 Z" fill="#fff3c4" opacity={0.55} />
        </g>
      ))}
      {/* wedding touch: marigold + mango-leaf toran with bells */}
      {swags.map(([x0, x1], si) => (
        <g key={si}>
          <path d={swag(x0, x1, 46, 30)} {...st(toran, 2)} />
          {Array.from({ length: 9 }, (_, i) => {
            const u = (i + 0.5) / 9;
            if (toran < (si * 9 + i) / 27) return null;
            const [x, y] = onSwag(x0, x1, 46, 30, u);
            const sw = Math.sin(t / 14 + i + si) * 6;
            return i % 2 === 0 ? (
              <path key={i} d={`M${x},${y} C${x - 6},${y + 8} ${x - 3},${y + 18} ${x},${y + 22} C${x + 3},${y + 18} ${x + 6},${y + 8} ${x},${y} Z`} fill="#6f8f3a" stroke={g} strokeWidth={0.8} transform={`rotate(${sw} ${x} ${y})`} />
            ) : (
              <circle key={i} cx={x} cy={y + 5} r={6} fill={i % 4 === 1 ? "#f08a24" : "#f7c948"} />
            );
          })}
          {toran > 0.6 && (() => {
            const [bx, by] = onSwag(x0, x1, 46, 30, 0.5);
            const rot = Math.sin(t / 10 + si) * 12;
            return (
              <g transform={`rotate(${rot} ${bx} ${by})`}>
                <line x1={bx} y1={by} x2={bx} y2={by + 26} stroke={g} strokeWidth={1.4} />
                <path d={`M${bx - 8},${by + 38} C${bx - 8},${by + 26} ${bx + 8},${by + 26} ${bx + 8},${by + 38} L${bx + 10},${by + 43} H${bx - 10} Z`} fill={g} />
              </g>
            );
          })()}
        </g>
      ))}
      {/* kalash on either side and शुभ विवाह */}
      {[44, 556].map((x) => (
        <g key={x} transform={`translate(${x} 488) scale(0.9)`}>
          <path d="M-21,0 C-33,8 -31,30 -13,35 L13,35 C31,30 33,8 21,0 Z" fill="#c9962f" opacity={0.3 * fillOp} />
          {ICONS.kalash.lines.map((p, i) => <path key={i} d={p} {...st(toran, 2.6)} />)}
        </g>
      ))}
      <g opacity={fillOp}>
        <text x={300} y={528} textAnchor="middle" fontFamily={AMITA} fontWeight={700} fontSize={30} fill={g}>॥ शुभ विवाह ॥</text>
      </g>
      <CityLabel text="BHOPAL" fillOp={fillOp} g={g} />
    </svg>
  );
};

// cream invitation panel with arch top and double gold frame, drawn in CSS
const Panel: React.FC<{ at: number; top: number; h: number; w?: number; shine?: number[] }> = ({ at, top, h, w = 920, shine = [] }) => {
  const f = useF();
  const sp = useSpring(at, 15, 100);
  const arch = w / 2;
  return (
    <div style={{
      position: "absolute", left: (1080 - w) / 2, top, width: w, height: h, perspective: 1600,
      transform: `translateY(${(1 - sp) * 400}px)`, opacity: interpolate(sp, [0, 0.3], [0, 1], clamp),
    }}>
      <div style={{
        position: "absolute", inset: 0, transform: `rotateX(${(1 - sp) * 30}deg)`, borderRadius: `${arch}px ${arch}px 22px 22px`,
        padding: 7, background: GOLD_GRAD, backgroundSize: "300% 100%", backgroundPosition: `${(f * 1.4) % 300}% 50%`,
        boxShadow: "0 40px 100px rgba(0,0,0,0.6), 0 0 60px rgba(246,201,90,0.25)",
      }}>
        <div style={{
          position: "relative", width: "100%", height: "100%", overflow: "hidden", borderRadius: `${arch - 7}px ${arch - 7}px 16px 16px`,
          background: "radial-gradient(ellipse at 50% 30%, #fffaf0 0%, #fbefd6 55%, #f1dcb2 100%)",
        }}>
          <div style={{ position: "absolute", inset: 18, borderRadius: `${arch - 25}px ${arch - 25}px 10px 10px`, border: "2px solid rgba(190,140,50,0.7)" }} />
          <div style={{ position: "absolute", inset: 28, borderRadius: `${arch - 35}px ${arch - 35}px 6px 6px`, border: "1px solid rgba(190,140,50,0.45)" }} />
          {shine.map((s) => <Sweep key={s} at={s} dur={30} />)}
        </div>
      </div>
    </div>
  );
};

// ---------------- background ----------------
export const Mandala: React.FC<{ size: number; opacity: number }> = ({ size, opacity }) => {
  const f = useF();
  const petals = Array.from({ length: 24 });
  return (
    <svg width={size} height={size} viewBox="-100 -100 200 200" style={{ opacity, transform: `rotate(${f * 0.12}deg)` }}>
      <g fill="none" stroke="#d9a441" strokeWidth={0.5}>
        {[96, 84, 60, 40, 22].map((r) => <circle key={r} r={r} />)}
        {petals.map((_, i) => (
          <g key={i} transform={`rotate(${(i * 360) / 24})`}>
            <path d="M0,-40 Q8,-62 0,-84 Q-8,-62 0,-40Z" />
            <path d="M0,-22 Q5,-31 0,-40 Q-5,-31 0,-22Z" />
            <circle cy={-90} r={2.2} />
          </g>
        ))}
        {petals.map((_, i) => <path key={`b${i}`} transform={`rotate(${(i * 360) / 24 + 7.5})`} d="M0,-60 Q14,-74 0,-96 Q-14,-74 0,-60Z" />)}
      </g>
    </svg>
  );
};

const GoldDust: React.FC = () => {
  const f = useF();
  return (
    <>
      {Array.from({ length: 70 }).map((_, i) => {
        const sp = 0.6 + random(`dv${i}`) * 1.6;
        const y = 1960 - ((random(`dy${i}`) * 2000 + f * sp) % 2040);
        const x = random(`dx${i}`) * 1080 + Math.sin((f + i * 20) / (30 + i)) * 18;
        const r = 1.5 + random(`dr${i}`) * 3.5;
        const tw = 0.35 + 0.65 * ((Math.sin((f + i * 13) / 9) + 1) / 2);
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: r * 2, height: r * 2, borderRadius: "50%", background: "#ffe7a3", opacity: tw * 0.8, boxShadow: `0 0 ${r * 4}px #f6c95a` }} />;
      })}
    </>
  );
};

const PETAL_COLORS = ["#f7e3c4", "#fbd4c0", "#f3c26b", "#e98a6b", "#fff1dc"];
const Petals: React.FC<{ count?: number }> = ({ count = 18 }) => {
  const f = useF();
  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        const sp = 2.2 + random(`pv${i}`) * 2.6;
        const y = -120 + ((random(`py${i}`) * 2100 + f * sp) % 2140);
        const x = random(`px${i}`) * 1080 + Math.sin((f + i * 30) / 28) * 60;
        const s = 20 + random(`ps${i}`) * 24;
        return (
          <svg key={i} width={s} height={s * 1.3} viewBox="-10 -13 20 26"
            style={{ position: "absolute", left: x, top: y, transform: `rotate(${f * (1 + random(`pr${i}`) * 3) + i * 40}deg) scaleX(${Math.cos((f + i * 17) / 14)})`, opacity: 0.8, filter: "drop-shadow(0 4px 4px rgba(0,0,0,0.35))" }}>
            <path d="M0,-12 C9,-6 9,6 0,12 C-9,6 -9,-6 0,-12Z" fill={PETAL_COLORS[i % PETAL_COLORS.length]} />
          </svg>
        );
      })}
    </>
  );
};

const Background: React.FC = () => {
  const f = useF();
  const drift = Math.sin(f / 90) * 40;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1b2f63 0%, #0d1a3e 45%, #050a1c 100%)" }}>
      <AbsoluteFill style={{
        background: "repeating-linear-gradient(100deg, rgba(255,255,255,0.025) 0px, rgba(0,0,0,0.12) 90px, rgba(255,255,255,0.03) 180px)",
        transform: `translateX(${drift}px) scale(1.2)`,
      }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}><Mandala size={1700} opacity={0.09} /></AbsoluteFill>
      <GoldDust />
      <AbsoluteFill style={{ boxShadow: "inset 0 0 280px 60px rgba(0,0,0,0.75)" }} />
    </AbsoluteFill>
  );
};

const Flash: React.FC = () => {
  const f = useF();
  return <AbsoluteFill style={{ background: "radial-gradient(circle, #fff8dc 0%, rgba(246,201,90,0.6) 35%, rgba(0,0,0,0) 75%)", opacity: interpolate(f, [0, 3, 14], [0, 0.75, 0], clamp), mixBlendMode: "screen" }} />;
};

// scene exit: everything lifts and fades in the last 10 frames
const SceneOut: React.FC<{ dur: number; children: React.ReactNode }> = ({ dur, children }) => {
  const f = useF();
  const o = interpolate(f, [dur - 10, dur], [1, 0], clamp);
  return <AbsoluteFill style={{ opacity: o, transform: `scale(${1 + (1 - o) * 0.06})`, filter: `blur(${(1 - o) * 8}px)` }}>{children}</AbsoluteFill>;
};

const DayHeader: React.FC<{ day: number; date: string }> = ({ date }) => (
  <>
    <Type text={date} at={4} top={110} size={72} weight={700} italic gold cps={30} />
    <Divider at={24} top={214} width={640} />
  </>
);

// ---------------- scenes ----------------
const Hook: React.FC = () => {
  const f = useF();
  const W = 900, H = 540;
  const enter = useSpring(6, 13, 90);
  const ty = (1 - enter) * 800 + Math.sin(f / 18) * 7;
  const rot = (1 - enter) * -12 + Math.sin(f / 25) * 1;
  const open = interpolate(f, [88, 110], [0, 180], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const letter = interpolate(f, [104, 126], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const seal = interpolate(f, [84, 100], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const zoom = interpolate(f, [124, 144], [1, 3.2], { ...clamp, easing: Easing.in(Easing.cubic) });
  const pulse = (f % 36) / 36;
  const textOut = interpolate(f, [100, 112], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <div style={{ opacity: textOut }}>
        <Type text="YOU HAVE RECEIVED" at={8} top={290} size={46} font={CINZEL} weight={700} spacing={6} cps={22} />
        <Write text="a royal invitation" at={30} top={350} size={128} dur={36} />
      </div>
      <div style={{ position: "absolute", left: (1080 - W) / 2, top: 1060 - H / 2, width: W, height: H, transform: `translateY(${ty}px) rotate(${rot}deg) scale(${zoom})`, transformOrigin: "50% 30%", perspective: 1800 }}>
        {/* back of envelope */}
        <div style={{ position: "absolute", inset: 0, zIndex: 0, borderRadius: 14, background: "linear-gradient(160deg,#0f1f4a,#0a1533)", boxShadow: "0 50px 110px rgba(0,0,0,0.7)" }} />
        {/* the letter that slides out */}
        <div style={{
          position: "absolute", zIndex: 3, left: 50, width: W - 100, height: H - 40, top: 20 - letter * 330, borderRadius: 10,
          background: "radial-gradient(ellipse at 50% 30%, #fffaf0, #f1dcb2)", border: "4px solid #d9a441", display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 34,
        }}>
          <Gold dark style={{ fontFamily: CINZEL, fontSize: 30, fontWeight: 700, letterSpacing: 8 }}>THE WEDDING OF</Gold>
          <Gold dark style={{ fontFamily: VIBES, fontSize: 110, lineHeight: 1.1 }}>#Praharsh</Gold>
        </div>
        {/* envelope body pocket */}
        <div style={{ position: "absolute", inset: 0, zIndex: 4, borderRadius: 14, overflow: "hidden", clipPath: "polygon(0 22%, 50% 62%, 100% 22%, 100% 100%, 0 100%)" }}>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(170deg,#fbf1dc 0%,#f2dfbb 60%,#e8cf9f 100%)" }} />
          <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
            <path d={`M0,${H} L${W / 2},${H * 0.55} L${W},${H}`} fill="none" stroke="rgba(176,128,40,0.55)" strokeWidth={2} />
          </svg>
          <Sweep at={44} dur={30} />
        </div>
        {/* flap */}
        <div style={{
          position: "absolute", left: 0, top: 0, width: W, height: H * 0.62, transformOrigin: "50% 0%", transform: `rotateX(${open}deg)`,
          zIndex: open > 90 ? 1 : 5,
        }}>
          <div style={{ position: "absolute", inset: 0, clipPath: "polygon(0 0,100% 0,50% 100%)", background: open > 90 ? "#0a1533" : "linear-gradient(180deg,#1a2c5e,#0f1d45)" }}>
            {open <= 90 && <Img src={el("env_flowers")} style={{ position: "absolute", left: 20, top: 6, width: 420, opacity: 0.95 }} />}
            {open <= 90 && <Sweep at={60} dur={26} blend="screen" />}
          </div>
          <svg width={W} height={H * 0.62} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <polyline points={`0,0 ${W / 2},${H * 0.62} ${W},0`} fill="none" stroke="#e2b85a" strokeWidth={4} />
          </svg>
        </div>
        {/* wax seal */}
        <div style={{
          position: "absolute", left: W / 2 - 95, top: H * 0.62 - 95, width: 190, height: 190, zIndex: 6,
          transform: `translateY(${-seal * 420}px) scale(${1 + seal * 0.6})`, opacity: 1 - interpolate(f, [100, 112], [0, 1], clamp),
        }}>
          {f > 56 && f < 86 && [0, 0.5].map((o) => {
            const p = (pulse + o) % 1;
            return <div key={o} style={{ position: "absolute", inset: 0, borderRadius: "50%", border: "4px solid #f6e27a", transform: `scale(${0.9 + p})`, opacity: (1 - p) * 0.8, boxShadow: "0 0 24px #f6c95a" }} />;
          })}
          <Monogram size={190} />
        </div>
        <Sparkles seed="env" count={8} box={[0, 0, W, H]} size={18} />
      </div>
      <div style={{ opacity: textOut }}>
        <Type text="JANUARY 2027" at={58} top={1470} size={58} font={CINZEL} weight={700} spacing={14} gold cps={16} />
        <Type text="breaking the seal…" at={78} top={1560} size={42} italic weight={500} cps={24} caret={false} />
      </div>
      <AbsoluteFill style={{ background: "#fff6dc", opacity: interpolate(f, [134, 144], [0, 1], clamp) }} />
    </AbsoluteFill>
  );
};

const Flourish: React.FC<{ at: number; cx: number; cy: number; flip?: boolean }> = ({ at, cx, cy, flip }) => {
  const f = useF();
  const p = interpolate(f, [at, at + 22], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const L = 420;
  return (
    <svg width={220} height={80} viewBox="0 0 220 80" style={{ position: "absolute", left: flip ? cx : cx - 220, top: cy - 40, transform: flip ? "scaleX(-1)" : undefined, overflow: "visible" }}>
      <path d="M215,40 C170,40 150,10 120,18 C95,25 100,55 125,52 C145,49 140,30 125,32 M120,40 C80,40 60,66 30,56 C12,50 14,30 30,30 C44,30 44,46 34,46 M60,40 L0,40"
        fill="none" stroke="#c9962f" strokeWidth={3.5} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)} />
    </svg>
  );
};

const HashLetters: React.FC<{ at: number; top: number }> = ({ at, top }) => {
  const f = useF();
  const { fps } = useVideoConfig();
  const word = "#PRAHARSH".split("");
  return (
    <div style={{ position: "absolute", top, left: 0, width: 1080, display: "flex", justifyContent: "center", gap: 6 }}>
      {word.map((c, i) => {
        const sp = spring({ frame: f - at - i * 3, fps, config: { damping: 9, stiffness: 180 } });
        return (
          <span key={i} style={{ display: "inline-block", transform: `translateY(${(1 - sp) * -120}px) scale(${0.4 + 0.6 * sp})`, opacity: Math.min(1, sp * 2) }}>
            <Gold dark style={{ fontFamily: CINZEL, fontWeight: 700, fontSize: 92, letterSpacing: 10 }}>{c}</Gold>
          </span>
        );
      })}
    </div>
  );
};

const Opening: React.FC = () => (
  <SceneOut dur={144}>
    <Flash />
    <Panel at={0} top={250} h={1450} shine={[112]} />
    <Flowers corner="tl" at={10} w={360} x={60} y={230} />
    <Flowers corner="br" at={14} w={360} x={660} y={1350} />
    <Type text="Om Ganeshaaye Namah" at={18} top={480} size={66} weight={700} italic color={NAVY} cps={30} />
    <Divider at={36} top={570} width={460} color="#c9962f" />
    <Type text="Om Chitrguptaye Namah" at={40} top={610} size={66} weight={700} italic color={NAVY} cps={30} />
    <Flourish at={66} cx={390} cy={930} />
    <Flourish at={66} cx={690} cy={930} flip />
    <MonoPop at={60} cx={540} cy={930} size={280} />
    <HashLetters at={86} top={1150} />
    <Divider at={112} top={1270} width={460} color="#c9962f" />
  </SceneOut>
);

const Amp: React.FC<{ at: number; top: number }> = ({ at, top }) => {
  const sp = useSpring(at, 8, 140);
  const f = useF();
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", top, left: 0, width: 1080, display: "flex", justifyContent: "center", alignItems: "center", gap: 30 }}>
      <div style={{ width: 200 * sp, height: 3, background: "linear-gradient(90deg, rgba(217,164,65,0), #e9c46a)" }} />
      <div style={{ transform: `scale(${sp}) rotate(${(1 - sp) * 360}deg)` }}>
        <Gold style={{ fontFamily: VIBES, fontSize: 150, lineHeight: 1, padding: "0.1em 0.3em" }}>&amp;</Gold>
      </div>
      <div style={{ width: 200 * sp, height: 3, background: "linear-gradient(90deg, #e9c46a, rgba(217,164,65,0))" }} />
    </div>
  );
};

const Names: React.FC = () => (
  <SceneOut dur={216}>
    <Flash />
    <Flowers corner="tl" at={4} w={330} />
    <Flowers corner="br" at={8} w={360} />
    <Type text={"With the love and blessings of our families,\nwe invite you to celebrate the beginning\nof a lifetime of love and togetherness."} at={6} top={210} size={46} italic weight={600} cps={60} width={940} />
    <Write text="Pragyi" at={44} top={430} size={200} dur={32} />
    <Type text={"Granddaughter of Late Dr. Raghuveer Sahay Shrivastava\n& Late Smt. Rama Devi Shrivastava\nD/o Sushil Shrivastava & Smt. Shabnam Shrivastava"} at={72} top={705} size={34} italic weight={600} cps={80} width={960} caret={false} />
    <Amp at={100} top={850} />
    <Write text="Harsh" at={112} top={1010} size={200} dur={30} />
    <Type text={"Grandson of Late Shri Beni Prasad Srivastava\n& Late Smt. Lakshmi Devi Srivastava\nS/o Shri Rakesh Kumar Srivastava & Smt. Renu Srivastava"} at={134} top={1285} size={34} italic weight={600} cps={80} width={960} caret={false} />
    <Sparkles seed="names" count={10} box={[120, 420, 840, 900]} size={22} />
  </SceneOut>
);

const ROW_Y = [256, 556, 856];
const VENUE_Y = 1165;

const Day1: React.FC = () => (
  <SceneOut dur={288}>
    <Flash />
    <DayHeader day={1} date="Friday, 15th January 2027" />
    <EventRow kind="kalash" name="Mata Poojan" time="10:00 AM onwards" at={36} y={ROW_Y[0]} />
    <EventRow kind="book" name="Sundar Kaand" time="5:30 PM onwards" at={92} y={ROW_Y[1]} />
    <EventRow kind="mehendi" name="Mehendi Ceremony" time="6:30 PM onwards · Followed by Dinner" at={148} y={ROW_Y[2]} />
    <Venue at={196} top={VENUE_Y} name="At our Residence" address="Bhopal" />
    <Diyas at={214} top={1440} />
    <Flowers corner="bl" at={226} w={270} />
    <Flowers corner="br" at={230} w={290} />
  </SceneOut>
);

const Day2: React.FC = () => (
  <SceneOut dur={288}>
    <Flash />
    <DayHeader day={2} date="Sunday, 17th January 2027" />
    <EventRow kind="mandap" name="Mandap Ceremony" time="11:00 AM onwards" at={36} y={ROW_Y[0]} />
    <EventRow kind="thali" name="God Bharai & Phaldan" time="4:00 PM onwards" at={84} y={ROW_Y[1]} />
    <EventRow kind="rings" name="Engagement & Sangeet" time="5:00 PM onwards · Followed by Dinner" at={132} y={ROW_Y[2]} />
    <Venue at={180} top={VENUE_Y} name="Millennium Inn" address="Prayagraj" />
    <MandapScene at={206} top={1418} width={540} />
  </SceneOut>
);

const Day3: React.FC = () => (
  <SceneOut dur={288}>
    <Flash />
    <Lantern at={4} x={70} len={70} size={70} />
    <Lantern at={10} x={1010} len={70} size={70} dir={-1} />
    <DayHeader day={3} date="Monday, 18th January 2027" />
    <EventRow kind="haldi" name="Haldi Carnival" time="11:00 AM onwards" at={36} y={ROW_Y[0]} />
    <EventRow kind="dhol" name="Baraat Swagat" time="8:00 PM onwards" at={88} y={ROW_Y[1]} />
    <EventRow kind="agni" name="Panigrahan Ceremony" time="11:00 PM onwards" at={140} y={ROW_Y[2]} />
    <PrayagrajScene at={180} top={1160} width={800} />
  </SceneOut>
);

const Day4: React.FC = () => {
  const f = useF();
  const clink = f > 40 && f < 70 ? Math.sin((f - 40) / 2.5) * 6 * (1 - (f - 40) / 30) : 0;
  return (
    <SceneOut dur={288}>
      <Flash />
      <DayHeader day={4} date="Saturday, 23rd January 2027" />
      <div style={{ position: "absolute", inset: 0, transform: `rotate(${clink}deg)`, transformOrigin: "540px 410px" }}>
        <EventIcon kind="glasses" at={20} cx={540} cy={410} size={230} />
      </div>
      <Write text="Wedding Reception" at={44} top={545} size={118} dur={34} />
      <Chip text="8:00 PM onwards" at={84} top={745} size={46} />
      <Divider at={100} top={862} width={560} />
      <Venue at={112} top={915} name="Hotel SapphireBlue" address={"Airport Road, Gandhi Nagar,\nBhopal, Madhya Pradesh"} />
      <BhopalScene at={150} top={1222} width={740} />
      <Sparkles seed="d4" count={10} box={[60, 300, 960, 900]} size={20} />
    </SceneOut>
  );
};

const Closing: React.FC = () => (
  <SceneOut dur={216}>
    <Flash />
    <Flowers corner="tl" at={2} w={300} />
    <Flowers corner="br" at={6} w={330} />
    <Type text={"As two hearts unite and two families become one,\nyour gracious presence and heartfelt blessings\nwill make our celebration truly special."} at={6} top={190} size={42} italic weight={600} cps={75} width={960} />
    <Type text="Looking Forward to Welcoming You" at={48} top={400} size={58} italic weight={700} gold cps={40} />
    <Type text={"Abhishek Gaur (District Judge)\n& Mrs. Surabhi Gaur"} at={74} top={495} size={44} weight={700} cps={60} caret={false} />
    <Type text={"Er. Kunal Johri (Canada)\n& Dr. Subhi Shrivastava"} at={92} top={625} size={44} weight={700} cps={60} caret={false} />
    <Divider at={104} top={765} width={500} />
    <Type text="Eagerly Awaiting Your Presence" at={108} top={810} size={58} italic weight={700} gold cps={40} />
    <Type text={"Adwik, Amaaira, Leisha\nand the entire Shrivastava family"} at={130} top={905} size={44} weight={700} cps={60} caret={false} />
    <Type text={"Together in love, united in tradition,\nblessed by your presence."} at={152} top={1080} size={42} italic weight={600} cps={60} caret={false} />
    <Write text="Harsh & Pragyi" at={172} top={1230} size={140} dur={30} />
    <MonoPop at={180} cx={540} cy={1560} size={170} />
  </SceneOut>
);

const Outro: React.FC = () => {
  const f = useF();
  const pop = useSpring(0, 10, 110);
  const D = 330;
  const save = useSpring(140, 9, 120);
  return (
    <AbsoluteFill>
      <Flash />
      <Petals count={26} />
      <Flowers corner="tl" at={0} w={330} />
      <Flowers corner="br" at={4} w={360} />
      <div style={{ position: "absolute", left: 540 - D / 2, top: 360, width: D, height: D, transform: `scale(${pop}) rotate(${(1 - pop) * -90}deg)` }}>
        <div style={{ position: "absolute", inset: -26, borderRadius: "50%", background: `conic-gradient(from ${f * 4}deg, #a8741f, #fff6cf, #d9a441, #a8741f, #f6e27a, #a8741f)`, boxShadow: "0 0 70px rgba(246,201,90,0.6)" }} />
        <div style={{ position: "absolute", inset: -14, borderRadius: "50%", background: "#0d1a3e" }} />
        <div style={{ position: "absolute", inset: 0 }}><Monogram size={D} /></div>
      </div>
      <Sparkles seed="outro" count={16} box={[100, 250, 880, 1300]} size={26} />
      <Write text="Harsh & Pragyi" at={20} top={790} size={150} dur={34} />
      <Type text="#PRAHARSH" at={60} top={1010} size={62} font={CINZEL} weight={700} spacing={14} gold cps={16} />
      <Type text="15 – 23 January 2027" at={92} top={1130} size={64} weight={700} italic cps={22} caret={false} />
      <Type text="Bhopal  ·  Prayagraj" at={116} top={1215} size={54} weight={600} italic cps={22} caret={false} />
      <div style={{ position: "absolute", top: 1420, left: 0, width: 1080, display: "flex", justifyContent: "center" }}>
        <div style={{ transform: `scale(${save})`, position: "relative", overflow: "hidden", padding: "18px 60px", borderRadius: 60, border: "3px solid #e9c46a", boxShadow: "0 0 30px rgba(246,201,90,0.5)", background: "rgba(13,26,62,0.7)" }}>
          <Gold style={{ fontFamily: CINZEL, fontSize: 54, fontWeight: 700, letterSpacing: 8 }}>SAVE THE DATE</Gold>
          <Sweep at={160} dur={22} blend="screen" />
        </div>
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [196, 216], [0, 1], clamp) }} />
    </AbsoluteFill>
  );
};

export const WeddingInviteReel: React.FC = () => {
  const f = useF();
  return (
    <AbsoluteFill style={{ background: "#050a1c" }}>
      <Background />
      <Sequence from={S.p2} durationInFrames={S.outro - S.p2}><Petals count={14} /></Sequence>
      <Sequence from={S.hook} durationInFrames={S.p2 - S.hook}><Stretch k={1.5}><Hook /></Stretch></Sequence>
      <Sequence from={S.p2} durationInFrames={S.p3 - S.p2}><Stretch k={2}><Opening /></Stretch></Sequence>
      <Sequence from={S.p3} durationInFrames={S.p4 - S.p3}><Stretch k={2}><Names /></Stretch></Sequence>
      <Sequence from={S.p4} durationInFrames={S.p5 - S.p4}><Stretch k={1.5}><Day1 /></Stretch></Sequence>
      <Sequence from={S.p5} durationInFrames={S.p6 - S.p5}><Stretch k={1.5}><Day2 /></Stretch></Sequence>
      <Sequence from={S.p6} durationInFrames={S.p7 - S.p6}><Stretch k={1.5}><Day3 /></Stretch></Sequence>
      <Sequence from={S.p7} durationInFrames={S.p8 - S.p7}><Stretch k={1.25}><Day4 /></Stretch></Sequence>
      <Sequence from={S.p8} durationInFrames={S.outro - S.p8}><Stretch k={5 / 3}><Closing /></Stretch></Sequence>
      <Sequence from={S.outro} durationInFrames={WEDDING_REEL_FRAMES - S.outro}><Stretch k={4 / 3}><Outro /></Stretch></Sequence>
      <Audio src={staticFile(`${BASE}${MUSIC}`)} volume={interpolate(f, [0, 8], [0, 1], clamp)} />
    </AbsoluteFill>
  );
};
