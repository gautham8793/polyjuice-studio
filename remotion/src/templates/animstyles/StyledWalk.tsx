// StyledWalk: a code-drawn stand-in for the owner's AI clips. The same office worker (chestnut
// ponytail, pale-sky-blue blouse, charcoal pencil skirt, burgundy heels, white paper stack) walks in
// strict side view, centred full body (head at 22% Y, soles at 80% Y), while the camera trucks right
// and one of 10 worlds scrolls past in parallax. Each look sets palette, frame rate (stop-motion on
// twos, crayon boil…), filters and its world, following the style's prompt in styles.json.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

export type StyleId =
  | "claymation" | "pixar-3d" | "crayon" | "needle-felt" | "cinematic-3d"
  | "neon-lines" | "tin-toy" | "sand" | "rubber-hose" | "fairytale-anime";

type Look = {
  skin: string; skinShade: string; hair: string; blouse: string; blouseShade: string; skirt: string;
  legs: string; shoe: string; paper: string; paperLine: string; eye: string; lip: string;
  outline: string; ow: number; // outline colour / width (0 = none)
  charStep: number; worldStep: number; // frames per drawn frame (2 = 12 fps on twos)
  neon?: boolean; noodle?: boolean; bigEyes?: boolean; pieEyes?: boolean; key?: boolean; silhouette?: boolean;
  filter?: string; // filter id for the character
};

const L: Record<StyleId, Look> = {
  claymation: { skin: "#f2c4a4", skinShade: "#dda283", hair: "#5a3220", blouse: "#a9d2ee", blouseShade: "#8ab8d8", skirt: "#4a4c52", legs: "#e9c3a3", shoe: "#6e1f2e", paper: "#fbfbf7", paperLine: "#d9d9d2", eye: "#3a2418", lip: "#c9727e", outline: "#000", ow: 0, charStep: 2, worldStep: 2, filter: "clay" },
  "pixar-3d": { skin: "#f6cdb0", skinShade: "#e0a688", hair: "#6a3a22", blouse: "#b5dcf6", blouseShade: "#7fb0d6", skirt: "#3d4049", legs: "#f0c6a8", shoe: "#7a2334", paper: "#ffffff", paperLine: "#dfe6ee", eye: "#2c1a12", lip: "#d4707c", outline: "#000", ow: 0, charStep: 1, worldStep: 1, bigEyes: true, filter: "puffy" },
  crayon: { skin: "#ffc48f", skinShade: "#ffc48f", hair: "#8a4b1d", blouse: "#4aa3ff", blouseShade: "#4aa3ff", skirt: "#59595f", legs: "#ffc48f", shoe: "#c4243a", paper: "#ffffff", paperLine: "#9aa0a6", eye: "#111", lip: "#e3263f", outline: "#2a2a2a", ow: 5, charStep: 3, worldStep: 3, filter: "boil" },
  "needle-felt": { skin: "#f0c8aa", skinShade: "#d9a989", hair: "#6b3b22", blouse: "#9fc6e4", blouseShade: "#7fa8c8", skirt: "#4b4d55", legs: "#e8c0a2", shoe: "#702438", paper: "#f6f3ea", paperLine: "#dcd6c6", eye: "#1d1410", lip: "#c9727e", outline: "#000", ow: 0, charStep: 2, worldStep: 2, filter: "felt" },
  "cinematic-3d": { skin: "#e8b796", skinShade: "#b98266", hair: "#4a2716", blouse: "#bcd9ee", blouseShade: "#7f9fb8", skirt: "#36383e", legs: "#d9a585", shoe: "#5c1626", paper: "#ffffff", paperLine: "#d5d9de", eye: "#2a1a12", lip: "#b8616c", outline: "#000", ow: 0, charStep: 1, worldStep: 1, filter: "puffy" },
  "neon-lines": { skin: "#00e5ff", skinShade: "#00e5ff", hair: "#ff2e93", blouse: "#a259ff", blouseShade: "#a259ff", skirt: "#00e5ff", legs: "#00e5ff", shoe: "#ff2e93", paper: "#b6ff3b", paperLine: "#b6ff3b", eye: "#00e5ff", lip: "#ff2e93", outline: "#000", ow: 0, charStep: 1, worldStep: 1, neon: true, filter: "glow" },
  "tin-toy": { skin: "#f7d2b2", skinShade: "#e0ab86", hair: "#6a2f17", blouse: "#9ccdf0", blouseShade: "#6ea6d0", skirt: "#3f424b", legs: "#f0c9a8", shoe: "#8a1f2f", paper: "#fffdf4", paperLine: "#d23b3b", eye: "#151515", lip: "#d1374a", outline: "#2c2c2c", ow: 3, charStep: 2, worldStep: 2, key: true },
  sand: { skin: "#3b2412", skinShade: "#3b2412", hair: "#3b2412", blouse: "#3b2412", blouseShade: "#3b2412", skirt: "#3b2412", legs: "#3b2412", shoe: "#3b2412", paper: "#3b2412", paperLine: "#f3b860", eye: "#f3b860", lip: "#3b2412", outline: "#000", ow: 0, charStep: 2, worldStep: 2, silhouette: true, filter: "sand" },
  "rubber-hose": { skin: "#f2f2f2", skinShade: "#d0d0d0", hair: "#151515", blouse: "#c9c9c9", blouseShade: "#a5a5a5", skirt: "#4a4a4a", legs: "#111", shoe: "#111", paper: "#fafafa", paperLine: "#777", eye: "#111", lip: "#111", outline: "#0b0b0b", ow: 6, charStep: 2, worldStep: 2, noodle: true, pieEyes: true },
  "fairytale-anime": { skin: "#fbe0c8", skinShade: "#eabd9d", hair: "#6e3a1f", blouse: "#bfe0f6", blouseShade: "#94bedd", skirt: "#4b4c58", legs: "#f6d4b8", shoe: "#7a2134", paper: "#fffdf6", paperLine: "#d8d2c2", eye: "#3b2215", lip: "#cf7a7a", outline: "#4a2c1c", ow: 3, charStep: 2, worldStep: 1, bigEyes: true },
};

// ── Geometry (local units, origin on the ground under the hip, y down; drawn at SCALE) ─────────
const SCALE = 2;
const GROUND = 1536; // soles at 80% Y
const CX = 500; // hip x on screen → torso centred at ~48% X
const THIGH = 135;
const SHIN = 135;
const HIP_Y = -270;
const RAD = Math.PI / 180;

const legPose = (p: number) => {
  const a = 24 * Math.sin(p) * RAD; // thigh swing (forward = +)
  const bend = (6 + 42 * Math.max(0, Math.cos(p)) * Math.max(0, Math.sin(p + 0.6))) * RAD;
  const knee = { x: THIGH * Math.sin(a), y: THIGH * Math.cos(a) };
  const b = a - bend;
  const ankle = { x: knee.x + SHIN * Math.sin(b), y: knee.y + SHIN * Math.cos(b) };
  return { knee, ankle };
};
// Floor speed so the planted foot doesn't slide: ankle x travel over half a cycle (0.5 s).
const XS = Array.from({ length: 200 }, (_, i) => legPose((i / 200) * 2 * Math.PI).ankle.x);
export const WALK_SPEED = ((Math.max(...XS) - Math.min(...XS)) * SCALE) / 0.5; // px / s

