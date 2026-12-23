// Shared pieces for every Neon Stack reel: typewriter neon text, the film finish, the brand
// corner logo, the generic F1 sign and the premium end slide.
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, BrandMark, BrandWordmark, BrickWall, clamp, flickerOn, mix, NEON, NeonText, SANS, TUBE } from "./NeonBrand";

// ---------- helpers ----------

export const Photo: React.FC<{ src: string; pos?: string; style?: React.CSSProperties; imgStyle?: React.CSSProperties }> = ({ src, pos = "50% 50%", style, imgStyle }) => (
  <div style={{ position: "absolute", overflow: "hidden", ...style }}>
    <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, ...imgStyle }} />
  </div>
);

// Typewriter: how many characters are visible at frame f (speed = chars per frame).
export const typedCount = (f: number, start: number, speed = 1.2) => Math.max(0, Math.floor((f - start) * speed));
export const typed = (text: string, f: number, start: number, speed = 1.2) => Array.from(text).slice(0, typedCount(f, start, speed)).join("");
export const typingDone = (text: string, f: number, start: number, speed = 1.2) => typedCount(f, start, speed) >= Array.from(text).length;

// Blinking neon caret shown while typing and for a moment after.
export const Caret: React.FC<{ f: number; color: string; h: number; show: boolean }> = ({ f, color, h, show }) =>
  show && Math.floor(f / 8) % 2 === 0 ? (
    <span style={{ display: "inline-block", width: Math.max(4, h * 0.08), height: h * 0.9, marginLeft: 6, verticalAlign: "middle", background: mix("#ffffff", color, 0.5), boxShadow: `0 0 8px ${color}, 0 0 18px ${color}` }} />
  ) : (
    <span style={{ display: "inline-block", width: Math.max(4, h * 0.08) + 6 }} />
  );

// Neon text that types itself out.
export const TypeNeon: React.FC<{ text: string; f: number; start: number; color: string; size: number; speed?: number; glowK?: number; style?: React.CSSProperties; caretFor?: number }> = ({
  text,
  f,
  start,
  color,
  size,
  speed = 1.2,
  glowK = 1,
  style,
  caretFor = 14,
}) => {
  const done = typingDone(text, f, start, speed);
  const doneAt = start + Array.from(text).length / speed;
  return (
    <NeonText color={color} size={size} on={f >= start ? 1 : 0} glowK={glowK} style={{ whiteSpace: "pre", ...style }}>
      {typed(text, f, start, speed)}
      <Caret f={f} color={color} h={size} show={f >= start && (!done || f < doneAt + caretFor)} />
    </NeonText>
  );
};

// E6 glitch / buzz: jitter + RGB split for a few frames.
export const glitch = (f: number, start: number, len = 10) => {
  const t = f - start;
  if (t < 0 || t >= len) return { x: 0, y: 0, split: 0 };
  return { x: (random(`gx${f}`) - 0.5) * 40, y: (random(`gy${f}`) - 0.5) * 16, split: 6 + random(`gs${f}`) * 10 };
};

// Fine grain + scanlines over everything: one look for the whole reel.
export const Finish: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 1px, transparent 1px, transparent 4px)" }} />
      <AbsoluteFill
        style={{
          opacity: 0.07,
          backgroundImage: `radial-gradient(rgba(255,255,255,0.9) 0.6px, transparent 0.6px)`,
          backgroundSize: "5px 5px",
          backgroundPosition: `${(f * 7) % 5}px ${(f * 3) % 5}px`,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 95% 80% at 50% 50%, transparent 60%, rgba(0,0,0,0.55) 100%)" }} />
    </AbsoluteFill>
  );
};

// Generic neon "F1" + chequered flag sign (not the official logo).
export const F1Sign: React.FC<{ on: number; scale?: number }> = ({ on, scale = 1 }) => {
  const flag: React.ReactNode[] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) if ((r + c) % 2 === 0) flag.push(<rect key={`${r}${c}`} x={c * 22} y={r * 22} width={22} height={22} fill={NEON.white} opacity={0.85} />);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 26, transform: `scale(${scale})` }}>
      <NeonText color={NEON.pink} size={190} on={on} style={{ fontStyle: "italic", transform: "skewX(-14deg)", letterSpacing: -4 }}>
        F1
      </NeonText>
      <svg width={150} height={150} viewBox="-10 -10 130 130" style={{ opacity: 0.25 + 0.75 * on, filter: on > 0.05 ? `drop-shadow(0 0 6px #fff) drop-shadow(0 0 18px ${NEON.white})` : "none" }}>
        <line x1={0} y1={-6} x2={0} y2={120} stroke={NEON.white} strokeWidth={6} strokeLinecap="round" />
        <g transform="translate(6 0) skewY(-6)">
          <rect x={0} y={0} width={110} height={88} fill="none" stroke={NEON.white} strokeWidth={4} />
          {flag}
        </g>
      </svg>
    </div>
  );
};

