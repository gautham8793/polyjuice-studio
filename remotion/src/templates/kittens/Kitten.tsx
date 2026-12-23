// Code-drawn newborn kitten (SVG <g>), local coords: body centre (0,0), ground at y = +170.
// Head yaw (`look`, -1 = facing screen-left … +1 = screen-right) slides the face across the head
// for a pseudo-3D turn; `mouth` (0..1) is the lip-sync opening from the voice envelope.
import React from "react";

export type KittenLook = {
  look: number; // -1..1 head yaw
  tilt: number; // degrees
  mouth: number; // 0..1 open
  lid: number; // 0 open .. 1 closed (upper lid)
  lidSlant: number; // -1 cross .. +1 worried
  happy: number; // 0..1 crossfade to ^ ^ eyes
  eyeSize: number;
  pupil: number;
  earDown: number; // 0..1
  puff: number; // 0..1 puffed cheeks (pout)
  smile: number; // 0..1
  bow: number; // 0..1 pink bow on head
  sweat: number; // 0..1
  pawUp: number; // 0..1 front paw pushes forward
  tailWag: number; // radians-ish phase input
  breath: number; // frame for breathing
  bob: number; // extra head bob (px)
  puffBody: number; // 1 = normal
};

export type Palette = {
  fur: string;
  furLight: string;
  furDark: string;
  outline: string;
  stripe?: string;
  innerEar: string;
  iris: [string, string];
};

export const GINGER: Palette = {
  fur: "#f5a04a",
  furLight: "#ffe6c4",
  furDark: "#dd7a2c",
  outline: "#a8521c",
  stripe: "#cf6421",
  innerEar: "#ffb3b8",
  iris: ["#8fd0ff", "#2f74c9"],
};

export const SNOWY: Palette = {
  fur: "#fffdfa",
  furLight: "#ffffff",
  furDark: "#e3dde8",
  outline: "#9a8fa6",
  innerEar: "#ffb8c6",
  iris: ["#c2ecff", "#5a9fe0"],
};

// Ellipse with soft scalloped fluff on the edge.
export const fluff = (cx: number, cy: number, rx: number, ry: number, bumps: number, amp: number, phase = 0) => {
  const steps = bumps * 10;
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const k = 1 + amp * Math.pow(Math.abs(Math.sin((bumps * a) / 2 + phase)), 0.7);
    const x = cx + Math.cos(a) * rx * k;
    const y = cy + Math.sin(a) * ry * k;
    d += `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)} `;
  }
  return d + "Z";
};

export const BowShape: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M0 0 C -18 -30 -62 -34 -60 0 C -62 34 -18 30 0 0 Z" fill="#ff7fa8" stroke="#d94f80" strokeWidth={4} strokeLinejoin="round" />
    <path d="M0 0 C 18 -30 62 -34 60 0 C 62 34 18 30 0 0 Z" fill="#ff7fa8" stroke="#d94f80" strokeWidth={4} strokeLinejoin="round" />
    <path d="M-44 -6 C -34 -14 -22 -10 -14 -4" stroke="#ffc4d8" strokeWidth={5} fill="none" strokeLinecap="round" />
    <path d="M44 -6 C 34 -14 22 -10 14 -4" stroke="#ffc4d8" strokeWidth={5} fill="none" strokeLinecap="round" />
    <ellipse cx={0} cy={0} rx={15} ry={17} fill="#ff5c93" stroke="#d94f80" strokeWidth={4} />
    <circle cx={-6} cy={-6} r={4} fill="#ffd1e1" />
  </g>
);

