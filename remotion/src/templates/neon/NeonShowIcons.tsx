// Show "elements" for the Name-the-show reel: the props fans associate with each show, drawn as neon line
// art in code (not stills, logos or character art). They stroke-draw in one by one (E2) as hints while the
// viewer thinks, then float gently. Every icon lives in a 200 x 200 box.
import React from "react";
import { interpolate } from "remotion";
import { clamp, mix, SANS } from "./NeonBrand";

export type ShowIconSet = "got" | "friends" | "bb" | "bbt" | "office";

const GOLD = "#FFD34D";
const JELLO = "#FFD23F";
const CRYSTAL = "#8FE3FF";
const PURPLE = "#9B4DFF";
const ORANGE = "#FF9A3D";

type Icon = { label: string; color?: string; body: (c: string) => React.ReactNode };

const snowflake = (c: string) => {
  const arms: React.ReactNode[] = [];
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3;
    const x = 100 + 72 * Math.cos(a);
    const y = 100 + 72 * Math.sin(a);
    const bx = 100 + 44 * Math.cos(a);
    const by = 100 + 44 * Math.sin(a);
    const l = (s: number) => [bx + 22 * Math.cos(a + s), by + 22 * Math.sin(a + s)];
    const [lx, ly] = l(0.7);
    const [rx, ry] = l(-0.7);
    arms.push(<path key={k} pathLength={1} d={`M100 100 L${x} ${y} M${bx} ${by} L${lx} ${ly} M${bx} ${by} L${rx} ${ry}`} stroke={c} />);
  }
  return arms;
};