export const BrandBug: React.FC<{ on?: number }> = ({ on = 1 }) => (
  <div style={{ position: "absolute", top: 100, left: 60, display: "flex", alignItems: "center", gap: 16, opacity: on }}>
    <BrandMark height={78} glowK={0.5} />
    <BrandWordmark width={312} glowK={0.45} />
  </div>
);


// Premium end slide: dark and minimal. A kicker between hairlines, one big gradient figure, one ask
// with a comment box, and the logo lockup with a light sweep.
export const GradientNumber: React.FC<{ text: string; f: number; size: number; prefix?: string }> = ({ text, f, size, prefix = "#" }) => {
  const d = interpolate(f, [8, 40], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const fill = interpolate(f, [34, 52], [0, 1], clamp);
  const w = size * 0.62 * (text.length + (prefix ? 0.6 : 0)) + 120;
  const len = 2400;
  return (
    <svg width={w} height={size * 1.02} viewBox={`0 0 ${w} ${size * 1.02}`} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="endNum" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={BRAND.violet} />
          <stop offset="1" stopColor={BRAND.mint} />
        </linearGradient>
      </defs>
      <text
        x={w / 2}
        y={size * 0.86}
        textAnchor="middle"
        fontFamily={TUBE}
        fontSize={size}
        fill="url(#endNum)"
        fillOpacity={fill}
        stroke="url(#endNum)"
        strokeWidth={4}
        strokeOpacity={1 - 0.7 * fill}
        style={{ strokeDasharray: len, strokeDashoffset: len * (1 - d), filter: `drop-shadow(0 0 14px ${BRAND.violet}88) drop-shadow(0 0 40px ${BRAND.mint}44)` }}
      >
        {prefix ? (
          <tspan fontFamily={SANS} fontWeight={300} fontSize={size * 0.42} dy={-size * 0.36}>
            {prefix}
          </tspan>
        ) : null}
        <tspan dy={prefix ? size * 0.36 : 0}>{text}</tspan>
      </text>
    </svg>
  );
};

export type PremiumEndProps = {
  kicker: string;
  big: string;
  bigPrefix?: string;
  ask: string[];
  tagline: string;
  handle?: string;
  askAt: number;
  tagAt: number;
  // Comment / Share / Follow buttons, each tapped at its frame (on the voice's cue words)
  acts?: number[];
  actLabels?: string[];
};

// tap times for Comment / Share / Follow across a CTA line that says them in that order
export const actTimes = (start: number, dur: number, at: number[] = [0.03, 0.33, 0.76]) => at.map((k) => start + Math.round(dur * k));

// neon-tube icons (56 x 56): save, share, follow
const ACT_ICONS: React.ReactNode[] = [
  <path key="sv" d="M16 8h24a3 3 0 0 1 3 3v37L28 39 13 48V11a3 3 0 0 1 3-3z" />,
  <g key="sh">
    <path d="M6 26 50 8 36 50 27 31z" />
    <path d="M27 31 50 8" />
  </g>,
  <g key="fo">
    <circle cx="22" cy="19" r="8" />
    <path d="M7 47c0-9 7-15 15-15s15 6 15 15" />
    <path d="M44 16v16M36 24h16" />
  </g>,
];

// Acrylic panel with three neon signs (icon + word). Each sign is dark glass until its cue, then
// flickers on and breathes.
const NeonActSign: React.FC<{ f: number; acts: number[]; labels: string[] }> = ({ f, acts, labels }) => {
  const cols = [NEON.lime, NEON.pink, BRAND.mint];
  const screw = (x: string, y: string) => (
    <div key={x + y} style={{ position: "absolute", left: x, top: y, width: 18, height: 18, marginLeft: -9, marginTop: -9, borderRadius: 9, background: "radial-gradient(circle at 35% 35%, #f4f4f8, #8d8d99 60%, #3b3b44)", boxShadow: "0 2px 4px rgba(0,0,0,0.6)" }} />
  );
  const lit = acts.filter((a) => f >= a).length;
  return (
    <div style={{ position: "relative", width: 960, height: 360 }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 30, background: "linear-gradient(150deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02) 45%, rgba(255,255,255,0.05))", border: "1.5px solid rgba(255,255,255,0.16)", boxShadow: `0 30px 70px rgba(0,0,0,0.55), inset 0 0 60px ${BRAND.violet}${lit ? "26" : "00"}` }} />
      {screw("4%", "9%")}
      {screw("96%", "9%")}
      {screw("4%", "91%")}
      {screw("96%", "91%")}
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "space-around", alignItems: "center", padding: "0 30px" }}>
        {acts.slice(0, 3).map((at, i) => {
          const c = cols[i];
          const fl = flickerOn(f, at);
          const on = fl >= 1 ? pulseK(f + i * 11) : fl;
          const core = on > 0.05 ? mix("#ffffff", c, 0.5) : `${c}33`;
          return (
            <div key={i} style={{ width: 280, display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
              <svg width={150} height={150} viewBox="-4 -4 64 64" style={{ overflow: "visible", filter: on > 0.05 ? `drop-shadow(0 0 3px #fff) drop-shadow(0 0 ${9 * on}px ${c}) drop-shadow(0 0 ${22 * on}px ${c}) drop-shadow(0 0 ${44 * on}px ${c}aa)` : "none" }}>
                <g fill="none" stroke={core} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round">
                  {ACT_ICONS[i]}
                </g>
              </svg>
              <NeonText color={c} size={62} on={on} style={{ letterSpacing: 2 }}>
                {labels[i] ?? ""}
              </NeonText>
            </div>
          );
        })}
      </div>
    </div>
  );
};
const pulseK = (f: number) => 0.9 + 0.1 * Math.cos((f / 46) * Math.PI * 2);

