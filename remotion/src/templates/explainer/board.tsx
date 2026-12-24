// "sl" scenes: the reel is a game of Saanp Seedhi (snakes and ladders). Each scene is one move: the dice rolls,
// the brand's blue pawn hops square by square and climbs a ladder when the story jumps ahead. The big company is
// the snake on the board. Square 40 = TRICK (locked until the lesson). A real photo card sits on top (whole, via
// FullImg) and flips like a tile when the photo changes. Retention: tile-flip scene entry, chequer-tile exit wipe,
// dice roll + hop animation, "SEEDHI!" payoff on every ladder, "AGLI CHAAL" teaser in the last 50 frames,
// "BAS AUR n GHAR" final stretch, confetti, camera punches. Modes:
//   hook    sunburst card with a word-slam ad line, swaps to a photo, chips + logo
//   photos  title + photos + chips
//   price   two price tags (big brand struck out) + a guess-the-price quiz
//   bars    two bars racing over years, the underdog's crown, + chips
//   poll    A/B option cards + comment prompt
//   heart   photos + a framed name + stamp
//   lesson  points + brand asset; square 40 unlocks
// Copyrighted characters are never drawn (the brand's packet girl included). No emojis, no sound effects.
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { FullImg } from "../../components/FullImg";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { SlStep, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const BLUE = "#0057B8";
const NAVY = "#062B5C";
const YEL = "#FFD400";
const RED = "#E4002B";
const MINT = "#32CEAD";
const PINK = "#FF2E88";
const PURP = "#7C4DFF";
const PARTY = [YEL, "#FFFFFF", PINK, MINT, PURP, RED];
const CELLS = [YEL, MINT, PINK, "#FFFFFF", PURP, "#FF8A00"];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

// board geometry: 10 columns x 4 rows, squares 1..40 numbered boustrophedon from the bottom left
const BX = 40;
const BY = 1050;
const CW = 100;
const CH = 100;
const cellXY = (n: number) => {
  const i = Math.max(1, Math.min(40, n)) - 1;
  const row = Math.floor(i / 10);
  const col = row % 2 === 0 ? i % 10 : 9 - (i % 10);
  return { x: BX + col * CW + CW / 2, y: BY + (3 - row) * CH + CH / 2 };
};

const useSl = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const sl = props.scene.sl as SlStep;
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const words = props.words as Word[] | undefined;
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  return { frame, fps, dur: durationInFrames, theme, sl, src, cue, logo: props.scene.logo };
};

const seq = (items: { cue?: string }[] | undefined, cue: (c: string | undefined, a: number, f: number) => number, first = 6, gap = 30) => {
  const ats: number[] = [];
  (items ?? []).forEach((it, i) => ats.push(Math.max(i ? ats[i - 1] + 4 : first, cue(it.cue, i ? ats[i - 1] : 0, i ? ats[i - 1] + gap : first + 4))));
  return ats;
};

const Burst: React.FC<{ at?: number; x?: number; y?: number; n?: number }> = ({ at = 0, x = 540, y = 420, n = 36 }) => {
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < 0 || f > 26) return null;
  const k = interpolate(f, [0, 26], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 8 }}>
      {Array.from({ length: n }, (_, i) => {
        const ang = random(`sa${i}${at}`) * Math.PI * 2;
        const v = 300 + random(`sv${i}${at}`) * 600;
        return <div key={i} style={{ position: "absolute", left: x + Math.cos(ang) * v * k, top: y + Math.sin(ang) * v * k + 700 * k * k, width: 22 + (i % 3) * 8, height: 12, backgroundColor: PARTY[i % PARTY.length], opacity: 1 - k * 0.7, transform: `rotate(${f * (12 + i) + i * 30}deg)` }} />;
      })}
    </div>
  );
};

const Dice: React.FC<{ value: number; at: number }> = ({ value, at }) => {
  const frame = useCurrentFrame();
  const rolling = frame >= at - 16 && frame < at;
  const v = rolling ? 1 + Math.floor(random(`d${Math.floor(frame / 2)}`) * 6) : value;
  const pips: Record<number, [number, number][]> = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] };
  const rot = rolling ? (frame - at) * 37 : interpolate(frame - at, [0, 8], [-25, 0], clamp);
  const s = rolling ? 1.1 : 1 + (frame >= at ? 0.25 * Math.max(0, 1 - (frame - at) / 8) : 0);
  return (
    <div style={{ width: 104, height: 104, borderRadius: 22, backgroundColor: "#FFFFFF", border: `5px solid ${NAVY}`, boxShadow: "0 12px 0 #00000055", position: "relative", transform: `rotate(${rot}deg) scale(${s})` }}>
      {(pips[v] ?? []).map(([c, r], i) => <div key={i} style={{ position: "absolute", left: 14 + c * 28, top: 14 + r * 28, width: 20, height: 20, borderRadius: 10, backgroundColor: v === 1 ? RED : NAVY }} />)}
    </div>
  );
};