// deterministic pseudo-random
const rnd = (i: number, k = 0) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// Tile a prop along x every `gap` px, scrolling at `speed` × floor speed.
const tile = (scroll: number, speed: number, gap: number, draw: (x: number, i: number) => React.ReactNode, pad = 400) => {
  const off = scroll * speed;
  const first = Math.floor((off - pad) / gap);
  const out: React.ReactNode[] = [];
  for (let i = first; i * gap - off < 1080 + pad; i++) out.push(<React.Fragment key={i}>{draw(i * gap - off, i)}</React.Fragment>);
  return out;
};

// ── The character ────────────────────────────────────────────────────────────────────────────
const Limb: React.FC<{ pts: { x: number; y: number }[]; w: number; color: string; look: Look; curved?: boolean }> = ({ pts, w, color, look, curved }) => {
  const d = curved
    ? `M ${pts[0].x} ${pts[0].y} Q ${pts[1].x} ${pts[1].y} ${pts[2].x} ${pts[2].y}`
    : `M ${pts.map((p) => `${p.x} ${p.y}`).join(" L ")}`;
  if (look.neon) return <path d={d} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />;
  return (
    <>
      {look.ow > 0 && <path d={d} fill="none" stroke={look.outline} strokeWidth={w + look.ow * 2} strokeLinecap="round" strokeLinejoin="round" />}
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
};

// Fill / stroke props for a body part in this look.
const paint = (look: Look, fill: string) =>
  look.neon
    ? { fill: "none", stroke: fill, strokeWidth: 5, strokeLinejoin: "round" as const }
    : { fill, stroke: look.ow ? look.outline : "none", strokeWidth: look.ow, strokeLinejoin: "round" as const };

const Shoe: React.FC<{ at: { x: number; y: number }; look: Look; tilt: number }> = ({ at, look, tilt }) => (
  <g transform={`translate(${at.x} ${at.y}) rotate(${tilt})`}>
    {look.noodle ? (
      <ellipse cx={18} cy={2} rx={34} ry={16} {...paint(look, look.shoe)} />
    ) : (
      <path d="M -14 -10 L 30 -8 Q 50 -4 50 8 L 50 12 L -2 12 L -4 22 L -16 22 Z" {...paint(look, look.shoe)} />
    )}
  </g>
);

const Leg: React.FC<{ p: number; hip: { x: number; y: number }; look: Look; far?: boolean }> = ({ p, hip, look, far }) => {
  const { knee, ankle } = legPose(p);
  const k = { x: hip.x + knee.x, y: hip.y + knee.y };
  const a = { x: hip.x + ankle.x, y: hip.y + ankle.y };
  const tilt = Math.cos(p) > 0.7 ? -14 * Math.cos(p) : Math.sin(p) < -0.6 ? 18 * -Math.sin(p) - 10 : 0;
  const color = far && !look.neon && !look.silhouette ? look.skinShade : look.legs;
  return (
    <g>
      {look.noodle ? (
        <Limb pts={[hip, { x: (hip.x + a.x) / 2 + 22, y: (hip.y + a.y) / 2 }, a]} w={16} color={look.legs} look={look} curved />
      ) : (
        <Limb pts={[hip, k, a]} w={30} color={color} look={look} />
      )}
      <Shoe at={{ x: a.x, y: a.y }} look={look} tilt={tilt} />
    </g>
  );
};

export const Walker: React.FC<{ t: number; look: Look; style: StyleId; flip?: boolean }> = ({ t, look, style }) => {
  const ph = t * 2 * Math.PI; // 1 cycle / s = 2 steps / s
  const lA = legPose(ph);
  const lB = legPose(ph + Math.PI);
  const lowest = Math.max(lA.ankle.y, lB.ankle.y);
  const bob = -(lowest + HIP_Y) + (look.noodle ? -10 * Math.abs(Math.sin(ph)) : 0); // keep the planted foot on the floor
  const hip = { x: 0, y: HIP_Y + bob };
  const up = (y: number) => y + bob;
  const sway = 10 * Math.sin(ph * 2 + 0.8);
  const P = (fill: string) => paint(look, fill);
  const big = look.bigEyes;

  const shoulder = { x: 6, y: up(-418) };
  const elbow = { x: 14, y: up(-334) };
  const hand = { x: 92, y: up(-342) };

  return (
    <g transform={`translate(${CX} ${GROUND}) scale(${SCALE})`} filter={look.filter ? `url(#${look.filter})` : undefined}>
      {/* far arm, far leg */}
      {look.noodle ? (
        <Limb pts={[shoulder, { x: 10, y: up(-330) }, { x: 84, y: up(-346) }]} w={12} color={look.legs} look={look} curved />
      ) : (
        <Limb pts={[shoulder, { x: 10, y: up(-336) }, { x: 84, y: up(-346) }]} w={22} color={look.neon ? look.skin : look.blouseShade} look={look} />
      )}
      <Leg p={ph + Math.PI} hip={hip} look={look} far />
      <Leg p={ph} hip={hip} look={look} />
      {/* skirt + blouse */}
      <path d={`M -38 ${up(-282)} L 40 ${up(-282)} L 42 ${up(-150)} L -40 ${up(-150)} Z`} {...P(look.skirt)} />
      {!look.neon && !look.silhouette && <line x1={-30} y1={up(-170)} x2={-30} y2={up(-150)} stroke="rgba(0,0,0,0.35)" strokeWidth={2} />}
      <path d={`M -36 ${up(-280)} Q -44 ${up(-360)} -30 ${up(-426)} Q 0 ${up(-446)} 32 ${up(-428)} Q 46 ${up(-360)} 40 ${up(-280)} Z`} {...P(look.blouse)} />
      {!look.neon && (
        <path d={`M -8 ${up(-436)} Q 10 ${up(-410)} 30 ${up(-430)}`} fill="none" stroke={look.silhouette ? look.paperLine : look.blouseShade} strokeWidth={look.silhouette ? 2 : 6} />
      )}
      {look.silhouette && <path d={`M -20 ${up(-300)} Q -26 ${up(-360)} -18 ${up(-410)} M 20 ${up(-300)} Q 26 ${up(-350)} 22 ${up(-400)}`} fill="none" stroke={look.paperLine} strokeWidth={2} opacity={0.8} />}
      {look.key && (
        <g transform={`translate(-46 ${up(-360)})`}>
          <rect x={-14} y={-4} width={14} height={8} fill="#b8862b" stroke="#2c2c2c" strokeWidth={2} />
          <g transform={`scale(${Math.cos(ph * 2)} 1)`}>
            <path d="M -14 0 m -26 -18 a 14 14 0 1 0 0.1 0 Z M -14 0 m -26 6 a 14 14 0 1 0 0.1 0 Z" fill="#e0b04a" stroke="#2c2c2c" strokeWidth={2} />
          </g>
        </g>
      )}
      {look.key && [-330, -380].map((y) => [-30, 34].map((x) => <circle key={`${x}${y}`} cx={x} cy={up(y)} r={3} fill="#d9d9d9" stroke="#555" strokeWidth={1} />))}
      {/* neck + head */}
      <rect x={2} y={up(-462)} width={22} height={36} {...P(look.skin)} />
      <circle cx={14} cy={up(-500)} r={big ? 56 : 50} {...P(look.skin)} />
      <circle cx={big ? 70 : 63} cy={up(-496)} r={9} {...P(look.skin)} />
      {!look.neon && !look.silhouette && <circle cx={40} cy={up(-478)} r={9} fill={look.lip} opacity={0.25} />}
      {/* eye */}
      {look.pieEyes ? (
        <g>
          <ellipse cx={42} cy={up(-512)} rx={9} ry={15} fill="#111" />
          <path d={`M 42 ${up(-512)} L 49 ${up(-520)} L 50 ${up(-510)} Z`} fill="#fff" />
        </g>
      ) : big ? (
        <g>
          <ellipse cx={46} cy={up(-510)} rx={10} ry={13} fill={look.neon ? "none" : "#fff"} stroke={look.neon ? look.eye : look.outline} strokeWidth={look.neon ? 4 : 1.5} />
          <ellipse cx={49} cy={up(-509)} rx={6} ry={9} fill={look.eye} />
          <circle cx={51} cy={up(-513)} r={2.2} fill="#fff" />
        </g>
      ) : (
        <g>
          <circle cx={42} cy={up(-510)} r={5.5} fill={look.eye} />
          {!look.neon && <circle cx={43.5} cy={up(-512)} r={1.5} fill="#fff" />}
        </g>
      )}
      <path d={`M 30 ${up(-528)} Q 42 ${up(-535)} 54 ${up(-528)}`} fill="none" stroke={look.neon ? look.hair : look.silhouette ? look.paperLine : look.hair} strokeWidth={look.neon ? 4 : 5} strokeLinecap="round" />
      <path d={`M 50 ${up(-474)} Q 56 ${up(-470)} 60 ${up(-476)}`} fill="none" stroke={look.neon ? look.lip : look.silhouette ? look.paperLine : look.lip} strokeWidth={4} strokeLinecap="round" />
      {/* hair + ponytail (swings with the step) */}
      <path
        d={`M -30 ${up(-506)} Q ${-64 + sway} ${up(-486)} ${-58 + sway * 1.6} ${up(-430)} Q ${-42 + sway} ${up(-452)} -22 ${up(-490)} Z`}
        {...P(look.hair)}
      />
      <path d={`M 58 ${up(-530)} Q 34 ${up(-572)} -14 ${up(-556)} Q -48 ${up(-540)} -42 ${up(-492)} Q -38 ${up(-470)} -28 ${up(-462)} L -14 ${up(-486)} Q 0 ${up(-524)} 58 ${up(-530)} Z`} {...P(look.hair)} />
      {look.silhouette && <path d={`M -40 ${up(-500)} Q ${-58 + sway} ${up(-470)} ${-54 + sway} ${up(-440)}`} fill="none" stroke={look.paperLine} strokeWidth={2} />}
      {!look.neon && !look.silhouette && !look.pieEyes && <circle cx={6} cy={up(-492)} r={4} fill="#e0b04a" />}
      {/* paper stack + near arm */}
      <g>
        <rect x={56} y={up(-378)} width={86} height={34} rx={2} {...P(look.paper)} />
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={58} x2={140} y1={up(-370 + i * 8)} y2={up(-370 + i * 8)} stroke={look.paperLine} strokeWidth={look.neon ? 3 : 1.5} />
        ))}
      </g>
      {look.noodle ? (
        <>
          <Limb pts={[shoulder, { x: 30, y: up(-320) }, hand]} w={12} color={look.legs} look={look} curved />
          <circle cx={hand.x + 4} cy={hand.y} r={15} fill="#fff" stroke="#111" strokeWidth={4} />
        </>
      ) : (
        <>
          <Limb pts={[shoulder, elbow, hand]} w={24} color={look.neon ? look.skin : look.blouse} look={look} />
          <circle cx={hand.x + 2} cy={hand.y} r={11} {...P(look.skin)} />
        </>
      )}
    </g>
  );
};

