// "vd" scenes: AEM STARTUP VENDING. The whole reel is one vending machine in Ads Easy Media colours (navy body,
// blue/teal sign, white grid page). Glass window = 6 slots (A1-A5 = the businesses, A6 = locked TRICK); right panel =
// LED display, keypad, coin slot and a "BAS AUR n" counter; bottom = pickup tray. Each item scene: the code is typed on
// the keypad, the coil turns, the box drops into the tray and opens into a big card (photo shown whole, title, price
// tag with its source, chips); the "PEHLA CUSTOMER" tip slides out of the tray. Modes: hook (photo card stamped RUKO
// drops away, coin + budget count-up, headline slam), item, tag (@mention + TAG KARO), lesson (A6 lock breaks).
// Retention: locked A6 = trick, "AGLA:" sticker before each cut, punch-zoom on cue words. No emojis / SFX / music.
import { loadFont as loadSpartan } from "@remotion/google-fonts/LeagueSpartan";
import { loadFont as loadOrbitron } from "@remotion/google-fonts/Orbitron";
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { FullImg } from "../../components/FullImg";
import { assetSrc } from "../../components/SceneVisual";
import type { Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const HEAD = loadSpartan("normal", { weights: ["700", "800", "900"], subsets: ["latin", "latin-ext"] }).fontFamily;
const LED = loadOrbitron("normal", { weights: ["700", "900"], subsets: ["latin"] }).fontFamily;
const NAVY = "#0B1622";
const NAVY2 = "#13253A";
const BLUE = "#1A88D9";
const TEAL = "#32CEAD";
const WHITE = "#FFFFFF";
const GOLD = "#FFC83D";
const RED = "#E5484D";
const BOX = ["#1A88D9", "#32CEAD", "#FF6B6B", "#FFB020", "#7C5CFF", "#FFC83D"];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

// machine geometry (page coords)
const MX = 40;
const MY = 50;
const MW = 1000;
const MH = 1500;
const WIN = { x: MX + 30, y: MY + 168, w: 620, h: 892 };
const PAN = { x: MX + 670, y: MY + 168, w: 300, h: 892 };
const TRAY = { x: MX + 30, y: MY + 1084, w: 940, h: 386 };
const CARD = { x: MX + 30, y: MY + 168, w: 940, h: 892 };
const CELL_W = WIN.w / 2;
const CELL_H = WIN.h / 3;
const BOXS = 176;
const boxPos = (i: number) => ({ x: WIN.x + (i % 2) * CELL_W + (CELL_W - BOXS) / 2, y: WIN.y + Math.floor(i / 2) * CELL_H + 30 });
const LAND = { x: TRAY.x + 40, y: TRAY.y + 150 };

export type VdChip = { text: string; cue?: string };
export type VdStep = {
  mode: "hook" | "item" | "tag" | "lesson";
  n: number;
  total?: number;
  names?: string[];
  logo?: string;
  code?: string;
  title?: string;
  chips?: VdChip[];
  price?: string;
  priceCue?: string;
  src?: string;
  tip?: string;
  tipCue?: string;
  photo?: { asset: string; label?: string };
  next?: string;
  // hook
  bubble?: string;
  stamp?: string;
  stampCue?: string;
  budgetCue?: string;
  headline?: string;
  headline2?: string;
  headCue?: string;
  trickCue?: string;
  // tag
  quote?: string;
  quoteCue?: string;
  handle?: string;
  tagCue?: string;
  // lesson
  line?: string;
  lineCue?: string;
};

const useVd = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const vd = (props.scene as any).vd as VdStep;
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const words = props.words as Word[] | undefined;
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  return { frame, fps, dur: durationInFrames, vd, src, cue };
};

const seq = (items: { cue?: string }[] | undefined, cue: (c: string | undefined, a: number, f: number) => number, first: number, gap = 24) => {
  const ats: number[] = [];
  (items ?? []).forEach((it, i) => ats.push(Math.max(i ? ats[i - 1] + 5 : first, cue(it.cue, i ? ats[i - 1] : first - 4, i ? ats[i - 1] + gap : first))));
  return ats;
};

// ───────────── small drawn icons (white strokes) ─────────────
const Icon: React.FC<{ i: number; size?: number; locked?: boolean }> = ({ i, size = 80, locked }) => {
  const s = { fill: "none", stroke: WHITE, strokeWidth: 6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={size} height={size} viewBox="0 0 80 80">
      {locked ? (
        <>
          <path d="M24 36 V26 a16 16 0 0 1 32 0 V36" {...s} />
          <rect x="16" y="36" width="48" height="34" rx="6" {...s} fill={WHITE} fillOpacity={0.15} />
          <circle cx="40" cy="52" r="5" fill={WHITE} />
        </>
      ) : i === 0 ? (
        <>
          <path d="M20 8 H48 L62 22 V72 H20 Z" {...s} />
          <path d="M48 8 V22 H62" {...s} />
          <path d="M41 32 V56 M31 47 L41 57 L51 47" {...s} />
        </>
      ) : i === 1 ? (
        <>
          <path d="M6 30 L40 16 L74 30 L40 44 Z" {...s} />
          <path d="M20 36 V52 C28 60 52 60 60 52 V36" {...s} />
          <path d="M70 32 V52" {...s} />
        </>
      ) : i === 2 ? (
        <>
          <rect x="22" y="6" width="36" height="68" rx="7" {...s} />
          <path d="M40 52 C30 44 28 38 32 34 C35 31 39 32 40 36 C41 32 45 31 48 34 C52 38 50 44 40 52 Z" fill={WHITE} stroke="none" />
          <path d="M35 66 H45" {...s} />
        </>
      ) : i === 3 ? (
        <path d="M28 10 L40 16 L52 10 L72 22 L64 36 L58 32 V70 H22 V32 L16 36 L8 22 Z" {...s} />
      ) : i === 4 ? (
        <>
          <path d="M10 14 H70 V52 H36 L22 66 V52 H10 Z" {...s} />
          <path d="M40 22 L43 30 L51 33 L43 36 L40 44 L37 36 L29 33 L37 30 Z" fill={WHITE} stroke="none" />
        </>
      ) : (
        <path d="M40 6 L49 30 L74 31 L54 46 L61 71 L40 56 L19 71 L26 46 L6 31 L31 30 Z" fill={WHITE} stroke="none" />
      )}
    </svg>
  );
};