const Pawn: React.FC<{ size?: number }> = ({ size = 82 }) => (
  <svg width={size} height={size * 1.3} viewBox="0 0 40 52">
    <ellipse cx="20" cy="48" rx="16" ry="4" fill="#00000055" />
    <path d="M8 46 Q8 36 14 32 Q12 26 14 22 L26 22 Q28 26 26 32 Q32 36 32 46 Z" fill={BLUE} stroke="#FFFFFF" strokeWidth="2.5" />
    <circle cx="20" cy="14" r="10" fill={BLUE} stroke="#FFFFFF" strokeWidth="2.5" />
    <circle cx="17" cy="11" r="3" fill="#FFFFFF88" />
  </svg>
);

// pawn position over time: hops p0 → landing square, then climbs a ladder (or slides a snake) to p1
const pawnAt = (frame: number, at: number, p0: number, p1: number, ladder?: [number, number]) => {
  const land = ladder ? ladder[0] : p1;
  const steps = Math.max(0, land - p0);
  const hop = 7;
  const f = frame - at;
  if (f < 0) return { ...cellXY(p0), lift: 0, climbing: false, done: false, sq: p0 };
  if (f < steps * hop) {
    const i = Math.floor(f / hop);
    const t = (f % hop) / hop;
    const a = cellXY(p0 + i);
    const b = cellXY(p0 + i + 1);
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, lift: Math.sin(t * Math.PI) * 34, climbing: false, done: false, sq: p0 + i };
  }
  const g = f - steps * hop;
  if (ladder && g < 22) {
    const a = cellXY(ladder[0]);
    const b = cellXY(ladder[1]);
    const t = ease(g / 22);
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, lift: 10, climbing: true, done: false, sq: ladder[0] };
  }
  return { ...cellXY(p1), lift: 0, climbing: false, done: true, sq: p1 };
};

const LadderSvg: React.FC<{ a: number; b: number; hot: boolean }> = ({ a, b, hot }) => {
  const A = cellXY(a);
  const B = cellXY(b);
  const dx = B.x - A.x;
  const dy = B.y - A.y;
  const L = Math.hypot(dx, dy);
  const nx = (-dy / L) * 16;
  const ny = (dx / L) * 16;
  const rungs = Math.floor(L / 34);
  const c = hot ? "#FFFFFF" : "#8B5A2B";
  return (
    <g style={{ filter: hot ? `drop-shadow(0 0 12px ${YEL})` : undefined }}>
      <line x1={A.x + nx} y1={A.y + ny} x2={B.x + nx} y2={B.y + ny} stroke={c} strokeWidth="8" strokeLinecap="round" />
      <line x1={A.x - nx} y1={A.y - ny} x2={B.x - nx} y2={B.y - ny} stroke={c} strokeWidth="8" strokeLinecap="round" />
      {Array.from({ length: rungs }, (_, i) => {
        const t = (i + 0.5) / rungs;
        const x = A.x + dx * t;
        const y = A.y + dy * t;
        return <line key={i} x1={x + nx} y1={y + ny} x2={x - nx} y2={y - ny} stroke={hot ? YEL : "#C88A4A"} strokeWidth="6" strokeLinecap="round" />;
      })}
    </g>
  );
};

const SnakeSvg: React.FC<{ head: number; tail: number; label?: string }> = ({ head, tail, label }) => {
  const frame = useCurrentFrame();
  const H = cellXY(head);
  const T = cellXY(tail);
  const pts = Array.from({ length: 24 }, (_, i) => {
    const t = i / 23;
    const x = H.x + (T.x - H.x) * t;
    const y = H.y + (T.y - H.y) * t;
    const dx = T.x - H.x;
    const dy = T.y - H.y;
    const L = Math.hypot(dx, dy);
    const w = Math.sin(t * Math.PI * 3 + frame / 6) * 22 * (1 - t * 0.4);
    return [x + (-dy / L) * w, y + (dx / L) * w];
  });
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  return (
    <g>
      <path d={d} fill="none" stroke="#1B7F3A" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#7CD957" strokeWidth="10" strokeLinecap="round" strokeDasharray="10 14" />
      <circle cx={pts[0][0]} cy={pts[0][1]} r="20" fill="#1B7F3A" />
      <circle cx={pts[0][0] - 7} cy={pts[0][1] - 5} r="5" fill="#FFFFFF" />
      <circle cx={pts[0][0] + 7} cy={pts[0][1] - 5} r="5" fill="#FFFFFF" />
      <circle cx={pts[0][0] - 7} cy={pts[0][1] - 5} r="2.5" fill="#000" />
      <circle cx={pts[0][0] + 7} cy={pts[0][1] - 5} r="2.5" fill="#000" />
      {label && (
        <g transform={`translate(${pts[0][0]}, ${pts[0][1] - 34})`}>
          <rect x={-92} y={-20} width={184} height={34} rx={8} fill="#1B7F3A" stroke="#FFFFFF" strokeWidth="2" />
          <text x={0} y={4} textAnchor="middle" fontFamily="Montserrat, sans-serif" fontWeight={900} fontSize={18} fill="#FFFFFF">{label}</text>
        </g>
      )}
    </g>
  );
};