// ── Shared SVG filters ───────────────────────────────────────────────────────────────────────
const Filters: React.FC<{ seed: number }> = ({ seed }) => (
  <defs>
    <filter id="clay" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed={seed % 3} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="3" result="d" />
      <feGaussianBlur in="SourceAlpha" stdDeviation="5" result="b" />
      <feSpecularLighting in="b" surfaceScale="4" specularConstant="0.45" specularExponent="12" lightingColor="#fff8ee" result="sp"><feDistantLight azimuth="210" elevation="50" /></feSpecularLighting>
      <feComposite in="sp" in2="SourceAlpha" operator="in" result="sp2" />
      <feComposite in="d" in2="sp2" operator="arithmetic" k1="0" k2="1" k3="0.8" k4="0" />
    </filter>
    <filter id="puffy" x="-10%" y="-10%" width="120%" height="120%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="7" result="b" />
      <feDiffuseLighting in="b" surfaceScale="6" diffuseConstant="1.15" lightingColor="#ffffff" result="df"><feDistantLight azimuth="200" elevation="38" /></feDiffuseLighting>
      <feComposite in="SourceGraphic" in2="df" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="lit" />
      <feSpecularLighting in="b" surfaceScale="6" specularConstant="0.5" specularExponent="20" lightingColor="#ffe9d0" result="sp"><feDistantLight azimuth="200" elevation="45" /></feSpecularLighting>
      <feComposite in="sp" in2="SourceAlpha" operator="in" result="sp2" />
      <feComposite in="lit" in2="sp2" operator="arithmetic" k1="0" k2="1" k3="0.7" k4="0" result="o" />
      <feComposite in="o" in2="SourceAlpha" operator="in" />
    </filter>
    <filter id="clayw" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed={seed % 3} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="3" />
    </filter>
    <filter id="soft"><feGaussianBlur stdDeviation="0.4" /></filter>
    <filter id="boil" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="turbulence" baseFrequency="0.03" numOctaves="2" seed={seed} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="7" />
    </filter>
    <filter id="felt" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.5" numOctaves="2" seed={seed % 2} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="5" result="d" />
      <feGaussianBlur in="d" stdDeviation="0.7" />
    </filter>
    <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="9" result="b" />
      <feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
    <filter id="sand" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed={seed} result="g" />
      <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.7" result="m" />
      <feComposite in="SourceGraphic" in2="m" operator="in" result="c" />
      <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed={seed % 4} result="n" />
      <feDisplacementMap in="c" in2="n" scale="4" />
    </filter>
    <filter id="dof"><feGaussianBlur stdDeviation="5" /></filter>
    <filter id="dof2"><feGaussianBlur stdDeviation="2.2" /></filter>
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <radialGradient id="lampGlow"><stop offset="0" stopColor="#ffcf7a" stopOpacity="0.85" /><stop offset="1" stopColor="#ffcf7a" stopOpacity="0" /></radialGradient>
  </defs>
);