const Eye: React.FC<{ id: string; cx: number; cy: number; sx: number; side: -1 | 1; k: KittenLook; p: Palette }> = ({ id, cx, cy, sx, side, k, p }) => {
  const rx = 31 * k.eyeSize;
  const ry = 37 * k.eyeSize;
  const lid = Math.min(1, Math.max(0, k.lid));
  // lid edge angle: cross = inner corner down; worried = inner corner up. side -1 = screen-left eye (inner = right)
  const ang = -side * k.lidSlant * 22;
  const lidY = -ry - 6 + lid * (2 * ry + 8);
  const shut = Math.max(0, Math.min(1, (lid - 0.72) / 0.2)); // nearly closed -> draw a lash curve instead
  const openOp = (1 - k.happy) * (1 - shut);
  return (
    <g transform={`translate(${cx} ${cy}) scale(${sx} 1)`}>
      <defs>
        <clipPath id={`${id}-clip`}>
          <ellipse cx={0} cy={0} rx={rx} ry={ry} />
        </clipPath>
        <radialGradient id={`${id}-iris`} cx="50%" cy="38%" r="70%">
          <stop offset="0%" stopColor={p.iris[0]} />
          <stop offset="100%" stopColor={p.iris[1]} />
        </radialGradient>
      </defs>
      {openOp > 0.01 && (
        <g opacity={openOp}>
          <ellipse cx={0} cy={0} rx={rx} ry={ry} fill={`url(#${id}-iris)`} />
          <g clipPath={`url(#${id}-clip)`}>
            <ellipse cx={k.look * 6} cy={3} rx={19 * k.pupil * k.eyeSize} ry={24 * k.pupil * k.eyeSize} fill="#1d1626" />
            <circle cx={-10 + k.look * 4} cy={-14} r={10.5 * k.eyeSize} fill="#fff" />
            <circle cx={11 + k.look * 4} cy={12} r={5 * k.eyeSize} fill="#fff" opacity={0.95} />
            <circle cx={-14} cy={16} r={2.6} fill="#fff" opacity={0.7} />
            {lid > 0.01 && (
              <g transform={`rotate(${ang})`}>
                <rect x={-rx - 20} y={-ry - 60} width={rx * 2 + 40} height={lidY + ry + 60} fill={p.fur} />
                <line x1={-rx - 10} x2={rx + 10} y1={lidY} y2={lidY} stroke="#3b2730" strokeWidth={5} strokeLinecap="round" />
              </g>
            )}
          </g>
          <ellipse cx={0} cy={0} rx={rx} ry={ry} fill="none" stroke="#3b2730" strokeWidth={4.5} />
        </g>
      )}
      {shut * (1 - k.happy) > 0.01 && (
        <g opacity={shut * (1 - k.happy)} transform={`rotate(${ang * 0.6})`}>
          <path d="M -26 2 Q 0 20 26 2" stroke="#3b2730" strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d="M -24 4 l -10 -6 M 24 4 l 10 -6" stroke="#3b2730" strokeWidth={5} strokeLinecap="round" />
        </g>
      )}
      {k.happy > 0.01 && (
        <path d="M -24 8 Q 0 -20 24 8" stroke="#3b2730" strokeWidth={7} fill="none" strokeLinecap="round" opacity={k.happy} />
      )}
    </g>
  );
};

const Ear: React.FC<{ x: number; y: number; rot: number; s: number; p: Palette }> = ({ x, y, rot, s, p }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M -44 10 Q -40 -52 -4 -74 Q 6 -78 14 -68 Q 42 -36 44 10 Z" fill={p.fur} stroke={p.outline} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -26 4 Q -24 -38 -2 -54 Q 22 -30 26 4 Z" fill={p.innerEar} />
    <path d="M -10 -20 L -4 -44 M 4 -18 L 8 -40" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.7} />
  </g>
);