// a whole photo card that flips like a tile when the photo changes
const PhotoCard: React.FC<{ photos: { asset: string; label?: string }[]; ats: number[]; src: (a?: string | null) => string | undefined }> = ({ photos, ats, src }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  const idx = Math.max(0, ats.filter((a) => frame >= a).length - 1);
  const a = ats[idx] ?? 0;
  const k = idx > 0 ? interpolate(frame - a, [0, 12], [0, 1], clamp) : 1;
  const showPrev = idx > 0 && k < 0.5;
  const p = showPrev ? photos[idx - 1] : photos[idx];
  if (!p) return null;
  const rot = idx > 0 ? (k < 0.5 ? k * 180 : (k - 1) * 180) : 0;
  return (
    <div style={{ position: "absolute", inset: 0, transform: `perspective(1600px) rotateY(${rot}deg)` }}>
      <FullImg src={src(p.asset)!} from={showPrev ? ats[idx - 1] ?? 0 : a} />
      {p.label && !showPrev && <div style={{ position: "absolute", left: 18, bottom: 18, padding: "6px 16px", borderRadius: 8, backgroundColor: YEL, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: NAVY, textTransform: "uppercase", transform: `scale(${interpolate(frame, [a + 8, a + 16], [0, 1], clamp)})`, transformOrigin: "left" }}>{p.label}</div>}
    </div>
  );
};

const WordSlam: React.FC<{ text: string; from: number; gap?: number; size: number }> = ({ text, from, gap = 5, size }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 24px", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1.02, textTransform: "uppercase", color: "#FFFFFF", padding: "0 30px" }}>
      {text.split(" ").map((w, i) => {
        const a = from + i * gap;
        if (frame < a) return <span key={i} style={{ opacity: 0 }}>{w}</span>;
        const k = interpolate(frame, [a, a + 6], [0, 1], { ...clamp, easing: ease });
        return <span key={i} style={{ display: "inline-block", color: i === text.split(" ").length - 1 ? YEL : "#FFFFFF", transform: `scale(${2.4 - 1.4 * k}) rotate(${(1 - k) * (i % 2 ? 8 : -8)}deg)`, textShadow: `0 8px 0 ${NAVY}` }}>{w}</span>;
      })}
    </div>
  );
};

