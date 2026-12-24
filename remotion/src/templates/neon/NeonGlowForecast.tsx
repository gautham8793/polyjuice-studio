// The Neon Stack: "100% Chance of Glow" (client script, 14 Dec 2026). 1080x1920 @ 30 fps, 23 s.
// A playful retro TV weather report ("Weather alert. A glow is moving into the city.") cuts to the city:
// pink light under a bedroom door, a teal sign in a café, an OPEN sign in a shop, a skyline switching on,
// back to the TV ("Tomorrow: 100% chance of glow."), then the logo as a neon sign on brick.
// TV parts are grainy 80s; city parts are drawn in code over real photo-scanned textures (Poly Haven CC0) with
// crisp tubes (soft glow only on the wall). Same pink + teal in every shot. No people, no other brands, a
// fictional channel, no sirens. Sounds: CC0 recordings (Freesound via Openverse) + our own synth jingle.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadVT } from "@remotion/google-fonts/VT323";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { BrandMark, BrandWordmark, BRAND, clamp, LogoContext, mix, SANS, TUBE } from "./NeonBrand";

const VT = loadVT("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const ANTON = loadAnton("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const PINK = "#FF3EA5";
const TEAL = "#19F0E0";
const TEX = "projects/2026-12-neon-stack-reels/images/r3/tex/";
const AUD = "projects/2026-12-neon-stack-reels/audio/r10/";
const tex = (n: string) => staticFile(`${TEX}${n}.jpg`);

export type GlowForecastProps = { logoWordmark: string; logoMark: string; sfx?: boolean; sfxVolume?: number; jingleVolume?: number; vo?: { src: string; at: number; dur: number }[]; voiceVolume?: number };

// frame ranges [start, end)
export const GF = {
  on: [0, 45],
  news: [45, 105],
  map: [105, 180],
  spark: [180, 225],
  hall: [225, 295],
  cafe: [295, 360],
  shop: [360, 430],
  sky: [430, 540],
  fc: [540, 600],
  logo: [600, 690],
} as const;
export const GLOW_FORECAST_FRAMES = 690;

// ---------- neon primitives (crisp tube, soft glow only on the wall) ----------
const star = (cx: number, cy: number, R: number, r: number) => {
  const p: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r : R;
    p.push(`${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return `M ${p.join(" L ")} Z`;
};
export const ICON: Record<string, string[]> = {
  heart: ["M100 168 C 42 124 22 96 32 66 C 42 36 80 32 100 64 C 120 32 158 36 168 66 C 178 96 158 124 100 168 Z"],
  bolt: ["M116 18 L56 110 H96 L80 182 L150 84 H108 L126 18 Z"],
  star: [star(100, 104, 78, 32)],
  cup: ["M48 84 H142 V128 Q142 166 106 166 H84 Q48 166 48 128 Z", "M142 98 Q174 98 172 120 Q170 140 142 138", "M78 66 q-12 -14 0 -28", "M98 66 q-12 -14 0 -28", "M118 66 q-12 -14 0 -28"],
};

const Tube: React.FC<{ paths: string[]; color: string; on: number; size: number; sw?: number; wall?: number; style?: React.CSSProperties }> = ({ paths, color, on, size, sw = 9, wall = 1, style }) => {
  const lit = on > 0.05;
  const body = lit ? mix("#ffffff", color, 0.45) : mix("#2a2a30", color, 0.25);
  return (
    <div style={{ position: "relative", width: size, height: size, ...style }}>
      <svg width={size} height={size} viewBox="0 0 200 200" style={{ position: "absolute", inset: 0, overflow: "visible", filter: "blur(16px)", opacity: 0.9 * on * wall }}>
        {paths.map((d, i) => <path key={i} d={d} fill="none" stroke={color} strokeWidth={sw * 4} strokeLinecap="round" strokeLinejoin="round" />)}
      </svg>
      <svg width={size} height={size} viewBox="0 0 200 200" style={{ position: "absolute", inset: 0, overflow: "visible", filter: lit ? `drop-shadow(0 0 2px ${color}) drop-shadow(0 0 6px ${color}bb)` : "drop-shadow(0 3px 3px rgba(0,0,0,0.5))" }}>
        {paths.map((d, i) => <path key={i} d={d} fill="none" stroke={body} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" opacity={lit ? 0.35 + 0.65 * Math.min(1, on) : 1} />)}
        {lit ? paths.map((d, i) => <path key={`c${i}`} d={d} fill="none" stroke="#ffffff" strokeWidth={sw * 0.34} strokeLinecap="round" strokeLinejoin="round" opacity={Math.min(1, on)} />) : null}
      </svg>
    </div>
  );
};

const Word: React.FC<{ text: string; color: string; on: number; size: number; style?: React.CSSProperties }> = ({ text, color, on, size, style }) => {
  const lit = on > 0.05;
  const base: React.CSSProperties = { fontFamily: TUBE, fontSize: size, lineHeight: 1, whiteSpace: "nowrap", letterSpacing: size * 0.04 };
  return (
    <div style={{ position: "relative", ...style }}>
      <div style={{ ...base, position: "absolute", inset: 0, color, filter: "blur(14px)", opacity: lit ? 0.95 * Math.min(1, on) : 0 }}>{text}</div>
      <div
        style={{
          ...base,
          position: "relative",
          color: lit ? mix("#ffffff", color, 0.3) : mix("#2a2a30", color, 0.2),
          WebkitTextStroke: lit ? `2px ${mix("#ffffff", color, 0.65)}` : `2px ${mix("#1a1a20", color, 0.25)}`,
          textShadow: lit ? `0 0 1px #fff, 0 0 3px ${color}, 0 0 8px ${color}` : "0 3px 3px rgba(0,0,0,0.5)",
          opacity: lit ? 0.4 + 0.6 * Math.min(1, on) : 1,
        }}
      >
        {text}
      </div>
    </div>
  );
};

