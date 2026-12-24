// The Neon Stack room kit (client brand direction, BRAND_DIRECTION.md, 18 Dec 2026): a matte colour wall, LED neon
// tubes that stay crisp (white-hot core, soft spill only on the wall), a clear acrylic backboard with 4 silver screws,
// the power-on flicker, and the LIKE / COMMENT / SHARE / FOLLOW end sign. Shared by every Neon Stack reel from Reel 13 on.
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import React from "react";
import { AbsoluteFill } from "remotion";

export const ANTON = loadAnton("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
export const MONT = loadMontserrat("normal", { weights: ["600", "700", "800", "900"], subsets: ["latin"] }).fontFamily;

export const smooth = (t: number) => t * t * (3 - 2 * t);
export const back = (t: number) => { const c = 1.9; const x = Math.min(1, Math.max(0, t)) - 1; return 1 + (c + 1) * x * x * x + c * x * x; };
export const hex = (a: number) => Math.round(Math.max(0, Math.min(1, a)) * 255).toString(16).padStart(2, "0");
export const lerpHex = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("");
};

// brand neon colours (client list) and the walls
export const N = { yellow: "#FFD43B", lime: "#8CFF2E", red: "#FF2E3B", cyan: "#1FE6FF", warm: "#FFE9C2", pink: "#FF3FA4" };
export const WALL = { mustard: "#9C7216", blue: "#1C2F6B", slate: "#3D4552", green: "#1D4A31", terracotta: "#9A4127" };

// LED power-on flicker (a few blinks, then steady; no strobing)
export const powerOn = (f: number, at: number) => {
  const seq = [0, 0.7, 0.1, 0, 0.9, 1, 0.35, 1];
  const i = f - at;
  return i < 0 ? 0 : i < seq.length ? seq[i] : 1;
};

export const TEXT_SHADOW = "0 3px 0 rgba(0,0,0,0.25), 0 8px 24px rgba(0,0,0,0.45)";

// ---------- the room ----------
export const Wall: React.FC<{ color: string; glow: string; on: number; cx?: number; cy?: number }> = ({ color, glow, on, cx = 540, cy = 620 }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ backgroundColor: color }} />
    {/* matte plaster texture: fixed noise so the wall doesn't crawl */}
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.32, mixBlendMode: "soft-light" }}>
      <filter id="plaster"><feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves={3} seed={7} /><feColorMatrix type="saturate" values="0" /></filter>
      <rect width="100%" height="100%" filter="url(#plaster)" />
    </svg>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.18, mixBlendMode: "multiply" }}>
      <filter id="mottle"><feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves={2} seed={3} /><feColorMatrix type="saturate" values="0" /></filter>
      <rect width="100%" height="100%" filter="url(#mottle)" />
    </svg>
    {/* night: darker edges and lower wall, the sign's light pooling behind it */}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 70% at 50% 38%, transparent 35%, rgba(0,0,0,0.62) 100%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,0.35) 100%)" }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 520px 460px at ${cx}px ${cy}px, ${glow}${hex(0.42 * on)}, ${glow}${hex(0.12 * on)} 45%, transparent 75%)`, mixBlendMode: "screen" }} />
  </AbsoluteFill>
);

// a crisp LED neon tube: soft spill on the wall, sharp coloured body, white-hot core. Unlit = pale silicone.
export const Tube: React.FC<{ d: string; color: string; w?: number; on: number; o?: number; fill?: string; draw?: number }> = ({ d, color, w = 14, on, o = 1, fill = "none", draw = 1 }) => {
  // draw < 1 traces the tube in (pathLength 1), for "being made / guess it" moments
  const dash = draw < 1 ? { pathLength: 1, strokeDasharray: `${Math.max(0, draw)} 1` } : {};
  return (
    <g opacity={o}>
      <path d={d} fill="none" stroke={color} strokeWidth={w * 5} strokeLinecap="round" strokeLinejoin="round" opacity={0.26 * on} style={{ filter: "blur(16px)" }} {...dash} />
      <path d={d} fill="none" stroke={color} strokeWidth={w * 2.1} strokeLinecap="round" strokeLinejoin="round" opacity={0.42 * on} style={{ filter: "blur(5px)" }} {...dash} />
      <path d={d} fill={draw < 1 ? "none" : fill} stroke={on > 0.05 ? lerpHex("#d9dde3", color, Math.min(1, on)) : "#d9dde3"} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={on > 0.05 ? 1 : 0.32} {...dash} />
      <path d={d} fill="none" stroke="#FFFDF4" strokeWidth={w * 0.4} strokeLinecap="round" strokeLinejoin="round" opacity={on} {...dash} />
    </g>
  );
};