// Neon end slide (used when the reel has a Save / Share / Follow line): brick wall, logo up top,
// the comment ask, then the neon sign panel the voice switches on word by word.
const NeonEnd: React.FC<PremiumEndProps & { acts: number[] }> = ({ kicker, big, bigPrefix, ask, tagline, handle, askAt, tagAt, acts, actLabels }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ease = { ...clamp, easing: Easing.out(Easing.cubic) };
  const rule = interpolate(f, [16, 36], [0, 1], ease);
  const kick = interpolate(f, [20, 34], [0, 1], ease);
  const askIn = interpolate(f, [askAt, askAt + 14], [0, 1], ease);
  const pill = spring({ frame: f - (askAt + 12), fps, config: { damping: 20, stiffness: 120 } });
  const boxFont = Math.max(30, Math.min(42, Math.floor(690 / (Math.max(1, Array.from(ask[1] ?? "").length) * 0.54))));
  const lit = acts.filter((a) => f >= a).length;
  const wall = 0.35 + 0.22 * lit;
  const sweep = interpolate(f, [tagAt, tagAt + 30], [-0.2, 1.2], clamp);
  const panelIn = interpolate(f, [acts[0] - 18, acts[0] - 4], [0, 1], ease);
  return (
    <AbsoluteFill>
      <BrickWall spill={BRAND.violet} light={wall} spillY={66} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 30% at 50% 12%, ${BRAND.mint}1c, transparent 70%)` }} />

      {/* logo lockup */}
      <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 22 }}>
        <BrandMark height={104} on={flickerOn(f, 2)} wipe={interpolate(f, [2, 14], [0, 1], ease)} glowK={0.8} />
        <BrandWordmark width={430} neon={flickerOn(f, 8)} stack={interpolate(f, [8, 20], [0, 1], ease)} the={interpolate(f, [12, 22], [0, 1], ease)} glowK={0.7} shine={sweep} />
      </div>

      {/* kicker between hairlines */}
      <div style={{ position: "absolute", top: 352, left: 0, right: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 26 }}>
        <div style={{ width: 140 * rule, height: 2, background: `linear-gradient(90deg, transparent, ${BRAND.mint})` }} />
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 32, letterSpacing: 11, color: BRAND.mint, opacity: kick, textShadow: `0 0 18px ${BRAND.mint}66` }}>{kicker}</div>
        <div style={{ width: 140 * rule, height: 2, background: `linear-gradient(90deg, ${BRAND.mint}, transparent)` }} />
      </div>

      {/* the number */}
      <div style={{ position: "absolute", top: 400, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <GradientNumber text={big} prefix={bigPrefix} f={f - 10} size={270} />
      </div>

      {/* the ask + comment box */}
      <div style={{ position: "absolute", top: 720, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ maxWidth: 960, textAlign: "center", lineHeight: 1.1, fontFamily: SANS, fontWeight: 700, fontSize: Math.max(56, Math.min(80, Math.round(1600 / Math.max(1, (ask[0] ?? "").length)))), letterSpacing: -1, color: "#fff", opacity: askIn, filter: `blur(${(1 - askIn) * 10}px)`, transform: `translateY(${(1 - askIn) * 24}px)` }}>{ask[0]}</div>
        <div
          style={{
            marginTop: 34,
            width: 860,
            minHeight: 104,
            borderRadius: 52,
            padding: "14px 18px 14px 40px",
            display: "flex",
            alignItems: "center",
            gap: 18,
            background: "rgba(10,10,16,0.7)",
            border: "1.5px solid rgba(255,255,255,0.18)",
            boxShadow: `0 20px 60px rgba(0,0,0,0.5), 0 0 40px ${BRAND.violet}33`,
            opacity: pill,
            transform: `translateY(${(1 - pill) * 40}px) scale(${0.96 + 0.04 * pill})`,
          }}
        >
          <div style={{ flex: 1, minWidth: 0, fontFamily: SANS, fontWeight: 500, fontSize: boxFont, lineHeight: 1.2, color: "#ffffffd9" }}>
            {typed(ask[1] ?? "", f, askAt + 22, 0.9)}
            <Caret f={f} color={BRAND.mint} h={boxFont} show={pill > 0.5} />
          </div>
          <div style={{ width: 74, height: 74, flex: "none", borderRadius: 37, background: `linear-gradient(135deg, ${BRAND.violet}, ${BRAND.mint})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 24px ${BRAND.mint}55` }}>
            <svg width={34} height={34} viewBox="0 0 24 24">
              <path d="M12 19V5M5 12l7-7 7 7" stroke="#06110d" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
          </div>
        </div>
      </div>

      {/* neon sign panel: save / share / follow */}
      <div style={{ position: "absolute", top: 1090, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: panelIn, transform: `translateY(${(1 - panelIn) * 30}px)` }}>
        <NeonActSign f={f} acts={acts} labels={actLabels ?? ["SAVE", "SHARE", "FOLLOW"]} />
      </div>

      {/* tagline */}
      <div style={{ position: "absolute", top: 1500, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 32, letterSpacing: 9, color: "#ffffffb8", opacity: interpolate(f, [tagAt, tagAt + 16], [0, 1], clamp) }}>{tagline.toUpperCase()}</div>
        {handle ? <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 36, color: BRAND.mint, opacity: interpolate(f, [tagAt + 8, tagAt + 22], [0, 1], clamp) }}>{handle}</div> : null}
      </div>
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: interpolate(f, [0, 8], [1, 0], clamp) }} />
    </AbsoluteFill>
  );
};

export const PremiumEnd: React.FC<PremiumEndProps> = (props) => (props.acts ? <NeonEnd {...props} acts={props.acts} /> : <PremiumEndClassic {...props} />);

const PremiumEndClassic: React.FC<PremiumEndProps> = ({ kicker, big, bigPrefix, ask, tagline, handle, askAt, tagAt }) => {
  const L = { kick: 300, num: 370, numSize: 400, ask: 860, logo: 210, mark: 150, word: 640 };
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ease = { ...clamp, easing: Easing.out(Easing.cubic) };
  const bgIn = interpolate(f, [0, 18], [0, 1], clamp);
  const rule = interpolate(f, [4, 26], [0, 1], ease);
  const kick = interpolate(f, [10, 26], [0, 1], ease);
  // the ask: soft blur-in, then a comment box with a blinking caret
  const askIn = interpolate(f, [askAt, askAt + 14], [0, 1], ease);
  const pill = spring({ frame: f - (askAt + 12), fps, config: { damping: 20, stiffness: 120 } });
  const typedAsk = typed(ask[1] ?? "", f, askAt + 22, 0.9);
  // the box text shrinks to fit one line (about 690 px of room), down to 30 px, then wraps
  const boxFont = Math.max(30, Math.min(42, Math.floor(690 / (Math.max(1, Array.from(ask[1] ?? "").length) * 0.54))));
  // logo lockup
  const lock = interpolate(f, [tagAt - 6, tagAt + 14], [0, 1], ease);
  const sweep = interpolate(f, [tagAt + 18, tagAt + 48], [-0.2, 1.2], clamp);
  const drift = Math.sin(f / 40) * 30;
  return (
    <AbsoluteFill style={{ backgroundColor: "#040407" }}>
      {/* soft violet / mint light, slowly drifting */}
      <AbsoluteFill style={{ opacity: bgIn }}>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 40% at ${30 + drift / 10}% 22%, ${BRAND.violet}40, transparent 70%)` }} />
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 40% at ${72 - drift / 10}% 82%, ${BRAND.mint}26, transparent 70%)` }} />
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 70% at 50% 50%, transparent 55%, rgba(0,0,0,0.7) 100%)" }} />
      </AbsoluteFill>

      {/* kicker between hairlines */}
      <div style={{ position: "absolute", top: L.kick, left: 0, right: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 28 }}>
        <div style={{ width: 150 * rule, height: 2, background: `linear-gradient(90deg, transparent, ${BRAND.mint})` }} />
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 34, letterSpacing: 12, color: BRAND.mint, opacity: kick, textShadow: `0 0 18px ${BRAND.mint}66` }}>{kicker}</div>
        <div style={{ width: 150 * rule, height: 2, background: `linear-gradient(90deg, ${BRAND.mint}, transparent)` }} />
      </div>

      {/* the number */}
      <div style={{ position: "absolute", top: L.num, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <GradientNumber text={big} prefix={bigPrefix} f={f} size={L.numSize} />
      </div>

      {/* the ask */}
      <div style={{ position: "absolute", top: L.ask, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ maxWidth: 960, textAlign: "center", lineHeight: 1.1, fontFamily: SANS, fontWeight: 700, fontSize: Math.max(60, Math.min(92, Math.round(1720 / Math.max(1, (ask[0] ?? "").length)))), letterSpacing: -1, color: "#fff", opacity: askIn, filter: `blur(${(1 - askIn) * 10}px)`, transform: `translateY(${(1 - askIn) * 24}px)` }}>{ask[0]}</div>
        <div
          style={{
            marginTop: 44,
            width: 880,
            minHeight: 116,
            borderRadius: 58,
            padding: "18px 22px 18px 44px",
            display: "flex",
            alignItems: "center",
            gap: 20,
            background: "rgba(255,255,255,0.05)",
            border: "1.5px solid rgba(255,255,255,0.16)",
            boxShadow: `0 0 0 1px ${BRAND.violet}22, 0 20px 60px rgba(0,0,0,0.5), 0 0 40px ${BRAND.violet}22`,
            backdropFilter: "blur(16px)",
            opacity: pill,
            transform: `translateY(${(1 - pill) * 40}px) scale(${0.96 + 0.04 * pill})`,
          }}
        >
          <div style={{ flex: 1, minWidth: 0, fontFamily: SANS, fontWeight: 500, fontSize: boxFont, lineHeight: 1.2, color: "#ffffffd9", whiteSpace: "normal", overflowWrap: "break-word" }}>
            {typedAsk}
            <Caret f={f} color={BRAND.mint} h={boxFont} show={pill > 0.5} />
          </div>
          <div style={{ width: 80, height: 80, borderRadius: 40, background: `linear-gradient(135deg, ${BRAND.violet}, ${BRAND.mint})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 24px ${BRAND.mint}55` }}>
            <svg width={38} height={38} viewBox="0 0 24 24">
              <path d="M12 19V5M5 12l7-7 7 7" stroke="#06110d" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
          </div>
        </div>
      </div>

      {/* logo lockup */}
      <div style={{ position: "absolute", bottom: L.logo, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 26, opacity: lock > 0 ? 1 : 0 }}>
        <BrandMark height={L.mark} on={flickerOn(f, tagAt - 6)} wipe={interpolate(f, [tagAt - 6, tagAt + 8], [0, 1], ease)} glowK={0.8} />
        <BrandWordmark width={L.word} neon={flickerOn(f, tagAt + 2)} stack={interpolate(f, [tagAt + 4, tagAt + 18], [0, 1], ease)} the={interpolate(f, [tagAt + 10, tagAt + 20], [0, 1], ease)} glowK={0.8} shine={sweep} />
        <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 32, letterSpacing: 8, color: "#ffffffb0", opacity: interpolate(f, [tagAt + 16, tagAt + 30], [0, 1], clamp), marginTop: 6 }}>
          {tagline.toUpperCase()}
        </div>
        {handle ? <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 34, color: BRAND.mint, opacity: interpolate(f, [tagAt + 22, tagAt + 34], [0, 1], clamp) }}>{handle}</div> : null}
      </div>
      {/* fade from the previous scene */}
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: interpolate(f, [0, 8], [1, 0], clamp) }} />
    </AbsoluteFill>
  );
};

// Typewriter that keeps its layout: every character is laid out from the start and only shown
// when typed, so wrapped lines never jump while the text types.
export const TypeWrap: React.FC<{ text: string; f: number; start: number; speed?: number; caret?: string; caretH?: number; style?: React.CSSProperties }> = ({
  text,
  f,
  start,
  speed = 1,
  caret,
  caretH = 48,
  style,
}) => {
  const chars = Array.from(text);
  const n = typedCount(f, start, speed);
  const typing = f >= start && n < chars.length;
  return (
    <div style={style}>
      {chars.map((c, i) => (
        <React.Fragment key={i}>
          <span style={{ opacity: i < n ? 1 : 0 }}>{c}</span>
          {caret && typing && i === n - 1 ? (
            <span style={{ display: "inline-block", width: 0, position: "relative" }}>
              <span style={{ position: "absolute", left: 4, top: -caretH * 0.78, width: Math.max(4, caretH * 0.08), height: caretH * 0.9, background: mix("#ffffff", caret, 0.5), boxShadow: `0 0 8px ${caret}, 0 0 18px ${caret}`, opacity: Math.floor(f / 8) % 2 === 0 ? 1 : 0 }} />
            </span>
          ) : null}
        </React.Fragment>
      ))}
    </div>
  );
};

// Pause-and-answer ring under each question.
export const PauseRing: React.FC<{ f: number; at: number; len: number; label: string; color?: string }> = ({ f, at, len, label, color = NEON.pink }) => {
  if (f < at) return null;
  const p = interpolate(f, [at, at + len], [0, 1], clamp);
  const inn = interpolate(f, [at, at + 8], [0, 1], clamp);
  const r = 46;
  const c = 2 * Math.PI * r;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 24, opacity: inn * interpolate(f, [at + len - 6, at + len], [1, 0], clamp) }}>
      <div style={{ position: "relative", width: 112, height: 112 }}>
        <svg width={112} height={112} style={{ position: "absolute", inset: 0, transform: "rotate(-90deg)" }}>
          <circle cx={56} cy={56} r={r} fill="rgba(0,0,0,0.5)" stroke="rgba(255,255,255,0.12)" strokeWidth={6} />
          <circle cx={56} cy={56} r={r} fill="none" stroke={mix("#ffffff", color, 0.55)} strokeWidth={6} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * p} style={{ filter: `drop-shadow(0 0 8px ${color})` }} />
        </svg>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div style={{ display: "flex", gap: 9 }}>
            <div style={{ width: 11, height: 36, borderRadius: 3, background: "#fff" }} />
            <div style={{ width: 11, height: 36, borderRadius: 3, background: "#fff" }} />
          </div>
        </AbsoluteFill>
      </div>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 38, letterSpacing: 6, color: "#ffffffd0" }}>{label}</div>
    </div>
  );
};

// ---------- bonus question (comment bait before the end slide) ----------
// One open question with A / B / C options, read out, then a comment box: "Comment A, B or C".
// The answer is never shown in the reel; it goes in the pinned comment later.
export type BonusQ = { kicker: string; q: string; options: string[]; cta: string; note?: string; photo?: string; photoPos?: string };
export type BonusCue = { src: string; dur: number };
export type BonusVo = { q?: BonusCue; o?: BonusCue; c?: BonusCue };
export type BonusT = { len: number; kick: number; q: number; qSpeed: number; opts: number[]; cta: number; note: number; cues: { src: string; at: number; dur: number }[] };

// local timings (frames from the start of the bonus scene) + its voice cues
export const bonusTiming = (b: BonusQ, vo?: BonusVo): BonusT => {
  const cues: BonusT["cues"] = [];
  const say = (c: BonusCue | undefined, at: number, fallback: number) => {
    if (c && c.src) cues.push({ src: c.src, at, dur: c.dur });
    return at + (c ? c.dur : fallback);
  };
  const kick = 4;
  const q = 14;
  const qDur = vo?.q?.dur ?? 90;
  let t = say(vo?.q, q, 90);
  const qSpeed = Math.max(0.8, Array.from(b.q).length / Math.max(12, qDur * 0.8));
  const o = t + 8;
  const oDur = vo?.o?.dur ?? 90;
  t = say(vo?.o, o, 90);
  const n = Math.max(1, b.options.length);
  const opts = b.options.map((_, i) => o + Math.round((oDur * i) / n));
  const cta = t + 8;
  t = say(vo?.c, cta, 70);
  const note = cta + 26;
  return { len: Math.max(t + 36, cta + 90), kick, q, qSpeed, opts, cta, note, cues };
};

const OPT_COLORS = [NEON.pink, NEON.blue, NEON.lime, NEON.white];

export const BonusQuestion: React.FC<{ b: BonusQ; T: BonusT }> = ({ b, T }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ease = { ...clamp, easing: Easing.out(Easing.cubic) };
  const drift = Math.sin(f / 40) * 30;
  const qSize = Math.max(54, Math.min(76, Math.round(3000 / Math.max(1, Array.from(b.q).length))));
  const pill = spring({ frame: f - T.cta, fps, config: { damping: 20, stiffness: 120 } });
  const boxFont = Math.max(32, Math.min(46, Math.floor(690 / (Math.max(1, Array.from(b.cta).length) * 0.54))));
  const longest = Math.max(...b.options.map((o) => Array.from(o).length), 1);
  const optSize = Math.max(40, Math.min(58, Math.floor(1300 / longest)));
  return (
    <AbsoluteFill style={{ backgroundColor: "#040407", overflow: "hidden" }}>
      {b.photo ? (
        <Photo src={b.photo} pos={b.photoPos} style={{ inset: -40 }} imgStyle={{ filter: "blur(16px) brightness(0.3) saturate(0.9)", transform: `scale(${1.08 + f * 0.0004})` }} />
      ) : null}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 40% at ${30 + drift / 10}% 18%, ${BRAND.violet}55, transparent 70%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 40% at ${72 - drift / 10}% 88%, ${BRAND.mint}2a, transparent 70%)` }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 70% at 50% 50%, transparent 50%, rgba(0,0,0,0.75) 100%)" }} />

      {/* kicker */}
      <div style={{ position: "absolute", top: 230, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <NeonText color={NEON.lime} size={104} on={flickerOn(f, T.kick)} style={{ letterSpacing: 4 }}>
          {b.kicker}
        </NeonText>
      </div>

      {/* question */}
      <div style={{ position: "absolute", top: 420, left: 70, right: 70, display: "flex", justifyContent: "center" }}>
        <TypeWrap text={b.q} f={f} start={T.q} speed={T.qSpeed} caret={NEON.pink} caretH={qSize} style={{ textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: qSize, lineHeight: 1.15, color: "#fff", letterSpacing: -1 }} />
      </div>

      {/* options */}
      <div style={{ position: "absolute", top: 790, left: 100, right: 100, display: "flex", flexDirection: "column", gap: 34 }}>
        {b.options.map((o, i) => {
          const at = T.opts[i] ?? T.cta;
          const on = flickerOn(f, at);
          const c = OPT_COLORS[i % OPT_COLORS.length];
          const s = interpolate(f, [at, at + 10], [0.94, 1], ease);
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 30,
                minHeight: 136,
                padding: "14px 34px 14px 20px",
                borderRadius: 32,
                border: `4px solid ${mix("#ffffff", c, 0.6)}`,
                background: "rgba(8,8,14,0.72)",
                boxShadow: on > 0.05 ? `0 0 ${18 * on}px ${c}, 0 0 ${46 * on}px ${c}66, inset 0 0 ${24 * on}px ${c}44` : "none",
                opacity: f < at ? 0 : 0.25 + 0.75 * on,
                transform: `scale(${s})`,
              }}
            >
              <div style={{ width: 96, height: 96, flex: "none", borderRadius: 48, background: c, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 56, color: "#0b0b12" }}>
                {String.fromCharCode(65 + i)}
              </div>
              <div style={{ flex: 1, fontFamily: SANS, fontWeight: 700, fontSize: optSize, lineHeight: 1.12, color: "#fff" }}>{o}</div>
            </div>
          );
        })}
      </div>

      {/* comment box */}
      <div style={{ position: "absolute", top: 1370, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div
          style={{
            width: 880,
            minHeight: 116,
            borderRadius: 58,
            padding: "18px 22px 18px 44px",
            display: "flex",
            alignItems: "center",
            gap: 20,
            background: "rgba(255,255,255,0.07)",
            border: "1.5px solid rgba(255,255,255,0.2)",
            boxShadow: `0 0 0 1px ${BRAND.violet}22, 0 20px 60px rgba(0,0,0,0.5), 0 0 40px ${BRAND.violet}33`,
            opacity: pill,
            transform: `translateY(${(1 - pill) * 40}px) scale(${0.96 + 0.04 * pill})`,
          }}
        >
          <div style={{ flex: 1, minWidth: 0, fontFamily: SANS, fontWeight: 600, fontSize: boxFont, lineHeight: 1.2, color: "#ffffffe6" }}>
            {typed(b.cta, f, T.cta + 8, 0.9)}
            <Caret f={f} color={BRAND.mint} h={boxFont} show={pill > 0.5} />
          </div>
          <div style={{ width: 80, height: 80, flex: "none", borderRadius: 40, background: `linear-gradient(135deg, ${BRAND.violet}, ${BRAND.mint})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 24px ${BRAND.mint}55` }}>
            <svg width={38} height={38} viewBox="0 0 24 24">
              <path d="M12 19V5M5 12l7-7 7 7" stroke="#06110d" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
          </div>
        </div>
        {b.note ? (
          <div style={{ marginTop: 34, fontFamily: SANS, fontWeight: 600, fontSize: 34, letterSpacing: 4, color: BRAND.mint, opacity: interpolate(f, [T.note, T.note + 14], [0, 1], clamp), textShadow: `0 0 16px ${BRAND.mint}66` }}>
            {b.note.toUpperCase()}
          </div>
        ) : null}
      </div>
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: interpolate(f, [0, 8], [1, 0], clamp) }} />
    </AbsoluteFill>
  );
};