// ── Worlds ───────────────────────────────────────────────────────────────────────────────────
type W = { s: number; f: number; t: number };
const Floor = (y = GROUND) => ({ y, h: 1920 - y });

const ClayWorld: React.FC<W> = ({ s }) => (
  <g filter="url(#clayw)">
    <rect width={1080} height={1920} fill="#b9d6c2" />
    <rect width={1080} height={120} fill="#f1ead8" />
    {tile(s, 0.35, 220, (x, i) => (
      <g>
        <rect x={x} y={330} width={210} height={820} fill="#e3f0f2" stroke="#cfa979" strokeWidth={12} />
        <rect x={x + 6} y={336} width={198} height={300 + rnd(i) * 140} fill="#efe7d3" />
        {[0, 1, 2].map((k) => (
          <rect key={k} x={x + 30 + rnd(i, k) * 140} y={700 + rnd(i, k + 5) * 260} width={34} height={34} fill={["#f3907a", "#e8bd45", "#9fd8bd"][k]} />
        ))}
      </g>
    ))}
    <rect y={1150} width={1080} height={24} fill="#efe6d0" />
    {tile(s, 0.6, 520, (x, i) => (
      <g>
        <line x1={x + 100} y1={0} x2={x + 100} y2={170 + rnd(i) * 140} stroke="#6b6b62" strokeWidth={3} />
        <path d={`M ${x + 40} ${190 + rnd(i) * 140} a 60 46 0 0 1 120 0 Z`} fill={i % 2 ? "#efe6d0" : "#9cc7ab"} />
      </g>
    ))}
    {tile(s, 0.75, 760, (x, i) => (
      i % 2 === 0 ? (
        <g>
          <rect x={x} y={1235} width={520} height={30} rx={8} fill="#d3a46c" />
          <rect x={x + 30} y={1265} width={22} height={271} fill="#c08f58" />
          <rect x={x + 468} y={1265} width={22} height={271} fill="#c08f58" />
          <rect x={x + 90} y={1205} width={150} height={30} rx={6} fill="#b7bcc2" />
          <rect x={x + 290} y={1205} width={150} height={30} rx={6} fill="#b7bcc2" />
          <rect x={x + 465} y={1190} width={32} height={45} rx={8} fill="#e8b93e" />
        </g>
      ) : (
        <g>
          <rect x={x + 40} y={1260} width={300} height={276} rx={10} fill="#d3a46c" />
          {[0, 1].map((k) => <rect key={k} x={x + 52} y={1280 + k * 125} width={276} height={100} fill="#a77a48" />)}
          <circle cx={x + 110} cy={1320} r={34} fill="#5e9e5b" /><circle cx={x + 250} cy={1440} r={30} fill="#6fae63" />
          <rect x={x + 400} y={1390} width={120} height={146} rx={20} fill="#f4f1ea" />
          <ellipse cx={x + 460} cy={1200} rx={110} ry={190} fill="#4f8f4a" />
          <rect x={x + 455} y={1300} width={10} height={95} fill="#6b4a2a" />
        </g>
      )
    ))}
    <rect y={GROUND} width={1080} height={384} fill="#e0bf8e" />
    {tile(s, 1, 170, (x) => <line x1={x} y1={GROUND} x2={x - 60} y2={1920} stroke="#c49c66" strokeWidth={4} />)}
    {tile(s, 1, 1500, (x) => <ellipse cx={x + 600} cy={GROUND + 20} rx={300} ry={34} fill="#f3e8d2" stroke="#f0a08a" strokeWidth={14} />)}
    <ellipse cx={CX + 40} cy={GROUND + 4} rx={110} ry={10} fill="rgba(60,40,20,0.25)" />
  </g>
);
const ClayFG: React.FC<W> = ({ s }) => (
  <g filter="url(#dof)">{tile(s, 1.5, 1700, (x) => <path d={`M ${x} 1920 Q ${x + 40} 1650 ${x + 160} 1700 Q ${x + 120} 1800 ${x + 60} 1920 Z M ${x + 60} 1920 Q ${x + 160} 1720 ${x + 230} 1800 Q ${x + 170} 1880 ${x + 130} 1920 Z`} fill="#3e8a3f" />)}</g>
);

const PixarWorld: React.FC<W> = ({ s, t }) => (
  <g>
    <defs>
      <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b1748" /><stop offset="0.6" stopColor="#4d2d8a" /><stop offset="1" stopColor="#ff9a6a" /></linearGradient>
      <linearGradient id="pwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a2660" /><stop offset="1" stopColor="#3f2f6e" /></linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#pwall)" />
    {tile(s, 0.3, 300, (x) => <path d={`M ${x + 30} 1200 L ${x + 30} 520 A 110 110 0 0 1 ${x + 250} 520 L ${x + 250} 1200 Z`} fill="url(#dusk)" stroke="#1a1640" strokeWidth={14} />)}
    {tile(s, 0.55, 140, (x, i) => (
      <g><circle cx={x} cy={150 + 40 * Math.sin(i * 0.9)} r={22} fill="url(#lampGlow)" /><circle cx={x} cy={150 + 40 * Math.sin(i * 0.9)} r={7} fill="#ffe3a0" /></g>
    ))}
    {tile(s, 0.8, 640, (x, i) =>
      i % 2 ? (
        <g>
          <path d={`M ${x} 1536 L ${x} 1050 Q ${x + 220} 990 ${x + 440} 1050 L ${x + 440} 1536 Z`} fill="#1f8a8c" />
          {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} x={x + 30 + c * 100} y={1110 + r * 140} width={60} height={70} rx={12} fill={["#ff6b6b", "#ffd166", "#6bd3ff", "#b388ff"][(r + c + i) % 4]} />))}
        </g>
      ) : (
        <g>
          <ellipse cx={x + 120} cy={1470} rx={120} ry={80} fill={["#ff7a59", "#ffc94a", "#7bd389"][Math.abs(i) % 3]} />
          <rect x={x + 300} y={1300} width={220} height={20} rx={8} fill="#7a4a2c" />
          <rect x={x + 400} y={1320} width={18} height={216} fill="#5a3520" />
          <circle cx={x + 340} cy={1240} r={90} fill="url(#lampGlow)" opacity={0.9 + 0.1 * Math.sin(t * 3)} />
          <path d={`M ${x + 310} 1260 L ${x + 370} 1260 L ${x + 355} 1225 L ${x + 325} 1225 Z`} fill="#ffb347" />
        </g>
      ),
    )}
    <rect y={GROUND} width={1080} height={384} fill="#5b331d" />
    {tile(s, 1, 80, (x, i) => <path d={`M ${x} ${GROUND + (i % 2) * 40} l 80 40 l 0 30 l -80 -40 Z`} fill={i % 2 ? "#6e4026" : "#4e2b17"} />)}
    {tile(s, 1, 640, (x) => <ellipse cx={x + 340} cy={GROUND + 120} rx={60} ry={160} fill="#ffcf7a" opacity={0.18} />)}
    <ellipse cx={CX + 40} cy={GROUND + 6} rx={120} ry={12} fill="rgba(0,0,0,0.35)" />
  </g>
);