const ICONS: Record<ShowIconSet, Icon[]> = {
  got: [
    {
      label: "crown",
      color: GOLD,
      body: (c) => (
        <>
          <path pathLength={1} d="M35 140 L45 72 L78 108 L100 52 L122 108 L155 72 L165 140 Z" stroke={c} />
          <path pathLength={1} d="M35 156 H165" stroke={c} />
          <circle pathLength={1} cx={45} cy={64} r={7} stroke={c} />
          <circle pathLength={1} cx={100} cy={44} r={7} stroke={c} />
          <circle pathLength={1} cx={155} cy={64} r={7} stroke={c} />
        </>
      ),
    },
    {
      label: "swords",
      body: (c) => (
        <>
          <path pathLength={1} d="M64 136 L156 44 L160 40 M50 122 L78 150 M64 136 L44 156" stroke={c} />
          <circle pathLength={1} cx={40} cy={160} r={6} stroke={c} />
          <path pathLength={1} d="M136 136 L44 44 L40 40 M150 122 L122 150 M136 136 L156 156" stroke={c} />
          <circle pathLength={1} cx={160} cy={160} r={6} stroke={c} />
        </>
      ),
    },
    {
      label: "shield",
      body: (c) => (
        <>
          <path pathLength={1} d="M100 28 L160 50 V100 Q160 150 100 178 Q40 150 40 100 V50 Z" stroke={c} />
          <path pathLength={1} d="M100 28 V178 M40 92 H160" stroke={c} />
        </>
      ),
    },
    { label: "winter", body: (c) => snowflake(c) },
  ],
  friends: [
    {
      label: "coffee",
      body: (c) => (
        <>
          <path pathLength={1} d="M50 82 H140 L130 160 Q128 170 118 170 H72 Q62 170 60 160 Z" stroke={c} />
          <path pathLength={1} d="M138 96 Q170 96 168 120 Q166 144 133 142" stroke={c} />
          <path pathLength={1} d="M32 180 H158" stroke={c} />
          <path pathLength={1} d="M80 68 q-10 -15 0 -30 q10 -15 0 -30 M110 68 q-10 -15 0 -30 q10 -15 0 -30" stroke={c} />
        </>
      ),
    },
    {
      label: "door",
      color: PURPLE,
      body: (c) => (
        <>
          <rect pathLength={1} x={52} y={22} width={96} height={170} rx={4} stroke={c} fill={`${c}26`} />
          <ellipse pathLength={1} cx={100} cy={72} rx={20} ry={26} stroke={GOLD} />
          <ellipse pathLength={1} cx={100} cy={72} rx={31} ry={37} stroke={GOLD} strokeWidth={4} />
          <circle pathLength={1} cx={138} cy={112} r={6} stroke={GOLD} />
        </>
      ),
    },
    {
      label: "umbrella",
      body: (c) => (
        <>
          <path pathLength={1} d="M28 100 Q100 18 172 100" stroke={c} />
          <path pathLength={1} d="M28 100 Q46 86 64 100 Q82 86 100 100 Q118 86 136 100 Q154 86 172 100" stroke={c} />
          <path pathLength={1} d="M100 40 V164 Q100 182 85 182 Q70 182 70 168" stroke={c} />
        </>
      ),
    },
    {
      label: "couch",
      color: ORANGE,
      body: (c) => (
        <>
          <rect pathLength={1} x={32} y={70} width={136} height={56} rx={18} stroke={c} />
          <rect pathLength={1} x={42} y={116} width={116} height={36} rx={10} stroke={c} />
          <rect pathLength={1} x={18} y={96} width={30} height={64} rx={12} stroke={c} />
          <rect pathLength={1} x={152} y={96} width={30} height={64} rx={12} stroke={c} />
          <path pathLength={1} d="M40 160 V176 M160 160 V176" stroke={c} />
        </>
      ),
    },
  ],
  bb: [
    {
      label: "RV",
      body: (c) => (
        <>
          <path pathLength={1} d="M22 70 H150 L178 106 V150 H22 Z" stroke={c} />
          <rect pathLength={1} x={36} y={84} width={36} height={26} stroke={c} />
          <rect pathLength={1} x={84} y={84} width={36} height={26} stroke={c} />
          <path pathLength={1} d="M132 84 H150 L166 106 H132 Z" stroke={c} />
          <rect pathLength={1} x={100} y={116} width={22} height={34} stroke={c} />
          <circle pathLength={1} cx={58} cy={154} r={15} stroke={c} />
          <circle pathLength={1} cx={146} cy={154} r={15} stroke={c} />
        </>
      ),
    },
    {
      label: "gas mask",
      body: (c) => (
        <>
          <path pathLength={1} d="M60 46 Q100 18 140 46 Q162 98 132 150 Q100 176 68 150 Q38 98 60 46 Z" stroke={c} />
          <ellipse pathLength={1} cx={80} cy={80} rx={15} ry={11} stroke={c} />
          <ellipse pathLength={1} cx={120} cy={80} rx={15} ry={11} stroke={c} />
          <circle pathLength={1} cx={100} cy={134} r={18} stroke={c} />
          <circle pathLength={1} cx={60} cy={128} r={13} stroke={c} />
          <circle pathLength={1} cx={140} cy={128} r={13} stroke={c} />
        </>
      ),
    },
    {
      label: "hat + glasses",
      body: (c) => (
        <>
          <ellipse pathLength={1} cx={100} cy={96} rx={76} ry={14} stroke={c} />
          <path pathLength={1} d="M58 92 Q60 54 100 50 Q140 54 142 92" stroke={c} />
          <path pathLength={1} d="M60 82 Q100 92 140 82" stroke={c} />
          <rect pathLength={1} x={54} y={126} width={38} height={26} rx={6} stroke={c} />
          <rect pathLength={1} x={108} y={126} width={38} height={26} rx={6} stroke={c} />
          <path pathLength={1} d="M92 136 Q100 130 108 136" stroke={c} />
        </>
      ),
    },
    {
      label: "crystals",
      color: CRYSTAL,
      body: (c) => (
        <>
          <path pathLength={1} d="M58 162 L74 98 L96 90 L106 140 Z" stroke={c} fill={`${c}33`} />
          <path pathLength={1} d="M98 168 L114 76 L142 66 L152 130 Z" stroke={c} fill={`${c}33`} />
          <path pathLength={1} d="M40 168 L52 130 L68 128 L76 164 Z" stroke={c} fill={`${c}33`} />
          <path pathLength={1} d="M30 172 H170" stroke={c} />
        </>
      ),
    },
  ],
  bbt: [
    {
      label: "atom",
      body: (c) => (
        <>
          <ellipse pathLength={1} cx={100} cy={100} rx={80} ry={28} stroke={c} />
          <ellipse pathLength={1} cx={100} cy={100} rx={80} ry={28} stroke={c} transform="rotate(60 100 100)" />
          <ellipse pathLength={1} cx={100} cy={100} rx={80} ry={28} stroke={c} transform="rotate(120 100 100)" />
          <circle pathLength={1} cx={100} cy={100} r={12} stroke={c} fill={`${c}55`} />
        </>
      ),
    },
    {
      label: "whiteboard",
      body: (c) => (
        <>
          <rect pathLength={1} x={18} y={40} width={164} height={108} rx={6} stroke={c} />
          <path pathLength={1} d="M50 148 L38 186 M150 148 L162 186" stroke={c} />
          <text x={100} y={84} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={26} fill={c} stroke="none">
            E = mc²
          </text>
          <text x={100} y={124} textAnchor="middle" fontFamily={SANS} fontWeight={600} fontSize={20} fill={c} stroke="none">
            ΔxΔp ≥ ħ/2
          </text>
        </>
      ),
    },
    {
      label: "comic",
      body: (c) => (
        <>
          <rect pathLength={1} x={46} y={26} width={108} height={150} rx={4} stroke={c} />
          <path pathLength={1} d="M46 70 H154 M100 70 V176" stroke={c} />
          <path pathLength={1} d="M70 40 L82 56 L96 38 L104 58 L120 40" stroke={c} />
          <text x={100} y={62} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={14} fill={c} stroke="none">
            POW!
          </text>
        </>
      ),
    },
  ],
  office: [
    {
      label: "stapler in jello",
      color: JELLO,
      body: (c) => (
        <>
          <path pathLength={1} d="M38 80 L162 80 L172 162 L28 162 Z" stroke={c} fill={`${c}2e`} />
          <path pathLength={1} d="M56 126 L140 110 L150 118 L62 136 Z" stroke="#e8e8f0" />
          <path pathLength={1} d="M54 142 H152" stroke="#e8e8f0" />
        </>
      ),
    },
    {
      label: "mug",
      body: (c) => (
        <>
          <rect pathLength={1} x={46} y={50} width={96} height={118} rx={12} stroke={c} />
          <path pathLength={1} d="M142 78 Q176 78 174 108 Q172 138 142 136" stroke={c} />
          <text x={94} y={96} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={17} fill={c} stroke="none">
            WORLD'S
          </text>
          <text x={94} y={118} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={17} fill={c} stroke="none">
            BEST
          </text>
          <text x={94} y={140} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={17} fill={c} stroke="none">
            BOSS
          </text>
        </>
      ),
    },
    {
      label: "trophy",
      color: GOLD,
      body: (c) => (
        <>
          <path pathLength={1} d="M64 36 H136 V68 Q136 110 100 116 Q64 110 64 68 Z" stroke={c} />
          <path pathLength={1} d="M64 52 Q38 52 42 74 Q46 94 68 92 M136 52 Q162 52 158 74 Q154 94 132 92" stroke={c} />
          <path pathLength={1} d="M100 116 V146" stroke={c} />
          <rect pathLength={1} x={68} y={146} width={64} height={22} rx={3} stroke={c} />
        </>
      ),
    },
    {
      label: "paper",
      body: (c) => (
        <>
          <rect pathLength={1} x={40} y={148} width={120} height={16} stroke={c} />
          <rect pathLength={1} x={44} y={130} width={120} height={16} stroke={c} />
          <rect pathLength={1} x={38} y={112} width={120} height={16} stroke={c} />
          <path pathLength={1} d="M60 96 L150 70 L162 100 L72 126 Z" stroke={c} />
        </>
      ),
    },
  ],
};