// ---------- TV look ----------
const Noise: React.FC<{ f: number; id: string; opacity: number; freq?: number; bright?: number }> = ({ f, id, opacity, freq = 0.85, bright = 1 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity, mixBlendMode: bright > 1 ? "normal" : "overlay" }}>
    <filter id={id}>
      <feTurbulence type="fractalNoise" baseFrequency={`${freq} ${freq * 0.55}`} numOctaves={2} seed={(f * 7) % 997} />
      <feColorMatrix type="saturate" values="0" />
      <feComponentTransfer>
        <feFuncR type="linear" slope={bright > 1 ? 4.2 : 1.6} intercept={bright > 1 ? -1.25 : -0.3} />
        <feFuncG type="linear" slope={bright > 1 ? 4.2 : 1.6} intercept={bright > 1 ? -1.25 : -0.3} />
        <feFuncB type="linear" slope={bright > 1 ? 4.2 : 1.6} intercept={bright > 1 ? -1.25 : -0.3} />
      </feComponentTransfer>
    </filter>
    <rect width={1080} height={1920} filter={`url(#${id})`} />
  </svg>
);

const CRT: React.FC<{ f: number; children: React.ReactNode; grain?: number }> = ({ f, children, grain = 0.22 }) => {
  const roll = ((f * 9) % 2300) - 200;
  const fl = 0.97 + 0.03 * Math.sin(f * 1.7);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ filter: `contrast(1.08) saturate(1.2) brightness(${fl}) blur(0.7px)` }}>{children}</AbsoluteFill>
      <Noise f={f} id={`g${Math.floor(f)}`} opacity={grain} />
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(180deg, rgba(0,0,0,0.28) 0px, rgba(0,0,0,0.28) 2px, transparent 2px, transparent 5px)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: roll, height: 160, background: "linear-gradient(180deg, transparent, rgba(255,255,255,0.06), transparent)" }} />
      <AbsoluteFill style={{ borderRadius: 70, boxShadow: "inset 0 0 160px 40px rgba(0,0,0,0.85), inset 0 0 0 26px #050505" }} />
    </AbsoluteFill>
  );
};

const StationBug: React.FC = () => (
  <>
    <div style={{ position: "absolute", left: 70, top: 120, display: "flex", alignItems: "center", gap: 14 }}>
      <div style={{ background: "#e23030", color: "#fff", fontFamily: VT, fontSize: 52, padding: "0 14px", lineHeight: 1.1 }}>CH 100</div>
      <div style={{ fontFamily: VT, fontSize: 46, color: "#fff", textShadow: "3px 3px 0 #000" }}>WEATHER</div>
    </div>
    <div style={{ position: "absolute", right: 70, top: 124, fontFamily: VT, fontSize: 52, color: "#ffe36a", textShadow: "3px 3px 0 #000" }}>8:00 PM</div>
  </>
);

const Retro80sBg: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, #0c1a6b 0%, #1d3ac0 55%, #5a2aa8 100%)" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 13 }).map((_, i) => {
        const x = -600 + i * 190;
        return <line key={i} x1={540} y1={1060} x2={x} y2={1920} stroke="#7fd8ff" strokeOpacity={0.35} strokeWidth={3} />;
      })}
      {Array.from({ length: 9 }).map((_, i) => {
        const t = ((i + (f % 20) / 20) / 9) ** 2;
        return <line key={i} x1={0} x2={1080} y1={1060 + t * 860} y2={1060 + t * 860} stroke="#7fd8ff" strokeOpacity={0.35} strokeWidth={3} />;
      })}
    </svg>
  </AbsoluteFill>
);

