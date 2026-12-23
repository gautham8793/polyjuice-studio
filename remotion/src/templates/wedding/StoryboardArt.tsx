// Vector redraws of the #Praharsh storyboard illustrations (kalash, Sundar Kaand book, mehendi hands,
// mandap, phaldan thali, ring box, haldi bowl, baraat horse, havan, reception palace, city paintings,
// diya / dhol / elephant icons). Each piece is built in its own viewBox, enters with a spring and has
// small looping motion (flames, sway, shine) so it can sit on its own parallax plane.
import { loadFont as loadAmita } from "@remotion/google-fonts/Amita";
import React from "react";
import { Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Flame } from "./WeddingInviteReel";

const AMITA = loadAmita("normal", { weights: ["700"], subsets: ["devanagari"] }).fontFamily;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number, a: number, b: number, e: (x: number) => number = Easing.out(Easing.cubic)) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: e });
const pop = (t: number, a: number, d = 16) => ease(t, a, a + d, Easing.out(Easing.back(1.8)));
const draw = (p: number) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p });

// ------------------------------------------------------------------ frame for a piece of art
// anchored at its bottom-centre (x, y); children receive the local time t and an id prefix
export const Art: React.FC<{ x: number; y: number; w: number; h: number; s?: number; at: number; shadow?: boolean; children: (t: number, id: string) => React.ReactNode }> = ({
  x, y, w, h, s = 1, at, shadow = true, children,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const id = React.useId().replace(/:/g, "");
  const t = f - at;
  if (t < 0) return null;
  const sp = spring({ frame: t, fps, config: { damping: 15, stiffness: 90 } });
  return (
    <svg width={w * s} height={h * s} viewBox={`0 0 ${w} ${h}`}
      style={{ position: "absolute", left: x - (w * s) / 2, top: y - h * s, overflow: "visible", opacity: Math.min(1, sp * 2), transform: `translateY(${(1 - sp) * 70}px) scale(${0.92 + 0.08 * sp})`, transformOrigin: "50% 100%", filter: shadow ? "drop-shadow(0 18px 22px rgba(70,35,15,0.35))" : undefined }}>
      <defs>
        <linearGradient id={`${id}brass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff0b0" /><stop offset="0.25" stopColor="#f2c14e" /><stop offset="0.6" stopColor="#c9861b" /><stop offset="1" stopColor="#7a4a0e" />
        </linearGradient>
        <linearGradient id={`${id}brassH`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8a5a12" /><stop offset="0.3" stopColor="#f2c14e" /><stop offset="0.45" stopColor="#fff3c4" /><stop offset="0.65" stopColor="#d9a12e" /><stop offset="1" stopColor="#7a4a0e" />
        </linearGradient>
        <radialGradient id={`${id}glow`}><stop offset="0" stopColor="rgba(255,214,120,0.85)" /><stop offset="1" stopColor="rgba(255,200,100,0)" /></radialGradient>
        <linearGradient id={`${id}pink`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fbd3df" /><stop offset="1" stopColor="#e0698f" /></linearGradient>
        <linearGradient id={`${id}red`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#d23a45" /><stop offset="0.6" stopColor="#9c1c2a" /><stop offset="1" stopColor="#5e0d18" /></linearGradient>
        <linearGradient id={`${id}leaf`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3f7a2a" /><stop offset="0.5" stopColor="#7fb24e" /><stop offset="1" stopColor="#3f7a2a" /></linearGradient>
        <linearGradient id={`${id}cream`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffaf0" /><stop offset="1" stopColor="#ead7b4" /></linearGradient>
      </defs>
      {children(t, id)}
    </svg>
  );
};

// ------------------------------------------------------------------ small shared bits
const Marigold: React.FC<{ x: number; y: number; r: number; g: number; c?: string }> = ({ x, y, r, g, c = "#f59e1b" }) =>
  g <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${g})`}>
      <circle r={r} fill={c} />
      <circle r={r} fill="none" stroke="#c96a08" strokeWidth={r * 0.35} strokeDasharray={`${r * 0.25} ${r * 0.3}`} opacity={0.55} />
      <circle r={r * 0.62} fill="none" stroke="#ffd76a" strokeWidth={r * 0.25} strokeDasharray={`${r * 0.2} ${r * 0.25}`} />
      <circle r={r * 0.28} fill="#d97706" />
    </g>
  );
export const PinkFlower: React.FC<{ x: number; y: number; r: number; g: number; rot?: number; id: string; light?: boolean }> = ({ x, y, r, g, rot = 0, id, light }) =>
  g <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${g})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <path key={a} transform={`rotate(${a})`} d={`M0,0 C${-r * 0.6},${-r * 0.3} ${-r * 0.6},${-r} 0,${-r} C${r * 0.6},${-r} ${r * 0.6},${-r * 0.3} 0,0Z`} fill={light ? "#fff1f4" : `url(#${id}pink)`} stroke="#d94d79" strokeWidth={0.8} strokeOpacity={0.5} />
      ))}
      <circle r={r * 0.25} fill="#e9b949" />
    </g>
  );
const MangoLeaf: React.FC<{ x: number; y: number; len: number; rot: number; g: number; id: string }> = ({ x, y, len, rot, g, id }) =>
  g <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${g})`}>
      <path d={`M0,0 C${len * 0.2},${-len * 0.16} ${len * 0.75},${-len * 0.16} ${len},0 C${len * 0.75},${len * 0.14} ${len * 0.2},${len * 0.14} 0,0Z`} fill={`url(#${id}leaf)`} stroke="#2f5f1e" strokeWidth={1.2} />
      <path d={`M2,0 L${len * 0.96},0`} stroke="#d8eab0" strokeWidth={1.2} opacity={0.7} />
    </g>
  );