// Text-only extras that read like the show (a running joke or game), shown as a neon strip.
const STRIPS: Partial<Record<ShowIconSet, string>> = {
  bbt: "ROCK · PAPER · SCISSORS · LIZARD · SPOCK",
};

export const ShowElements: React.FC<{ set: ShowIconSet; f: number; start: number; color: string; size?: number }> = ({ set, f, start, color, size = 210 }) => {
  const icons = ICONS[set];
  const strip = STRIPS[set];
  const stripIn = interpolate(f, [start + icons.length * 9 + 6, start + icons.length * 9 + 20], [0, 1], clamp);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
      <div style={{ display: "flex", justifyContent: "center", gap: 18 }}>
        {icons.map((ic, i) => {
          const t0 = start + i * 9;
          const d = interpolate(f, [t0, t0 + 22], [0, 1], clamp);
          if (d <= 0) return <div key={i} style={{ width: size, height: size }} />;
          const c = mix("#ffffff", ic.color ?? color, 0.6);
          const g = ic.color ?? color;
          const fy = Math.sin((f + i * 23) / 24) * 6;
          return (
            <div key={i} style={{ width: size, height: size, transform: `translateY(${fy}px)`, filter: `drop-shadow(0 0 4px ${g}) drop-shadow(0 0 14px ${g}) drop-shadow(0 0 30px ${g}88)` }}>
              <svg width={size} height={size} viewBox="0 0 200 200" style={{ overflow: "visible" }}>
                <g fill="none" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" style={{ strokeDasharray: 1, strokeDashoffset: 1 - d }} opacity={0.35 + 0.65 * d}>
                  {ic.body(c)}
                </g>
              </svg>
            </div>
          );
        })}
      </div>
      {strip ? (
        <div style={{ opacity: stripIn, transform: `translateY(${(1 - stripIn) * 20}px)`, fontFamily: SANS, fontWeight: 800, fontSize: 34, letterSpacing: 4, color: mix("#ffffff", color, 0.6), textShadow: `0 0 10px ${color}, 0 0 26px ${color}`, padding: "12px 28px", borderRadius: 999, border: `2px solid ${color}88`, background: "rgba(0,0,0,0.4)" }}>
          {strip}
        </div>
      ) : null}
    </div>
  );
};