// ---------- 1. TV clicks on ----------
const TvOnScene: React.FC = () => {
  const f = useCurrentFrame();
  const line = interpolate(f, [8, 11, 15], [0, 6, 1920], clamp);
  const lineW = interpolate(f, [8, 10], [0, 1080], clamp);
  const flash = interpolate(f, [10, 14, 22], [0, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {f >= 8 ? (
        <CRT f={f} grain={0}>
          <AbsoluteFill style={{ backgroundColor: "#111" }} />
          {f >= 13 ? <Noise f={f} id={`s${f}`} opacity={interpolate(f, [13, 18], [0.4, 1], clamp)} freq={0.34} bright={1.4} /> : null}
          <div style={{ position: "absolute", left: (1080 - lineW) / 2, width: lineW, top: (1920 - line) / 2, height: line, background: "#fff", opacity: f < 15 ? 1 : 0, boxShadow: "0 0 40px 10px rgba(255,255,255,0.8)" }} />
          <AbsoluteFill style={{ backgroundColor: "#fff", opacity: flash * 0.6 }} />
        </CRT>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------- 2. Retro news screen + alert bar ----------
const LowerThird: React.FC<{ f: number; at: number; text: string; alert?: boolean }> = ({ f, at, text, alert }) => {
  const x = interpolate(f, [at, at + 9], [-1100, 0], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  return (
    <div style={{ position: "absolute", left: 0, top: 1330, width: 1080, transform: `translateX(${x}px)` }}>
      <div style={{ display: "flex", height: 150, background: alert ? "linear-gradient(180deg, #ff4a4a, #c01818)" : "linear-gradient(180deg, #2a64ff, #1236b8)", borderTop: "6px solid #ffe36a", borderBottom: "6px solid #000" }}>
        <div style={{ width: 150, background: "#0a0a0a", display: "flex", alignItems: "center", justifyContent: "center" }}>
          {alert ? (
            <svg width={96} height={96} viewBox="0 0 100 100" style={{ opacity: f % 30 < 20 ? 1 : 0.55 }}>
              <path d="M50 8 L94 88 H6 Z" fill="#ffe36a" />
              <rect x={45} y={36} width={10} height={30} fill="#000" />
              <rect x={45} y={72} width={10} height={9} fill="#000" />
            </svg>
          ) : (
            <Tube paths={ICON.star} color={PINK} on={1} size={96} sw={12} wall={0.5} />
          )}
        </div>
        <div style={{ flex: 1, display: "flex", alignItems: "center", paddingLeft: 34, fontFamily: VT, fontSize: alert ? 104 : 70, color: "#fff", textShadow: "4px 4px 0 #000", whiteSpace: "nowrap" }}>{text}</div>
      </div>
    </div>
  );
};

const NewsScene: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <CRT f={f}>
      <Retro80sBg f={f} />
      <StationBug />
      <div style={{ position: "absolute", top: 470, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <svg width={360} height={250} viewBox="0 0 360 250">
          <circle cx={240} cy={90} r={62} fill="#ffd34d" />
          <path d="M70 210 Q40 210 40 180 Q40 140 90 140 Q100 90 160 92 Q210 92 228 140 Q300 136 304 180 Q306 210 270 210 Z" fill="#ffffff" stroke="#0a0a0a" strokeWidth={8} />
        </svg>
        <div style={{ fontFamily: ANTON, fontSize: 190, lineHeight: 1, transform: "skewX(-10deg)", background: "linear-gradient(180deg, #ffffff 0%, #ffffff 45%, #8fd3ff 50%, #ffffff 100%)", WebkitBackgroundClip: "text", color: "transparent", filter: "drop-shadow(6px 6px 0 #000)" }}>WEATHER</div>
        <div style={{ fontFamily: VT, fontSize: 70, color: "#ffe36a", textShadow: "4px 4px 0 #000", marginTop: 10, letterSpacing: 8 }}>TONIGHT</div>
      </div>
      <LowerThird f={f} at={10} text="WEATHER ALERT" alert />
    </CRT>
  );
};

// ---------- 3 + 4. City weather map, glow clouds, neon sparks ----------
const DISTRICTS: { name: string; x: number; y: number; icon: string; c: string }[] = [
  { name: "NORTH HILLS", x: 200, y: 560, icon: "heart", c: PINK },
  { name: "UPTOWN", x: 590, y: 560, icon: "star", c: TEAL },
  { name: "OLD TOWN", x: 200, y: 870, icon: "bolt", c: TEAL },
  { name: "DOWNTOWN", x: 590, y: 900, icon: "heart", c: PINK },
  { name: "SOUTHSIDE", x: 200, y: 1290, icon: "star", c: PINK },
  { name: "HARBOUR", x: 600, y: 1320, icon: "bolt", c: TEAL },
];
const CityMap: React.FC<{ f: number; cloudsAt: number; sparksAt?: number }> = ({ f, cloudsAt, sparksAt }) => {
  const roads: React.ReactNode[] = [];
  for (let i = 0; i < 18; i++) roads.push(<line key={`h${i}`} x1={0} x2={1080} y1={330 + i * 80} y2={330 + i * 80 + (i % 3) * 6} stroke="#3c8796" strokeOpacity={0.35} strokeWidth={3} />);
  for (let i = 0; i < 12; i++) roads.push(<line key={`v${i}`} y1={300} y2={1720} x1={40 + i * 80} x2={40 + i * 80 + (i % 2) * 10} stroke="#3c8796" strokeOpacity={0.35} strokeWidth={3} />);
  const drift = interpolate(f, [cloudsAt, cloudsAt + 120], [760, -60], clamp);
  const clouds: [number, number, number, number, string][] = [
    [700, 620, 270, 150, PINK],
    [780, 860, 250, 140, TEAL],
    [900, 1080, 300, 170, PINK],
    [660, 1240, 230, 130, TEAL],
    [1000, 1380, 280, 150, PINK],
    [1080, 720, 240, 150, TEAL],
  ];
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b1f4a" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <clipPath id="land">
            <path d="M0 300 H760 Q820 420 780 560 Q740 700 860 820 Q960 900 900 1060 Q840 1200 940 1320 Q1000 1420 900 1560 Q820 1660 700 1720 H0 Z" />
          </clipPath>
        </defs>
        {Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M${820 + (i % 3) * 60} ${380 + i * 100} q 20 -10 40 0 t 40 0`} fill="none" stroke="#2c4f9a" strokeWidth={4} />)}
        <path d="M0 300 H760 Q820 420 780 560 Q740 700 860 820 Q960 900 900 1060 Q840 1200 940 1320 Q1000 1420 900 1560 Q820 1660 700 1720 H0 Z" fill="#1f5260" stroke="#9fe8ff" strokeWidth={6} />
        <g clipPath="url(#land)">{roads}</g>
        <path d="M0 1000 Q200 960 320 1060 Q440 1160 600 1100 Q720 1050 830 1110" fill="none" stroke="#2a63c4" strokeWidth={30} strokeLinecap="round" />
        <g fill="none" stroke="#ffffff" strokeOpacity={0.55} strokeWidth={4} strokeDasharray="14 12">
          <path d="M0 740 Q300 700 520 780 Q640 820 800 740" />
          <path d="M400 300 Q440 600 380 990" />
          <path d="M400 1100 Q440 1400 400 1720" />
        </g>
        {DISTRICTS.map((d) => (
          <text key={d.name} x={d.x} y={d.y + 110} fontFamily={VT} fontSize={44} fill="#ffffff" textAnchor="middle" style={{ paintOrder: "stroke", stroke: "#000", strokeWidth: 6 }}>{d.name}</text>
        ))}
      </svg>
      <AbsoluteFill style={{ transform: `translateX(${drift}px)`, mixBlendMode: "screen" }}>
        {clouds.map(([x, y, rx, ry, c], i) => (
          <div key={i} style={{ position: "absolute", left: x - rx, top: y - ry, width: rx * 2, height: ry * 2, borderRadius: "50%", background: `radial-gradient(ellipse at 50% 50%, ${c}cc, ${c}55 55%, transparent 72%)`, filter: "blur(18px)", opacity: interpolate(f, [cloudsAt, cloudsAt + 20], [0, 0.9], clamp), transform: `translateY(${Math.sin(f / 18 + i) * 10}px)` }} />
        ))}
      </AbsoluteFill>
      {sparksAt !== undefined
        ? DISTRICTS.map((d, i) => {
            const at = sparksAt + 6 + i * 6;
            if (f < at) return null;
            const s = interpolate(f, [at, at + 4, at + 8], [0.2, 1.25, 1], clamp);
            return (
              <div key={d.name} style={{ position: "absolute", left: d.x - 60, top: d.y - 40, transform: `scale(${s})` }}>
                <Tube paths={ICON[d.icon]} color={d.c} on={1} size={120} sw={12} wall={0.8} />
              </div>
            );
          })
        : null}
    </AbsoluteFill>
  );
};

const MapScene: React.FC<{ zoom?: boolean }> = ({ zoom }) => {
  const f = useCurrentFrame();
  const z = zoom ? interpolate(f, [0, 12], [1.25, 1.6], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) }) : interpolate(f, [0, 75], [1, 1.06]);
  return (
    <CRT f={f}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: zoom ? "50% 47%" : "50% 50%" }}>
        <CityMap f={zoom ? f + 75 : f} cloudsAt={zoom ? 0 : 0} sparksAt={zoom ? 0 : undefined} />
      </AbsoluteFill>
      {!zoom ? (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 120, height: 110, background: "linear-gradient(180deg, #2a64ff, #1236b8)", borderBottom: "6px solid #ffe36a", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: VT, fontSize: 72, color: "#fff", textShadow: "4px 4px 0 #000", letterSpacing: 6 }}>CITY WEATHER MAP</div>
          <LowerThird f={f} at={8} text="A glow is moving into the city." />
        </>
      ) : null}
    </CRT>
  );
};

// ---------- city scenes ----------
const Caption: React.FC<{ f: number; at: number; text: string; color?: string }> = ({ f, at, text, color = PINK }) => {
  const a = interpolate(f, [at, at + 8], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", top: 230, left: 60, right: 60, display: "flex", justifyContent: "center", opacity: a, transform: `translateY(${(1 - a) * 18}px)` }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 80, color: "#fff", whiteSpace: "nowrap", textShadow: `0 4px 22px rgba(0,0,0,0.85), 0 0 30px ${color}66` }}>{text}</div>
    </div>
  );
};

const TexImg: React.FC<{ n: string; filter: string; w?: number; style?: React.CSSProperties }> = ({ n, filter, w = 1080, style }) => (
  <Img src={tex(n)} style={{ position: "absolute", width: w, height: w, objectFit: "cover", filter, ...style }} />
);

const HallScene: React.FC = () => {
  const f = useCurrentFrame();
  const hum = 0.9 + 0.1 * Math.sin(f / 2.3) * Math.sin(f / 7);
  const push = interpolate(f, [0, 70], [1, 1.07]);
  const staticOut = interpolate(f, [0, 14], [0.9, 0], clamp);
  const DX = 300;
  const DW = 480;
  const DT = 430;
  const DB = 1460;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 70%" }}>
        {/* wall */}
        <AbsoluteFill style={{ overflow: "hidden" }}>
          <TexImg n="painted_plaster_wall" filter="brightness(0.22) saturate(0.6)" w={1920} style={{ left: -420, top: 0 }} />
          <AbsoluteFill style={{ background: "#1a2450", mixBlendMode: "multiply", opacity: 0.7 }} />
          <AbsoluteFill style={{ background: "linear-gradient(100deg, rgba(120,150,255,0.12), transparent 40%)" }} />
        </AbsoluteFill>
        {/* skirting + floor */}
        <div style={{ position: "absolute", left: 0, right: 0, top: DB, bottom: 0, overflow: "hidden", perspective: 900 }}>
          <div style={{ position: "absolute", left: -400, width: 1880, top: 0, height: 900, transform: "rotateX(62deg)", transformOrigin: "50% 0%", overflow: "hidden" }}>
            <TexImg n="wood_table" filter="brightness(0.28) saturate(0.8)" w={1880} style={{ left: 0, top: -400 }} />
          </div>
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 46% 70% at 50% 0%, ${PINK}${Math.round(150 * hum).toString(16).padStart(2, "0")}, ${PINK}22 45%, transparent 75%)`, mixBlendMode: "screen" }} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: DB - 24, height: 24, background: "#0d0f1a" }} />
        {/* door frame + door */}
        <div style={{ position: "absolute", left: DX - 34, top: DT - 34, width: DW + 68, height: DB - DT + 34, background: "linear-gradient(90deg, #15161f, #262836, #15161f)", boxShadow: "0 0 40px rgba(0,0,0,0.6)" }} />
        <div style={{ position: "absolute", left: DX, top: DT, width: DW, height: DB - DT - 10, overflow: "hidden", background: "#222" }}>
          <TexImg n="walnut_veneer" filter="brightness(0.3) saturate(0.7)" w={1000} style={{ left: -200, top: 0, transform: "rotate(90deg)" }} />
          {[[40, 50, 400, 380], [40, 520, 400, 440]].map(([x, y, w, h], i) => (
            <div key={i} style={{ position: "absolute", left: x, top: y, width: w, height: h, boxShadow: "inset 6px 6px 10px rgba(0,0,0,0.6), inset -4px -4px 8px rgba(255,255,255,0.06)", border: "2px solid rgba(0,0,0,0.35)" }} />
          ))}
          <AbsoluteFill style={{ background: `linear-gradient(0deg, ${PINK}${Math.round(60 * hum).toString(16).padStart(2, "0")}, transparent 22%)`, mixBlendMode: "screen" }} />
        </div>
        {/* light leaking: under the door (bright), thin slivers at the edges, keyhole */}
        <div style={{ position: "absolute", left: DX + 6, top: DB - 12, width: DW - 12, height: 10, background: mix("#ffffff", PINK, 0.35), boxShadow: `0 0 18px 6px ${PINK}, 0 0 60px 20px ${PINK}88`, opacity: hum }} />
        <div style={{ position: "absolute", left: DX + DW - 2, top: DT + 10, width: 3, height: DB - DT - 30, background: PINK, boxShadow: `0 0 12px 3px ${PINK}aa`, opacity: 0.55 * hum }} />
        <div style={{ position: "absolute", left: DX + DW - 70, top: 930, width: 26, height: 26, borderRadius: 13, background: "radial-gradient(circle at 35% 35%, #f6d47a, #8a6420)" }} />
        <div style={{ position: "absolute", left: DX + DW - 62, top: 972, width: 10, height: 20, borderRadius: 3, background: PINK, boxShadow: `0 0 10px 3px ${PINK}`, opacity: hum }} />
        {/* framed picture + side table with a plant */}
        <div style={{ position: "absolute", left: 50, top: 700, width: 170, height: 220, border: "12px solid #2a2218", background: "linear-gradient(160deg, #23304f, #121a2e)", boxShadow: "0 16px 24px rgba(0,0,0,0.6)" }} />
        <svg width={260} height={500} style={{ position: "absolute", left: 830, top: 1000 }}>
          <path d="M60 470 V270 M200 470 V270" stroke="#0c0d14" strokeWidth={12} />
          <rect x={30} y={250} width={200} height={26} fill="#151622" />
          <path d="M100 250 h60 l-8 -60 h-44 Z" fill="#1c1d2a" />
          {[-40, -15, 10, 35].map((a, i) => <path key={i} d="M130 190 C 118 140 122 100 130 60 C 138 100 142 140 130 190 Z" fill="#0f1a14" transform={`rotate(${a} 130 190)`} />)}
        </svg>
      </AbsoluteFill>
      <Noise f={f} id={`hs${f}`} opacity={staticOut} freq={0.34} bright={1.3} />
      <Caption f={f} at={6} text="Bedrooms…" />
    </AbsoluteFill>
  );
};

const CafeScene: React.FC = () => {
  const f = useCurrentFrame();
  const on = interpolate(f, [2, 8], [0.4, 1], clamp);
  const push = interpolate(f, [0, 65], [1.06, 1]);
  const WX = 90;
  const WT = 600;
  const WW = 900;
  const WH = 900;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        {/* dusk brick facade */}
        <AbsoluteFill style={{ overflow: "hidden" }}>
          <TexImg n="red_brick" filter="brightness(0.38) saturate(0.9)" w={1920} style={{ left: -420, top: 0 }} />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, #3a2a7a, #1a1440)", mixBlendMode: "multiply", opacity: 0.8 }} />
        </AbsoluteFill>
        {/* awning */}
        <svg width={1080} height={200} style={{ position: "absolute", left: 0, top: 440 }}>
          {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M${40 + i * 84} 10 h84 v120 q-42 30 -84 0 Z`} fill={i % 2 ? "#0e3b40" : "#14595e"} />)}
          <rect x={30} y={0} width={1020} height={14} fill="#0a1a1d" />
        </svg>
        {/* window: interior */}
        <div style={{ position: "absolute", left: WX, top: WT, width: WW, height: WH, overflow: "hidden" }}>
          <TexImg n="yellow_plaster" filter="brightness(0.75) saturate(1.25) sepia(0.2)" w={1100} style={{ left: -100, top: -100 }} />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,170,90,0.25), rgba(40,20,10,0.55))" }} />
          {/* teal neon on the back wall */}
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 50% 30% at 50% 30%, ${TEAL}55, transparent 75%)`, opacity: on }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 130, display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>
            <Tube paths={ICON.cup} color={TEAL} on={on} size={170} sw={8} />
            <Word text="coffee" color={TEAL} on={on} size={130} />
            <Tube paths={ICON.heart} color={PINK} on={on} size={90} sw={10} />
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 296, height: 10, background: "#1a120c" }} />
          {/* shelf with cups */}
          <div style={{ position: "absolute", left: 80, top: 400, width: 740, height: 16, background: "#4a2e18" }} />
          {Array.from({ length: 9 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 100 + i * 80, top: 350, width: 50, height: 50, borderRadius: "4px 4px 14px 14px", background: i % 3 === 0 ? "#f2ede4" : i % 3 === 1 ? "#d8b48a" : "#2c6e6a" }} />)}
          {/* pendant lamps */}
          {[200, 450, 700].map((x, i) => (
            <div key={i}>
              <div style={{ position: "absolute", left: x, top: 300, width: 3, height: 170, background: "#1a120c" }} />
              <div style={{ position: "absolute", left: x - 50, top: 460, width: 104, height: 56, borderRadius: "52px 52px 0 0", background: "#1c2a2a" }} />
              <div style={{ position: "absolute", left: x - 70, top: 500, width: 144, height: 90, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(255,210,140,0.85), transparent 70%)" }} />
            </div>
          ))}
          {/* counter, empty tables and chairs */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 640, height: 260, background: "linear-gradient(180deg, #3a2414, #1c120a)" }} />
          <svg width={900} height={300} style={{ position: "absolute", left: 0, top: 620 }}>
            {[150, 450, 750].map((x) => (
              <g key={x} fill="#0e0a08">
                <ellipse cx={x} cy={120} rx={110} ry={18} />
                <rect x={x - 6} y={120} width={12} height={170} />
                <path d={`M${x - 170} 40 v240 M${x - 170} 150 h60 v130 M${x + 170} 40 v240 M${x + 170} 150 h-60 v130`} stroke="#0e0a08" strokeWidth={12} fill="none" />
              </g>
            ))}
          </svg>
          {/* glass: dusk reflection + streaks */}
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(110,90,200,0.25), transparent 40%)" }} />
          <AbsoluteFill style={{ background: "linear-gradient(115deg, transparent 18%, rgba(255,255,255,0.12) 22%, transparent 27%, transparent 60%, rgba(255,255,255,0.08) 63%, transparent 67%)" }} />
        </div>
        {/* window frame */}
        <div style={{ position: "absolute", left: WX - 22, top: WT - 22, width: WW + 44, height: WH + 44, border: "22px solid #0d1416", boxShadow: "0 0 0 4px #20302f, 0 20px 40px rgba(0,0,0,0.6)" }} />
        <div style={{ position: "absolute", left: WX, top: WT + 70, width: WW, height: 14, background: "#0d1416" }} />
        {/* planter + sidewalk */}
        <div style={{ position: "absolute", left: WX - 30, top: WT + WH + 20, width: WW + 60, height: 90, background: "linear-gradient(180deg, #2a2a34, #121218)" }} />
        <svg width={1080} height={140} style={{ position: "absolute", left: 0, top: WT + WH - 90 }}>
          {Array.from({ length: 22 }).map((_, i) => <ellipse key={i} cx={80 + i * 44} cy={100 - (i % 3) * 12} rx={30} ry={20} fill={i % 2 ? "#1f3a2a" : "#2a4d36"} />)}
        </svg>
        <div style={{ position: "absolute", left: 0, right: 0, top: WT + WH + 110, bottom: 0, overflow: "hidden" }}>
          <TexImg n="slate_floor" filter="brightness(0.3)" w={1300} style={{ left: -100, top: 0 }} />
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 60% at 50% 0%, rgba(255,190,120,0.25), transparent 70%)`, mixBlendMode: "screen" }} />
        </div>
      </AbsoluteFill>
      <Caption f={f} at={6} text="Cafes…" color={TEAL} />
    </AbsoluteFill>
  );
};

const ShopScene: React.FC = () => {
  const f = useCurrentFrame();
  // two short, soft flickers, then on (no strobe)
  const on = f < 18 ? 0 : f < 21 ? 0.9 : f < 28 ? 0.15 : f < 31 ? 0.9 : f < 38 ? 0.2 : interpolate(f, [38, 42], [0.6, 1], clamp);
  const spill = Math.min(1, on);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${interpolate(f, [0, 70], [1, 1.05])})` }}>
        <AbsoluteFill style={{ overflow: "hidden" }}>
          <TexImg n="dark_brick_wall" filter="brightness(0.4)" w={1920} style={{ left: -420, top: 0 }} />
          <AbsoluteFill style={{ background: "#1b1440", mixBlendMode: "multiply", opacity: 0.6 }} />
        </AbsoluteFill>
        {/* plain sign board above (no name) */}
        <div style={{ position: "absolute", left: 80, top: 420, width: 920, height: 150, background: "linear-gradient(180deg, #1a1c28, #0c0d14)", border: "6px solid #2c2f40" }} />
        <div style={{ position: "absolute", left: 480, top: 440 }}>
          <Tube paths={ICON.star} color={TEAL} on={spill} size={110} sw={11} />
        </div>
        {/* awning */}
        <svg width={1080} height={170} style={{ position: "absolute", left: 0, top: 580 }}>
          {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M${40 + i * 84} 0 h84 l-6 120 h-72 Z`} fill={i % 2 ? "#3a1030" : "#d8d0dc"} opacity={0.75} />)}
        </svg>
        {/* display window */}
        <div style={{ position: "absolute", left: 80, top: 760, width: 560, height: 720, overflow: "hidden", background: "#0c0b14" }}>
          <TexImg n="painted_plaster_wall" filter="brightness(0.25)" w={800} style={{ left: -100, top: 0 }} />
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 40% at 50% 38%, ${PINK}66, transparent 75%)`, opacity: spill }} />
          {[420, 600].map((y) => <div key={y} style={{ position: "absolute", left: 30, right: 30, top: y, height: 14, background: "#2a2430" }} />)}
          {[[60, 360, 90, 60, "#c9b8e0"], [170, 330, 70, 90, "#2c6e6a"], [270, 350, 110, 70, "#e8d6c0"], [410, 320, 80, 100, "#7a3a5a"], [70, 520, 120, 80, "#3a4a6a"], [220, 530, 60, 70, "#e0c060"], [320, 500, 150, 100, "#d8d0dc"]].map(([x, y, w, h, c], i) => (
            <div key={i} style={{ position: "absolute", left: x as number, top: y as number, width: w as number, height: h as number, background: c as string, borderRadius: 6, opacity: 0.55 + 0.35 * spill, boxShadow: "0 8px 10px rgba(0,0,0,0.5)" }} />
          ))}
          <div style={{ position: "absolute", left: 0, right: 0, top: 80, display: "flex", justifyContent: "center" }}>
            <div style={{ position: "relative", padding: "26px 40px", borderRadius: 34, border: `6px solid ${on > 0.05 ? mix("#ffffff", TEAL, 0.5) : "#2a3a3a"}`, boxShadow: on > 0.05 ? `0 0 3px ${TEAL}, 0 0 10px ${TEAL}, inset 0 0 8px ${TEAL}88, 0 0 50px ${TEAL}55` : "none", opacity: 0.4 + 0.6 * Math.min(1, on) }}>
              <Word text="OPEN" color={PINK} on={on} size={150} />
            </div>
          </div>
          <AbsoluteFill style={{ background: "linear-gradient(120deg, transparent 30%, rgba(255,255,255,0.07) 34%, transparent 40%)" }} />
        </div>
        <div style={{ position: "absolute", left: 66, top: 746, width: 588, height: 748, border: "14px solid #0d0e16" }} />
        {/* door */}
        <div style={{ position: "absolute", left: 690, top: 760, width: 310, height: 740, background: "#0d0e16" }} />
        <div style={{ position: "absolute", left: 720, top: 790, width: 250, height: 520, background: "linear-gradient(160deg, #1a1a2a, #0a0a12)", boxShadow: `inset 0 0 40px ${PINK}${on > 0.5 ? "33" : "00"}` }} />
        <div style={{ position: "absolute", left: 930, top: 1100, width: 16, height: 120, borderRadius: 8, background: "#9aa1aa" }} />
        {/* pavement with the pink spill */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1500, bottom: 0, overflow: "hidden" }}>
          <TexImg n="slate_floor" filter="brightness(0.28)" w={1300} style={{ left: -100, top: 0 }} />
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 45% 55% at 33% 0%, ${PINK}88, transparent 75%)`, mixBlendMode: "screen", opacity: spill }} />
        </div>
      </AbsoluteFill>
      <Caption f={f} at={6} text="And shops." />
    </AbsoluteFill>
  );
};

const SKY_SIGNS: { x: number; y: number; k: string; c: string; s: number }[] = [
  { x: 120, y: 880, k: "heart", c: PINK, s: 120 },
  { x: 900, y: 820, k: "bolt", c: TEAL, s: 130 },
  { x: 520, y: 700, k: "OPEN", c: TEAL, s: 70 },
  { x: 320, y: 1080, k: "star", c: PINK, s: 110 },
  { x: 760, y: 1060, k: "heart", c: TEAL, s: 100 },
  { x: 160, y: 1260, k: "bolt", c: PINK, s: 100 },
  { x: 600, y: 1240, k: "GLOW", c: PINK, s: 64 },
  { x: 950, y: 1250, k: "star", c: TEAL, s: 96 },
];
export const SKY_SIGN_AT = (i: number) => 10 + i * 10;

const Buildings: React.FC<{ seed: string; base: number; col: string; minH: number; maxH: number; win: string; winK: number; f: number }> = ({ seed, base, col, minH, maxH, win, winK }) => {
  const out: React.ReactNode[] = [];
  let x = -40;
  let i = 0;
  while (x < 1120) {
    const w = 110 + random(`${seed}w${i}`) * 120;
    const h = minH + random(`${seed}h${i}`) * (maxH - minH);
    const top = base - h;
    out.push(<rect key={`b${i}`} x={x} y={top} width={w} height={h + 400} fill={col} />);
    if (random(`${seed}a${i}`) > 0.6) out.push(<rect key={`a${i}`} x={x + w / 2 - 3} y={top - 60} width={6} height={60} fill={col} />);
    for (let r = 0; r * 34 + 30 < h; r++)
      for (let c = 0; c * 28 + 22 < w - 10; c++) {
        if (random(`${seed}${i}-${r}-${c}`) < winK) out.push(<rect key={`w${i}-${r}-${c}`} x={x + 14 + c * 28} y={top + 24 + r * 34} width={14} height={18} fill={win} opacity={0.5 + random(`${seed}o${i}${r}${c}`) * 0.5} />);
      }
    x += w + 6;
    i++;
  }
  return <>{out}</>;
};

const SkyScene: React.FC = () => {
  const f = useCurrentFrame();
  const pan = interpolate(f, [0, 110], [0, -50]);
  const lit = (i: number) => {
    const a = SKY_SIGN_AT(i);
    if (f < a) return 0;
    if (f < a + 2) return 0.9;
    if (f < a + 4) return 0.25;
    return interpolate(f, [a + 4, a + 7], [0.7, 1], clamp);
  };
  const glowAll = SKY_SIGNS.reduce((s, _, i) => s + Math.min(1, lit(i)), 0) / SKY_SIGNS.length;
  const city = (
    <>
      <svg width={1180} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <Buildings seed="far" base={1520} col="#1a1640" minH={420} maxH={900} win="#5a5aa0" winK={0.12} f={f} />
        <Buildings seed="mid" base={1520} col="#110e2a" minH={250} maxH={640} win="#ffcf8a" winK={0.1} f={f} />
        <Buildings seed="near" base={1520} col="#08061a" minH={120} maxH={360} win="#ffcf8a" winK={0.08} f={f} />
      </svg>
      {SKY_SIGNS.map((s, i) => {
        const o = lit(i);
        return (
          <div key={i} style={{ position: "absolute", left: s.x - (s.k.length > 4 ? 0 : s.s / 2), top: s.y - s.s / 2 }}>
            {s.k === "OPEN" || s.k === "GLOW" ? (
              <div style={{ transform: "translateX(-50%)" }}>
                <Word text={s.k} color={s.c} on={o} size={s.s} />
              </div>
            ) : (
              <Tube paths={ICON[s.k]} color={s.c} on={o} size={s.s} sw={12} />
            )}
          </div>
        );
      })}
    </>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #05051a 0%, #120c3a 45%, #3a1a5e 72%, #5a2a6a 80%)" }} />
      {Array.from({ length: 70 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: random(`st${i}`) * 1080, top: random(`sy${i}`) * 900, width: 3, height: 3, borderRadius: 2, background: "#fff", opacity: 0.3 + 0.5 * random(`so${i}`) * (0.7 + 0.3 * Math.sin(f / 6 + i)) }} />
      ))}
      <div style={{ position: "absolute", left: 120, top: 420, width: 110, height: 110, borderRadius: 55, background: "radial-gradient(circle at 40% 40%, #fffbe8, #e8dfc0)", boxShadow: "0 0 60px rgba(255,250,220,0.35)" }} />
      <AbsoluteFill style={{ transform: `translateX(${pan}px)` }}>
        {city}
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 30% at 50% 60%, ${PINK}22, ${TEAL}11 50%, transparent 80%)`, mixBlendMode: "screen", opacity: glowAll }} />
        {/* water + reflection (soft is fine on the water) */}
        <div style={{ position: "absolute", left: 0, top: 1520, width: 1180, height: 400, overflow: "hidden", background: "#05041a" }}>
          <div style={{ position: "absolute", left: 0, top: -1520, width: 1180, height: 1920, transform: "scaleY(-1)", transformOrigin: "50% 1520px", filter: "blur(6px) brightness(0.55)", opacity: 0.8 }}>{city}</div>
          {Array.from({ length: 16 }).map((_, i) => <div key={i} style={{ position: "absolute", left: ((i * 137 + f * 2) % 1180) - 60, top: 20 + i * 24, width: 160, height: 3, background: "rgba(255,255,255,0.12)" }} />)}
        </div>
      </AbsoluteFill>
      <Caption f={f} at={14} text="Dull days are over." />
    </AbsoluteFill>
  );
};