const Diya: React.FC<{ x: number; y: number; s: number; t: number; seed: number; id: string; lit?: number }> = ({ x, y, s, t, seed, id, lit = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={-26} rx={46} ry={44} fill={`url(#${id}glow)`} opacity={lit * (0.7 + 0.3 * Math.sin(t / 5 + seed))} />
    <path d="M-34,-6 C-28,16 28,16 34,-6 C16,0 -16,0 -34,-6 Z" fill={`url(#${id}brass)`} stroke="#7a4a0e" strokeWidth={1.2} />
    <path d="M-34,-6 C-16,-12 16,-12 34,-6" fill="none" stroke="#fff0b0" strokeWidth={1.5} opacity={0.8} />
    <g opacity={lit}><Flame x={0} y={-8} s={0.55} t={t} seed={seed} /></g>
  </g>
);

// ------------------------------------------------------------------ 09 Mata Poojan: kalash
export const Kalash: React.FC<{ x: number; y: number; s?: number; at: number }> = (p) => (
  <Art {...p} w={420} h={460}>
    {(t, id) => {
      const coco = ease(t, 20, 40, Easing.out(Easing.bounce));
      return (
        <g>
          <ellipse cx={210} cy={420} rx={190} ry={34} fill={`url(#${id}brass)`} />
          <ellipse cx={210} cy={414} rx={168} ry={24} fill="none" stroke="#fff0b0" strokeWidth={2} opacity={0.6} />
          <path d="M120,262 C88,340 128,408 210,408 C292,408 332,340 300,262 C278,226 142,226 120,262Z" fill={`url(#${id}brassH)`} stroke="#7a4a0e" strokeWidth={1.5} />
          <ellipse cx={160} cy={300} rx={14} ry={46} fill="#fff8d8" opacity={0.35} transform="rotate(18 160 300)" />
          <path d="M160,234 L260,234 L250,204 L170,204Z" fill={`url(#${id}brassH)`} />
          <path d="M160,222 H260 M162,230 H258" stroke="#c0262d" strokeWidth={4} />
          <path d="M163,226 H257" stroke="#f7c53a" strokeWidth={2} />
          <ellipse cx={210} cy={204} rx={66} ry={13} fill={`url(#${id}brass)`} />
          {/* swastik */}
          <g stroke="#c0262d" strokeWidth={6} strokeLinecap="round" fill="none" opacity={ease(t, 14, 26)}>
            <path d="M210,300 V350 M185,325 H235 M210,300 H232 M235,325 V347 M210,350 H188 M185,325 V303" />
          </g>
          {[[197, 312], [223, 312], [197, 338], [223, 338]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={3.5} fill="#c0262d" opacity={ease(t, 22, 30)} />)}
          {/* mango leaves */}
          {[-150, -125, -100, -80, -55, -30].map((r, i) => <MangoLeaf key={i} id={id} x={210} y={200} len={105} rot={r + Math.sin((t + i * 9) / 30) * 2} g={pop(t, 6 + i * 2, 16)} />)}
          {/* coconut */}
          <g transform={`translate(0 ${-(1 - coco) * 220})`} opacity={coco > 0 ? 1 : 0}>
            <ellipse cx={210} cy={150} rx={50} ry={58} fill="#7a4a24" />
            <ellipse cx={196} cy={136} rx={16} ry={30} fill="#a8703e" opacity={0.6} />
            {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M${200 + i * 2.5},96 Q${190 + i * 4},${70 - (i % 3) * 6} ${180 + i * 6},${78 - (i % 2) * 8}`} stroke="#5a3418" strokeWidth={2.5} fill="none" />)}
            <path d="M162,176 Q210,196 258,176" stroke="#c0262d" strokeWidth={6} fill="none" />
          </g>
          {/* marigold garland at the base */}
          {Array.from({ length: 11 }).map((_, i) => {
            const u = i / 10;
            return <Marigold key={i} x={50 + 320 * u} y={428 + Math.sin(u * Math.PI) * 14} r={16} g={pop(t, 24 + i * 1.5)} c={i % 2 ? "#f59e1b" : "#f7c53a"} />;
          })}
          <Diya id={id} x={36} y={414} s={0.9} t={t} seed={1} lit={ease(t, 30, 40)} />
          <Diya id={id} x={384} y={414} s={0.9} t={t} seed={2} lit={ease(t, 34, 44)} />
        </g>
      );
    }}
  </Art>
);

// ------------------------------------------------------------------ 10 Sundar Kaand: red book + diya
export const RamBook: React.FC<{ x: number; y: number; s?: number; at: number }> = (p) => (
  <Art {...p} w={500} h={360}>
    {(t, id) => {
      const glow = ease(t, 20, 40);
      return (
        <g>
          <ellipse cx={250} cy={150} rx={240} ry={150} fill={`url(#${id}glow)`} opacity={0.5 * glow} />
          <path d="M60,220 L180,300 L180,330 L60,250Z" fill="#6a0e18" />
          <path d="M180,300 L430,230 L430,258 L180,330Z" fill="#fbf2dc" />
          {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M182,${304 + i * 4} L428,${234 + i * 4}`} stroke="#d9c9a4" strokeWidth={1} />)}
          <path d="M60,220 L310,150 L430,230 L180,300Z" fill={`url(#${id}red)`} stroke="#5e0d18" strokeWidth={2} />
          <path d="M88,222 L306,162 L404,228 L184,288Z" fill="none" stroke="#e2b85a" strokeWidth={3} />
          <path d="M104,222 L304,170 L388,228 L186,280Z" fill="none" stroke="#e2b85a" strokeWidth={1.2} opacity={0.8} />
          <text transform="matrix(0.97,-0.27,0.83,0.55,246,232)" textAnchor="middle" fontFamily={AMITA} fontWeight={700} fontSize={54} fill="#f6d27a" stroke="#8a5a12" strokeWidth={0.8} opacity={ease(t, 10, 26)}>श्रीराम</text>
          <Diya id={id} x={448} y={318} s={1.3} t={t} seed={4} lit={ease(t, 26, 36)} />
          <PinkFlower id={id} x={40} y={300} r={34} g={pop(t, 18)} rot={10} />
          <PinkFlower id={id} x={96} y={330} r={26} g={pop(t, 22)} rot={40} light />
          <MangoLeaf id={id} x={20} y={320} len={70} rot={160} g={pop(t, 16)} />
        </g>
      );
    }}
  </Art>
);

// ------------------------------------------------------------------ 11 Mehendi: hennaed hands
const Hand: React.FC<{ t: number; at: number; id: string }> = ({ t, at, id }) => {
  const m = (a: number, b: number) => ease(t, at + a, at + b, Easing.inOut(Easing.cubic));
  const fingers: [number, number][] = [[-50, 100], [-16, 122], [18, 114], [52, 88]];
  const ink = "#7a2e0e";
  return (
    <g>
      <path d="M-62,60 L-58,-30 L58,-30 L62,60Z" fill={`url(#${id}skin)`} />
      {fingers.map(([x, len], i) => <rect key={i} x={x - 16} y={-196 - len + 8} width={32} height={len + 30} rx={16} fill={`url(#${id}skin)`} stroke="#c78a5c" strokeWidth={0.8} />)}
      <rect x={-112} y={-150} width={30} height={96} rx={15} fill={`url(#${id}skin)`} transform="rotate(-38 -97 -60)" stroke="#c78a5c" strokeWidth={0.8} />
      <path d="M-72,-40 C-82,-110 -80,-160 -70,-196 L70,-196 C80,-160 80,-110 72,-40 C58,-6 -58,-6 -72,-40Z" fill={`url(#${id}skin)`} stroke="#c78a5c" strokeWidth={0.8} />
      {/* henna: fingertips, finger bands, palm mandala, wrist band, vines */}
      {fingers.map(([x, len], i) => (
        <g key={`f${i}`} opacity={m(6 + i * 2, 16 + i * 2)}>
          <path d={`M${x - 16},${-196 - len + 30} V${-196 - len + 24} A16,16 0 0 1 ${x + 16},${-196 - len + 24} V${-196 - len + 30}Z`} fill={ink} />
          <path d={`M${x - 14},${-196 - len / 2} H${x + 14} M${x - 14},${-196 - len / 2 + 8} H${x + 14}`} stroke={ink} strokeWidth={2.2} />
          {[0, 1, 2].map((k) => <circle key={k} cx={x - 8 + k * 8} cy={-196 - len / 2 + 18} r={2.2} fill={ink} />)}
        </g>
      ))}
      <g fill="none" stroke={ink} strokeWidth={2.6} strokeLinecap="round">
        <circle cx={0} cy={-112} r={34} {...draw(m(10, 30))} />
        <circle cx={0} cy={-112} r={22} {...draw(m(14, 32))} />
        <circle cx={0} cy={-112} r={9} fill={ink} opacity={m(18, 26)} />
        {Array.from({ length: 12 }).map((_, i) => (
          <path key={i} transform={`rotate(${i * 30} 0 -112)`} d="M0,-150 C6,-158 6,-166 0,-172 C-6,-166 -6,-158 0,-150Z" {...draw(m(20 + i * 0.6, 34 + i * 0.6))} />
        ))}
        <path d="M-60,-40 Q-30,-58 0,-40 Q30,-58 60,-40" {...draw(m(26, 40))} />
        <path d="M-60,-28 H60" strokeDasharray="4 6" opacity={m(30, 40)} />
        <path d="M-56,-14 Q-28,-2 0,-14 Q28,-2 56,-14" {...draw(m(30, 44))} />
        <path d="M0,-6 C-20,14 20,30 0,52 M-30,0 C-46,20 -24,36 -36,56 M30,0 C46,20 24,36 36,56" {...draw(m(34, 50))} />
      </g>
      {Array.from({ length: 10 }).map((_, i) => <circle key={`d${i}`} cx={Math.cos((i / 10) * Math.PI * 2) * 54} cy={-112 + Math.sin((i / 10) * Math.PI * 2) * 54} r={2.6} fill={ink} opacity={m(30 + i, 34 + i)} />)}
    </g>
  );
};
export const MehendiHands: React.FC<{ x: number; y: number; s?: number; at: number }> = (p) => (
  <Art {...p} w={480} h={460}>
    {(t, id) => (
      <g>
        <defs>
          <linearGradient id={`${id}skin`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#d99a6c" /><stop offset="0.45" stopColor="#f3c9a0" /><stop offset="1" stopColor="#d4925f" /></linearGradient>
        </defs>
        <ellipse cx={240} cy={250} rx={230} ry={210} fill="rgba(120,170,90,0.25)" />
        <g transform={`translate(160 ${410 + Math.sin(t / 26) * 3}) rotate(-8) scale(-1 1)`}><Hand t={t} at={4} id={id} /></g>
        <g transform={`translate(320 ${410 + Math.sin(t / 26 + 1) * 3}) rotate(8)`}><Hand t={t} at={12} id={id} /></g>
        <PinkFlower id={id} x={50} y={420} r={32} g={pop(t, 30)} />
        <PinkFlower id={id} x={440} y={410} r={28} g={pop(t, 34)} rot={30} light />
        <MangoLeaf id={id} x={20} y={440} len={70} rot={190} g={pop(t, 26)} />
        <MangoLeaf id={id} x={460} y={440} len={70} rot={-10} g={pop(t, 30)} />
      </g>
    )}
  </Art>
);

// ------------------------------------------------------------------ 12 Mandap
export const Mandap: React.FC<{ x: number; y: number; s?: number; at: number }> = (p) => (
  <Art {...p} w={600} h={520}>
    {(t, id) => {
      const drape = ease(t, 16, 40);
      return (
        <g>
          <ellipse cx={300} cy={230} rx={280} ry={220} fill={`url(#${id}glow)`} opacity={0.35} />
          {/* back pillars */}
          {[170, 430].map((x) => <rect key={x} x={x - 10} y={150} width={20} height={300} fill="#efe2c8" stroke="#d9b36a" strokeWidth={1.5} />)}
          {/* platform */}
          <rect x={40} y={460} width={520} height={22} rx={4} fill={`url(#${id}cream)`} stroke="#d9b36a" />
          <rect x={20} y={480} width={560} height={30} rx={4} fill="#ead7b4" stroke="#d9b36a" />
          <path d="M40,470 H560" stroke="#d9a441" strokeWidth={3} />
          {/* seat */}
          <g opacity={ease(t, 24, 36)}>
            <path d="M210,460 V380 Q300,340 390,380 V460Z" fill="#c2405e" stroke="#e2b85a" strokeWidth={3} />
            <rect x={200} y={420} width={200} height={40} rx={8} fill="#e0698f" stroke="#e2b85a" strokeWidth={2} />
          </g>
          {/* front pillars */}
          {[80, 520].map((x) => (
            <g key={x}>
              <rect x={x - 16} y={120} width={32} height={340} fill={`url(#${id}cream)`} stroke="#d9b36a" strokeWidth={2} />
              {[160, 260, 360, 440].map((y) => <rect key={y} x={x - 20} y={y} width={40} height={10} fill={`url(#${id}brassH)`} />)}
            </g>
          ))}
          {/* canopy beam + dome of flowers */}
          <path d="M50,130 Q300,60 550,130" fill="none" stroke={`url(#${id}brassH)`} strokeWidth={14} />
          <path d="M60,120 Q300,-40 540,120 Q300,40 60,120Z" fill="#fbe3ea" opacity={0.9} />
          {Array.from({ length: 38 }).map((_, i) => {
            const u = i / 37;
            const x = 60 + 480 * u;
            const yTop = 120 - 4 * 130 * u * (1 - u);
            const yy = yTop + random(`md${i}`) * (120 - yTop) * 0.8;
            return <PinkFlower key={i} id={id} x={x} y={yy} r={14 + random(`mr${i}`) * 10} g={pop(t, 4 + u * 20)} rot={i * 37} light={i % 3 === 0} />;
          })}
          {/* hanging strings of flowers */}
          {Array.from({ length: 9 }).map((_, i) => {
            const x = 120 + i * 45;
            const len = (130 + (i % 3) * 30) * ease(t, 20 + i * 2, 40 + i * 2);
            const sw = Math.sin((t + i * 10) / 24) * 3;
            return (
              <g key={`s${i}`} transform={`rotate(${sw} ${x} 130)`}>
                <line x1={x} y1={130} x2={x} y2={130 + len} stroke="#d9b36a" strokeWidth={1} />
                {Array.from({ length: Math.floor(len / 16) }).map((_, k) => <circle key={k} cx={x} cy={140 + k * 16} r={5.5} fill={k % 2 ? "#fff1f4" : "#f08aa8"} />)}
              </g>
            );
          })}
          {/* drapes */}
          {[-1, 1].map((d) => (
            <path key={d} transform={`translate(${d < 0 ? 0 : 600} 0) scale(${d < 0 ? 1 : -1} 1)`} d={`M64,128 C120,${128 + 180 * drape} 180,${128 + 120 * drape} 230,130 C170,${150 + 60 * drape} 120,${170 + 200 * drape} 96,${140 + 300 * drape} Z`} fill={`url(#${id}pink)`} opacity={0.92} />
          ))}
        </g>
      );
    }}
  </Art>
);

// ------------------------------------------------------------------ 13 God Bharai & Phaldan: fruit thali
export const FruitThali: React.FC<{ x: number; y: number; s?: number; at: number }> = (p) => (
  <Art {...p} w={540} h={380}>
    {(t, id) => {
      const drop = (a: number) => {
        const k = ease(t, a, a + 18, Easing.out(Easing.bounce));
        return { transform: `translate(0 ${-(1 - k) * 160})`, opacity: t > a ? 1 : 0 };
      };
      return (
        <g>
          {/* gift boxes */}
          <g {...drop(4)}>
            <rect x={380} y={150} width={120} height={110} rx={6} fill="#e0698f" />
            <rect x={432} y={150} width={16} height={110} fill="#f2c14e" />
            <path d="M440,150 C410,120 400,150 440,150 C480,120 470,150 440,150" fill="none" stroke="#f2c14e" strokeWidth={6} />
          </g>
          <g {...drop(8)}>
            <rect x={36} y={170} width={110} height={90} rx={6} fill="#a8303f" />
            <rect x={84} y={170} width={14} height={90} fill="#f2c14e" />
            <rect x={36} y={206} width={110} height={12} fill="#f2c14e" />
          </g>
          {/* thali */}
          <ellipse cx={270} cy={318} rx={250} ry={52} fill={`url(#${id}brass)`} />
          <ellipse cx={270} cy={310} rx={226} ry={40} fill="#e8b34a" />
          <ellipse cx={270} cy={310} rx={226} ry={40} fill="none" stroke="#fff0b0" strokeWidth={2} opacity={0.7} />
          {/* fruits */}
          <g {...drop(14)}>{[[150, 280], [196, 292]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={34} fill="#f08a24" /><circle cx={x - 10} cy={y - 10} r={10} fill="#ffc070" opacity={0.6} /><MangoLeaf id={id} x={x} y={y - 32} len={26} rot={-50} g={1} /></g>)}</g>
          <g {...drop(18)}>{[[300, 270], [346, 290]].map(([x, y], i) => <g key={i}><path d={`M${x},${y - 26} C${x + 40},${y - 46} ${x + 46},${y + 26} ${x},${y + 34} C${x - 46},${y + 26} ${x - 40},${y - 46} ${x},${y - 26}Z`} fill="#c81e2e" /><path d={`M${x},${y - 26} l4,-14`} stroke="#5a3418" strokeWidth={3} /><ellipse cx={x - 12} cy={y - 6} rx={7} ry={12} fill="#ff8a8a" opacity={0.5} /></g>)}</g>
          <g {...drop(22)}>
            {[0, 1, 2, 3].map((k) => <path key={k} d={`M${200 + k * 12},230 C${170 + k * 12},250 ${200 + k * 12},300 ${270 + k * 10},300 C${230 + k * 12},286 ${215 + k * 10},260 ${214 + k * 12},232Z`} fill={k % 2 ? "#f7d23a" : "#f2c11c"} stroke="#b88a10" strokeWidth={1} />)}
          </g>
          <g {...drop(26)}>
            <circle cx={410} cy={296} r={32} fill="#9c1c2a" />
            <path d="M398,266 l6,-12 l6,10 l6,-10 l4,12" fill="#9c1c2a" />
            <circle cx={400} cy={286} r={8} fill="#d23a45" opacity={0.6} />
          </g>
          <g {...drop(30)}>{Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={248 + (i % 4) * 14 + (Math.floor(i / 4) % 2) * 7} cy={300 + Math.floor(i / 4) * 12} r={9} fill="#7a3b9a" stroke="#4a1f60" strokeWidth={1} />)}</g>
          {/* laddoo bowl */}
          <g {...drop(34)}>
            <path d="M440,300 C444,340 520,340 524,300Z" fill={`url(#${id}brassH)`} />
            {[[460, 292], [482, 292], [504, 292], [471, 274], [493, 274], [482, 256]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={12} fill="#f4a31c" stroke="#c9780c" strokeWidth={1.2} />)}
          </g>
          <PinkFlower id={id} x={30} y={330} r={26} g={pop(t, 36)} />
          <PinkFlower id={id} x={520} y={346} r={22} g={pop(t, 40)} light />
        </g>
      );
    }}
  </Art>
);

// ------------------------------------------------------------------ 14 Engagement & Sangeet: ring box
export const RingBox: React.FC<{ x: number; y: number; s?: number; at: number }> = (p) => (
  <Art {...p} w={460} h={400}>
    {(t, id) => {
      const open = ease(t, 16, 36, Easing.out(Easing.back(1.4)));
      const shine = ease(t, 34, 48);
      const sp = (t % 60) / 60;
      return (
        <g>
          <ellipse cx={230} cy={210} rx={220} ry={180} fill={`url(#${id}glow)`} opacity={0.5 * shine} />
          {/* lid (inner satin), hinged at the back edge */}
          <g transform={`translate(0 220) scale(1 ${Math.max(0.05, open)}) translate(0 -220)`}>
            <path d="M80,220 L90,60 Q230,30 370,60 L380,220Z" fill={`url(#${id}red)`} stroke="#5e0d18" strokeWidth={2} />
            <path d="M100,212 L108,76 Q230,52 352,76 L360,212Z" fill="#fbf0f2" />
            <path d="M108,76 Q230,52 352,76" fill="none" stroke="#e2b85a" strokeWidth={3} />
          </g>
          {/* box */}
          <path d="M70,220 H390 L380,330 Q230,350 80,330Z" fill={`url(#${id}red)`} stroke="#5e0d18" strokeWidth={2} />
          <path d="M70,220 H390" stroke="#e2b85a" strokeWidth={4} />
          <path d="M84,232 H376 L370,262 Q230,276 90,262Z" fill="#7a1020" />
          <path d="M150,248 Q230,236 310,248" stroke="#4a0812" strokeWidth={6} fill="none" />
          {open < 0.3 && <path d="M70,220 L76,190 Q230,170 384,190 L390,220Z" fill={`url(#${id}red)`} stroke="#5e0d18" strokeWidth={2} />}
          {/* rings */}
          <g opacity={ease(t, 26, 34)} transform={`translate(0 ${-(1 - ease(t, 26, 40)) * 30})`}>
            <ellipse cx={200} cy={232} rx={44} ry={40} fill="none" stroke={`url(#${id}brassH)`} strokeWidth={11} />
            <ellipse cx={262} cy={238} rx={40} ry={36} fill="none" stroke={`url(#${id}brassH)`} strokeWidth={10} />
            <g transform="translate(200 186)">
              <path d="M-18,0 L-10,-14 H10 L18,0 L0,22Z" fill="#e8f4ff" stroke="#9ab8d8" strokeWidth={1.5} />
              <path d="M-18,0 H18 M-10,-14 L-4,0 L0,22 L4,0 L10,-14" stroke="#9ab8d8" strokeWidth={1} fill="none" />
            </g>
          </g>
          {/* sparkles */}
          {[[170, 160], [300, 190], [236, 140]].map(([x, y], i) => {
            const k = Math.sin((sp + i / 3) * Math.PI * 2) * 0.5 + 0.5;
            return <path key={i} transform={`translate(${x} ${y}) scale(${shine * (0.4 + k)})`} d="M0,-14 Q2,-2 14,0 Q2,2 0,14 Q-2,2 -14,0 Q-2,-2 0,-14Z" fill="#fffbe6" />;
          })}
        </g>
      );
    }}
  </Art>
);

// ------------------------------------------------------------------ 15 Haldi bowl
export const HaldiBowl: React.FC<{ x: number; y: number; s?: number; at: number }> = (p) => (
  <Art {...p} w={520} h={360}>
    {(t, id) => (
      <g>
        <ellipse cx={260} cy={200} rx={250} ry={150} fill="rgba(255,214,60,0.25)" />
        {[[-170, 0], [-140, 30], [-20, 60], [10, 20], [160, 0]].map(([r, dx], i) => <MangoLeaf key={i} id={id} x={260 + dx * 0.5} y={300} len={130} rot={r + 180 * (i % 2)} g={pop(t, 2 + i * 2)} />)}
        <path d="M70,210 C80,320 440,320 450,210Z" fill={`url(#${id}brassH)`} stroke="#7a4a0e" strokeWidth={1.5} />
        <path d="M150,300 L130,330 H390 L370,300" fill={`url(#${id}brass)`} />
        <ellipse cx={260} cy={210} rx={192} ry={34} fill={`url(#${id}brass)`} />
        <ellipse cx={260} cy={208} rx={176} ry={26} fill="#f6c21b" />
        <path d={`M150,206 Q190,${178 - ease(t, 10, 30) * 30} 260,190 Q330,${172 - ease(t, 10, 30) * 26} 370,206 Q260,226 150,206Z`} fill="#f7cd2e" />
        <g fill="none" stroke="#e0a106" strokeWidth={3} strokeLinecap="round" opacity={ease(t, 16, 28)}>
          <path d="M190,198 q20,-12 40,0 q20,12 40,0" />
          <path d="M250,190 q16,-10 32,0 q16,10 32,0" />
          <path d="M210,212 q24,8 48,0" />
        </g>
        {Array.from({ length: 10 }).map((_, i) => {
          const u = i / 9;
          return <Marigold key={i} x={60 + 400 * u} y={322 + Math.sin(u * Math.PI) * 14} r={18} g={pop(t, 14 + i * 1.5)} c={i % 2 ? "#f59e1b" : "#f7c53a"} />;
        })}
        <PinkFlower id={id} x={40} y={260} r={34} g={pop(t, 22)} />
        <PinkFlower id={id} x={480} y={250} r={30} g={pop(t, 26)} light />
        {/* turmeric dust puffs */}
        {Array.from({ length: 12 }).map((_, i) => {
          const k = ((t * 0.6 + i * 9) % 60) / 60;
          return <circle key={`p${i}`} cx={180 + random(`hd${i}`) * 160 + Math.sin(k * 6 + i) * 10} cy={190 - k * 140} r={3 + random(`hr${i}`) * 4} fill="#ffd84a" opacity={(1 - k) * 0.7 * ease(t, 20, 30)} />;
        })}
      </g>
    )}
  </Art>
);

// ------------------------------------------------------------------ 16 Baraat Swagat: decorated horse
export const Horse: React.FC<{ x: number; y: number; s?: number; at: number }> = (p) => (
  <Art {...p} w={600} h={600}>
    {(t, id) => {
      const nod = Math.sin(t / 18) * 3;
      const swish = Math.sin(t / 14) * 8;
      const fringe = Math.sin(t / 10) * 3;
      const hoof = Math.max(0, Math.sin(t / 9)) * 10 * ease(t, 20, 30);
      return (
        <g>
          <defs>
            <linearGradient id={`${id}coat`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#dcd6cc" /></linearGradient>
          </defs>
          <ellipse cx={300} cy={585} rx={210} ry={14} fill="rgba(60,30,10,0.2)" />
          {/* tail */}
          <path transform={`rotate(${swish} 150 330)`} d="M150,330 C110,360 100,430 116,500 C126,460 134,420 160,360Z" fill="#e8e2d8" stroke="#b8b0a2" strokeWidth={1.5} />
          {/* far legs */}
          <path d="M190,400 L176,560 H196 L214,410Z" fill="#cfc8bc" />
          <path d={`M380,400 L392,${560 - hoof} H412 L404,400Z`} fill="#cfc8bc" />
          {/* body */}
          <ellipse cx={290} cy={360} rx={150} ry={70} fill={`url(#${id}coat)`} stroke="#b8b0a2" strokeWidth={1.5} />
          {/* near legs */}
          <path d="M206,400 L198,566 H228 L242,410Z" fill={`url(#${id}coat)`} stroke="#b8b0a2" strokeWidth={1.2} />
          <path d="M346,400 L352,566 H382 L380,400Z" fill={`url(#${id}coat)`} stroke="#b8b0a2" strokeWidth={1.2} />
          {[200, 356].map((x) => <rect key={x} x={x - 2} y={558} width={28} height={10} rx={3} fill="#5a4a3a" />)}
          {/* neck + head (nods) */}
          <g transform={`rotate(${nod} 420 330)`}>
            <path d="M366,330 C378,270 408,228 450,204 L480,200 C474,244 462,292 444,376Z" fill={`url(#${id}coat)`} stroke="#b8b0a2" strokeWidth={1.5} />
            <path d="M372,318 C384,268 412,230 452,202" stroke="#d8d0c4" strokeWidth={16} strokeLinecap="round" fill="none" />
            <path d="M448,196 C470,180 494,186 506,204 L542,262 C548,278 534,290 520,286 L490,270 C476,256 462,236 452,222Z" fill={`url(#${id}coat)`} stroke="#b8b0a2" strokeWidth={1.5} />
            <path d="M456,194 L450,166 L470,188Z M468,190 L472,162 L484,190Z" fill="#f4f0ea" stroke="#b8b0a2" strokeWidth={1.5} />
            <circle cx={484} cy={214} r={4.5} fill="#3a2a1a" />
            <ellipse cx={530} cy={274} rx={4} ry={3} fill="#8a7a6a" />
            <path d="M458,218 Q484,204 504,228" stroke="#c0262d" strokeWidth={8} fill="none" />
            <path d="M458,218 Q484,204 504,228" stroke="#f2c14e" strokeWidth={2.5} fill="none" strokeDasharray="4 5" />
            <path d="M504,232 L528,262" stroke="#c0262d" strokeWidth={5} />
            <g transform={`translate(462 190) rotate(${-10 + fringe})`}>
              <path d="M0,0 C-8,-30 6,-60 24,-70 C14,-46 14,-24 0,0Z" fill="#f08aa8" />
              <path d="M0,0 C4,-26 18,-46 34,-52 C22,-30 16,-14 0,0Z" fill="#fbd3df" />
              <circle r={7} fill="#f2c14e" />
            </g>
          </g>
          {/* saddle cloth */}
          <path d="M200,310 Q290,288 380,310 L372,420 Q290,440 210,420Z" fill={`url(#${id}red)`} stroke="#f2c14e" strokeWidth={4} />
          <path d="M218,330 Q290,312 362,330 L356,404 Q290,420 224,404Z" fill="none" stroke="#f2c14e" strokeWidth={1.6} strokeDasharray="6 5" />
          {Array.from({ length: 11 }).map((_, i) => <path key={i} transform={`rotate(${fringe} ${214 + i * 15} 420)`} d={`M${214 + i * 15},420 l0,18`} stroke="#f2c14e" strokeWidth={3} strokeLinecap="round" />)}
          <circle cx={290} cy={366} r={20} fill="none" stroke="#f2c14e" strokeWidth={3} />
          <circle cx={290} cy={366} r={8} fill="#f2c14e" />
          {/* chhatri umbrella */}
          <g opacity={ease(t, 18, 30)} transform={`translate(0 ${-(1 - ease(t, 18, 34, Easing.out(Easing.back(1.6)))) * 80})`}>
            <line x1={290} y1={300} x2={290} y2={110} stroke="#d9a441" strokeWidth={6} />
            <path d="M170,140 Q290,30 410,140Z" fill={`url(#${id}red)`} stroke="#f2c14e" strokeWidth={3} />
            {Array.from({ length: 12 }).map((_, i) => {
              const x = 176 + i * 20.5;
              return <path key={i} transform={`rotate(${fringe * 0.6} ${x} 140)`} d={`M${x - 10},140 Q${x},${160} ${x + 10},140`} fill="#f2c14e" />;
            })}
            <path d="M230,96 Q290,64 350,96" fill="none" stroke="#f2c14e" strokeWidth={2} />
            <circle cx={290} cy={62} r={9} fill={`url(#${id}brassH)`} />
          </g>
        </g>
      );
    }}
  </Art>
);

// ------------------------------------------------------------------ 17 Panigrahan: havan kund + curtains
export const Havan: React.FC<{ x: number; y: number; s?: number; at: number }> = (p) => (
  <Art {...p} w={600} h={520} shadow={false}>
    {(t, id) => {
      const cur = ease(t, 0, 30);
      const fire = ease(t, 14, 34);
      return (
        <g>
          {/* curtains */}
          <defs>
            <linearGradient id={`${id}cur`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#9c1c2a" stopOpacity={0} /><stop offset="0.35" stopColor="#9c1c2a" /><stop offset="1" stopColor="#c8323f" /></linearGradient>
            <linearGradient id={`${id}val`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9c1c2a" stopOpacity={0} /><stop offset="0.4" stopColor="#a8202e" /><stop offset="1" stopColor="#c8323f" /></linearGradient>
          </defs>
          <path d={`M40,-30 H560 V20 Q430,${20 + 80 * cur} 300,20 Q170,${20 + 80 * cur} 40,20Z`} fill={`url(#${id}val)`} />
          <path d={`M40,20 Q170,${20 + 80 * cur} 300,20 Q430,${20 + 80 * cur} 560,20`} fill="none" stroke="#f2c14e" strokeWidth={4} />
          {[-1, 1].map((d) => (
            <path key={d} transform={`translate(${d < 0 ? 0 : 600} 0) scale(${d < 0 ? 1 : -1} 1)`} d={`M-20,-30 H${60 + 50 * cur} C${40 + 40 * cur},160 ${90 + 20 * cur},300 ${60 + 10 * cur},520 H-20Z`} fill={`url(#${id}cur)`} />
          ))}
          <ellipse cx={300} cy={360} rx={200} ry={160} fill="rgba(255,140,40,0.35)" opacity={fire * (0.8 + 0.2 * Math.sin(t / 4))} />
          {/* stage */}
          <rect x={60} y={470} width={480} height={30} rx={4} fill="#ead7b4" stroke="#d9b36a" />
          {/* havan kund (stepped) */}
          {[[150, 450, 300, 20], [170, 430, 260, 20], [190, 410, 220, 20]].map(([x, y, w, h], i) => (
            <g key={i}>
              <rect x={x} y={y} width={w} height={h} fill={i % 2 ? "#b8542a" : "#c96a34"} stroke="#7a3014" strokeWidth={1.5} />
              {Array.from({ length: Math.floor(w / 30) }).map((_, k) => <line key={k} x1={x + 15 + k * 30} y1={y} x2={x + 15 + k * 30} y2={y + h} stroke="#7a3014" strokeWidth={1} opacity={0.5} />)}
            </g>
          ))}
          {/* flames */}
          <g opacity={fire}>
            {[[-60, 1.6], [60, 1.6], [-30, 2.2], [30, 2.2], [0, 3.0]].map(([dx, s], i) => <Flame key={i} x={300 + dx} y={412} s={s * fire} t={t} seed={i * 2} />)}
          </g>
          {Array.from({ length: 10 }).map((_, i) => {
            const k = ((t * 0.9 + i * 11) % 50) / 50;
            return <circle key={i} cx={260 + random(`sp${i}`) * 80 + Math.sin(k * 8 + i) * 12} cy={360 - k * 220} r={2.5} fill="#ffd36b" opacity={(1 - k) * fire} />;
          })}
          {/* lamp stands */}
          {[110, 490].map((x, i) => (
            <g key={x}>
              <path d={`M${x - 26},470 H${x + 26} L${x + 8},440 V320 H${x - 8} V440Z`} fill={`url(#${id}brassH)`} />
              <Diya id={id} x={x} y={318} s={1} t={t} seed={i + 6} lit={ease(t, 20, 30)} />
            </g>
          ))}
        </g>
      );
    }}
  </Art>
);

// ------------------------------------------------------------------ palaces (painted)
const domeP = (cx: number, by: number, r: number) =>
  `M${cx - r},${by} C${cx - r},${by - r * 1.15} ${cx - r * 0.25},${by - r * 1.3} ${cx},${by - r * 2.05} C${cx + r * 0.25},${by - r * 1.3} ${cx + r},${by - r * 1.15} ${cx + r},${by} Z`;
type PalaceStyle = { wall: string; dome: string; shade: string; win: string; winOp: (i: number) => number };
export const PaintedPalace: React.FC<{ x: number; by: number; s: number; st: PalaceStyle; lights?: boolean; t?: number }> = ({ x, by, s, st, lights, t = 0 }) => {
  const X = (v: number) => x + v * s;
  const Y = (v: number) => by - v * s;
  const box = (px: number, py: number, w: number, h: number, fill: string) => <rect x={X(px)} y={Y(py + h)} width={w * s} height={h * s} fill={fill} />;
  const towers: [number, number, number][] = [[30, 120, 26], [490, 120, 26], [110, 190, 22], [410, 190, 22]];
  return (
    <g>
      {box(-22, 0, 22, 230, st.wall)}
      {box(520, 0, 22, 230, st.wall)}
      <path d={domeP(X(-11), Y(230), 16 * s)} fill={st.dome} />
      <path d={domeP(X(531), Y(230), 16 * s)} fill={st.dome} />
      {box(0, 0, 520, 120, st.wall)}
      {box(0, 0, 520, 14, st.shade)}
      {box(60, 120, 400, 70, st.wall)}
      {box(150, 190, 220, 60, st.wall)}
      <path d={domeP(X(260), Y(250), 70 * s)} fill={st.dome} />
      <path d={domeP(X(260), Y(250), 70 * s)} fill="none" stroke={st.shade} strokeWidth={2} />
      <line x1={X(260)} y1={Y(394)} x2={X(260)} y2={Y(420)} stroke="#d9a441" strokeWidth={3 * s} />
      {towers.map(([px, py, r], i) => (
        <g key={i}>
          {box(px - r, py, r * 2, r * 0.9, st.wall)}
          <path d={domeP(X(px), Y(py + r * 0.9), r * s)} fill={st.dome} />
        </g>
      ))}
      {Array.from({ length: 11 }).map((_, i) => <rect key={`a${i}`} x={X(30 + i * 44)} y={Y(100)} width={16 * s} height={34 * s} rx={8 * s} fill={st.win} opacity={st.winOp(i)} />)}
      {Array.from({ length: 8 }).map((_, i) => <rect key={`b${i}`} x={X(88 + i * 46)} y={Y(170)} width={14 * s} height={28 * s} rx={7 * s} fill={st.win} opacity={st.winOp(i + 11)} />)}
      {Array.from({ length: 4 }).map((_, i) => <rect key={`c${i}`} x={X(180 + i * 46)} y={Y(236)} width={12 * s} height={24 * s} rx={6 * s} fill={st.win} opacity={st.winOp(i + 19)} />)}
      {lights && [[0, 120, 520, 120], [60, 190, 460, 190], [150, 250, 370, 250]].map(([a, ya, b, yb], k) => (
        <g key={`l${k}`}>
          {Array.from({ length: 18 }).map((_, i) => {
            const u = i / 17;
            const xx = X(a + (b - a) * u);
            const yy = Y(ya) + Math.sin(u * Math.PI) * 10 * s;
            return <circle key={i} cx={xx} cy={yy} r={3 * s} fill="#fff3c4" opacity={0.5 + 0.5 * Math.sin(t / 5 - i + k)} />;
          })}
        </g>
      ))}
    </g>
  );
};
export const LIT_PALACE: PalaceStyle = { wall: "#f3e2c6", dome: "#f8ead2", shade: "#d9bf96", win: "#ffc864", winOp: () => 0.95 };
export const WHITE_PALACE: PalaceStyle = { wall: "#fbf6ee", dome: "#ffffff", shade: "#d8d2c8", win: "#8fa6c4", winOp: () => 0.7 };
export const RED_FORT: PalaceStyle = { wall: "#c4643a", dome: "#e0a050", shade: "#8a3a1a", win: "#5a2210", winOp: () => 0.6 };

// ------------------------------------------------------------------ reception: lit palace on a lake at night
export const ReceptionPalace: React.FC<{ x: number; y: number; s?: number; at: number }> = (p) => (
  <Art {...p} w={680} h={520} shadow={false}>
    {(t) => {
      const lit = (i: number) => ease(t, 6 + (i % 7) * 3, 14 + (i % 7) * 3) * (0.75 + 0.25 * Math.sin(t / 8 + i));
      const st = { ...LIT_PALACE, winOp: lit };
      return (
        <g>
          <ellipse cx={340} cy={250} rx={330} ry={220} fill="rgba(255,200,120,0.18)" />
          <PaintedPalace x={70} by={380} s={1.04} st={st} lights t={t} />
          <rect x={0} y={380} width={680} height={140} fill="#0f1d47" opacity={0.85} />
          <g transform="translate(0 760) scale(1 -1)" opacity={0.3}><PaintedPalace x={70} by={380} s={1.04} st={st} /></g>
          {Array.from({ length: 14 }).map((_, i) => <rect key={i} x={((random(`rw${i}`) * 680 + t * 0.6) % 700) - 20} y={390 + i * 9} width={60 + random(`rl${i}`) * 90} height={2} fill="#ffe3b0" opacity={0.3} />)}
        </g>
      );
    }}
  </Art>
);

// ------------------------------------------------------------------ two-cities paintings
export const BhopalPainting: React.FC<{ w: number; h: number }> = ({ w, h }) => {
  const f = useCurrentFrame();
  const wy = h * 0.66;
  return (
    <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="bpsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6fa8d8" /><stop offset="0.6" stopColor="#c9e0f0" /><stop offset="1" stopColor="#fbe7cf" /></linearGradient>
        <linearGradient id="bplake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7fb0d4" /><stop offset="1" stopColor="#2f6a9a" /></linearGradient>
      </defs>
      <rect width={w} height={h} fill="url(#bpsky)" />
      {[[160, 180, 80], [620, 130, 60]].map(([x, y, r], i) => <g key={i} opacity={0.85}><ellipse cx={x + f * 0.2} cy={y} rx={r} ry={r * 0.35} fill="#fff" /><ellipse cx={x + 40 + f * 0.2} cy={y - 14} rx={r * 0.6} ry={r * 0.3} fill="#fff" /></g>)}
      <path d={`M0,${wy} L0,${wy - 70} Q200,${wy - 130} 380,${wy - 80} T${w},${wy - 90} V${wy}Z`} fill="#8fb48a" opacity={0.7} />
      <PaintedPalace x={w / 2 - 280} by={wy} s={1.08} st={WHITE_PALACE} />
      <rect x={0} y={wy} width={w} height={h - wy} fill="url(#bplake)" />
      <g transform={`translate(0 ${wy * 2}) scale(1 -1)`} opacity={0.25}><PaintedPalace x={w / 2 - 280} by={wy} s={1.08} st={WHITE_PALACE} /></g>
      {Array.from({ length: 20 }).map((_, i) => <rect key={i} x={((random(`bw${i}`) * w + f * 0.7) % (w + 100)) - 50} y={wy + 12 + i * 15} width={50 + random(`bl${i}`) * 120} height={2.5} fill="#e8f4ff" opacity={0.45} />)}
      <g transform={`translate(${200 + f * 0.5} ${wy + 150 + Math.sin(f / 18) * 4})`}>
        <path d="M-80,0 Q-90,-10 -100,-16 L-70,12 Q0,22 70,12 L100,-16 Q90,-10 80,0Z" fill="#7a3b1e" />
        <path d="M-40,0 V-40 Q0,-60 40,-40 V0" fill="#c0262d" stroke="#f2c14e" strokeWidth={2} />
      </g>
    </svg>
  );
};
export const PrayagrajPainting: React.FC<{ w: number; h: number }> = ({ w, h }) => {
  const f = useCurrentFrame();
  const wy = h * 0.68;
  const temple = (cx: number, by: number, s: number) => (
    <g>
      <path d={`M${cx - 70 * s},${by} V${by - 120 * s} Q${cx - 60 * s},${by - 260 * s} ${cx},${by - 320 * s} Q${cx + 60 * s},${by - 260 * s} ${cx + 70 * s},${by - 120 * s} V${by}Z`} fill="#d07a44" />
      {[0.25, 0.45, 0.65].map((k) => <path key={k} d={`M${cx - 66 * s},${by - 320 * s * k - 30 * s} Q${cx},${by - 320 * s * k - 50 * s} ${cx + 66 * s},${by - 320 * s * k - 30 * s}`} stroke="#9a4a20" strokeWidth={3} fill="none" />)}
      <line x1={cx} y1={by - 320 * s} x2={cx} y2={by - 380 * s} stroke="#7a3014" strokeWidth={3} />
      <path d={`M${cx},${by - 380 * s} L${cx + 50 * s + Math.sin(f / 8) * 5},${by - 368 * s} L${cx},${by - 350 * s}Z`} fill="#f08a1e" />
    </g>
  );
  return (
    <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="pgsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f2a65a" /><stop offset="0.55" stopColor="#f8d49a" /><stop offset="1" stopColor="#fdeccf" /></linearGradient>
        <linearGradient id="pgriv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8b07a" /><stop offset="1" stopColor="#6a7f9a" /></linearGradient>
      </defs>
      <rect width={w} height={h} fill="url(#pgsky)" />
      <circle cx={w * 0.72} cy={h * 0.3} r={60} fill="#fff3c4" opacity={0.9} />
      {/* fort walls with turrets */}
      <rect x={60} y={wy - 150} width={w - 120} height={150} fill="#c4643a" />
      {Array.from({ length: 14 }).map((_, i) => <rect key={i} x={60 + i * ((w - 120) / 14)} y={wy - 166} width={(w - 120) / 28} height={16} fill="#c4643a" />)}
      {[60, w / 2 - 40, w - 140].map((x, i) => (
        <g key={i}>
          <rect x={x} y={wy - 230} width={80} height={230} fill="#b85a30" />
          <path d={domeP(x + 40, wy - 230, 40)} fill="#e0a050" />
        </g>
      ))}
      {temple(w * 0.3, wy - 150, 0.75)}
      {temple(w * 0.72, wy - 150, 0.6)}
      {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={0} y={wy - 6 + i * 10} width={w} height={6} fill={i % 2 ? "#e8c8a0" : "#d8b088"} />)}
      <rect x={0} y={wy + 54} width={w} height={h - wy} fill="url(#pgriv)" />
      {Array.from({ length: 18 }).map((_, i) => <rect key={i} x={((random(`pw${i}`) * w + f * 0.6) % (w + 100)) - 50} y={wy + 70 + i * 14} width={50 + random(`pl${i}`) * 110} height={2.5} fill="#fff3dc" opacity={0.45} />)}
      {[0, 1].map((k) => (
        <g key={k} transform={`translate(${(k ? 600 : 260) - f * (k ? 0.35 : 0.5)} ${wy + 150 + k * 50 + Math.sin(f / 16 + k) * 4})`}>
          <path d="M-70,0 Q-80,-10 -90,-14 L-60,10 Q0,20 60,10 L90,-14 Q80,-10 70,0Z" fill="#5a3418" />
          <line x1={0} y1={0} x2={0} y2={-70} stroke="#5a3418" strokeWidth={3} />
          <path d="M0,-70 L40,-20 H0Z" fill="#fff3dc" />
        </g>
      ))}
    </svg>
  );
};

// ------------------------------------------------------------------ India 7–9 icons
export const DiyaIcon: React.FC<{ x: number; y: number; s?: number; at: number }> = (p) => (
  <Art {...p} w={240} h={200}>
    {(t, id) => <Diya id={id} x={120} y={170} s={2.4} t={t} seed={9} lit={ease(t, 10, 20)} />}
  </Art>
);
export const DholIcon: React.FC<{ x: number; y: number; s?: number; at: number }> = (p) => (
  <Art {...p} w={280} h={220}>
    {(t, id) => {
      const beat = Math.max(0, Math.sin(t / 5)) * 6;
      return (
        <g>
          <ellipse cx={140} cy={200} rx={110} ry={10} fill="rgba(60,30,10,0.2)" />
          <path d="M60,70 H220 Q236,130 220,190 H60 Q44,130 60,70Z" fill={`url(#${id}red)`} />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${60 + i * 26},74 L${73 + i * 26},186 L${86 + i * 26},74`} stroke="#f2c14e" strokeWidth={2.5} fill="none" />)}
          <ellipse cx={60} cy={130} rx={18} ry={60} fill="#f6e7c8" stroke={`url(#${id}brassH)`} strokeWidth={6} />
          <ellipse cx={220} cy={130} rx={18} ry={60} fill="#f6e7c8" stroke={`url(#${id}brassH)`} strokeWidth={6} />
          <path d="M60,74 H220 M60,186 H220" stroke={`url(#${id}brassH)`} strokeWidth={6} />
          <g transform={`rotate(${-20 - beat} 30 30)`}><line x1={30} y1={30} x2={70} y2={110} stroke="#7a4a24" strokeWidth={6} strokeLinecap="round" /></g>
          <g transform={`rotate(${20 + beat} 250 30)`}><path d="M250,30 Q236,80 214,110" stroke="#7a4a24" strokeWidth={4} fill="none" strokeLinecap="round" /></g>
        </g>
      );
    }}
  </Art>
);
export const Elephant: React.FC<{ x: number; y: number; s?: number; at: number }> = (p) => (
  <Art {...p} w={320} h={260}>
    {(t, id) => {
      const trunk = Math.sin(t / 14) * 8;
      return (
        <g>
          <ellipse cx={160} cy={248} rx={120} ry={9} fill="rgba(60,30,10,0.2)" />
          <path d="M90,170 L84,244 H108 L112,180Z M200,170 L206,244 H230 L224,176Z" fill="#8f8a92" />
          <ellipse cx={150} cy={140} rx={100} ry={66} fill="#a9a4ac" />
          <path d="M120,170 L116,248 H140 L144,180Z M180,170 L184,248 H208 L204,180Z" fill="#a9a4ac" />
          <path d="M52,130 Q36,150 40,176" stroke="#8f8a92" strokeWidth={6} fill="none" strokeLinecap="round" />
          <circle cx={238} cy={112} r={48} fill="#a9a4ac" />
          <path d="M214,84 C190,90 186,150 214,156 C230,140 232,100 214,84Z" fill="#9a95a0" stroke="#86818c" />
          <path transform={`rotate(${trunk} 270 130)`} d="M266,120 C292,140 292,190 278,226 C274,234 262,232 264,222 C274,190 270,160 252,144Z" fill="#a9a4ac" />
          <path d="M262,150 Q286,156 296,146" stroke="#fffaf0" strokeWidth={6} strokeLinecap="round" fill="none" />
          <circle cx={252} cy={102} r={4} fill="#2a2a2a" />
          {/* headpiece + caparison */}
          <path d="M228,70 Q252,62 274,82 L262,112 Q246,96 232,98Z" fill={`url(#${id}red)`} stroke="#f2c14e" strokeWidth={2} />
          <path d="M90,90 Q150,66 210,90 L200,170 Q150,186 100,170Z" fill={`url(#${id}red)`} stroke="#f2c14e" strokeWidth={3} />
          <path d="M104,104 Q150,86 196,104 L190,160 Q150,172 110,160Z" fill="none" stroke="#f2c14e" strokeWidth={1.4} strokeDasharray="5 4" />
          {Array.from({ length: 8 }).map((_, i) => <circle key={i} cx={106 + i * 13} cy={172 + Math.sin(i) * 2} r={3.5} fill="#f2c14e" />)}
          <circle cx={150} cy={130} r={14} fill="none" stroke="#f2c14e" strokeWidth={2.5} />
        </g>
      );
    }}
  </Art>
);