// ---------- named icon library (for posts and stories) ----------

const EXTRA: Record<string, Icon> = {
  dragon: {
    label: "dragon",
    body: (c) => (
      <>
        {/* a flying dragon: spread bat wings, long neck and tail */}
        <path pathLength={1} d="M100 92 L58 34 L60 70 L30 58 L46 92 L18 96 L62 116 Z" stroke={c} />
        <path pathLength={1} d="M100 92 L142 34 L140 70 L170 58 L154 92 L182 96 L138 116 Z" stroke={c} />
        <path pathLength={1} d="M100 70 Q108 92 100 116 Q90 140 104 160 Q118 178 146 170 L156 162" stroke={c} />
        <path pathLength={1} d="M100 70 L94 50 L100 40 L106 50 Z M94 50 L86 40 M106 50 L114 40" stroke={c} />
      </>
    ),
  },
  flask: {
    label: "flask",
    body: (c) => (
      <>
        <path pathLength={1} d="M78 34 H122 M88 34 V86 L44 164 Q40 174 52 174 H148 Q160 174 156 164 L112 86 V34" stroke={c} />
        <path pathLength={1} d="M62 134 H138" stroke={c} />
        <circle pathLength={1} cx={90} cy={150} r={6} stroke={c} />
        <circle pathLength={1} cx={112} cy={156} r={4} stroke={c} />
      </>
    ),
  },
  bicycle: {
    label: "bicycle",
    body: (c) => (
      <>
        <circle pathLength={1} cx={52} cy={136} r={34} stroke={c} />
        <circle pathLength={1} cx={148} cy={136} r={34} stroke={c} />
        <path pathLength={1} d="M52 136 L84 86 H132 L148 136 M84 86 L100 136 L132 86 M100 136 H52" stroke={c} />
        <path pathLength={1} d="M132 86 L126 66 H144 M76 76 H96" stroke={c} />
      </>
    ),
  },
  flashlight: {
    label: "flashlight",
    color: "#FFE9A8",
    body: (c) => (
      <>
        <path pathLength={1} d="M48 150 L106 92 L128 114 L70 172 Z" stroke={c} />
        <path pathLength={1} d="M106 92 L128 70 L152 94 L128 114" stroke={c} />
        <path pathLength={1} d="M146 62 L182 26 M158 78 L194 58 M136 52 L154 16" stroke={c} />
      </>
    ),
  },
  waffle: {
    label: "waffle",
    color: "#FFC46B",
    body: (c) => (
      <>
        <rect pathLength={1} x={42} y={50} width={116} height={116} rx={24} stroke={c} />
        <path pathLength={1} d="M71 50 V166 M100 50 V166 M129 50 V166 M42 79 H158 M42 108 H158 M42 137 H158" stroke={c} />
        <path pathLength={1} d="M120 50 Q124 30 140 34 Q150 40 144 56" stroke={c} />
      </>
    ),
  },
  jumpsuit: {
    label: "jumpsuit",
    color: "#FF4A3D",
    body: (c) => (
      <>
        <path pathLength={1} d="M70 42 Q100 32 130 42 L150 62 L162 112 L146 118 L138 82 V172 H108 L100 122 L92 172 H62 V82 L54 118 L38 112 L50 62 Z" stroke={c} />
        <path pathLength={1} d="M100 42 V122 M62 106 H138 M80 42 Q100 16 120 42" stroke={c} />
      </>
    ),
  },
  mask: {
    label: "mask",
    color: "#F3EEE6",
    body: (c) => (
      <>
        <path pathLength={1} d="M100 24 Q150 30 154 94 Q152 160 100 178 Q48 160 46 94 Q50 30 100 24 Z" stroke={c} />
        <ellipse pathLength={1} cx={78} cy={88} rx={12} ry={8} stroke={c} />
        <ellipse pathLength={1} cx={122} cy={88} rx={12} ry={8} stroke={c} />
        <path pathLength={1} d="M62 72 Q78 62 92 72 M108 72 Q122 62 138 72 M100 96 L94 126 H106" stroke={c} />
        <path pathLength={1} d="M100 140 Q80 130 62 138 Q50 142 48 124 Q52 148 70 148 Q88 148 100 142 Q112 148 130 148 Q148 148 152 124 Q150 142 138 138 Q120 130 100 140 Z" stroke={c} />
      </>
    ),
  },
  goldbars: {
    label: "gold bars",
    color: GOLD,
    body: (c) => (
      <>
        <path pathLength={1} d="M30 158 L46 128 H92 L106 158 Z M94 158 L110 128 H156 L170 158 Z M62 128 L78 98 H124 L138 128 Z" stroke={c} fill={`${c}22`} />
      </>
    ),
  },
};