// a product box in a slot
const ProductBox: React.FC<{ i: number; reveal: boolean; locked?: boolean; label?: string; glow?: number; size?: number }> = ({ i, reveal, locked, label, glow = 0, size = BOXS }) => {
  const c = reveal ? BOX[i] : "#2E4A68";
  return (
    <div style={{ width: size, height: size, borderRadius: 22, background: `linear-gradient(160deg, ${c}, ${reveal ? c + "CC" : "#1E3550"})`, border: `4px solid ${reveal ? "#FFFFFF66" : "#4C6E92"}`, boxShadow: `0 10px 0 #00000055${glow ? `, 0 0 ${40 * glow}px ${BOX[i]}` : ""}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, overflow: "hidden", position: "relative" }}>
      <div style={{ position: "absolute", left: -20, top: -30, width: size * 0.6, height: size * 1.6, background: "linear-gradient(90deg, transparent, #FFFFFF22, transparent)", transform: "rotate(25deg)" }} />
      {reveal || locked ? <Icon i={i} size={size * 0.42} locked={locked} /> : <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: size * 0.5, color: "#8FB4DA", lineHeight: 1 }}>?</div>}
      {(reveal || locked) && label && <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: size * 0.105, lineHeight: 1.05, color: WHITE, textTransform: "uppercase", textAlign: "center", padding: "0 10px" }}>{label}</div>}
    </div>
  );
};

type SlotState = "mystery" | "sold" | "current" | "locked";

// the whole machine (behind the card)
const Machine: React.FC<{
  vd: VdStep;
  states: SlotState[];
  logoSrc?: string;
  led: React.ReactNode;
  pressed?: { key: string; at: number }[];
  vend?: { i: number; at: number };
  reveal?: number[];
  coinAt?: number;
  punches?: number[];
  children?: React.ReactNode;
  tray?: React.ReactNode;
  window?: React.ReactNode;
}> = ({ vd, states, logoSrc, led, pressed = [], vend, reveal = [], coinAt, punches = [], children, tray, window }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: dur } = useVideoConfig();
  const total = vd.total ?? 6;
  const names = vd.names ?? [];
  const punch = Math.max(0, ...punches.map((p) => (frame >= p && frame < p + 10 ? 1 - (frame - p) / 10 : 0)));
  const remaining = Math.max(0, total - 1 - (vd.mode === "lesson" ? total - 1 : vd.n));
  const flash = interpolate(frame, [dur - 8, dur - 3, dur], [0, 0.85, 0.3], clamp);
  const keys = ["A", "B", "C", "1", "2", "3", "4", "5", "6", "7", "8", "OK"];
  return (
    <AbsoluteFill style={{ backgroundColor: "#F4F8FC", overflow: "hidden" }}>
      {/* page: white grid + soft colour blobs */}
      <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(#DCE7F2 2px, transparent 2px), linear-gradient(90deg, #DCE7F2 2px, transparent 2px)", backgroundSize: "60px 60px" }} />
      <div style={{ position: "absolute", left: -200, top: 1300, width: 700, height: 700, borderRadius: 350, background: `radial-gradient(circle, ${TEAL}55, transparent 70%)` }} />
      <div style={{ position: "absolute", right: -240, top: -160, width: 760, height: 760, borderRadius: 380, background: `radial-gradient(circle, ${BLUE}44, transparent 70%)` }} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + punch * 0.014})`, transformOrigin: "50% 40%" }}>
        {/* body */}
        <div style={{ position: "absolute", left: MX, top: MY, width: MW, height: MH, borderRadius: 44, background: `linear-gradient(180deg, ${NAVY2}, ${NAVY} 60%)`, boxShadow: `0 30px 60px #0B162266, inset 0 0 0 6px ${BLUE}55, inset 0 0 0 10px ${NAVY}` }} />
        {/* sign */}
        <div style={{ position: "absolute", left: MX + 30, top: MY + 24, width: 940, height: 120, borderRadius: 24, background: `linear-gradient(90deg, ${BLUE}, ${TEAL})`, boxShadow: `0 0 40px ${BLUE}88`, display: "flex", alignItems: "center", gap: 22, padding: "0 26px", overflow: "hidden" }}>
          {Array.from({ length: 22 }, (_, i) => <div key={i} style={{ position: "absolute", left: 14 + i * 43, top: 6, width: 10, height: 10, borderRadius: 5, backgroundColor: (Math.floor(frame / 5) + i) % 3 === 0 ? WHITE : "#FFFFFF55" }} />)}
          {Array.from({ length: 22 }, (_, i) => <div key={`b${i}`} style={{ position: "absolute", left: 14 + i * 43, bottom: 6, width: 10, height: 10, borderRadius: 5, backgroundColor: (Math.floor(frame / 5) + i) % 3 === 1 ? WHITE : "#FFFFFF55" }} />)}
          {logoSrc && <div style={{ height: 82, padding: "6px 16px", borderRadius: 16, backgroundColor: WHITE, display: "flex", alignItems: "center", boxShadow: "0 4px 10px #0003" }}><Img src={logoSrc} style={{ height: 68, objectFit: "contain" }} /></div>}
          <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 58, color: WHITE, letterSpacing: 1, lineHeight: 1, textShadow: `0 4px 0 ${NAVY}55`, whiteSpace: "nowrap" }}>STARTUP VENDING</div>
        </div>
        {/* glass window */}
        <div style={{ position: "absolute", left: WIN.x, top: WIN.y, width: WIN.w, height: WIN.h, borderRadius: 20, background: "linear-gradient(180deg, #16314D, #0E2236)", boxShadow: `inset 0 0 0 5px #2A4F78, inset 0 0 40px #000A`, overflow: "hidden" }}>
          {Array.from({ length: 3 }, (_, r) => <div key={r} style={{ position: "absolute", left: 0, right: 0, top: (r + 1) * CELL_H - 44, height: 12, backgroundColor: "#2A4F78" }} />)}
          <div style={{ position: "absolute", top: 0, bottom: 0, left: CELL_W - 3, width: 6, backgroundColor: "#1F3D5E" }} />
        </div>
        {/* slots */}
        {Array.from({ length: total }, (_, i) => {
          const p = boxPos(i);
          const st = states[i];
          const isVend = vend && vend.i === i;
          const t = isVend ? frame - vend!.at : -1;
          const coilPhase = isVend ? interpolate(t, [0, 22], [0, 1], clamp) : 0;
          const fwd = isVend ? interpolate(t, [10, 22], [0, 1], { ...clamp, easing: ease }) : 0;
          const fall = isVend ? Math.max(0, t - 22) : 0;
          const fy = isVend ? Math.min(LAND.y - p.y, 0.9 * fall * fall) : 0;
          const fx = isVend ? interpolate(fall, [0, 14], [0, LAND.x - p.x], clamp) : 0;
          const landed = isVend && fy >= LAND.y - p.y;
          const shown = st !== "sold" || (isVend && t < 0);
          const rev = reveal.includes(i) || st === "sold";
          const glow = st === "current" || st === "locked" ? 0.5 + 0.5 * Math.sin(frame / 5) : 0;
          const shake = st === "locked" && vd.mode === "lesson" ? Math.sin(frame * 2.4) * interpolate(frame, [10, 16, 26, 30], [0, 6, 6, 0], clamp) : 0;
          const ring = (k: number) => <div key={k} style={{ position: "absolute", left: p.x - 10 + k * 40 - coilPhase * 40, top: p.y + BOXS - 4, width: 34, height: 30, borderRadius: "50%", border: "5px solid #B9C7D6", opacity: interpolate(p.x - 10 + k * 40 - coilPhase * 40, [p.x - 30, p.x - 5, p.x + BOXS - 30, p.x + BOXS], [0, 1, 1, 0], clamp) }} />;
          return (
            <div key={i}>
              {Array.from({ length: 6 }, (_, k) => ring(k))}
              <div style={{ position: "absolute", left: p.x + 8, top: p.y + BOXS + 36, width: BOXS - 16, height: 34, borderRadius: 8, backgroundColor: st === "sold" ? "#1F3D5E" : WHITE, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: LED, fontWeight: 900, fontSize: 20, color: st === "sold" ? TEAL : NAVY, letterSpacing: 1 }}>
                {i === total - 1 ? "A6 · TRICK" : st === "sold" ? `A${i + 1} ✓ LIYA` : `A${i + 1}`}
              </div>
              {shown && !landed && (
                <div style={{ position: "absolute", left: p.x + fx, top: p.y + fy, transform: `scale(${1 + fwd * 0.12}) translateX(${shake}px) rotate(${isVend ? fall * 1.4 : 0}deg)`, zIndex: isVend ? 5 : 1 }}>
                  <ProductBox i={i} reveal={rev} locked={st === "locked"} label={names[i]} glow={glow} />
                </div>
              )}
            </div>
          );
        })}
        {window}
        {/* glass reflection */}
        <div style={{ position: "absolute", left: WIN.x, top: WIN.y, width: WIN.w, height: WIN.h, borderRadius: 20, background: "linear-gradient(115deg, transparent 20%, #FFFFFF14 24%, transparent 30%, transparent 62%, #FFFFFF10 66%, transparent 70%)", pointerEvents: "none" }} />
        {/* panel */}
        <div style={{ position: "absolute", left: PAN.x, top: PAN.y, width: PAN.w, height: PAN.h, borderRadius: 20, background: "linear-gradient(180deg, #1D3550, #142940)", boxShadow: "inset 0 0 0 4px #2A4F78" }}>
          <div style={{ position: "absolute", left: 20, top: 22, width: 260, height: 110, borderRadius: 12, backgroundColor: "#03140F", boxShadow: `inset 0 0 0 4px #0A2A20, 0 0 20px ${TEAL}33`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: LED, fontWeight: 900, fontSize: 40, color: TEAL, textShadow: `0 0 12px ${TEAL}`, letterSpacing: 2, whiteSpace: "nowrap", overflow: "hidden" }}>{led}</div>
          <div style={{ position: "absolute", left: 20, top: 150, width: 260, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
            {keys.map((k) => {
              const hit = pressed.some((p) => p.key === k && frame >= p.at && frame < p.at + 8);
              return <div key={k} style={{ height: 66, borderRadius: 12, backgroundColor: hit ? TEAL : "#E9F1F8", boxShadow: hit ? `0 0 18px ${TEAL}` : "0 5px 0 #8AA3BC", transform: `translateY(${hit ? 4 : 0}px)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: LED, fontWeight: 900, fontSize: 26, color: NAVY }}>{k}</div>;
            })}
          </div>
          {/* coin slot */}
          <div style={{ position: "absolute", left: 20, top: 490, width: 260, height: 120, borderRadius: 14, backgroundColor: "#0E2236", boxShadow: "inset 0 0 0 4px #2A4F78", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
            <div style={{ width: 16, height: 66, borderRadius: 8, backgroundColor: "#000", boxShadow: `0 0 0 4px #4C6E92` }} />
          </div>
          <div style={{ position: "absolute", left: 20, top: 616, width: 260, textAlign: "center", fontFamily: HEAD, fontWeight: 800, fontSize: 22, color: "#8FB4DA", letterSpacing: 2 }}>COIN DAALO</div>
          {/* BAS AUR n */}
          <div style={{ position: "absolute", left: 20, top: 670, width: 260, height: 200, borderRadius: 16, background: `linear-gradient(160deg, ${BLUE}, ${TEAL})`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 30, color: WHITE, letterSpacing: 2 }}>{vd.mode === "lesson" ? "AB" : "BAS AUR"}</div>
            <div style={{ fontFamily: LED, fontWeight: 900, fontSize: vd.mode === "lesson" ? 54 : 96, color: WHITE, lineHeight: 1 }}>{vd.mode === "lesson" ? "TRICK" : remaining}</div>
            {vd.mode !== "lesson" && <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 22, color: WHITE, opacity: 0.9 }}>PHIR TRICK</div>}
          </div>
        </div>
        {coinAt !== undefined && frame >= coinAt && frame < coinAt + 30 && (
          <div style={{ position: "absolute", left: interpolate(frame - coinAt, [0, 18], [1000, PAN.x + 120], { ...clamp, easing: ease }), top: interpolate(frame - coinAt, [0, 18], [MY + 1500, PAN.y + 500], { ...clamp, easing: ease }), width: 60, height: 60, borderRadius: 30, background: `radial-gradient(circle at 35% 35%, #FFF3B0, ${GOLD} 55%, #C98A00)`, boxShadow: "0 6px 12px #0006", transform: `rotate(${(frame - coinAt) * 30}deg) scaleX(${interpolate(frame - coinAt, [16, 24], [1, 0.15], clamp)})`, opacity: interpolate(frame - coinAt, [22, 28], [1, 0], clamp), display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontWeight: 900, fontSize: 30, color: "#8A5A00", zIndex: 9 }}>₹</div>
        )}
        {/* tray */}
        <div style={{ position: "absolute", left: TRAY.x, top: TRAY.y, width: TRAY.w, height: TRAY.h, borderRadius: 24, background: "linear-gradient(180deg, #050C14, #0F2236)", boxShadow: "inset 0 14px 30px #000, inset 0 0 0 5px #2A4F78", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 60, background: "linear-gradient(180deg, #2A4F78, #1D3550)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontWeight: 900, fontSize: 28, letterSpacing: 6, color: "#8FB4DA" }}>PUSH</div>
        </div>
        {vend && frame - vend.at >= 22 + 14 && (
          <div style={{ position: "absolute", left: LAND.x, top: LAND.y + 30, zIndex: 3, transform: `translateY(${-Math.abs(Math.sin((frame - vend.at - 36) / 3)) * interpolate(frame - vend.at, [36, 48], [30, 0], clamp)}px) scale(0.85)`, transformOrigin: "left top" }}>
            <ProductBox i={vend.i} reveal label={names[vend.i]} />
          </div>
        )}
        {tray}
        {children}
      </div>
      <div style={{ position: "absolute", inset: 0, backgroundColor: `rgba(255,255,255,${flash})`, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

// big card that opens out of the box in the tray
const Card: React.FC<{ at: number; exitAt?: number; vd: VdStep; src: (a?: string | null) => string | undefined; code?: string; title?: string; children?: React.ReactNode; over?: React.ReactNode; footer?: boolean }> = ({ at, exitAt, vd, src, code, title, children, over, footer = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const k = pop(frame, at, fps, 14);
  const out = exitAt !== undefined ? interpolate(frame, [exitAt, exitAt + 14], [0, 1], { ...clamp, easing: (t) => t * t }) : 0;
  if (out >= 1) return null;
  const total = vd.total ?? 6;
  const cur = vd.mode === "lesson" ? total : vd.n;
  const ox = LAND.x + 70 - (CARD.x + CARD.w / 2);
  const oy = LAND.y + 100 - (CARD.y + CARD.h / 2);
  const photo = vd.photo;
  return (
    <div style={{ position: "absolute", left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, zIndex: 6, transform: `translate(${ox * (1 - k)}px, ${oy * (1 - k) + out * 1300}px) scale(${0.18 + 0.82 * k}) rotate(${(1 - k) * -10 + out * 8}deg)`, borderRadius: 30, backgroundColor: WHITE, boxShadow: `0 30px 60px #0008, 0 0 0 6px ${BLUE}` }}>
      <div style={{ position: "absolute", left: 22, top: 18, right: 22, height: 104, display: "flex", alignItems: "center", gap: 20 }}>
        {code && <div style={{ minWidth: 116, height: 96, borderRadius: 18, backgroundColor: NAVY, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: LED, fontWeight: 900, fontSize: 46, color: TEAL, padding: "0 10px" }}>{code}</div>}
        <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: (title ?? "").length > 20 ? 58 : 72, lineHeight: 1, color: NAVY, textTransform: "uppercase" }}><EmphasisText text={title ?? ""} emphasisColor={BLUE} /></div>
      </div>
      {photo && (
        <div style={{ position: "absolute", left: 22, top: 134, width: CARD.w - 44, height: 560, borderRadius: 20, overflow: "hidden", backgroundColor: NAVY }}>
          <FullImg src={src(photo.asset)!} from={at} />
          {photo.label && <div style={{ position: "absolute", left: 14, bottom: 12, padding: "4px 14px", borderRadius: 8, backgroundColor: "#000000AA", fontFamily: HEAD, fontWeight: 700, fontSize: 22, color: WHITE }}>{photo.label}</div>}
          {over}
        </div>
      )}
      {children}
      {footer && (
        <div style={{ position: "absolute", left: 22, right: 22, bottom: 20, height: 70, display: "flex", alignItems: "center", gap: 10 }}>
          {Array.from({ length: total }, (_, i) => {
            const done = i + 1 < cur || (i + 1 === cur && vd.mode !== "item" && vd.mode !== "lesson");
            const now = i + 1 === cur;
            const last = i === total - 1;
            return <div key={i} style={{ flex: last ? 1.6 : 1, height: 60, borderRadius: 12, backgroundColor: now ? BOX[i] : done ? "#D7F5EE" : "#E9EFF5", border: `3px solid ${now ? NAVY : done ? TEAL : "#C9D6E3"}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: LED, fontWeight: 900, fontSize: last ? 20 : 22, color: now ? WHITE : done ? "#138A70" : "#8DA2B8", transform: `scale(${now ? 1 + 0.05 * Math.sin(frame / 4) : 1})` }}>{last ? (vd.mode === "lesson" ? "TRICK ✓" : "A6 TRICK") : done ? `A${i + 1} ✓` : `A${i + 1}`}</div>;
          })}
        </div>
      )}
    </div>
  );
};

const Chips: React.FC<{ chips: VdChip[]; ats: number[]; top: number }> = ({ chips, ats, top }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ position: "absolute", left: 22, right: 22, top, display: "flex", justifyContent: "center", gap: 14, flexWrap: "wrap" }}>
      {chips.map((c, i) => (frame >= ats[i] ? <div key={i} style={{ padding: "10px 24px", borderRadius: 999, backgroundColor: i % 2 ? "#E3F8F3" : "#E3F0FB", border: `3px solid ${i % 2 ? TEAL : BLUE}`, fontFamily: HEAD, fontWeight: 900, fontSize: 34, color: NAVY, textTransform: "uppercase", whiteSpace: "nowrap", transform: `scale(${pop(frame, ats[i], fps, 10)})` }}><EmphasisText text={c.text} emphasisColor={BLUE} /></div> : null))}
    </div>
  );
};

const PriceTag: React.FC<{ at: number; price: string; srcText?: string }> = ({ at, price, srcText }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const k = pop(frame, at, fps, 9);
  const swing = Math.sin((frame - at) / 5) * 6 * Math.exp(-(frame - at) / 25);
  return (
    <div style={{ position: "absolute", right: 34, top: 120, zIndex: 8, transformOrigin: "50% 0", transform: `rotate(${4 + swing}deg) scale(${k})` }}>
      <div style={{ margin: "0 auto", width: 6, height: 40, backgroundColor: NAVY }} />
      <div style={{ padding: "14px 26px 16px", borderRadius: 18, backgroundColor: GOLD, border: `5px solid ${NAVY}`, boxShadow: "0 12px 24px #0006", textAlign: "center" }}>
        <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 26, letterSpacing: 3, color: NAVY }}>KHARCHA*</div>
        <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 72, color: NAVY, lineHeight: 1, whiteSpace: "nowrap" }}>{price}</div>
        {srcText && <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 18, color: NAVY, opacity: 0.8, marginTop: 6, whiteSpace: "nowrap" }}>*Estimate: {srcText}</div>}
      </div>
    </div>
  );
};

const TipSlip: React.FC<{ at: number; text: string; head?: string; color?: string }> = ({ at, text, head = "PEHLA CUSTOMER KAISE?", color = TEAL }) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const k = interpolate(frame - at, [0, 12], [0, 1], { ...clamp, easing: ease });
  return (
    <div style={{ position: "absolute", left: TRAY.x + 250, top: TRAY.y + 82, width: 670, height: 280, zIndex: 4, transform: `translateY(${(1 - k) * 320}px)`, borderRadius: 22, backgroundColor: WHITE, boxShadow: `0 0 0 5px ${color}, 0 16px 30px #000a`, overflow: "hidden" }}>
      <div style={{ height: 70, backgroundColor: color, display: "flex", alignItems: "center", paddingLeft: 26, fontFamily: HEAD, fontWeight: 900, fontSize: 34, color: WHITE, letterSpacing: 1 }}>{head}</div>
      <div style={{ padding: "18px 26px", fontFamily: HEAD, fontWeight: 900, fontSize: 54, lineHeight: 1.05, color: NAVY, textTransform: "uppercase", clipPath: `inset(0 ${(1 - interpolate(frame - at, [8, 26], [0, 1], clamp)) * 100}% 0 0)` }}><EmphasisText text={text} emphasisColor={BLUE} /></div>
    </div>
  );
};

const Next: React.FC<{ text?: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: dur } = useVideoConfig();
  const at = dur - 50;
  if (!text || frame < at) return null;
  return (
    <div style={{ position: "absolute", right: 60, top: MY + 120, zIndex: 12, padding: "12px 26px", borderRadius: 14, backgroundColor: RED, boxShadow: "0 10px 20px #0006", fontFamily: HEAD, fontWeight: 900, fontSize: 36, color: WHITE, textTransform: "uppercase", whiteSpace: "nowrap", transform: `scale(${pop(frame, at, fps, 9)}) rotate(3deg)` }}>AGLA: {text}</div>
  );
};

const Confetti: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < 0 || f > 50) return null;
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 11, pointerEvents: "none" }}>
      {Array.from({ length: 60 }, (_, i) => {
        const a = random(`va${i}${at}`) * Math.PI * 2;
        const v = 14 + random(`vv${i}${at}`) * 20;
        return <div key={i} style={{ position: "absolute", left: 540 + Math.cos(a) * v * f, top: 1200 + Math.sin(a) * v * f - 10 * f + 0.9 * f * f, width: 16, height: 22, backgroundColor: [BLUE, TEAL, GOLD, "#FF6B6B"][i % 4], transform: `rotate(${f * 14 + i * 20}deg)`, opacity: interpolate(f, [36, 50], [1, 0], clamp) }} />;
      })}
    </div>
  );
};

const states = (vd: VdStep): SlotState[] => {
  const total = vd.total ?? 6;
  return Array.from({ length: total }, (_, i) => {
    if (i === total - 1) return "locked";
    if (vd.mode === "hook") return "mystery";
    if (vd.mode === "tag" || vd.mode === "lesson") return "sold";
    return i + 1 < vd.n ? "sold" : i + 1 === vd.n ? "current" : "mystery";
  });
};

// ───────────── modes ─────────────
const Hook: React.FC<SceneProps> = (props) => {
  const { frame, fps, vd, src, cue } = useVd(props);
  const stampAt = cue(vd.stampCue, 20, 70);
  const dropAt = stampAt + 12;
  const budgetAt = cue(vd.budgetCue, dropAt, dropAt + 30);
  const headAt = cue(vd.headCue, budgetAt, budgetAt + 10) + 6;
  const trickAt = cue(vd.trickCue, headAt + 20, headAt + 90);
  const count = interpolate(frame, [budgetAt + 18, budgetAt + 48], [0, 50000], { ...clamp, easing: ease });
  const led = frame < budgetAt + 18 ? (Math.floor(frame / 12) % 2 ? "COIN DAALO" : "") : `₹${Math.round(count).toLocaleString("en-IN")}`;
  const hk = (at: number) => interpolate(frame, [at, at + 6], [0, 1], { ...clamp, easing: ease });
  const stampK = interpolate(frame - stampAt, [0, 6], [2.4, 1], clamp);
  return (
    <Machine vd={vd} states={states(vd)} logoSrc={src(vd.logo)} led={<span style={{ fontSize: frame < budgetAt + 18 ? 26 : 40 }}>{led}</span>} coinAt={budgetAt} punches={[stampAt, budgetAt + 18, headAt, headAt + 8, trickAt]}
      window={frame >= headAt ? (
        <div style={{ position: "absolute", left: WIN.x - 10, top: WIN.y + 230, width: CARD.w + 20, height: 420, zIndex: 7, backgroundColor: "#0B1622F5", boxShadow: "0 20px 40px #0009", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, opacity: hk(headAt), borderTop: `6px solid ${TEAL}`, borderBottom: `6px solid ${TEAL}` }}>
          <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 100, color: GOLD, lineHeight: 1, whiteSpace: "nowrap", transform: `scale(${2 - hk(headAt)})`, textTransform: "uppercase" }}>{vd.headline}</div>
          <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 170, color: WHITE, lineHeight: 1, whiteSpace: "nowrap", transform: `scale(${2 - hk(headAt + 8)})`, opacity: hk(headAt + 8), textTransform: "uppercase" }}><EmphasisText text={vd.headline2 ?? ""} emphasisColor={TEAL} /></div>
        </div>
      ) : null}
      tray={frame >= trickAt ? (
        <div style={{ position: "absolute", left: TRAY.x + 40, top: TRAY.y + 100, width: TRAY.w - 80, height: 240, zIndex: 4, borderRadius: 22, background: `linear-gradient(90deg, ${GOLD}, #FFE08A)`, border: `5px solid ${NAVY}`, display: "flex", alignItems: "center", gap: 26, padding: "0 30px", transform: `scale(${pop(frame, trickAt, fps, 10)})` }}>
          <div style={{ width: 150, height: 150, borderRadius: 24, backgroundColor: NAVY, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon i={5} size={110} locked /></div>
          <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 56, lineHeight: 1.02, color: NAVY, textTransform: "uppercase" }}>A6: Pehla customer <span style={{ color: RED }}>trick</span><br /><span style={{ fontSize: 40 }}>end mein unlock</span></div>
        </div>
      ) : null}>
      {/* opening photo card, stamped RUKO, then dropped into the tray */}
      <Card at={-30} exitAt={dropAt} vd={vd} src={src} title="Business shuru karna hai?" footer={false}
        over={
          <>
            {vd.bubble && frame >= 14 && (
              <div style={{ position: "absolute", left: 40, top: 40, padding: "20px 36px", borderRadius: 40, backgroundColor: WHITE, boxShadow: "0 10px 24px #0006", fontFamily: HEAD, fontWeight: 900, fontSize: 64, color: NAVY, textTransform: "uppercase", transform: `scale(${pop(frame, 14, fps, 10)})`, transformOrigin: "left bottom" }}>
                <EmphasisText text={vd.bubble} emphasisColor={RED} />
                <div style={{ position: "absolute", left: 60, bottom: -26, width: 34, height: 34, borderRadius: 17, backgroundColor: WHITE }} />
                <div style={{ position: "absolute", left: 40, bottom: -52, width: 18, height: 18, borderRadius: 9, backgroundColor: WHITE }} />
              </div>
            )}
            {vd.stamp && frame >= stampAt && <div style={{ position: "absolute", right: 40, bottom: 60, padding: "8px 34px", border: `10px solid ${RED}`, borderRadius: 18, backgroundColor: "#FFFFFFDD", fontFamily: HEAD, fontWeight: 900, fontSize: 120, color: RED, transform: `rotate(-10deg) scale(${stampK})` }}>{vd.stamp}</div>}
          </>
        }>
        {frame >= stampAt && <div style={{ position: "absolute", left: 22, right: 22, top: 712, textAlign: "center", fontFamily: HEAD, fontWeight: 900, fontSize: 64, color: NAVY, textTransform: "uppercase", transform: `scale(${pop(frame, stampAt, fps, 10)})` }}>Lakhon <span style={{ color: RED }}>nahi</span> chahiye</div>}
      </Card>
    </Machine>
  );
};

const vendTimes = (cueStart: number) => ({ k1: cueStart, k2: cueStart + 6, vendAt: cueStart + 12, openAt: cueStart + 12 + 38 });

const Item: React.FC<SceneProps> = (props) => {
  const { frame, vd, src, cue } = useVd(props);
  const i = vd.n - 1;
  const code = vd.code ?? `A${vd.n}`;
  const { k1, k2, vendAt, openAt } = vendTimes(4);
  const chips = vd.chips ?? [];
  const cAts = seq(chips, cue, openAt + 10, 18);
  const priceAt = Math.max(openAt + 12, cue(vd.priceCue, openAt, openAt + 60));
  const tipAt = Math.max(priceAt + 10, cue(vd.tipCue, priceAt, priceAt + 60));
  const led = frame < k1 ? "" : frame < vendAt ? code : frame < openAt ? "VENDING" : vd.price ?? "";
  return (
    <Machine vd={vd} states={states(vd)} logoSrc={src(vd.logo)} led={<span style={{ fontSize: frame >= vendAt && frame < openAt ? 30 : 40 }}>{led}</span>} pressed={[{ key: code[0], at: k1 }, { key: code.slice(1), at: k2 }]} vend={{ i, at: vendAt }} reveal={frame >= k2 ? [i] : []} punches={[k1, k2, openAt, ...cAts, priceAt, tipAt]}
      tray={vd.tip ? <TipSlip at={tipAt} text={vd.tip} /> : null}>
      <Card at={openAt} vd={vd} src={src} code={code} title={vd.title}>
        <Chips chips={chips} ats={cAts} top={712} />
        {vd.price && <PriceTag at={priceAt} price={vd.price} srcText={vd.src} />}
      </Card>
      <Next text={vd.next} />
    </Machine>
  );
};

const Tag: React.FC<SceneProps> = (props) => {
  const { frame, fps, dur, vd, src, cue } = useVd(props);
  const qAt = cue(vd.quoteCue, 8, 30);
  const tagAt = cue(vd.tagCue, qAt + 10, dur - 50);
  const hAt = Math.max(qAt + 20, tagAt - 34);
  const handle = vd.handle ?? "@dost_ka_naam";
  const typed = handle.slice(0, Math.max(0, Math.floor((frame - hAt) / 2)));
  return (
    <Machine vd={vd} states={states(vd)} logoSrc={src(vd.logo)} led="TAG KARO" punches={[qAt, hAt, tagAt]}
      tray={
        <div style={{ position: "absolute", left: TRAY.x + 40, top: TRAY.y + 96, width: TRAY.w - 80, height: 250, zIndex: 4, borderRadius: 22, backgroundColor: WHITE, boxShadow: `0 0 0 5px ${BLUE}`, padding: "24px 30px", display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 30, color: "#5B6B7C", letterSpacing: 2 }}>COMMENT MEIN NAAM LIKHO</div>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ flex: 1, minWidth: 0, height: 100, borderRadius: 50, backgroundColor: "#EEF4FA", border: `3px solid #C9D6E3`, display: "flex", alignItems: "center", padding: "0 30px", fontFamily: HEAD, fontWeight: 900, fontSize: 52, color: BLUE }}>{typed}<span style={{ opacity: Math.floor(frame / 8) % 2 ? 1 : 0, color: NAVY }}>|</span></div>
            {frame >= tagAt && <div style={{ flexShrink: 0, padding: "22px 34px", borderRadius: 50, backgroundColor: RED, boxShadow: `0 0 26px ${RED}99`, fontFamily: HEAD, fontWeight: 900, fontSize: 44, color: WHITE, whiteSpace: "nowrap", transform: `scale(${pop(frame, tagAt, fps, 9) * (1 + 0.04 * Math.sin(frame / 3))})` }}>TAG KARO</div>}
          </div>
        </div>
      }>
      <Card at={0} vd={vd} src={src} title={vd.title} code="@"
        over={vd.quote && frame >= qAt ? (
          <div style={{ position: "absolute", left: 30, right: 30, bottom: 60, padding: "22px 30px", borderRadius: 26, backgroundColor: WHITE, boxShadow: "0 10px 24px #0007", fontFamily: HEAD, fontWeight: 900, fontSize: 60, lineHeight: 1.05, color: NAVY, textAlign: "center", transform: `scale(${pop(frame, qAt, fps, 10)})` }}>
            <EmphasisText text={vd.quote} emphasisColor={BLUE} />
          </div>
        ) : null}>
        <div style={{ position: "absolute", left: 22, right: 22, top: 716, textAlign: "center", fontFamily: HEAD, fontWeight: 900, fontSize: 52, color: NAVY, textTransform: "uppercase" }}>Uska naam <span style={{ color: RED }}>tag</span> karo</div>
      </Card>
      <Next text={vd.next} />
    </Machine>
  );
};

const Lesson: React.FC<SceneProps> = (props) => {
  const { frame, dur, vd, src, cue } = useVd(props);
  const total = vd.total ?? 6;
  const i = total - 1;
  const code = vd.code ?? "A6";
  const k1 = 2, k2 = 8;
  const breakAt = 26;
  const vendAt = 34;
  const openAt = vendAt + 38;
  const lineAt = Math.max(openAt + 6, cue(vd.lineCue, openAt, openAt + 40));
  const chips = vd.chips ?? [];
  const cAts = seq(chips, cue, lineAt + 12, 16);
  const stampAt = Math.max((cAts[cAts.length - 1] ?? lineAt) + 12, cue(vd.stampCue, (cAts[cAts.length - 1] ?? lineAt) + 4, dur - 70));
  const st = states(vd);
  if (frame >= breakAt) st[i] = "current";
  const shackle = interpolate(frame, [breakAt, breakAt + 10], [0, 1], clamp);
  const p = boxPos(i);
  return (
    <Machine vd={vd} states={st} logoSrc={src(vd.logo)} led={frame < breakAt ? code : frame < openAt ? "UNLOCK!" : "TRICK"} pressed={[{ key: "A", at: k1 }, { key: "6", at: k2 }]} vend={{ i, at: vendAt }} reveal={frame >= breakAt ? [i] : []} punches={[breakAt, openAt, lineAt, ...cAts, stampAt]}
      window={frame >= breakAt && frame < breakAt + 24 ? (
        <div style={{ position: "absolute", left: p.x + BOXS / 2 - 40, top: p.y - 40 - shackle * 120, zIndex: 9, transform: `rotate(${shackle * 60}deg)`, opacity: 1 - interpolate(frame, [breakAt + 14, breakAt + 24], [0, 1], clamp) }}>
          <svg width="80" height="80" viewBox="0 0 80 80"><path d="M16 60 V30 a24 24 0 0 1 48 0 V44" fill="none" stroke={GOLD} strokeWidth="10" strokeLinecap="round" /></svg>
        </div>
      ) : null}
      tray={vd.stamp ? <TipSlip at={stampAt} text={vd.stamp} head="FOUNDER TRICK" color={RED} /> : null}>
      <Card at={openAt} vd={vd} src={src} code={code} title={vd.title}
        over={vd.line && frame >= lineAt ? (
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "22px 26px", background: `linear-gradient(90deg, ${NAVY}EE, ${NAVY2}EE)`, borderTop: `6px solid ${GOLD}`, fontFamily: HEAD, fontWeight: 900, fontSize: 70, lineHeight: 1, color: WHITE, textAlign: "center", textTransform: "uppercase", clipPath: `inset(0 ${(1 - interpolate(frame - lineAt, [0, 12], [0, 1], clamp)) * 100}% 0 0)` }}>
            <EmphasisText text={vd.line} emphasisColor={GOLD} />
          </div>
        ) : null}>
        <Chips chips={chips} ats={cAts} top={712} />
      </Card>
      <Confetti at={stampAt} />
    </Machine>
  );
};

export const VendingScene: React.FC<SceneProps> = (props) => {
  const mode = ((props.scene as any).vd as VdStep | undefined)?.mode ?? "item";
  const M = { hook: Hook, item: Item, tag: Tag, lesson: Lesson }[mode] ?? Item;
  return <M {...props} />;
};