// clear acrylic backboard (rounded rectangle) with 4 silver screws; sits in the sign's own coordinate space
export const Acrylic: React.FC<{ x: number; y: number; w: number; h: number; r?: number; tint: string }> = ({ x, y, w, h, r = 56, tint }) => (
  <>
    <div style={{ position: "absolute", left: x + 14, top: y + 22, width: w, height: h, borderRadius: r, background: "rgba(0,0,0,0.28)", filter: "blur(18px)" }} />
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: r, background: `linear-gradient(140deg, rgba(255,255,255,0.16), rgba(255,255,255,0.04) 38%, ${tint}10 70%, rgba(255,255,255,0.09))`, border: "2px solid rgba(255,255,255,0.42)", boxShadow: "inset 0 2px 0 rgba(255,255,255,0.45), inset 0 -3px 6px rgba(0,0,0,0.2)" }} />
    <div style={{ position: "absolute", left: x + 30, top: y + 18, width: w * 0.42, height: 6, borderRadius: 3, background: "rgba(255,255,255,0.35)" }} />
    {[[x + 34, y + 34], [x + w - 34, y + 34], [x + 34, y + h - 34], [x + w - 34, y + h - 34]].map(([sx, sy], i) => (
      <div key={i} style={{ position: "absolute", left: sx - 15, top: sy - 15, width: 30, height: 30, borderRadius: 15, background: "radial-gradient(circle at 35% 32%, #ffffff, #c9ced6 38%, #7d838d 75%, #4a4f57)", boxShadow: "0 3px 5px rgba(0,0,0,0.5)" }}>
        <div style={{ position: "absolute", left: 7, top: 13, width: 16, height: 3, borderRadius: 1.5, background: "rgba(60,64,72,0.7)", transform: `rotate(${i * 37}deg)` }} />
      </div>
    ))}
  </>
);