EXTRA.cooker = {
  label: "cooker",
  body: (c) => (
    <>
      {/* pressure cooker: body, lid, long handle, whistle */}
      <path pathLength={1} d="M44 98 H156 V150 Q156 176 128 176 H72 Q44 176 44 150 Z" stroke={c} />
      <path pathLength={1} d="M38 98 Q100 70 162 98" stroke={c} />
      <path pathLength={1} d="M150 88 L196 74 L198 86 L154 100" stroke={c} />
      <path pathLength={1} d="M92 78 V62 H108 V78 M100 62 V50" stroke={c} />
      <path pathLength={1} d="M100 50 q-10 -14 0 -26 q10 -12 0 -24" stroke={c} />
    </>
  ),
};
EXTRA.crownSmall = { label: "crownSmall", color: "#FFD34D", body: (c) => ICONS.got[0].body(c) };

// desi TV doodles (Reel 5 / C5)
EXTRA.chakra = {
  label: "chakra",
  color: "#FFD34D",
  body: (c) => {
    const spokes: React.ReactNode[] = [];
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6;
      spokes.push(<path key={k} pathLength={1} d={`M${100 + 22 * Math.cos(a)} ${100 + 22 * Math.sin(a)} L${100 + 66 * Math.cos(a)} ${100 + 66 * Math.sin(a)}`} stroke={c} />);
      const b = a + Math.PI / 12;
      spokes.push(<path key={`t${k}`} pathLength={1} d={`M${100 + 74 * Math.cos(a)} ${100 + 74 * Math.sin(a)} L${100 + 92 * Math.cos(b)} ${100 + 92 * Math.sin(b)} L${100 + 74 * Math.cos(a + Math.PI / 6)} ${100 + 74 * Math.sin(a + Math.PI / 6)}`} stroke={c} />);
    }
    return (
      <>
        <circle pathLength={1} cx={100} cy={100} r={74} stroke={c} />
        <circle pathLength={1} cx={100} cy={100} r={22} stroke={c} />
        {spokes}
      </>
    );
  },
};
EXTRA.crackedDoor = {
  label: "cracked door",
  body: (c) => (
    <>
      <rect pathLength={1} x={46} y={18} width={108} height={172} rx={4} stroke={c} />
      <rect pathLength={1} x={60} y={34} width={80} height={60} stroke={c} />
      <rect pathLength={1} x={60} y={108} width={80} height={66} stroke={c} />
      <circle pathLength={1} cx={140} cy={104} r={6} stroke={c} />
      <path pathLength={1} d="M100 70 L86 92 L108 106 L90 132 L104 146 L94 170 M108 106 L128 116 M86 92 L66 86" stroke="#FF6A3D" />
    </>
  ),
};
EXTRA.waterTank = {
  label: "water tank",
  body: (c) => (
    <>
      <path pathLength={1} d="M58 40 Q100 22 142 40 V92 Q100 110 58 92 Z" stroke={c} />
      <path pathLength={1} d="M58 40 Q100 58 142 40" stroke={c} />
      <path pathLength={1} d="M66 96 L52 188 M134 96 L148 188 M86 102 L82 188 M114 102 L118 188 M60 140 H140 M56 168 H144" stroke={c} />
    </>
  ),
};
EXTRA.villageBoard = {
  label: "village board",
  color: "#FFD34D",
  body: (c) => (
    <>
      <rect pathLength={1} x={28} y={50} width={144} height={74} rx={6} stroke={c} />
      <path pathLength={1} d="M48 76 H152 M48 98 H128 M60 124 V188 M140 124 V188" stroke={c} />
    </>
  ),
};
EXTRA.roundGlasses = {
  label: "round glasses",
  body: (c) => (
    <>
      <circle pathLength={1} cx={62} cy={104} r={34} stroke={c} />
      <circle pathLength={1} cx={138} cy={104} r={34} stroke={c} />
      <path pathLength={1} d="M96 100 Q100 90 104 100 M28 98 L10 86 M172 98 L190 86" stroke={c} />
    </>
  ),
};
EXTRA.societyGate = {
  label: "society gate",
  color: "#FF9A3D",
  body: (c) => (
    <>
      <path pathLength={1} d="M24 190 V70 H48 V190 M152 190 V70 H176 V190" stroke={c} />
      <path pathLength={1} d="M36 70 Q100 8 164 70" stroke={c} />
      <rect pathLength={1} x={56} y={44} width={88} height={30} rx={4} stroke={c} />
      <path pathLength={1} d="M48 120 H152 M48 150 H152 M70 120 V190 M100 120 V190 M130 120 V190" stroke={c} />
    </>
  ),
};