// ---------- shared outro: bonus question → neon end slide ----------
// Voice keys: bq / bo / bc (bonus question, options, "comment A, B or C"), cta (Save / Share / Follow line,
// with optional `marks` = frames where each word starts) and the reel's own tagline key.
export type OutroCue = { src: string; dur: number; marks?: number[] };
export type OutroPlan = {
  bonus?: { start: number; T: BonusT };
  endStart: number;
  end: { len: number; ask: number; tag: number; acts: number[] };
  cues: { src: string; at: number; dur: number }[];
  total: number;
};
export const outroPlan = (b: BonusQ | undefined, get: (k: string) => OutroCue | undefined, start: number, tagKey: string): OutroPlan => {
  // optional A/B/C bonus scene first
  const T = b ? bonusTiming(b, { q: get("bq"), o: get("bo"), c: get("bc") }) : undefined;
  const cues = T ? T.cues.map((c) => ({ ...c, at: start + c.at })) : [];
  const endStart = start + (T?.len ?? 0);
  // open end question (spoken), then the Save / Share / Follow line
  const eq = get("eq");
  if (eq) cues.push({ src: eq.src, at: endStart + 12, dur: eq.dur });
  const c0 = eq ? 12 + eq.dur + 8 : 26;
  const cta = get("cta");
  // voice marks where found, the rest from the line's length
  const est = actTimes(c0, cta?.dur ?? 120);
  const acts = est.map((e, i) => (cta?.marks && cta.marks[i] !== undefined ? c0 + cta.marks[i] : e));
  if (cta) cues.push({ src: cta.src, at: endStart + c0, dur: cta.dur });
  const tag = c0 + (cta?.dur ?? 120) + 11;
  const tg = get(tagKey);
  if (tg) cues.push({ src: tg.src, at: endStart + tag, dur: tg.dur });
  const len = Math.max(tag + (tg?.dur ?? 60) + 40, 150);
  return { bonus: T ? { start, T } : undefined, endStart, end: { len, ask: 12, tag, acts }, cues, total: endStart + len };
};