const CrayonWorld: React.FC<W> = ({ s, f }) => (
  <g filter="url(#boil)">
    <rect width={1080} height={1920} fill="#fbf8ef" />
    {Array.from({ length: 30 }, (_, i) => <line key={i} x1={-20 + i * 40} y1={140} x2={30 + i * 40} y2={250} stroke="#3a86ff" strokeWidth={14} opacity={0.75} />)}
    <g transform={`translate(${900 - (s * 0.06) % 200} 150)`}>
      <circle r={80} fill="#ffd23f" stroke="#e0a800" strokeWidth={6} />
      {Array.from({ length: 10 }, (_, i) => <line key={i} x1={100 * Math.cos(i * 0.63)} y1={100 * Math.sin(i * 0.63)} x2={140 * Math.cos(i * 0.63)} y2={140 * Math.sin(i * 0.63)} stroke="#ffb000" strokeWidth={8} strokeLinecap="round" />)}
      <circle cx={-25} cy={-15} r={8} fill="#222" /><circle cx={25} cy={-15} r={8} fill="#222" />
      <path d="M -35 20 Q 0 50 35 20" fill="none" stroke="#222" strokeWidth={6} strokeLinecap="round" />
    </g>
    {tile(s, 0.8, 620, (x, i) =>
      i % 2 ? (
        <g stroke="#2a2a2a" strokeWidth={5}>
          <rect x={x} y={1320} width={300} height={30} fill="#9b5a2b" />
          <line x1={x + 20} y1={1350} x2={x + 26} y2={1536} /><line x1={x + 280} y1={1350} x2={x + 272} y2={1536} />
          <rect x={x + 90} y={1220} width={130} height={95} fill="#b8b8b8" transform={`rotate(-6 ${x + 150} 1270)`} />
        </g>
      ) : (
        <g stroke="#2a2a2a" strokeWidth={5}>
          <path d={`M ${x + 60} 1536 L ${x + 50} 1440 L ${x + 150} 1440 L ${x + 140} 1536 Z`} fill="#e86a1c" />
          {[0, 1, 2].map((k) => <ellipse key={k} cx={x + 70 + k * 30} cy={1380 - (k % 2) * 30} rx={30} ry={50} fill="#29b34a" />)}
        </g>
      ),
    )}
    <path d={`M 0 ${GROUND} ${Array.from({ length: 23 }, (_, i) => `Q ${i * 50 + 25 - ((s) % 50)} ${GROUND - 16} ${i * 50 + 50 - (s % 50)} ${GROUND}`).join(" ")}`} fill="none" stroke="#29b34a" strokeWidth={12} />
    {tile(s, 1, 140, (x) => <path d={`M ${x} ${GROUND + 10} l 8 -30 l 8 30 l 8 -24 l 8 24`} fill="none" stroke="#3cc455" strokeWidth={5} />)}
    <rect y={1820} width={1080} height={100} fill="#e8d6b4" />
    {[["#e63946", 140], ["#3a86ff", 420], ["#ffd23f", 700]].map(([c, x]) => (
      <rect key={String(x)} x={Number(x)} y={1850} width={170} height={26} rx={6} fill={String(c)} transform={`rotate(${(Number(x) % 7) - 3} ${x} 1860)`} />
    ))}
    {f % 1 === 0 && null}
  </g>
);

const FeltWorld: React.FC<W> = ({ s }) => (
  <g filter="url(#felt)">
    <rect width={1080} height={1920} fill="#22305f" />
    <path d="M 0 0 L 1080 0 L 1080 380 L 0 120 Z" fill="#18234a" />
    {tile(s, 0.25, 900, (x) => (
      <g>
        <path d={`M ${x + 200} 90 L ${x + 520} 170 L ${x + 520} 420 L ${x + 200} 340 Z`} fill="#0f173a" stroke="#6b4a2f" strokeWidth={18} />
        <path d={`M ${x + 380} 220 a 46 46 0 1 0 30 70 a 36 36 0 1 1 -30 -70 Z`} fill="#f7e48a" />
        {[0, 1, 2, 3, 4].map((k) => (
          <g key={k} stroke="#fff3b0" strokeWidth={3}>
            <line x1={x + 250 + k * 50} y1={180 + (k % 2) * 60} x2={x + 262 + k * 50} y2={192 + (k % 2) * 60} />
            <line x1={x + 262 + k * 50} y1={180 + (k % 2) * 60} x2={x + 250 + k * 50} y2={192 + (k % 2) * 60} />
          </g>
        ))}
      </g>
    ))}
    {tile(s, 0.75, 620, (x, i) =>
      i % 2 ? (
        <g>
          <rect x={x} y={1000} width={320} height={536} rx={30} fill="#7b4a2c" />
          {[0, 1, 2].map((r) => Array.from({ length: 6 }, (_, c) => <rect key={`${r}${c}`} x={x + 22 + c * 48} y={1040 + r * 160} width={38} height={120} rx={14} fill={["#d9534f", "#e8b04b", "#6fa56b", "#9b7fd1", "#f1e3c6", "#4f86c6"][(c + r + i) % 6]} />))}
        </g>
      ) : (
        <g>
          <circle cx={x + 200} cy={1260} r={200} fill="url(#lampGlow)" />
          <rect x={x + 150} y={1330} width={260} height={30} rx={14} fill="#8a5a36" />
          <path d={`M ${x + 170} 1290 L ${x + 240} 1290 L ${x + 226} 1230 L ${x + 184} 1230 Z`} fill="#f3b54a" />
          <ellipse cx={x + 330} cy={1500} rx={120} ry={40} fill="#c0563f" />
          <path d={`M ${x + 270} 1480 q 60 -60 120 0 q -10 20 -60 22 q -50 -2 -60 -22 Z`} fill="#a9a9b0" />
          <path d={`M ${x + 380} 1470 l 14 -24 l 6 26 Z`} fill="#a9a9b0" />
        </g>
      ),
    )}
    <rect y={GROUND} width={1080} height={384} fill="#4f3322" />
    {tile(s, 1, 1300, (x) => <g>{[0, 1, 2, 3, 4, 5].map((k) => <rect key={k} x={x + 200} y={GROUND + 14 + k * 16} width={700} height={12} rx={6} fill={k % 2 ? "#d9a13a" : "#e8b84e"} />)}</g>)}
    <ellipse cx={CX + 40} cy={GROUND + 6} rx={110} ry={12} fill="rgba(0,0,0,0.35)" />
  </g>
);