// ---------- 9. forecast card ----------
const ForecastScene: React.FC = () => {
  const f = useCurrentFrame();
  const blip = interpolate(f, [0, 5], [0.9, 0], clamp);
  const pop = interpolate(f, [6, 12, 16], [0.4, 1.12, 1], clamp);
  return (
    <CRT f={f}>
      <Retro80sBg f={f + 60} />
      <StationBug />
      <div style={{ position: "absolute", top: 300, left: 0, right: 0, height: 130, background: "linear-gradient(180deg, #2a64ff, #1236b8)", borderTop: "6px solid #ffe36a", borderBottom: "6px solid #000", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: VT, fontSize: 104, color: "#fff", textShadow: "4px 4px 0 #000", letterSpacing: 10 }}>TOMORROW</div>
      <div style={{ position: "absolute", top: 520, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${pop})` }}>
        <div style={{ width: 520, height: 520, borderRadius: 40, background: "rgba(5,8,30,0.75)", border: "6px solid #7fd8ff", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Tube paths={ICON.bolt} color={TEAL} on={f >= 6 ? 1 : 0} size={400} sw={11} />
        </div>
      </div>
      <div style={{ position: "absolute", top: 1080, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: interpolate(f, [12, 18], [0, 1], clamp) }}>
        <div style={{ fontFamily: ANTON, fontSize: 230, lineHeight: 1, color: "#fff", transform: "skewX(-8deg)", textShadow: `8px 8px 0 #000, 0 0 30px ${PINK}` }}>100%</div>
        <div style={{ fontFamily: VT, fontSize: 104, color: "#ffe36a", textShadow: "5px 5px 0 #000", letterSpacing: 6, marginTop: 6 }}>CHANCE OF GLOW</div>
      </div>
      <Noise f={f} id={`fb${f}`} opacity={blip} freq={0.34} bright={1.3} />
    </CRT>
  );
};

// ---------- 10. the logo, a real neon sign on brick ----------
const LogoScene: React.FC = () => {
  const f = useCurrentFrame();
  const seq = [0, 0, 0, 0, 0, 0, 0, 0, 0.8, 0.2, 0.2, 0.9, 0.9, 0.3, 0.3, 0.3, 1];
  const on = f < seq.length ? seq[f] : 1;
  const soon = f < 34 ? 0 : f < 36 ? 0.8 : f < 38 ? 0.3 : interpolate(f, [38, 41], [0.7, 1], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <TexImg n="red_brick" filter="brightness(0.3) saturate(0.7)" w={1920} style={{ left: -420, top: 0 }} />
        <AbsoluteFill style={{ background: "#120c26", mixBlendMode: "multiply", opacity: 0.55 }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 22% at 50% 44%, ${BRAND.violet}88, ${BRAND.mint}22 55%, transparent 80%)`, mixBlendMode: "screen", opacity: on }} />
      <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
        <BrandMark height={300} on={on} glowK={0.6} />
        <div style={{ position: "relative", width: 900, height: 150 }}>
          <BrandWordmark width={900} neon={on} stack={on >= 0.8 ? 1 : 0} the={on >= 0.8 ? 1 : 0} glowK={0.55} />
        </div>
        <div style={{ marginTop: 40 }}>
          <Word text="COMING SOON" color={TEAL} on={soon} size={96} />
        </div>
      </div>
      {/* clear acrylic backing + mounting standoffs */}
      <div style={{ position: "absolute", left: 50, top: 490, width: 980, height: 870, borderRadius: 34, background: "linear-gradient(150deg, rgba(255,255,255,0.07), rgba(255,255,255,0.02) 45%, rgba(255,255,255,0.05))", border: "2px solid rgba(255,255,255,0.18)", boxShadow: "0 30px 60px rgba(0,0,0,0.45)" }} />
      {[[86, 526], [994, 526], [86, 1324], [994, 1324]].map(([x, y], i) => (
        <div key={i} style={{ position: "absolute", left: x - 12, top: y - 12, width: 24, height: 24, borderRadius: 12, background: "radial-gradient(circle at 35% 35%, #f4f4f8, #8d8d99 60%, #3b3b44)", boxShadow: "0 3px 5px rgba(0,0,0,0.6)" }} />
      ))}
    </AbsoluteFill>
  );
};

// ---------- the reel ----------
const S: React.FC<{ r: readonly [number, number]; children: React.ReactNode }> = ({ r, children }) => (
  <Sequence from={r[0]} durationInFrames={r[1] - r[0]}>
    {children}
  </Sequence>
);

export const NeonGlowForecast: React.FC<GlowForecastProps> = (p) => {
  const sfx = p.sfx ?? true;
  const k = p.sfxVolume ?? 1;
  const jv = p.jingleVolume ?? 0.55;
  const vo = p.vo ?? [];
  const a = (n: string) => staticFile(`${AUD}${n}.wav`);
  // sound effects step back under the voice
  const duck = (g: number) => vo.reduce((m, v) => Math.max(m, interpolate(g, [v.at - 6, v.at, v.at + v.dur, v.at + v.dur + 8], [0, 1, 1, 0], clamp)), 0);
  const snd = (key: string, from: number, src: string, vol: number | ((fr: number) => number), dur?: number, startFrom?: number, music?: boolean) =>
    sfx && !(music && jv <= 0) ? (
      <Sequence key={key} from={from} durationInFrames={dur}>
        <Audio src={src} volume={(fr) => (typeof vol === "number" ? vol : vol(fr)) * k * (1 - 0.55 * duck(from + fr))} startFrom={startFrom} />
      </Sequence>
    ) : null;
  return (
    <LogoContext.Provider value={{ wordmark: p.logoWordmark, mark: p.logoMark }}>
      <AbsoluteFill style={{ backgroundColor: "#000" }}>
        <S r={GF.on}><TvOnScene /></S>
        <S r={GF.news}><NewsScene /></S>
        <S r={GF.map}><MapScene /></S>
        <S r={GF.spark}><MapScene zoom /></S>
        <S r={GF.hall}><HallScene /></S>
        <S r={GF.cafe}><CafeScene /></S>
        <S r={GF.shop}><ShopScene /></S>
        <S r={GF.sky}><SkyScene /></S>
        <S r={GF.fc}><ForecastScene /></S>
        <S r={GF.logo}><LogoScene /></S>
        {/* sound, as the script lists it */}
        {snd("tvon", 7, a("tv-on-n"), 0.8)}
        {snd("static", 12, a("static-n"), (fr) => interpolate(fr, [0, 4, 30, 40, 210, 225], [0, 0.55, 0.55, 0.12, 0.1, 0], clamp), 215)}
        {snd("static2", GF.hall[0], a("static-n"), (fr) => interpolate(fr, [0, 14], [0.4, 0], clamp), 16, 60)}
        {snd("jingle", GF.news[0] + 4, a("jingle"), (fr) => jv * interpolate(fr, [0, 3, 108, 130], [0, 1, 1, 0], clamp), 130, undefined, true)}
        {DISTRICTS.map((_, i) => snd(`pop${i}`, GF.spark[0] + 6 + i * 6, a("pop-n"), 0.35, 12))}
        {snd("hum", GF.hall[0] + 2, a("neon-hum-n"), (fr) => interpolate(fr, [0, 20, 130, 220, 300, 315], [0, 0.18, 0.26, 0.4, 0.4, 0], clamp), 315)}
        {snd("flick", GF.shop[0] + 18, a("flicker-n"), 0.45, 24)}
        {snd("shopon", GF.shop[0] + 38, a("neon-on-n"), (fr) => interpolate(fr, [0, 2, 14, 30], [0, 0.4, 0.25, 0], clamp), 30)}
        {SKY_SIGNS.map((_, i) => snd(`sky${i}`, GF.sky[0] + SKY_SIGN_AT(i), a("flicker-n"), 0.22 + i * 0.035, 6))}
        {snd("beat", GF.fc[0] + 6, a("jingle-beat"), jv, 44, undefined, true)}
        {vo.map((v, i) => (
          <Sequence key={`vo${i}`} from={v.at} durationInFrames={v.dur + 6}>
            <Audio src={staticFile(v.src)} volume={p.voiceVolume ?? 1} />
          </Sequence>
        ))}
        {snd("static3", GF.fc[0], a("static-n"), (fr) => interpolate(fr, [0, 6], [0.35, 0], clamp), 8, 120)}
        {snd("logoon", GF.logo[0] + 7, a("neon-on-n"), (fr) => interpolate(fr, [0, 2, 40, 66, 76], [0, 0.6, 0.45, 0.3, 0], clamp), 76)}
      </AbsoluteFill>
    </LogoContext.Provider>
  );
};