EXTRA.eye = {
  label: "eye",
  body: (c) => (
    <>
      <path pathLength={1} d="M12 100 Q100 20 188 100 Q100 180 12 100 Z" stroke={c} />
      <circle pathLength={1} cx={100} cy={100} r={40} stroke={c} />
      <circle pathLength={1} cx={100} cy={100} r={16} stroke={c} fill={`${c}55`} />
      <path pathLength={1} d="M40 52 L28 30 M70 36 L64 12 M100 32 V8 M130 36 L136 12 M160 52 L172 30" stroke={c} />
    </>
  ),
};

const byName = (name: string): Icon | undefined => {
  if (EXTRA[name]) return EXTRA[name];
  for (const set of Object.values(ICONS)) for (const ic of set) if (ic.label === name) return ic;
  return undefined;
};

// One named icon, fully drawn (draw/on let a video version animate it).
export const NamedIcon: React.FC<{ name: string; size: number; color: string; draw?: number; on?: number; crisp?: boolean }> = ({ name, size, color, draw = 1, on = 1, crisp }) => {
  const ic = byName(name);
  if (!ic) return null;
  const g = ic.color ?? color;
  const c = mix("#ffffff", g, 0.6);
  return (
    <div style={{ width: size, height: size, opacity: 0.3 + 0.7 * on, filter: on > 0.05 ? (crisp ? `drop-shadow(0 0 2px ${g}) drop-shadow(0 0 6px ${g}aa)` : `drop-shadow(0 0 4px ${g}) drop-shadow(0 0 14px ${g}) drop-shadow(0 0 30px ${g}88)`) : "none" }}>
      <svg width={size} height={size} viewBox="0 0 200 200" style={{ overflow: "visible" }}>
        <g fill="none" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" style={{ strokeDasharray: 1, strokeDashoffset: 1 - draw }}>
          {ic.body(c)}
        </g>
      </svg>
    </div>
  );
};