export const Kitten: React.FC<{ id: string; p: Palette; k: KittenLook; tailSide?: 1 | -1 }> = ({ id, p, k, tailSide = 1 }) => {
  const breathe = Math.sin(k.breath / 14) * 0.018;
  const L = k.look;
  const fx = L * 50; // face offset
  const wag = Math.sin(k.tailWag) * 14;
  const headY = -118 + k.bob + Math.sin(k.breath / 14) * 2;
  const nearL = 1 - Math.max(0, L) * 0.38; // screen-left eye shrinks when looking right
  const nearR = 1 - Math.max(0, -L) * 0.38;
  const mo = Math.max(0, Math.min(1, k.mouth));
  const mw = 15 + mo * 11;
  const mh = 4 + mo * 30;
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-body`} cx="45%" cy="30%" r="75%">
          <stop offset="0%" stopColor={p.furLight} />
          <stop offset="55%" stopColor={p.fur} />
          <stop offset="100%" stopColor={p.furDark} />
        </radialGradient>
        <radialGradient id={`${id}-head`} cx={`${45 + L * 12}%`} cy="35%" r="72%">
          <stop offset="0%" stopColor={p.furLight} />
          <stop offset="50%" stopColor={p.fur} />
          <stop offset="100%" stopColor={p.furDark} />
        </radialGradient>
      </defs>
      {/* soft contact shadow */}
      <ellipse cx={0} cy={172} rx={150} ry={24} fill="#3d5d66" opacity={0.25} />
      {/* tail */}
      <g transform={`translate(${tailSide * 78} 120) rotate(${tailSide * wag})`}>
        <path
          d={`M 0 0 C ${tailSide * 70} 10 ${tailSide * 110} -20 ${tailSide * 100} -80`}
          stroke={p.outline}
          strokeWidth={40}
          fill="none"
          strokeLinecap="round"
        />
        <path
          d={`M 0 0 C ${tailSide * 70} 10 ${tailSide * 110} -20 ${tailSide * 100} -80`}
          stroke={p.fur}
          strokeWidth={33}
          fill="none"
          strokeLinecap="round"
        />
        {p.stripe && (
          <path
            d={`M ${tailSide * 52} -4 l ${tailSide * 10} 26 M ${tailSide * 86} -22 l ${tailSide * 22} 12 M ${tailSide * 102} -56 l ${tailSide * 20} 0`}
            stroke={p.stripe}
            strokeWidth={9}
            strokeLinecap="round"
          />
        )}
      </g>
      <g transform={`translate(0 170) scale(${k.puffBody * (1 + breathe)} ${k.puffBody * (1 - breathe * 0.5)}) translate(0 -170)`}>
        {/* haunches */}
        <path d={fluff(-84, 112, 62, 54, 9, 0.06, 0.3)} fill={`url(#${id}-body)`} stroke={p.outline} strokeWidth={4} />
        <path d={fluff(84, 112, 62, 54, 9, 0.06, 1.1)} fill={`url(#${id}-body)`} stroke={p.outline} strokeWidth={4} />
        {/* body */}
        <path d={fluff(0, 50, 106, 112, 14, 0.045, 0.6)} fill={`url(#${id}-body)`} stroke={p.outline} strokeWidth={4} />
        <path d={fluff(0, 78, 60, 70, 10, 0.07, 0.2)} fill={p.furLight} opacity={0.95} />
        {p.stripe && (
          <g stroke={p.stripe} strokeWidth={10} strokeLinecap="round" fill="none" opacity={0.85}>
            <path d="M -96 20 q 18 6 30 0" />
            <path d="M -100 56 q 18 6 30 0" />
            <path d="M 96 20 q -18 6 -30 0" />
            <path d="M 100 56 q -18 6 -30 0" />
          </g>
        )}
        {/* front paws */}
        <g transform={`translate(-38 ${158 - k.pawUp * 0}) `}>
          <ellipse cx={0} cy={0} rx={31} ry={21} fill={p.furLight} stroke={p.outline} strokeWidth={4} />
          <path d="M -9 6 v 9 M 6 6 v 9" stroke={p.outline} strokeWidth={3} strokeLinecap="round" />
        </g>
        <g transform={`translate(${38 + k.pawUp * 46} ${158 - k.pawUp * 10}) rotate(${-k.pawUp * 12})`}>
          <ellipse cx={0} cy={0} rx={31} ry={21} fill={p.furLight} stroke={p.outline} strokeWidth={4} />
          <path d="M -9 6 v 9 M 6 6 v 9" stroke={p.outline} strokeWidth={3} strokeLinecap="round" />
        </g>
      </g>
      {/* head */}
      <g transform={`translate(0 ${headY}) rotate(${k.tilt})`}>
        <Ear x={-90 + L * 30} y={-74} rot={-26 - k.earDown * 48} s={(1 - Math.max(0, L) * 0.12) * 1} p={p} />
        <Ear x={90 + L * 30} y={-74} rot={26 + k.earDown * 48} s={(1 - Math.max(0, -L) * 0.12) * 1} p={p} />
        <path d={fluff(0, 0, 150, 126, 22, 0.035, 0.4)} fill={`url(#${id}-head)`} stroke={p.outline} strokeWidth={4.5} />
        {/* cheek fluff tufts */}
        <path d={`M ${-146 + L * 10} 30 l -16 10 l 18 4 l -12 12 l 20 -2`} fill={p.fur} stroke={p.outline} strokeWidth={3.5} strokeLinejoin="round" />
        <path d={`M ${146 + L * 10} 30 l 16 10 l -18 4 l 12 12 l -20 -2`} fill={p.fur} stroke={p.outline} strokeWidth={3.5} strokeLinejoin="round" />
        {p.stripe && (
          <g stroke={p.stripe} strokeWidth={10} strokeLinecap="round" fill="none">
            <path d={`M ${fx * 0.8 - 30} -112 q 4 18 8 30`} />
            <path d={`M ${fx * 0.8} -122 v 36`} />
            <path d={`M ${fx * 0.8 + 30} -112 q -4 18 -8 30`} />
          </g>
        )}
        {/* muzzle */}
        <ellipse cx={fx * 1.05} cy={46} rx={60} ry={40} fill={p.furLight} opacity={0.9} />
        {/* blush */}
        <ellipse cx={-84 + fx * 0.85} cy={42} rx={26 * (1 + k.puff * 0.45)} ry={15 * (1 + k.puff * 0.35)} fill="#ff8fa6" opacity={0.42 + k.puff * 0.25} />
        <ellipse cx={84 + fx * 0.85} cy={42} rx={26 * (1 + k.puff * 0.45)} ry={15 * (1 + k.puff * 0.35)} fill="#ff8fa6" opacity={0.42 + k.puff * 0.25} />
        <Eye id={`${id}-eL`} cx={-54 + fx * (L > 0 ? 1.08 : 0.95)} cy={-6} sx={nearL} side={-1} k={k} p={p} />
        <Eye id={`${id}-eR`} cx={54 + fx * (L < 0 ? 1.08 : 0.95)} cy={-6} sx={nearR} side={1} k={k} p={p} />
        {/* nose + mouth */}
        <g transform={`translate(${fx * 1.08} 30)`}>
          {mo > 0.04 ? (
            <g>
              <path d={`M ${-mw} 12 Q 0 8 ${mw} 12 Q ${mw * 0.9} ${mh + 12} 0 ${mh + 15} Q ${-mw * 0.9} ${mh + 12} ${-mw} 12 Z`} fill="#6e2336" stroke="#3b2730" strokeWidth={3.5} strokeLinejoin="round" />
              <ellipse cx={0} cy={mh * 0.78 + 11} rx={mw * 0.58} ry={Math.max(2, mh * 0.3)} fill="#ff7f98" />
            </g>
          ) : k.puff > 0.35 ? (
            <path d="M -8 18 Q 0 13 8 18" stroke="#3b2730" strokeWidth={4} fill="none" strokeLinecap="round" />
          ) : (
            <path
              d={`M -16 ${12 - k.smile * 2} Q -8 ${22 + k.smile * 4} 0 13 Q 8 ${22 + k.smile * 4} 16 ${12 - k.smile * 2}`}
              stroke="#3b2730"
              strokeWidth={4}
              fill="none"
              strokeLinecap="round"
            />
          )}
          <path d="M 0 6 V 13" stroke="#3b2730" strokeWidth={3.5} strokeLinecap="round" />
          <path d="M -12 -4 Q 0 -8 12 -4 Q 8 6 0 8 Q -8 6 -12 -4 Z" fill="#ff8aa1" stroke="#d45a78" strokeWidth={2.5} strokeLinejoin="round" />
          <ellipse cx={-3} cy={-3} rx={3.5} ry={2} fill="#fff" opacity={0.8} />
        </g>
        {/* whiskers */}
        <g stroke={p.outline} strokeWidth={2.4} strokeLinecap="round" opacity={0.55} fill="none">
          <path d={`M ${fx - 48} 40 q -40 -8 -78 -4`} />
          <path d={`M ${fx - 48} 50 q -40 0 -78 8`} />
          <path d={`M ${fx + 48} 40 q 40 -8 78 -4`} />
          <path d={`M ${fx + 48} 50 q 40 0 78 8`} />
        </g>
        {k.bow > 0.01 && (
          <g transform={`translate(${70 + L * 30} -104) rotate(18) scale(${k.bow})`}>
            <BowShape s={1.05} />
          </g>
        )}
        {k.sweat > 0.01 && (
          <g transform={`translate(${-120 + L * 20} ${-70 + (1 - k.sweat) * -20})`} opacity={k.sweat}>
            <path d="M 0 -30 Q 18 0 14 12 Q 8 26 -4 22 Q -16 16 -12 2 Q -8 -12 0 -30 Z" fill="#9fdcff" stroke="#4a9fd6" strokeWidth={3.5} />
            <ellipse cx={-3} cy={6} rx={3} ry={6} fill="#fff" opacity={0.8} />
          </g>
        )}
      </g>
    </g>
  );
};