const CineWorld: React.FC<W> = ({ s }) => (
  <g>
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c9dcef" /><stop offset="1" stopColor="#eef3f7" /></linearGradient>
      <linearGradient id="steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8d949b" /><stop offset="0.45" stopColor="#e6e9ec" /><stop offset="1" stopColor="#7b8289" /></linearGradient>
      <linearGradient id="marble" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4f4f2" /><stop offset="1" stopColor="#dcdcd8" /></linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#sky)" />
    <g filter="url(#dof)">
      {tile(s, 0.08, 120, (x, i) => <rect x={x} y={1080 - rnd(i) * 260} width={70 + rnd(i, 2) * 40} height={400} fill="#9fb2c4" opacity={0.7} />)}
      {tile(s, 0.3, 260, (x) => <rect x={x} y={0} width={10} height={1536} fill="#9aa3ab" />)}
      <rect y={1140} width={1080} height={400} fill="#f2f2ef" opacity={0.9} />
    </g>
    <g filter="url(#dof2)">
      {tile(s, 0.7, 700, (x, i) =>
        i % 2 ? (
          <g><rect x={x} y={0} width={70} height={1536} fill="url(#steel)" /><rect x={x + 160} y={1250} width={560} height={286} rx={6} fill="#fbfbfb" /><rect x={x + 160} y={1250} width={560} height={16} fill="#e0e0dc" /></g>
        ) : (
          <g>
            <rect x={x + 80} y={1380} width={180} height={156} rx={6} fill="#f7f6f3" />
            <rect x={x + 164} y={1180} width={12} height={200} fill="#6d5a45" />
            {[0, 1, 2, 3, 4].map((k) => <ellipse key={k} cx={x + 120 + k * 25} cy={1100 + (k % 3) * 50} rx={70} ry={55} fill={["#7f8f5a", "#8a9a63", "#6e7f4c"][k % 3]} />)}
          </g>
        ),
      )}
    </g>
    <rect y={GROUND} width={1080} height={384} fill="url(#marble)" />
    {tile(s, 1, 420, (x, i) => <path d={`M ${x} ${GROUND + 30 + rnd(i) * 200} q 120 -40 260 30 t 200 -20`} fill="none" stroke="#c9c9c4" strokeWidth={3} />)}
    {tile(s, 1, 420, (x) => <line x1={x} y1={GROUND} x2={x - 40} y2={1920} stroke="#e2e2de" strokeWidth={3} />)}
    <ellipse cx={CX + 40} cy={GROUND + 6} rx={120} ry={12} fill="rgba(0,0,0,0.22)" />
  </g>
);

const NeonWorld: React.FC<W> = ({ s, f }) => {
  const flick = 0.85 + 0.15 * rnd(f, 3);
  return (
    <g filter="url(#glow)" fill="none" strokeWidth={5} strokeLinejoin="round" opacity={flick}>
      <rect width={1080} height={1920} fill="#000" stroke="none" />
      {tile(s, 0.3, 480, (x) => <rect x={x + 60} y={420} width={300} height={560} rx={8} stroke="#a259ff" />)}
      {tile(s, 0.5, 360, (x, i) => (
        <g stroke="#ff2e93"><line x1={x + 100} y1={0} x2={x + 100} y2={190 + rnd(i) * 140} /><path d={`M ${x + 50} ${190 + rnd(i) * 140} q 50 -60 100 0 Z`} /></g>
      ))}
      {tile(s, 0.8, 620, (x, i) =>
        i % 2 ? (
          <g stroke="#00e5ff">
            <line x1={x} y1={1300} x2={x + 360} y2={1300} /><line x1={x + 30} y1={1300} x2={x + 30} y2={1536} /><line x1={x + 330} y1={1300} x2={x + 330} y2={1536} />
            <rect x={x + 110} y={1150} width={160} height={110} rx={6} /><line x1={x + 190} y1={1260} x2={x + 190} y2={1300} />
          </g>
        ) : (
          <g stroke="#b6ff3b">
            <path d={`M ${x + 80} 1536 L ${x + 70} 1440 L ${x + 170} 1440 L ${x + 160} 1536 Z`} />
            <path d={`M ${x + 120} 1440 Q ${x + 60} 1340 ${x + 70} 1280 M ${x + 120} 1440 Q ${x + 130} 1320 ${x + 150} 1260 M ${x + 120} 1440 Q ${x + 200} 1360 ${x + 210} 1310`} />
          </g>
        ),
      )}
      <line x1={0} y1={GROUND} x2={1080} y2={GROUND} stroke="#00e5ff" strokeWidth={6} />
    </g>
  );
};

const TinWorld: React.FC<W> = ({ s }) => (
  <g>
    <rect width={1080} height={1920} fill="#bfe1f5" />
    <rect y={160} width={1080} height={1380} fill="#f3e6c8" />
    {tile(s, 0.4, 330, (x) => (
      <g>
        <rect x={x + 50} y={420} width={220} height={300} fill="#bfe1f5" stroke="#d62828" strokeWidth={18} />
        <line x1={x + 160} y1={420} x2={x + 160} y2={720} stroke="#d62828" strokeWidth={10} /><line x1={x + 50} y1={570} x2={x + 270} y2={570} stroke="#d62828" strokeWidth={10} />
      </g>
    ))}
    <rect y={1100} width={1080} height={436} fill="#d62828" />
    {tile(s, 0.4, 60, (x) => <line x1={x} y1={1110} x2={x + 20} y2={1530} stroke="#b51f1f" strokeWidth={3} />)}
    {tile(s, 0.4, 120, (x) => <circle cx={x} cy={1120} r={5} fill="#f6d36b" />)}
    {tile(s, 0.8, 620, (x, i) =>
      i % 2 ? (
        <g stroke="#2c2c2c" strokeWidth={3}>
          <rect x={x} y={1290} width={340} height={40} fill="#e9dcc0" /><rect x={x + 20} y={1330} width={40} height={206} fill="#8e9aa6" /><rect x={x + 280} y={1330} width={40} height={206} fill="#8e9aa6" />
          <rect x={x + 100} y={1220} width={150} height={70} rx={8} fill="#2f3a4a" /><rect x={x + 120} y={1200} width={110} height={26} fill="#f3e6c8" />
          <path d={`M ${x + 10} 1296 h 320`} stroke="#fff" strokeOpacity={0.6} strokeWidth={4} />
        </g>
      ) : (
        <g stroke="#2c2c2c" strokeWidth={3}>
          <rect x={x + 60} y={1200} width={170} height={336} fill="#8e9aa6" />
          {[0, 1, 2].map((k) => <g key={k}><rect x={x + 76} y={1220 + k * 104} width={138} height={86} fill="#a7b2bc" /><rect x={x + 125} y={1255 + k * 104} width={40} height={12} fill="#f6d36b" /></g>)}
          <rect x={x + 330} y={1430} width={90} height={106} fill="#d62828" /><path d={`M ${x + 375} 1430 l -24 -120 q 24 -30 48 0 Z`} fill="#3f9b4f" />
        </g>
      ),
    )}
    {tile(s, 1, 120, (x, i) => (
      <g>
        <rect x={x} y={GROUND} width={60} height={60} fill={i % 2 ? "#d62828" : "#f3e6c8"} />
        <rect x={x + 60} y={GROUND} width={60} height={60} fill={i % 2 ? "#f3e6c8" : "#d62828"} />
        <rect x={x} y={GROUND + 60} width={60} height={60} fill={i % 2 ? "#f3e6c8" : "#d62828"} />
        <rect x={x + 60} y={GROUND + 60} width={60} height={60} fill={i % 2 ? "#d62828" : "#f3e6c8"} />
      </g>
    ))}
    <rect y={GROUND + 120} width={1080} height={20} fill="#8a1c1c" />
    <rect y={GROUND + 140} width={1080} height={250} fill="#a8d4ee" />
    <rect y={160} width={1080} height={8} fill="#fff" opacity={0.5} />
    <ellipse cx={CX + 40} cy={GROUND + 4} rx={110} ry={10} fill="rgba(0,0,0,0.3)" />
  </g>
);