// C5 Pictionary Vol. 2 doodles (Mahabharat, Ramayan, Byomkesh Bakshi, Kota Factory, Sarabhai vs Sarabhai)
EXTRA.chariotWheel = {
  label: "chariotWheel",
  color: "#FFD34D",
  body: (c) => {
    const s: React.ReactNode[] = [];
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      s.push(<path key={k} pathLength={1} d={`M${100 + 16 * Math.cos(a)} ${100 + 16 * Math.sin(a)} L${100 + 70 * Math.cos(a)} ${100 + 70 * Math.sin(a)}`} stroke={c} />);
    }
    return (
      <>
        <circle pathLength={1} cx={100} cy={100} r={84} stroke={c} />
        <circle pathLength={1} cx={100} cy={100} r={70} stroke={c} />
        <circle pathLength={1} cx={100} cy={100} r={16} stroke={c} />
        {s}
      </>
    );
  },
};
EXTRA.conch = {
  label: "conch",
  color: "#FFF3D6",
  body: (c) => (
    <>
      <path pathLength={1} d="M58 150 C34 118 44 62 98 48 C150 36 176 86 156 120 C140 146 104 152 88 136 C72 120 82 94 102 94 C118 94 124 110 112 120" stroke={c} />
      <path pathLength={1} d="M58 150 L36 176 L80 160 Z" stroke={c} />
      <path pathLength={1} d="M98 48 L92 30 M126 46 L130 28 M150 64 L166 52" stroke={c} />
    </>
  ),
};
EXTRA.bowArrow = {
  label: "bowArrow",
  color: "#FF9F2E",
  body: (c) => (
    <>
      <path pathLength={1} d="M64 16 Q160 100 64 184" stroke={c} />
      <path pathLength={1} d="M64 16 L64 184" stroke={c} />
      <path pathLength={1} d="M24 100 L182 100 M164 86 L184 100 L164 114 M24 100 L10 86 M24 100 L10 114 M36 100 L22 86 M36 100 L22 114" stroke={c} />
    </>
  ),
};
EXTRA.magnifier = {
  label: "magnifier",
  color: "#2EC5FF",
  body: (c) => (
    <>
      <circle pathLength={1} cx={84} cy={84} r={54} stroke={c} />
      <path pathLength={1} d="M58 66 Q66 52 82 48" stroke={c} />
      <path pathLength={1} d="M124 124 L178 178" stroke={c} strokeWidth={12} />
    </>
  ),
};
EXTRA.umbrella = {
  label: "umbrella",
  color: "#7CFF4F",
  body: (c) => (
    <>
      <path pathLength={1} d="M16 100 Q100 6 184 100 Q163 84 142 100 Q121 84 100 100 Q79 84 58 100 Q37 84 16 100 Z" stroke={c} />
      <path pathLength={1} d="M100 26 L100 168 Q100 188 80 188 Q62 188 62 170" stroke={c} />
    </>
  ),
};
EXTRA.studyDesk = {
  label: "studyDesk",
  color: "#FFF3D6",
  body: (c) => (
    <>
      <path pathLength={1} d="M10 150 L190 150 M28 150 L28 194 M172 150 L172 194" stroke={c} />
      <path pathLength={1} d="M30 150 L30 128 L104 128 L104 150 M36 128 L36 110 L98 110 L98 128 M42 110 L42 94 L92 94 L92 110" stroke={c} />
      <path pathLength={1} d="M130 150 L176 150 M152 150 L136 104 L168 64" stroke={c} />
      <path pathLength={1} d="M156 50 L196 70 L178 96 Z" stroke={c} />
      <path pathLength={1} d="M176 104 L168 126 M190 100 L192 124" stroke={c} />
    </>
  ),
};
EXTRA.fancySofa = {
  label: "fancySofa",
  color: "#FF2E88",
  body: (c) => (
    <>
      <path pathLength={1} d="M40 96 L40 62 Q100 36 160 62 L160 96" stroke={c} />
      <path pathLength={1} d="M24 104 Q24 88 40 88 Q54 88 54 104 L54 130 L146 130 L146 104 Q146 88 160 88 Q176 88 176 104 L176 156 L24 156 Z" stroke={c} />
      <path pathLength={1} d="M40 156 Q36 172 28 176 M160 156 Q164 172 172 176 M70 54 Q78 66 70 76 M130 54 Q122 66 130 76" stroke={c} />
    </>
  ),
};
EXTRA.teacupPinky = {
  label: "teacupPinky",
  color: "#FFD34D",
  body: (c) => (
    <>
      <path pathLength={1} d="M46 96 L134 96 Q134 150 90 154 Q46 150 46 96 Z" stroke={c} />
      <path pathLength={1} d="M134 106 Q160 104 156 124 Q152 138 130 134" stroke={c} />
      <path pathLength={1} d="M26 164 Q90 180 154 164" stroke={c} />
      <path pathLength={1} d="M150 118 Q172 108 180 82 M164 112 Q186 96 192 64" stroke={c} />
      <path pathLength={1} d="M76 82 Q70 70 78 60 M100 82 Q94 70 102 60" stroke={c} />
    </>
  ),
};