const Chip: React.FC<{ text: string; at: number; x: number; y: number; bg?: string; fg?: string; size?: number; tilt?: number }> = ({ text, at, x, y, bg = "#FFFFFF", fg = NAVY, size = 46, tilt = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, padding: "10px 24px", borderRadius: 14, backgroundColor: bg, border: `4px solid ${NAVY}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, color: fg, textTransform: "uppercase", whiteSpace: "nowrap", boxShadow: `6px 6px 0 ${NAVY}`, transform: `rotate(${tilt}deg) scale(${pop(frame, at, fps, 10)})`, transformOrigin: "left" }}>
      <EmphasisText text={text} emphasisColor={fg === NAVY ? RED : YEL} />
    </div>
  );
};

const Title: React.FC<{ text: string; at: number; top?: number; size?: number }> = ({ text, at, top = 690, size = 72 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  const q = pop(frame, at, fps, 12);
  return (
    <div style={{ position: "absolute", left: 40, top, width: 1000, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1.02, color: "#FFFFFF", textTransform: "uppercase", textShadow: `0 6px 0 ${NAVY}`, opacity: Math.min(1, q * 2), transform: `translateY(${(1 - q) * 40}px)` }}>
      <EmphasisText text={text} emphasisColor={YEL} />
    </div>
  );
};

// the game frame: sky background, top bar, photo card, board, dice, transitions, teaser, caption strip
const Game: React.FC<{ sl: SlStep; card: React.ReactNode; children?: React.ReactNode; moveAt: number; punches?: number[]; finale?: boolean }> = ({ sl, card, children, moveAt, punches = [], finale }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const theme = useTheme();
  const acc = sl.accent ?? YEL;
  const p0 = sl.p0 ?? 1;
  const p1 = sl.p1 ?? p0;
  const pw = pawnAt(frame, moveAt, p0, p1, sl.ladder);
  const landAt = moveAt + Math.max(0, (sl.ladder ? sl.ladder[0] : p1) - p0) * 7;
  const climbEnd = landAt + 22;
  const punch = Math.max(0, ...[...punches, ...(sl.ladder ? [climbEnd] : [])].map((p) => (frame >= p && frame < p + 10 ? 1 - (frame - p) / 10 : 0)));
  const inK = interpolate(frame, [0, 12], [0, 1], { ...clamp, easing: ease });
  const nextAt = durationInFrames - 50;
  const left = 40 - (pw.done ? p1 : pw.sq);
  const ladders = sl.ladders ?? [];
  const snakes = sl.snakes ?? [];
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${BLUE} 0%, ${NAVY} 70%)`, overflow: "hidden" }}>
      {/* rotating sunburst */}
      <div style={{ position: "absolute", left: 540, top: 420, width: 0, height: 0, transform: `rotate(${frame * 0.4}deg)` }}>
        {Array.from({ length: 16 }, (_, i) => <div key={i} style={{ position: "absolute", left: -40, top: -1400, width: 80, height: 1400, background: `linear-gradient(0deg, ${acc}33, transparent)`, transformOrigin: "40px 1400px", transform: `rotate(${i * 22.5}deg)` }} />)}
      </div>
      {/* falling soap bubbles */}
      {Array.from({ length: 12 }, (_, i) => {
        const y = ((frame * (1.2 + (i % 4) * 0.4) + i * 170) % 2100) - 100;
        const x = 60 + ((i * 97) % 960) + Math.sin(frame / 20 + i) * 20;
        const r = 14 + (i % 4) * 8;
        return <div key={i} style={{ position: "absolute", left: x, top: 1900 - y, width: r * 2, height: r * 2, borderRadius: r, border: "3px solid #FFFFFF55", background: "radial-gradient(circle at 30% 30%, #FFFFFF66, transparent 60%)" }} />;
      })}
      <div style={{ position: "absolute", inset: 0, transform: `perspective(2200px) rotateX(${(1 - inK) * -70}deg) scale(${1 + punch * 0.05})`, transformOrigin: "540px 0px", opacity: Math.min(1, inK * 1.5) }}>
        {/* top bar */}
        <div style={{ position: "absolute", left: 40, right: 40, top: 34, height: 70, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: "#FFFFFF" }}>
            <div style={{ padding: "4px 14px", borderRadius: 10, backgroundColor: YEL, color: NAVY }}>SAANP SEEDHI</div>
            <span style={{ color: "#FFFFFFCC", fontSize: 30 }}>· AEM GAME</span>
          </div>
          <div style={{ padding: "6px 18px", borderRadius: 30, backgroundColor: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: NAVY }}>
            CHAAL {sl.n ?? 1}/{sl.total ?? 7}
          </div>
        </div>
        {/* photo card */}
        <div style={{ position: "absolute", left: 40, top: 120, width: 1000, height: 550, borderRadius: 26, overflow: "hidden", border: `8px solid ${acc}`, boxShadow: `0 0 0 6px ${NAVY}, 0 20px 40px #00000088`, backgroundColor: "#000" }}>
          {card}
          {/* teaser */}
          {sl.next && frame >= nextAt && (
            <div style={{ position: "absolute", right: 16, bottom: 16, padding: "10px 20px", borderRadius: 14, backgroundColor: RED, border: "4px solid #FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 34, color: "#FFFFFF", textTransform: "uppercase", transform: `rotate(-3deg) scale(${pop(frame, nextAt, fps, 9)})`, boxShadow: "0 10px 20px #00000088" }}>
              <span style={{ color: YEL }}>AGLI CHAAL:</span> <EmphasisText text={sl.next} emphasisColor={YEL} />
            </div>
          )}
        </div>
        {children}
        {/* board */}
        <div style={{ position: "absolute", left: BX - 12, top: BY - 12, width: 10 * CW + 24, height: 4 * CH + 24, borderRadius: 22, backgroundColor: NAVY, border: `6px solid ${YEL}`, boxShadow: "0 18px 30px #00000088" }} />
        {Array.from({ length: 40 }, (_, i) => {
          const n = i + 1;
          const c = cellXY(n);
          const fin = n === 40;
          const passed = n <= (pw.done ? p1 : pw.sq);
          return (
            <div key={n} style={{ position: "absolute", left: c.x - CW / 2 + 3, top: c.y - CH / 2 + 3, width: CW - 6, height: CH - 6, borderRadius: 12, backgroundColor: fin ? (finale ? MINT : "#FFD40033") : passed ? CELLS[i % CELLS.length] : `${CELLS[i % CELLS.length]}55`, border: fin ? `4px dashed ${YEL}` : "none", display: "flex", alignItems: "flex-start", justifyContent: "flex-start", padding: 6, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: fin ? 24 : 22, color: passed || fin ? NAVY : "#FFFFFFAA" }}>
              {fin ? <div style={{ width: "100%", textAlign: "center", marginTop: 22, color: finale ? NAVY : YEL }}>{finale ? "TRICK!" : "TRICK"}</div> : n}
            </div>
          );
        })}
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          {snakes.map((s, i) => <SnakeSvg key={i} head={s.head} tail={s.tail} label={s.label} />)}
          {ladders.map((l, i) => <LadderSvg key={i} a={l[0]} b={l[1]} hot={!!sl.ladder && sl.ladder[0] === l[0] && pw.climbing} />)}
        </svg>
        {/* pawn */}
        <div style={{ position: "absolute", left: pw.x - 41, top: pw.y - 92 - pw.lift, filter: pw.climbing ? `drop-shadow(0 0 16px ${YEL})` : undefined }}>
          <Pawn />
        </div>
        {/* SEEDHI payoff */}
        {sl.ladder && frame >= climbEnd && frame < climbEnd + 40 && (
          <div style={{ position: "absolute", left: cellXY(sl.ladder[1]).x - 120, top: cellXY(sl.ladder[1]).y - 150, width: 240, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 54, color: YEL, textShadow: `0 5px 0 ${NAVY}, 0 0 20px ${YEL}`, transform: `scale(${pop(frame, climbEnd, fps, 8)}) rotate(-6deg)`, opacity: interpolate(frame, [climbEnd + 30, climbEnd + 40], [1, 0], clamp) }}>SEEDHI!</div>
        )}
        {sl.dodge && frame >= landAt && frame < landAt + 44 && (
          <div style={{ position: "absolute", left: cellXY(p1).x - 140, top: cellXY(p1).y - 160, width: 280, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 48, color: MINT, textShadow: `0 5px 0 ${NAVY}`, transform: `scale(${pop(frame, landAt, fps, 8)}) rotate(5deg)`, opacity: interpolate(frame, [landAt + 34, landAt + 44], [1, 0], clamp) }}>{sl.dodge}</div>
        )}
        {/* dice */}
        <div style={{ position: "absolute", left: 930, top: 920 }}>
          <Dice value={sl.dice ?? Math.max(1, Math.min(6, (sl.ladder ? sl.ladder[0] : p1) - p0))} at={moveAt} />
        </div>
        {/* final stretch */}
        {left > 0 && left <= 8 && (
          <div style={{ position: "absolute", left: 40, top: 1474, padding: "6px 18px", borderRadius: 10, backgroundColor: RED, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: "#FFFFFF", transform: `scale(${1 + Math.sin(frame / 4) * 0.04})`, transformOrigin: "left" }}>BAS AUR {left} GHAR: TRICK!</div>
        )}
      </div>
      <Burst />
      {sl.ladder && <Burst at={climbEnd} x={cellXY(sl.ladder[1]).x} y={cellXY(sl.ladder[1]).y - 60} n={24} />}
      {/* chequer-tile exit wipe */}
      {frame >= durationInFrames - 9 && (
        <div style={{ position: "absolute", inset: 0, display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gridTemplateRows: "repeat(10, 1fr)", zIndex: 9 }}>
          {Array.from({ length: 60 }, (_, i) => {
            const r = Math.floor(i / 6);
            const c = i % 6;
            const t = interpolate(frame - (durationInFrames - 9) - (r + c) * 0.5, [0, 3], [0, 1], clamp);
            return <div key={i} style={{ backgroundColor: (r + c) % 2 ? YEL : BLUE, transform: `scale(${t})` }} />;
          })}
        </div>
      )}
      {/* caption strip */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, bottom: 0, background: `linear-gradient(180deg, ${NAVY}, #03142C)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, height: 14, display: "flex" }}>
        {PARTY.map((c, i) => <div key={i} style={{ flex: 1, backgroundColor: PARTY[(i + Math.floor(frame / 10)) % PARTY.length] }} />)}
      </div>
    </AbsoluteFill>
  );
};

const Hook: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, sl, src, cue, dur, logo } = useSl(props);
  const yaadAt = cue("ye", 14, 50);
  const photoAt = cue(sl.cue ?? "cycle", yaadAt + 10, yaadAt + 60);
  const promAt = cue(sl.endCue ?? "trick", yaadAt + 6, dur - 40);
  const playAt = cue(sl.cue2 ?? "saanp", photoAt + 10, dur - 50);
  return (
    <Game sl={sl} moveAt={playAt + 6} punches={[yaadAt, promAt, photoAt, playAt]} card={
      <>
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 45%, #2E8BFF, ${BLUE} 45%, ${NAVY})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {Array.from({ length: 14 }, (_, i) => <div key={i} style={{ position: "absolute", left: "50%", top: "50%", width: 1400, height: 50, marginLeft: -700, marginTop: -25, background: `linear-gradient(90deg, transparent, ${YEL}22, transparent)`, transform: `rotate(${i * 13 + frame * 0.6}deg)` }} />)}
          <WordSlam text={sl.line ?? ""} from={4} gap={6} size={120} />
        </div>
        {sl.photo && frame >= photoAt && (
          <div style={{ position: "absolute", inset: 0, transform: `perspective(1600px) rotateY(${interpolate(frame - photoAt, [0, 10], [90, 0], clamp)}deg)` }}>
            <FullImg src={src(sl.photo)!} from={photoAt} />
            {sl.photoLabel && <div style={{ position: "absolute", left: 18, bottom: 18, padding: "6px 16px", borderRadius: 8, backgroundColor: YEL, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: NAVY, textTransform: "uppercase" }}>{sl.photoLabel}</div>}
          </div>
        )}
      </>
    }>
      <Chip text="Ye line yaad hai?" at={yaadAt} x={40} y={700} bg={YEL} size={52} tilt={-2} />
      {logo && frame >= yaadAt + 10 && (
        <div style={{ position: "absolute", left: 700, top: 690, width: 340, height: 120, borderRadius: 18, backgroundColor: "#FFFFFF", border: `4px solid ${NAVY}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pop(frame, yaadAt + 10, fps, 10)}) rotate(3deg)`, boxShadow: `6px 6px 0 ${NAVY}` }}>
          <Img src={src(logo.asset)!} style={{ width: 270, height: 96, objectFit: "contain" }} />
        </div>
      )}
      {(sl.chips ?? []).map((c, i) => <Chip key={i} text={c.text} at={cue(c.cue, yaadAt, photoAt + 10 + i * 20)} x={40} y={830 + i * 90} bg={i ? MINT : "#FFFFFF"} size={42} tilt={i ? 1 : -1} />)}
      <Chip text="Square 40 = *aapki trick*" at={promAt} x={40} y={930} bg={PINK} fg="#FFFFFF" size={38} tilt={-2} />
    </Game>
  );
};

const PhotosMode: React.FC<SceneProps> = (props) => {
  const { sl, src, cue } = useSl(props);
  const photos = sl.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(sl.cue, 2, 8);
  const chips = sl.chips ?? [];
  const ats = seq(chips, cue, tAt + 18, 28);
  const moveAt = cue(sl.moveCue, tAt + 10, tAt + 40);
  return (
    <Game sl={sl} moveAt={moveAt} punches={[tAt, ...ats, ...pAts.slice(1)]} card={<PhotoCard photos={photos} ats={pAts} src={src} />}>
      <Title text={sl.title ?? ""} at={tAt} />
      {chips.map((c, i) => <Chip key={i} text={c.text} at={ats[i]} x={40 + (i % 2) * 40} y={800 + i * 84} bg={[YEL, "#FFFFFF", MINT][i % 3]} size={40} tilt={i % 2 ? 1.5 : -1.5} />)}
    </Game>
  );
};

const Price: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, sl, src, cue, dur } = useSl(props);
  const photos = sl.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(sl.cue, 2, 8);
  const bigAt = cue(sl.bigCue, tAt + 6, tAt + 30);
  const smallAt = cue(sl.smallCue, bigAt + 10, bigAt + 50);
  const moveAt = smallAt + 14;
  const Tag: React.FC<{ at: number; label: string; price: string; bg: string; fg: string; x: number; struck?: boolean; big?: boolean }> = ({ at, label, price, bg, fg, x, struck, big }) => {
    if (frame < at) return null;
    const q = pop(frame, at, fps, 10);
    return (
      <div style={{ position: "absolute", left: x, top: big ? 780 : 800, width: big ? 520 : 440, height: big ? 220 : 180, transform: `scale(${q}) rotate(${big ? 3 : -4}deg)`, transformOrigin: "center" }}>
        <svg width="100%" height="100%" viewBox="0 0 440 180" preserveAspectRatio="none" style={{ position: "absolute", inset: 0 }}>
          <path d="M40 4 H432 Q436 4 436 8 V172 Q436 176 432 176 H40 L4 90 Z" fill={bg} stroke={NAVY} strokeWidth="6" />
          <circle cx="44" cy="90" r="12" fill={NAVY} />
        </svg>
        <div style={{ position: "absolute", left: 80, right: 16, top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, color: fg, textTransform: "uppercase" }}>
          <div style={{ fontSize: big ? 34 : 28 }}>{label}</div>
          <div style={{ fontSize: big ? 96 : 72, lineHeight: 1 }}>{price}</div>
        </div>
        {struck && frame >= smallAt && (
          <div style={{ position: "absolute", left: 40, top: "48%", height: 12, width: `${interpolate(frame, [smallAt, smallAt + 8], [0, 85], clamp)}%`, backgroundColor: RED, transform: "rotate(-8deg)", borderRadius: 6 }} />
        )}
      </div>
    );
  };
  const guess = sl.guess ?? [];
  return (
    <Game sl={sl} moveAt={moveAt} punches={[tAt, bigAt, smallAt]} card={<PhotoCard photos={photos} ats={pAts} src={src} />}>
      <Title text={sl.title ?? ""} at={tAt} />
      <Tag at={bigAt} label={sl.bigLabel ?? ""} price={sl.bigPrice ?? ""} bg="#FFFFFF" fg={NAVY} x={30} struck />
      <Tag at={smallAt} label={sl.smallLabel ?? ""} price={sl.smallPrice ?? ""} bg={YEL} fg={NAVY} x={520} big />
      {guess.length > 0 && frame >= bigAt + 6 && frame < smallAt + 40 && (
        <div style={{ position: "absolute", left: 520, top: 820, display: "flex", flexDirection: "column", gap: 10, opacity: frame < smallAt ? 1 : 0 }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 38, color: YEL, textShadow: `0 4px 0 ${NAVY}` }}>GUESS KARO:</div>
          <div style={{ display: "flex", gap: 12 }}>
            {guess.map((g, i) => <div key={g} style={{ padding: "8px 20px", borderRadius: 30, backgroundColor: "#FFFFFF", border: `4px solid ${NAVY}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: NAVY, transform: `scale(${pop(frame, bigAt + 8 + i * 4, fps, 9)}) rotate(${Math.sin(frame / 4 + i) * 4}deg)` }}>{g}</div>)}
          </div>
        </div>
      )}
      {sl.stamp && frame >= smallAt + 30 && frame < dur - 50 && (
        <div style={{ position: "absolute", left: 600, top: 740, padding: "6px 18px", borderRadius: 10, backgroundColor: MINT, border: `4px solid ${NAVY}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 34, color: NAVY, transform: `rotate(-6deg) scale(${pop(frame, smallAt + 30, fps, 8)})` }}>{sl.stamp}</div>
      )}
    </Game>
  );
};

const Bars: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, sl, src, cue, dur } = useSl(props);
  const photos = sl.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(sl.cue, 2, 8);
  const gAt = cue(sl.barCue, tAt + 10, tAt + 30);
  const end = Math.min(dur - 70, gAt + 70);
  const k = interpolate(frame, [gAt, end], [0, 1], { ...clamp, easing: (t) => t * t * (3 - 2 * t) });
  const y0 = sl.year0 ?? 1969;
  const y1 = sl.year1 ?? 1985;
  const yr = Math.round(y0 + (y1 - y0) * k);
  const a = 0.15 + 0.85 * k; // underdog bar
  const b = 0.8 - 0.1 * k; // giant bar
  const chips = sl.chips ?? [];
  const ats = seq(chips, cue, end + 10, 26);
  const crown = frame >= end;
  return (
    <Game sl={sl} moveAt={end - 10} punches={[tAt, gAt, end, ...ats]} card={<PhotoCard photos={photos} ats={pAts} src={src} />}>
      <Title text={sl.title ?? ""} at={tAt} />
      {frame >= gAt - 4 && (
        <div style={{ position: "absolute", left: 40, top: 790, width: 840, display: "flex", flexDirection: "column", gap: 12 }}>
          {[{ l: sl.barA ?? "NIRMA", v: a, c: YEL }, { l: sl.barB ?? "BADI COMPANY", v: b, c: "#B0B8C8" }].map((r, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 210, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32, color: "#FFFFFF", textTransform: "uppercase" }}>{r.l}</div>
              <div style={{ height: 56, width: r.v * 560, borderRadius: 12, backgroundColor: r.c, border: `4px solid ${NAVY}`, boxShadow: i === 0 && crown ? `0 0 24px ${YEL}` : undefined }} />
              {i === 0 && crown && <div style={{ padding: "4px 14px", borderRadius: 10, backgroundColor: RED, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 34, color: "#FFFFFF", transform: `scale(${pop(frame, end, fps, 8)}) rotate(-6deg)` }}>NO. 1</div>}
            </div>
          ))}
        </div>
      )}
      {frame >= gAt - 4 && <div style={{ position: "absolute", left: 880, top: 790, width: 160, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 64, color: YEL, textShadow: `0 5px 0 ${NAVY}` }}>{yr}</div>}
      {chips.map((c, i) => <Chip key={i} text={c.text} at={ats[i]} x={40} y={940} bg={i ? MINT : "#FFFFFF"} size={36} tilt={-1.5} />)}
    </Game>
  );
};

const Poll: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, sl, src, cue, dur } = useSl(props);
  const photos = sl.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const opts = sl.options ?? [];
  const ats = seq(opts, cue, 30, 40);
  const cAt = cue(sl.endCue, (ats[ats.length - 1] ?? 30) + 10, dur - 50);
  return (
    <Game sl={sl} moveAt={cAt} punches={[...ats, cAt]} card={
      <>
        <PhotoCard photos={photos} ats={pAts} src={src} />
        <div style={{ position: "absolute", inset: 0, backgroundColor: "#062B5CAA", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: YEL, letterSpacing: 4 }}>AAPKI CHAAL</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 84, color: "#FFFFFF", textTransform: "uppercase", textAlign: "center", padding: "0 40px", lineHeight: 1.02, transform: `scale(${pop(frame, 4, fps, 10)})` }}>
            <EmphasisText text={sl.question ?? ""} emphasisColor={YEL} />
          </div>
        </div>
      </>
    }>
      {opts.map((o, i) => {
        if (frame < ats[i]) return null;
        const c = i ? PINK : YEL;
        return (
          <div key={i} style={{ position: "absolute", left: 40, top: 700 + i * 150, width: 1000, height: 130, borderRadius: 24, backgroundColor: c, border: `5px solid ${NAVY}`, boxShadow: `8px 8px 0 ${NAVY}`, display: "flex", alignItems: "center", gap: 24, padding: "0 28px", transform: `translateX(${(1 - pop(frame, ats[i], fps, 10)) * (i ? 600 : -600)}px)` }}>
            <div style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: NAVY, color: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 52, display: "flex", alignItems: "center", justifyContent: "center" }}>{"AB"[i]}</div>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 44, color: NAVY, textTransform: "uppercase" }}>{o.text}</div>
          </div>
        );
      })}
      <Chip text="Comment: *A ya B?*" at={cAt} x={560} y={985} bg={MINT} size={36} tilt={3} />
    </Game>
  );
};

const Heart: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, sl, src, cue, dur } = useSl(props);
  const photos = sl.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(sl.cue, 2, 8);
  const nAt = cue(sl.nameCue, tAt + 6, tAt + 40);
  const stampAt = cue(sl.stampCue, nAt + 10, dur - 60);
  return (
    <Game sl={sl} moveAt={stampAt} punches={[tAt, nAt, stampAt, ...pAts.slice(1)]} card={<PhotoCard photos={photos} ats={pAts} src={src} />}>
      <Title text={sl.title ?? ""} at={tAt} />
      {sl.frameName && frame >= nAt && (
        <div style={{ position: "absolute", left: 40, top: 800, padding: 12, borderRadius: 12, background: "linear-gradient(135deg, #F7D774, #B8860B)", boxShadow: "0 12px 24px #00000088", transform: `scale(${pop(frame, nAt, fps, 10)}) rotate(-2deg)` }}>
          <div style={{ padding: "18px 34px", borderRadius: 6, backgroundColor: "#FFF8E7", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 64, color: NAVY, letterSpacing: 2 }}>{sl.frameName}</div>
        </div>
      )}
      {sl.stamp && frame >= stampAt && (
        <div style={{ position: "absolute", left: 470, top: 830, padding: "12px 24px", border: `6px solid ${RED}`, borderRadius: 12, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 46, color: RED, backgroundColor: "#FFFFFFEE", transform: `rotate(-7deg) scale(${interpolate(frame - stampAt, [0, 6], [2.2, 1], clamp)})` }}>{sl.stamp}</div>
      )}
    </Game>
  );
};

const Lesson: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, sl, src, cue, dur } = useSl(props);
  const photos = sl.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const pts = sl.points ?? [];
  const ats = seq(pts, cue, 16, 34);
  const assetAt = cue(sl.assetCue, (ats[ats.length - 1] ?? 20) + 8, dur - 50);
  return (
    <Game sl={sl} finale={frame >= 30} moveAt={6} punches={[30, ...ats, assetAt]} card={
      <>
        <PhotoCard photos={photos} ats={pAts} src={src} />
        {frame < 40 && (
          <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle, ${MINT}, ${NAVY})`, display: "flex", alignItems: "center", justifyContent: "center", opacity: interpolate(frame, [28, 40], [1, 0], clamp) }}>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 120, color: "#FFFFFF", textShadow: `0 8px 0 ${NAVY}`, transform: `scale(${pop(frame, 4, fps, 10)})` }}>FOUNDER <span style={{ color: YEL }}>TRICK</span></div>
          </div>
        )}
      </>
    }>
      <div style={{ position: "absolute", left: 40, top: 700, width: 1000, display: "flex", flexDirection: "column", gap: 14 }}>
        {pts.map((p, i) => frame >= ats[i] && (
          <div key={i} style={{ padding: "14px 24px", borderRadius: 14, backgroundColor: "#FFFFFF", border: `4px solid ${NAVY}`, boxShadow: `6px 6px 0 ${NAVY}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 44, color: NAVY, textTransform: "uppercase", transform: `translateX(${(1 - pop(frame, ats[i], fps, 10)) * -500}px)` }}>
            <EmphasisText text={p.text} emphasisColor={RED} />
          </div>
        ))}
      </div>
      {frame >= assetAt && (
        <div style={{ position: "absolute", left: 40, top: 920, padding: "10px 22px", borderRadius: 14, backgroundColor: YEL, border: `4px solid ${NAVY}`, fontFamily: theme.headlineFont, fontWeight: 900, color: NAVY, transform: `scale(${pop(frame, assetAt, fps, 9)}) rotate(-1.5deg)`, transformOrigin: "left" }}>
          <div style={{ fontSize: 24 }}>BRAND ASSET: {sl.assetType?.toUpperCase()}</div>
          <div style={{ fontSize: 40, textTransform: "uppercase" }}>{sl.assetName}</div>
        </div>
      )}
      <Burst at={assetAt} x={540} y={980} n={30} />
    </Game>
  );
};

export const BoardScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.sl?.mode ?? "hook";
  const M = { hook: Hook, photos: PhotosMode, price: Price, bars: Bars, poll: Poll, tag: Poll, heart: Heart, lesson: Lesson }[mode];
  return <M {...props} />;
};
