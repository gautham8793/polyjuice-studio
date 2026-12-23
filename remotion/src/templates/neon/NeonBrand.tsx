// The Neon Stack brand kit: colour roles, fonts, neon text, the six toolkit effects (E1–E6)
// as pure functions of the frame, the brick-wall set and the logo. Shared by every Neon Stack reel.
import { loadFont as loadPoppins } from "@remotion/google-fonts/Poppins";
import { loadFont as loadTiltNeon } from "@remotion/google-fonts/TiltNeon";
import React from "react";
import { AbsoluteFill, Img, interpolate, random, staticFile } from "remotion";

export const TUBE = loadTiltNeon("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
export const SANS = loadPoppins("normal", { weights: ["500", "600", "700", "800"], subsets: ["latin"] }).fontFamily;

// Colour roles from the content plan.
export const NEON = {
  pink: "#FF2E88", // hooks and questions
  blue: "#2EC5FF", // answers
  lime: "#7CFF4F", // facts, numbers, years
  white: "#FFF3D6", // brand name and CTA
  night: "#0B0B12", // background
};

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Glow stack for a lit tube: a near-white core with the colour bleeding out.
export const glow = (c: string, k = 1) =>
  [
    `0 0 ${4 * k}px #fff`,
    `0 0 ${10 * k}px ${c}`,
    `0 0 ${24 * k}px ${c}`,
    `0 0 ${48 * k}px ${c}`,
    `0 0 ${90 * k}px ${c}`,
    `0 0 ${150 * k}px ${c}88`,
  ].join(", ");

// E1 flicker-on: buzzes on and off 2–3 times, then holds full glow. Returns 0..1.
const FLICKER = [1, 1, 0, 0, 0.15, 0, 1, 0, 0, 0.6, 1, 1, 0.2, 1];
export const flickerOn = (f: number, start: number) => {
  const t = f - start;
  if (t < 0) return 0;
  if (t >= FLICKER.length) return 1;
  return FLICKER[t];
};

// E3 pulse glow: breathes with the beat (15 frames = one beat at 120 BPM, 30 fps).
export const pulse = (f: number, period = 30, depth = 0.25) => 1 - depth / 2 + (depth / 2) * Math.cos((f / period) * Math.PI * 2);

// E5 power-cut: 1 while lit, drops to black over a few frames at `at` with a last flash.
export const powerCut = (f: number, at: number) => {
  if (f < at) return 1;
  const t = f - at;
  if (t === 0) return 1.25;
  if (t === 1) return 0.2;
  if (t === 2) return 0.55;
  return 0;
};

// Neon word: off-tube when unlit (you can still see the dark glass), full glow when lit.
export const NeonText: React.FC<{
  children: React.ReactNode;
  color: string;
  size: number;
  on: number; // 0..1 brightness
  font?: string;
  glowK?: number;
  style?: React.CSSProperties;
}> = ({ children, color, size, on, font = TUBE, glowK = 1, style }) => (
  <div
    style={{
      fontFamily: font,
      fontSize: size,
      lineHeight: 1.02,
      textAlign: "center",
      color: on > 0.05 ? mix("#ffffff", color, 0.55) : `${color}22`,
      opacity: 0.25 + 0.75 * Math.min(1, on),
      textShadow: on > 0.05 ? glow(color, glowK * Math.min(1.3, on)) : "none",
      filter: on > 1 ? `brightness(${on})` : undefined,
      ...style,
    }}
  >
    {children}
  </div>
);

// Blend two hex colours (t = share of b).
export function mix(a: string, b: string, t: number) {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(",")})`;
}

// Dark brick wall, lit by a coloured spill from the sign. `light` 0..1 is how strongly the sign lights it.
export const BrickWall: React.FC<{ spill: string; light: number; spillY?: number }> = ({ spill, light, spillY = 38 }) => {
  const bricks: React.ReactNode[] = [];
  const W = 170;
  const H = 62;
  for (let r = 0; r < 33; r++) {
    for (let c = -1; c < 8; c++) {
      const x = c * W + (r % 2 ? W / 2 : 0);
      const l = 14 + random(`b${r}-${c}`) * 9;
      bricks.push(<rect key={`${r}-${c}`} x={x + 3} y={r * H + 3} width={W - 6} height={H - 6} rx={4} fill={`hsl(250, 12%, ${l * 0.55}%)`} />);
    }
  }
  return (
    <AbsoluteFill style={{ backgroundColor: NEON.night }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <rect width={1080} height={1920} fill="#07070b" />
        {bricks}
      </svg>
      {/* coloured spill from the sign */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 75% 38% at 50% ${spillY}%, ${spill} 0%, transparent 70%)`,
          mixBlendMode: "screen",
          opacity: 0.38 * light,
        }}
      />
      {/* vignette, floor fall-off */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 42%, transparent 35%, rgba(5,5,9,0.92) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,5,9,0.6) 0%, transparent 18%, transparent 70%, rgba(5,5,9,0.95) 100%)" }} />
    </AbsoluteFill>
  );
};