// last slide: like / comment / share / follow as a neon sign on acrylic; each lights on its word (word offsets from the voice)
export const ACTS = [
  { label: "LIKE", color: N.red, off: 0, d: "M28 48 C 12 36 4 28 6 18 C 8 9 19 7 28 16 C 37 7 48 9 50 18 C 52 28 44 36 28 48 Z" },
  { label: "COMMENT", color: N.cyan, off: 12, d: "M10 10 H46 Q51 10 51 15 V35 Q51 40 46 40 H24 L13 50 V40 H10 Q5 40 5 35 V15 Q5 10 10 10 Z" },
  { label: "SHARE", color: N.yellow, off: 22, d: "M6 26 L50 8 L36 50 L27 31 Z M27 31 L50 8" },
  { label: "FOLLOW", color: N.lime, off: 34, d: "M30 19 A 8 8 0 1 0 14 19 A 8 8 0 1 0 30 19 M7 47 C 7 38 14 32 22 32 S 37 38 37 47 M45 14 V30 M37 22 H53" },
];
export const ActSign: React.FC<{ f: number; at: number; offs?: number[]; tag?: string }> = ({ f, at, offs, tag = "FOR MORE NEON QUIZZES" }) => {
  const acts = ACTS.map((a, i) => ({ ...a, off: offs?.[i] ?? a.off }));
  const inT = Math.min(1, Math.max(0, (f - at + 4) / 7));
  const tapAt = at + acts[3].off + 16;
  const followed = f >= tapAt + 3;
  const ripple = f >= tapAt ? (f - tapAt) / 14 : -1;
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - back(inT)) * 80}px)`, opacity: inT }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }}>
        <Acrylic x={80} y={1110} w={920} h={330} r={44} tint={N.warm} />
      </div>
      {acts.map((a, i) => {
        const on = powerOn(f, at + a.off);
        const cx = 80 + 115 + i * 230;
        const pop = f >= at + a.off ? 1 + 0.3 * Math.max(0, 1 - (f - at - a.off) / 7) : 1;
        return (
          <React.Fragment key={a.label}>
            <svg width={150} height={150} viewBox="-2 -2 60 60" style={{ position: "absolute", left: cx - 75, top: 1150, overflow: "visible", transform: `scale(${pop})` }}>
              <Tube d={a.d} color={a.color} w={3.6} on={on} fill={i === 0 && on > 0.5 ? `${a.color}cc` : "none"} />
            </svg>
            <div style={{ position: "absolute", left: cx - 110, width: 220, top: 1322, textAlign: "center", fontFamily: ANTON, fontSize: 48, letterSpacing: 1, color: on > 0.5 ? "#fff" : "rgba(255,255,255,0.35)", textShadow: on > 0.5 ? `0 0 12px ${a.color}, ${TEXT_SHADOW}` : "none" }}>{a.label}</div>
          </React.Fragment>
        );
      })}
      {/* little hearts rising from LIKE */}
      {Array.from({ length: 6 }).map((_, i) => {
        const t = (f - at - 4 - i * 5) / 30;
        if (t < 0 || t > 1) return null;
        return <svg key={i} width={34} height={34} viewBox="0 0 56 56" style={{ position: "absolute", left: 195 - 17 + Math.sin(t * 6 + i) * 30, top: 1150 - t * 180, opacity: 1 - t }}><path d={ACTS[0].d} fill={N.red} stroke="#fff" strokeWidth={3} /></svg>;
      })}
      {/* follow button, tapped */}
      <div style={{ position: "absolute", top: 1490, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: f >= at + acts[3].off ? 1 : 0 }}>
        <div style={{ position: "relative", padding: "18px 54px", borderRadius: 50, background: followed ? "rgba(8,9,14,0.75)" : N.lime, border: `4px solid ${N.lime}`, fontFamily: MONT, fontWeight: 900, fontSize: 44, letterSpacing: 2, color: followed ? N.lime : "#101408", display: "flex", alignItems: "center", gap: 16, boxShadow: `0 10px 24px rgba(0,0,0,0.35), 0 0 22px ${N.lime}88`, transform: `scale(${f >= tapAt && f < tapAt + 4 ? 0.92 : 1})` }}>
          {followed ? (
            <svg width={40} height={40}><path d="M 6 21 L 16 31 L 34 9" fill="none" stroke={N.lime} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></svg>
          ) : <span style={{ fontSize: 52, lineHeight: 1 }}>+</span>}
          {followed ? "FOLLOWING" : "FOLLOW"}
          {ripple >= 0 && ripple < 1 ? <div style={{ position: "absolute", left: "70%", top: "50%", width: 40 + 160 * ripple, height: 40 + 160 * ripple, marginLeft: -(20 + 80 * ripple), marginTop: -(20 + 80 * ripple), borderRadius: "50%", border: "4px solid #fff", opacity: 1 - ripple }} /> : null}
        </div>
      </div>
      <div style={{ position: "absolute", top: 1640, left: 0, right: 0, textAlign: "center", fontFamily: MONT, fontWeight: 900, fontSize: 34, letterSpacing: 3, color: N.warm, textShadow: TEXT_SHADOW, opacity: followed ? 1 : 0 }}>{tag}</div>
    </div>
  );
};

// the next scene wipes in diagonally over the previous one, with a crisp neon edge in its own colour
export const Wipe: React.FC<{ f: number; color: string; dur?: number; children: React.ReactNode }> = ({ f, color, dur = 8, children }) => {
  const t = smooth(Math.min(1, f / dur));
  const x = 130 - 170 * t; // % of width
  const done = f >= dur;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: done ? undefined : `polygon(${x + 22}% 0, 140% 0, 140% 100%, ${x}% 100%)` }}>{children}</AbsoluteFill>
      {!done ? (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <line x1={(x / 100) * 1080} y1={1920} x2={((x + 22) / 100) * 1080} y2={0} stroke={color} strokeWidth={22} opacity={0.35} />
          <line x1={(x / 100) * 1080} y1={1920} x2={((x + 22) / 100) * 1080} y2={0} stroke={color} strokeWidth={9} />
          <line x1={(x / 100) * 1080} y1={1920} x2={((x + 22) / 100) * 1080} y2={0} stroke="#FFFDF4" strokeWidth={3} />
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};