const SandWorld: React.FC<W> = ({ s }) => {
  const fade = (x: number) => Math.min(1, Math.max(0, Math.min((x + 200) / 260, (1180 - x) / 260)));
  return (
    <g>
      <defs>
        <radialGradient id="lightbox" cx="0.5" cy="0.45" r="0.75"><stop offset="0" stopColor="#ffd791" /><stop offset="0.65" stopColor="#f0a646" /><stop offset="1" stopColor="#7a3f10" /></radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#lightbox)" />
      <g filter="url(#sand)" fill="#3b2412" stroke="none">
        {tile(s, 0.35, 360, (x) => (
          <g opacity={fade(x)}>
            <path d={`M ${x + 40} 1100 L ${x + 40} 560 A 110 110 0 0 1 ${x + 260} 560 L ${x + 260} 1100 Z M ${x + 64} 1076 L ${x + 236} 1076 L ${x + 236} 566 A 86 86 0 0 0 ${x + 64} 566 Z`} fillRule="evenodd" />
          </g>
        ))}
        {tile(s, 0.8, 600, (x, i) => (
          <g opacity={fade(x)}>
            {i % 2 ? (
              <><rect x={x} y={1300} width={320} height={26} /><rect x={x + 20} y={1326} width={16} height={210} /><rect x={x + 284} y={1326} width={16} height={210} /><path d={`M ${x + 220} 1300 l 10 -90 l -40 -10 l 70 0 l -20 10 l 10 90 Z`} /></>
            ) : (
              <><path d={`M ${x + 80} 1536 L ${x + 70} 1440 L ${x + 170} 1440 L ${x + 160} 1536 Z`} />{[0, 1, 2].map((k) => <ellipse key={k} cx={x + 90 + k * 30} cy={1390 - (k % 2) * 30} rx={26} ry={48} />)}<rect x={x + 300} y={900} width={140} height={110} /><rect x={x + 316} y={916} width={108} height={78} fill="#e7a24a" /></>
            )}
          </g>
        ))}
        <rect y={GROUND} width={1080} height={60} />
        {tile(s, 1, 70, (x) => <path d={`M ${x} ${GROUND + 60} q 30 40 70 0`} fill="none" stroke="#3b2412" strokeWidth={6} />)}
        {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={rnd(i) * 1080} cy={1700 + rnd(i, 1) * 200} r={2 + rnd(i, 2) * 3} />)}
      </g>
    </g>
  );
};

const HoseWorld: React.FC<W> = ({ s, t }) => (
  <g>
    <rect width={1080} height={1920} fill="#8f8f8f" />
    <rect y={1150} width={1080} height={390} fill="#5f5f5f" />
    <line x1={0} y1={1150} x2={1080} y2={1150} stroke="#111" strokeWidth={8} />
    {tile(s, 0.35, 420, (x, i) =>
      i % 2 ? (
        <g>
          <circle cx={x + 200} cy={700} r={150} fill="#e8e8e8" stroke="#111" strokeWidth={16} />
          <path d={`M ${x + 120} 720 a 40 30 0 0 1 60 -30 a 40 34 0 0 1 70 10 a 30 24 0 0 1 20 40 Z`} fill="#fff" stroke="#111" strokeWidth={6} />
        </g>
      ) : (
        <g transform={`rotate(${6 * Math.sin(t * 6 + i)} ${x + 200} 600)`}>
          <rect x={x + 110} y={520} width={180} height={220} fill="#cfcfcf" stroke="#111" strokeWidth={12} /><path d={`M ${x + 140} 700 l 50 -100 l 40 60 l 30 -30 l 20 70 Z`} fill="#555" />
        </g>
      ),
    )}
    {tile(s, 0.8, 620, (x, i) => {
      const sq = 1 + 0.06 * Math.sin(t * 12 + i);
      return i % 2 ? (
        <g transform={`translate(${x + 170} 1536) scale(${2 - sq} ${sq}) translate(${-(x + 170)} -1536)`} stroke="#111" strokeWidth={8}>
          <rect x={x} y={1300} width={340} height={40} rx={10} fill="#d9d9d9" />
          <path d={`M ${x + 30} 1340 q -20 100 10 196 M ${x + 310} 1340 q 20 100 -10 196`} fill="none" />
          <path d={`M ${x + 230} 1300 l 6 -120 m -30 0 h 60 m -50 120 h 40`} fill="none" />
          <circle cx={x + 236} cy={1170} r={16} fill="#333" />
        </g>
      ) : (
        <g transform={`translate(${x + 160} 1536) scale(${2 - sq} ${sq}) translate(${-(x + 160)} -1536)`} stroke="#111" strokeWidth={8}>
          <rect x={x + 60} y={1150} width={200} height={386} rx={18} fill="#bdbdbd" />
          <circle cx={x + 120} cy={1230} r={16} fill="#fff" /><circle cx={x + 200} cy={1230} r={16} fill="#fff" />
          <circle cx={x + 124} cy={1232} r={7} fill="#111" /><circle cx={x + 204} cy={1232} r={7} fill="#111" />
          <path d={`M ${x + 110} 1280 q 50 40 100 0`} fill="none" />
          <line x1={x + 60} y1={1340} x2={x + 260} y2={1340} /><line x1={x + 60} y1={1440} x2={x + 260} y2={1440} />
        </g>
      );
    })}
    {tile(s, 1, 140, (x, i) => (
      <g>{[0, 1, 2, 3, 4, 5].map((r) => <rect key={r} x={x + ((r % 2) * 70)} y={GROUND + r * 64} width={70} height={64} fill={(r + i) % 2 ? "#111" : "#f2f2f2"} />)}<rect x={x + 70 - ((0) % 2) * 70} y={GROUND} width={0} height={0} /></g>
    ))}
    <ellipse cx={CX + 40} cy={GROUND + 4} rx={110} ry={10} fill="rgba(0,0,0,0.4)" />
  </g>
);