// Drifting haze (the "smoke machine"), tinted by the current sign.
export const Haze: React.FC<{ f: number; tint: string; amount?: number }> = ({ f, tint, amount = 1 }) => (
  <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.22 * amount, pointerEvents: "none" }}>
    {[0, 1, 2].map((i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: -300 + i * 380 + Math.sin(f / 70 + i) * 120,
          top: 1050 + i * 160 + Math.cos(f / 90 + i * 2) * 60,
          width: 900,
          height: 520,
          borderRadius: "50%",
          background: `radial-gradient(closest-side, ${tint}, transparent)`,
          filter: "blur(60px)",
        }}
      />
    ))}
  </AbsoluteFill>
);

// ---------- the real brand logo (client files, cut out to transparent PNGs) ----------
// Wordmark: white "THE", violet neon-tube "NEON", mint "STACK ©". Mark: violet/mint N-S monogram.
export const BRAND = { violet: "#7231F3", mint: "#03FDBC" };

export type LogoFiles = { wordmark: string; mark: string };
export const LogoContext = React.createContext<LogoFiles>({ wordmark: "", mark: "" });

const neonShadow = (c: string, k: number) => (k > 0.02 ? `drop-shadow(0 0 ${3 * k}px ${c}) drop-shadow(0 0 ${10 * k}px ${c}aa) drop-shadow(0 0 ${22 * k}px ${c}66)` : "");

// Monogram. `on` 0..1 lights it (pair with flickerOn for E1), `wipe` 0..1 reveals it bottom-up.
export const BrandMark: React.FC<{ height: number; on?: number; wipe?: number; glowK?: number; style?: React.CSSProperties }> = ({ height, on = 1, wipe = 1, glowK = 1, style }) => {
  const { mark } = React.useContext(LogoContext);
  if (!mark) return null;
  // the glow sits on a wrapper so it is drawn after the clip and spreads past it
  return (
    <div style={{ display: "inline-block", lineHeight: 0, filter: `${neonShadow(BRAND.violet, on * glowK)} ${neonShadow(BRAND.mint, on * glowK * 0.6)}`.trim() || undefined, opacity: 0.2 + 0.8 * Math.min(1, on), ...style }}>
      <Img src={staticFile(mark)} style={{ height, width: (height * 600) / 840, clipPath: `inset(${(1 - wipe) * 100}% 0 0 0)` }} />
    </div>
  );
};

// Wordmark, built from three clipped layers of the same image so each word can animate:
// NEON flickers on (E1), STACK wipes in left to right, THE drops in.
export const BrandWordmark: React.FC<{ width: number; neon?: number; stack?: number; the?: number; glowK?: number; shine?: number; style?: React.CSSProperties }> = ({
  width,
  neon = 1,
  stack = 1,
  the = 1,
  glowK = 1,
  shine,
  style,
}) => {
  const { wordmark } = React.useContext(LogoContext);
  if (!wordmark) return null;
  const h = width / 6; // the cut-out is 1800 x 300
  const layer = (clip: string, extra: React.CSSProperties, glowFilter = "") => (
    <div style={{ position: "absolute", inset: 0, filter: glowFilter || undefined }}>
      <Img src={staticFile(wordmark)} style={{ position: "absolute", inset: 0, width, height: h, clipPath: clip, ...extra }} />
    </div>
  );
  return (
    <div style={{ position: "relative", width, height: h, ...style }}>
      {layer("inset(0% 45% 65% 41%)", { opacity: the, transform: `translateY(${(1 - the) * -12}px)` })}
      {layer("inset(32% 57% 0% 0%)", { opacity: 0.15 + 0.85 * Math.min(1, neon) }, neonShadow(BRAND.violet, neon * glowK))}
      {layer(`inset(32% ${(1 - stack) * 57}% 0% 43%)`, {}, neonShadow(BRAND.mint, stack * glowK * 0.7))}
      {/* light sweep across the letters (shine: -0.2 → 1.2), masked by the logo itself */}
      {shine !== undefined && shine > -0.3 && shine < 1.3 ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(105deg, transparent ${shine * 100 - 12}%, rgba(255,255,255,0.85) ${shine * 100}%, transparent ${shine * 100 + 12}%)`,
            WebkitMaskImage: `url(${staticFile(wordmark)})`,
            maskImage: `url(${staticFile(wordmark)})`,
            WebkitMaskSize: "100% 100%",
            maskSize: "100% 100%",
            mixBlendMode: "screen",
          }}
        />
      ) : null}
    </div>
  );
};