const AnimeWorld: React.FC<W> = ({ s, t }) => (
  <g>
    <defs>
      <linearGradient id="sunset" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6a6a0" /><stop offset="0.55" stopColor="#ffd08a" /><stop offset="1" stopColor="#fff1c4" /></linearGradient>
      <linearGradient id="awall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e9d3b0" /><stop offset="1" stopColor="#d6b98e" /></linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#awall)" />
    {tile(s, 0.25, 900, (x) => (
      <g>
        <clipPath id={`win${Math.round(x)}`}><circle cx={x + 450} cy={760} r={300} /></clipPath>
        <g clipPath={`url(#win${Math.round(x)})`}>
          <rect x={x + 150} y={460} width={600} height={600} fill="url(#sunset)" />
          <ellipse cx={x + 380} cy={600} rx={160} ry={70} fill="#ffe0b8" opacity={0.9} /><ellipse cx={x + 560} cy={560} rx={120} ry={80} fill="#f9c6b5" />
          <path d={`M ${x + 150} 900 Q ${x + 350} 780 ${x + 550} 880 T ${x + 750} 860 L ${x + 750} 1060 L ${x + 150} 1060 Z`} fill="#3f9b6b" />
          <path d={`M ${x + 150} 960 Q ${x + 400} 880 ${x + 750} 980 L ${x + 750} 1060 L ${x + 150} 1060 Z`} fill="#2f7f57" />
          <path d={`M ${x + 380} 1060 Q ${x + 460} 960 ${x + 560} 940`} fill="none" stroke="#9fd6e8" strokeWidth={22} />
        </g>
        <circle cx={x + 450} cy={760} r={300} fill="none" stroke="#7a4a2a" strokeWidth={26} />
      </g>
    ))}
    {tile(s, 0.5, 500, (x) => <rect x={x} y={0} width={500} height={90} fill="#8a5a36" stroke="#4a2c1c" strokeWidth={4} rx={30} />)}
    {tile(s, 0.8, 620, (x, i) =>
      i % 2 ? (
        <g stroke="#4a2c1c" strokeWidth={3}>
          <rect x={x} y={1100} width={330} height={436} fill="#8a5a36" />
          {[0, 1].map((r) => Array.from({ length: 6 }, (_, c) => <rect key={`${r}${c}`} x={x + 16 + c * 50} y={1130 + r * 170} width={40} height={130} fill={["#8b2f2f", "#5a3b26", "#2f4f6b", "#6b5a2f", "#7a2f4f", "#3b5a2f"][(c + r) % 6]} />))}
          <rect x={x + 30} y={1440} width={70} height={90} rx={14} fill="#bfe6f0" opacity={0.75} /><rect x={x + 120} y={1460} width={60} height={70} rx={12} fill="#d8f0c8" opacity={0.75} />
        </g>
      ) : (
        <g stroke="#4a2c1c" strokeWidth={3}>
          <line x1={x + 200} y1={0} x2={x + 200} y2={260} /><rect x={x + 170} y={260} width={60} height={80} rx={10} fill="#c9973f" /><circle cx={x + 200} cy={300} r={60} fill="url(#lampGlow)" stroke="none" />
          {[0, 1, 2].map((k) => <path key={k} d={`M ${x + 380 + k * 50} 100 l -16 110 l 32 0 Z`} fill="#7f9b4f" />)}
        </g>
      ),
    )}
    <rect y={GROUND} width={1080} height={384} fill="#8a5a36" />
    {tile(s, 1, 200, (x) => <line x1={x} y1={GROUND} x2={x - 50} y2={1920} stroke="#5e3a22" strokeWidth={4} />)}
    <path d={`M 0 ${GROUND + 40} L 1080 ${GROUND + 40} L 1080 ${GROUND + 140} L 0 ${GROUND + 140} Z`} fill="#b3343a" />
    {Array.from({ length: 26 }, (_, i) => (
      <circle key={i} cx={(rnd(i) * 1080 + t * 20 * (0.5 + rnd(i, 1))) % 1080} cy={500 + rnd(i, 2) * 1000 + 20 * Math.sin(t + i)} r={2 + rnd(i, 3) * 3} fill="#fff6d0" opacity={0.7} />
    ))}
    <ellipse cx={CX + 40} cy={GROUND + 4} rx={110} ry={10} fill="rgba(60,30,10,0.3)" />
  </g>
);

const WORLDS: Record<StyleId, React.FC<W>> = {
  claymation: ClayWorld, "pixar-3d": PixarWorld, crayon: CrayonWorld, "needle-felt": FeltWorld, "cinematic-3d": CineWorld,
  "neon-lines": NeonWorld, "tin-toy": TinWorld, sand: SandWorld, "rubber-hose": HoseWorld, "fairytale-anime": AnimeWorld,
};

// Full-frame overlays that sell the medium (grain, scratches, iris…).
const Overlay: React.FC<{ style: StyleId; f: number }> = ({ style, f }) => {
  if (style === "rubber-hose")
    return (
      <g>
        <rect width={1080} height={1920} filter="url(#grain)" opacity={0.22} style={{ mixBlendMode: "multiply" }} />
        {[0, 1].map((k) => rnd(f, k) > 0.5 && <line key={k} x1={rnd(f, k + 2) * 1080} y1={0} x2={rnd(f, k + 2) * 1080 + 6} y2={1920} stroke="#fff" strokeWidth={2} opacity={0.5} />)}
        <rect width={1080} height={1920} fill="#000" opacity={0.06 * rnd(f, 9)} />
        <defs><radialGradient id="iris" cx="0.5" cy="0.5" r="0.62"><stop offset="0.72" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="1" /></radialGradient></defs>
        <rect width={1080} height={1920} fill="url(#iris)" />
      </g>
    );
  if (style === "claymation" || style === "needle-felt" || style === "tin-toy" || style === "cinematic-3d")
    return <rect width={1080} height={1920} filter="url(#grain)" opacity={style === "cinematic-3d" ? 0.05 : 0.08} style={{ mixBlendMode: "overlay" }} />;
  if (style === "crayon") return <rect width={1080} height={1920} filter="url(#grain)" opacity={0.1} style={{ mixBlendMode: "multiply" }} />;
  return null;
};

export const StyledWalk: React.FC<{ style: StyleId; dim?: number; blur?: number }> = ({ style, dim = 0, blur = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const look = L[style];
  const cf = Math.floor(frame / look.charStep) * look.charStep;
  const wf = Math.floor(frame / look.worldStep) * look.worldStep;
  const tc = cf / fps;
  const tw = wf / fps;
  const s = tw * WALK_SPEED;
  const World = WORLDS[style];
  const seed = Math.floor(frame / look.charStep);
  return (
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ position: "absolute", inset: 0, filter: `${style === "rubber-hose" ? "grayscale(1) contrast(1.15)" : ""} ${blur ? `blur(${blur}px)` : ""}` || undefined }}>
      <Filters seed={seed} />
      <World s={s} f={wf} t={tw} />
      {style === "neon-lines" && (
        <g transform={`translate(0 ${GROUND * 2}) scale(1 -1)`} opacity={0.22}>
          <Walker t={tc} look={look} style={style} />
        </g>
      )}
      {style === "cinematic-3d" && (
        <g transform={`translate(0 ${GROUND * 2}) scale(1 -1)`} opacity={0.12} filter="url(#dof2)">
          <Walker t={tc} look={look} style={style} />
        </g>
      )}
      <Walker t={tc} look={look} style={style} />
      {style === "claymation" && <ClayFG s={s} f={wf} t={tw} />}
      <Overlay style={style} f={wf} />
      {dim > 0 && <rect width={1080} height={1920} fill="#000" opacity={dim} />}
    </svg>
  );
};

export const STYLE_IDS = Object.keys(L) as StyleId[];
export { Floor };
