// "pp" scenes: PRODUCT PHOTOGRAPHY KA BUSINESS. The reel is a camera + Polaroid wall in Ads Easy Media colours on a
// light page: a viewfinder (real photo shown whole, thirds grid, focus box that locks, exposure readout, shot counter)
// and below it a white board. On each cue the shutter flashes and a Polaroid prints out of the viewfinder, develops
// and lands on the board. Modes: hook / list / money / packages / steps / plan / rule. Every ₹ tagged EXAMPLE.
// No emojis / SFX / music.
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadJakarta } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadSora } from "@remotion/google-fonts/Sora";
import { AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { PhotoOrCutout } from "../../components/CutoutImg";
import { assetSrc } from "../../components/SceneVisual";
import type { Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const HEAD = loadSora("normal", { weights: ["600", "700", "800"], subsets: ["latin", "latin-ext"] }).fontFamily;
const BODY = loadJakarta("normal", { weights: ["500", "600", "700", "800"], subsets: ["latin", "latin-ext"] }).fontFamily;
const SERIF = loadPlayfair("italic", { weights: ["700", "800"], subsets: ["latin"] }).fontFamily;
const NAVY = "#0B1622";
const BLUE = "#1A88D9";
const TEAL = "#32CEAD";
const WHITE = "#FFFFFF";
const INK = "#1B2A3A";
const GREY = "#6B7C8E";
const LINE = "#E3EAF1";
const GOLD = "#E8B33A";
const GRAD = `linear-gradient(120deg, ${BLUE}, ${TEAL})`;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const rupee = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

const VF = { x: 48, y: 162, w: 984, h: 744 };
const BD = { x: 48, y: 1006, w: 984, h: 566 };

export type PpCard = { label: string; big?: string; sub?: string; cue?: string; tone?: "blue" | "teal" | "navy" | "gold"; main?: boolean };
export type PpStep = {
  mode: "hook" | "list" | "money" | "packages" | "steps" | "plan" | "rule";
  n: number;
  total?: number;
  title?: string;
  logo?: string;
  photo?: { asset: string; label?: string };
  cards?: PpCard[];
  burns?: string[];
  big1?: string;
  big2?: string;
  bigCue?: string;
  pay?: number;
  payCue?: string;
  unit?: number;
  unitCue?: string;
  stages?: { label: string; n: number; cue?: string }[];
  costs?: string[];
  costCue?: string;
  mainCue?: string;
  stamp?: string;
  stampCue?: string;
  stamp2?: string;
  stamp2Cue?: string;
  checks?: { text: string; cue?: string }[];
};

const usePp = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const pp = (props.scene as any).pp as PpStep;
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const words = (props.words as Word[] | undefined) ?? [];
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  return { frame, fps, dur: durationInFrames, pp, src, cue };
};
const seq = (items: { cue?: string }[] | undefined, cue: (c: string | undefined, a: number, f: number) => number, first: number, gap = 26) => {
  const ats: number[] = [];
  (items ?? []).forEach((it, i) => ats.push(Math.max(i ? ats[i - 1] + 6 : first, cue(it.cue, i ? ats[i - 1] : first - 4, i ? ats[i - 1] + gap : first))));
  return ats;
};
const tone = (t?: PpCard["tone"]) => (t === "teal" ? `linear-gradient(140deg, ${TEAL}, #7FE3CC)` : t === "navy" ? `linear-gradient(140deg, #17304A, ${NAVY})` : t === "gold" ? `linear-gradient(140deg, ${GOLD}, #F6D77A)` : `linear-gradient(140deg, ${BLUE}, #5BB6F5)`);

// ───────────── shell ─────────────
const Backdrop: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #F8FAFC 0%, #EEF3F8 100%)" }} />
      <div style={{ position: "absolute", left: -320 + Math.sin(frame / 60) * 30, top: -280, width: 900, height: 900, borderRadius: 450, background: `radial-gradient(circle, ${BLUE}24, transparent 66%)` }} />
      <div style={{ position: "absolute", right: -340, top: 1150 + Math.cos(frame / 70) * 30, width: 980, height: 980, borderRadius: 490, background: `radial-gradient(circle, ${TEAL}24, transparent 66%)` }} />
    </>
  );
};

const TopBar: React.FC<{ logo?: string }> = ({ logo }) => {
  const frame = useCurrentFrame();
  const shine = interpolate(frame % 120, [0, 40], [-30, 130], clamp);
  return (
    <div style={{ position: "absolute", left: 48, right: 48, top: 40, height: 104, display: "flex", alignItems: "center", gap: 18 }}>
      {logo && <div style={{ width: 90, height: 90, borderRadius: 45, backgroundColor: WHITE, boxShadow: `0 10px 24px ${BLUE}33, 0 0 0 4px ${WHITE}, 0 0 0 7px ${TEAL}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Img src={logo} style={{ width: 76, height: 76, objectFit: "contain" }} /></div>}
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 42, color: NAVY, letterSpacing: -1, lineHeight: 1 }}>
          PRODUCT PHOTO KA{" "}
          <span style={{ backgroundImage: `linear-gradient(100deg, ${BLUE} ${shine - 30}%, #7FD8FF ${shine}%, ${TEAL} ${shine + 30}%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>BUSINESS</span>
        </div>
        <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 21, color: GREY, marginTop: 8, letterSpacing: 4 }}>ADS EASY MEDIA</div>
      </div>
      <div style={{ padding: "12px 22px", borderRadius: 999, background: GRAD, boxShadow: `0 10px 22px ${BLUE}44`, fontFamily: HEAD, fontWeight: 800, fontSize: 30, color: WHITE }}>2027</div>
    </div>
  );
};

const Viewfinder: React.FC<{ photo?: string; label?: string; shots: number; flashes: number[]; dim?: number; children?: React.ReactNode }> = ({ photo, label, shots, flashes, dim = 0, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = spring({ frame: frame - 2, fps, config: { damping: 16, mass: 0.8 } });
  const flash = Math.max(0, ...flashes.map((f) => (frame >= f && frame < f + 7 ? 1 - (frame - f) / 7 : 0)));
  // focus box: hunts then locks
  const lock = interpolate(frame, [6, 22], [0, 1], { ...clamp, easing: ease });
  const fw = interpolate(lock, [0, 1], [520, 300]);
  const fx = (VF.w - 28) / 2 - fw / 2 + Math.sin(frame / 3) * 10 * (1 - lock);
  const fy = (VF.h - 28) / 2 - fw * 0.36 - 40;
  const col = lock >= 1 ? TEAL : WHITE;
  return (
    <div style={{ position: "absolute", left: VF.x, top: VF.y, width: VF.w, height: VF.h, borderRadius: 36, background: "linear-gradient(160deg, #1A2B3D, #0B1622)", boxShadow: "0 40px 80px rgba(11,22,34,0.3)", transform: `scale(${0.96 + 0.04 * k})`, opacity: Math.min(1, k * 1.6), padding: 14 }}>
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 24, overflow: "hidden", backgroundColor: "#0E1B29" }}>
        {photo && <PhotoOrCutout src={photo} band={0.42} fill={0.96} deco="photo" />}
        <AbsoluteFill style={{ backgroundColor: `rgba(11,22,34,${dim})` }} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(11,22,34,0.55) 0%, transparent 18%, transparent 60%, rgba(11,22,34,0.75) 100%)" }} />
        {[1, 2].map((i) => <div key={`v${i}`} style={{ position: "absolute", top: 0, bottom: 0, left: `${(i / 3) * 100}%`, width: 2, backgroundColor: "#FFFFFF26" }} />)}
        {[1, 2].map((i) => <div key={`h${i}`} style={{ position: "absolute", left: 0, right: 0, top: `${(i / 3) * 100}%`, height: 2, backgroundColor: "#FFFFFF26" }} />)}
        {/* focus brackets */}
        {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y], i) => (
          <div key={i} style={{ position: "absolute", left: fx + x * fw - (x ? 40 : 0), top: fy + y * fw * 0.72 - (y ? 40 : 0), width: 40, height: 40, borderLeft: x ? undefined : `5px solid ${col}`, borderRight: x ? `5px solid ${col}` : undefined, borderTop: y ? undefined : `5px solid ${col}`, borderBottom: y ? `5px solid ${col}` : undefined, opacity: 0.95 }} />
        ))}
        {/* top HUD */}
        <div style={{ position: "absolute", left: 24, right: 24, top: 20, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", gap: 10 }}>
            {["AF-S", lock >= 1 ? "FOCUS OK" : "FOCUS..."].map((t, i) => <div key={t} style={{ padding: "6px 14px", borderRadius: 999, backgroundColor: i === 1 && lock >= 1 ? TEAL : "#0B1622B3", fontFamily: BODY, fontWeight: 800, fontSize: 20, color: i === 1 && lock >= 1 ? NAVY : WHITE, letterSpacing: 1 }}>{t}</div>)}
          </div>
          <div style={{ padding: "6px 16px", borderRadius: 999, backgroundColor: "#0B1622B3", fontFamily: BODY, fontWeight: 800, fontSize: 22, color: WHITE }}>SHOTS <span style={{ color: TEAL }}>{shots}</span></div>
        </div>
        {/* bottom exposure readout */}
        <div style={{ position: "absolute", left: 24, right: 24, bottom: 18, display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: BODY, fontWeight: 800, fontSize: 22, color: "#DCE7F1" }}>
          <div style={{ display: "flex", gap: 22 }}><span>f/2.8</span><span>1/125</span><span>ISO 200</span><span style={{ color: TEAL }}>WB DAYLIGHT</span></div>
          {label && <div style={{ fontWeight: 600, fontSize: 16, color: "#9FB3C6" }}>{label}</div>}
        </div>
        {children}
        <AbsoluteFill style={{ backgroundColor: WHITE, opacity: flash * 0.85, pointerEvents: "none" }} />
      </div>
    </div>
  );
};

const TitleRow: React.FC<{ n: number; total: number; title: string }> = ({ n, total, title }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = title.split(" ");
  return (
    <div style={{ position: "absolute", left: 52, right: 52, top: 924, height: 70, display: "flex", alignItems: "center", gap: 18 }}>
      <div style={{ padding: "8px 16px", borderRadius: 999, background: GRAD, fontFamily: BODY, fontWeight: 800, fontSize: 22, color: WHITE, whiteSpace: "nowrap", letterSpacing: 1, transform: `scale(${pop(frame, 2, fps, 12)})` }}>SHOT {String(n).padStart(2, "0")}/{String(total).padStart(2, "0")}</div>
      <div style={{ display: "flex", gap: 14, overflow: "hidden", paddingBottom: 4 }}>
        {words.map((w, i) => {
          const k = spring({ frame: frame - 6 - i * 4, fps, config: { damping: 14, mass: 0.6 } });
          return <div key={i} style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 54, color: NAVY, lineHeight: 1.05, letterSpacing: -1.5, transform: `translateY(${(1 - k) * 70}px)`, opacity: k }}>{w}</div>;
        })}
      </div>
    </div>
  );
};

// Polaroid board: cards print out of the viewfinder and land in a grid
const Board: React.FC<{ cards: PpCard[]; ats: number[]; mainOn?: boolean; top?: number }> = ({ cards, ats, mainOn, top = BD.y }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = cards.length;
  const cols = n <= 4 ? n : 3;
  const rows = Math.ceil(n / cols);
  const gap = 22;
  const cw = Math.min(n <= 3 ? 290 : 226, (BD.w - 60 - gap * (cols - 1)) / cols);
  const ch = rows > 1 ? (BD.h - 60 - gap) / 2 : Math.min(cw * 1.28, BD.h - 70);
  const gw = cols * cw + (cols - 1) * gap;
  const gh = rows * ch + (rows - 1) * gap;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {cards.map((c, i) => {
        const at = ats[i];
        if (at === undefined || frame < at) return null;
        const col = i % cols, row = Math.floor(i / cols);
        const tx = BD.x + (BD.w - gw) / 2 + col * (cw + gap);
        const ty = top + 30 + (BD.h - 60 - gh) / 2 + row * (ch + gap);
        const fly = interpolate(frame - at, [0, 16], [0, 1], { ...clamp, easing: ease });
        const sx = VF.x + VF.w / 2 - cw / 2, sy = VF.y + VF.h - 60;
        const x = sx + (tx - sx) * fly;
        const y = sy + (ty - sy) * fly - Math.sin(Math.PI * fly) * 120;
        const rot = interpolate(fly, [0, 1], [0, (random(`pr${i}`) - 0.5) * 7]);
        const dev = interpolate(frame - at, [6, 26], [0, 1], clamp);
        const isMain = c.main && mainOn;
        const ih = ch - 70;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: cw, height: ch, backgroundColor: WHITE, borderRadius: 10, padding: "12px 12px 0", boxShadow: isMain ? `0 0 0 5px ${TEAL}, 0 24px 40px #0B162244` : "0 18px 34px #0B162233", transform: `rotate(${rot}deg) scale(${isMain ? 1.06 : 1})`, zIndex: isMain ? 5 : 2 }}>
            <div style={{ position: "relative", height: ih, borderRadius: 4, overflow: "hidden", background: tone(c.tone) }}>
              <AbsoluteFill style={{ backgroundColor: "#1B2633", opacity: 1 - dev }} />
              <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, padding: 8, opacity: dev }}>
                {c.big && <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: Math.min(cw > 260 ? 70 : 56, (cw - 40) / (c.big.length * 0.64)), color: c.tone === "gold" ? NAVY : WHITE, letterSpacing: -2, lineHeight: 1, textAlign: "center", whiteSpace: "nowrap" }}>{c.big}</div>}
                {c.sub && <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: cw > 260 ? 24 : 19, color: c.tone === "gold" ? NAVY : WHITE, textAlign: "center", lineHeight: 1.2 }}>{c.sub}</div>}
              </div>
              {isMain && <div style={{ position: "absolute", top: 12, right: -42, width: 150, transform: "rotate(35deg)", backgroundColor: NAVY, textAlign: "center", fontFamily: BODY, fontWeight: 800, fontSize: 16, color: TEAL, padding: "3px 0", letterSpacing: 2 }}>BEST</div>}
            </div>
            <div style={{ height: 58, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SERIF, fontStyle: "italic", fontWeight: 800, fontSize: cw > 260 ? 30 : 25, color: NAVY, whiteSpace: "nowrap", overflow: "hidden" }}>{c.label}</div>
            <div style={{ position: "absolute", left: "50%", top: -12, width: 70, height: 24, marginLeft: -35, backgroundColor: "#DDE8F2CC", transform: `rotate(${(random(`tp${i}`) - 0.5) * 10}deg)` }} />
          </div>
        );
      })}
    </div>
  );
};

const BoardBg: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = spring({ frame: frame - 4, fps, config: { damping: 16, mass: 0.8 } });
  return <div style={{ position: "absolute", left: BD.x, top: BD.y, width: BD.w, height: BD.h, borderRadius: 32, backgroundColor: WHITE, border: `2px solid ${LINE}`, boxShadow: "0 30px 60px rgba(11,22,34,0.10)", backgroundImage: "radial-gradient(#DCE5EE 2px, transparent 2px)", backgroundSize: "30px 30px", transform: `translateY(${(1 - k) * 60}px)`, opacity: Math.min(1, k * 1.5) }} />;
};

const Burn: React.FC<{ at: number; text: string; top?: number; size?: number }> = ({ at, text, top = VF.h - 230, size = 58 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  return (
    <div style={{ position: "absolute", left: 30, right: 30, top, display: "flex", justifyContent: "center", transform: `scale(${pop(frame, at, fps, 10)})` }}>
      <div style={{ padding: "12px 28px", borderRadius: 20, backgroundColor: "#0B1622E6", boxShadow: "0 18px 40px #0008", borderLeft: `10px solid ${TEAL}`, fontFamily: HEAD, fontWeight: 800, fontSize: size, color: WHITE, lineHeight: 1.08, letterSpacing: -1.5, textAlign: "center" }}><EmphasisText text={text} emphasisColor={TEAL} /></div>
    </div>
  );
};

const Stamp: React.FC<{ at: number; text: string; color?: string; x: number; y: number; rot?: number; size?: number }> = ({ at, text, color = BLUE, x, y, rot = -8, size = 64 }) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const k = interpolate(frame - at, [0, 6], [2.2, 1], clamp);
  return <div style={{ position: "absolute", left: x, top: y, zIndex: 9, padding: "8px 24px", border: `6px solid ${color}`, borderRadius: 18, backgroundColor: "#FFFFFFEE", boxShadow: "0 14px 28px #0B162244", fontFamily: HEAD, fontWeight: 800, fontSize: size, color, whiteSpace: "nowrap", letterSpacing: -1, transform: `rotate(${rot}deg) scale(${k})`, opacity: interpolate(frame - at, [0, 3], [0, 1], clamp) }}>{text}</div>;
};

const Confetti: React.FC<{ at: number; y?: number }> = ({ at, y = 900 }) => {
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < 0 || f > 50) return null;
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 11, pointerEvents: "none" }}>
      {Array.from({ length: 60 }, (_, i) => {
        const a = random(`ppa${i}${at}`) * Math.PI * 2;
        const v = 14 + random(`ppv${i}${at}`) * 20;
        return <div key={i} style={{ position: "absolute", left: 540 + Math.cos(a) * v * f, top: y + Math.sin(a) * v * f - 10 * f + 0.9 * f * f, width: 14, height: 20, borderRadius: 3, backgroundColor: [BLUE, TEAL, GOLD, NAVY][i % 4], transform: `rotate(${f * 14 + i * 20}deg)`, opacity: interpolate(f, [36, 50], [1, 0], clamp) }} />;
      })}
    </div>
  );
};

const Shell: React.FC<{ p: ReturnType<typeof usePp>; cards: PpCard[]; ats: number[]; vf: React.ReactNode; dim?: number; mainOn?: boolean; overlay?: React.ReactNode; shots?: number }> = ({ p, cards, ats, vf, dim, mainOn, overlay, shots }) => {
  const { frame, dur, pp, src } = p;
  const exitK = interpolate(frame, [dur - 7, dur], [0, 1], { ...clamp, easing: (t) => t * t });
  const taken = ats.filter((a) => frame >= a).length;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Backdrop />
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${-exitK * 40}px)`, opacity: 1 - exitK * 0.5, filter: exitK > 0 ? `blur(${exitK * 6}px)` : undefined }}>
        <TopBar logo={src(pp.logo)} />
        <BoardBg />
        <Viewfinder photo={src(pp.photo?.asset)} label={pp.photo?.label} shots={shots ?? taken} flashes={ats} dim={dim}>{vf}</Viewfinder>
        {pp.title && <TitleRow n={pp.n} total={pp.total ?? 7} title={pp.title} />}
        <Board cards={cards} ats={ats} mainOn={mainOn} />
        {overlay}
      </div>
    </AbsoluteFill>
  );
};

// ───────────── modes ─────────────
const Hook: React.FC<SceneProps> = (props) => {
  const p = usePp(props);
  const { frame, fps, pp, cue } = p;
  const cards = pp.cards ?? [];
  const ats = seq(cards, cue, 10, 30);
  const bigAt = cue(pp.bigCue, 20, 60);
  const payAt = cue(pp.payCue, bigAt + 10, bigAt + 70);
  const pay = interpolate(frame, [payAt, payAt + 30], [0, pp.pay ?? 45000], { ...clamp, easing: ease });
  const yAt = cue("2027", 2, 20);
  const yr = interpolate(frame, [yAt, yAt + 10], [0, 1], clamp);
  return (
    <Shell p={p} cards={cards} ats={ats} overlay={<Confetti at={payAt + 30} y={560} />}
      vf={
        <>
          <div style={{ position: "absolute", left: 24, top: 78, width: 160, borderRadius: 16, overflow: "hidden", backgroundColor: WHITE, boxShadow: "0 16px 30px #0006", transform: `rotate(-5deg) scale(${pop(frame, 0, fps, 12)})` }}>
            <div style={{ height: 34, background: GRAD, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BODY, fontWeight: 800, fontSize: 17, color: WHITE, letterSpacing: 3 }}>NAYA SAAL</div>
            <div style={{ height: 80, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontWeight: 800, fontSize: 48, color: yr >= 0.5 ? NAVY : "#B5C2CF", transform: `scaleY(${Math.abs(Math.cos(yr * Math.PI))})` }}>{yr < 0.5 ? "2026" : "2027"}</div>
          </div>
          <div style={{ position: "absolute", left: 30, right: 30, top: VF.h - 345, textAlign: "center" }}>
            <div style={{ display: "inline-block", padding: "10px 24px", borderRadius: 18, backgroundColor: "#0B1622D9", fontFamily: BODY, fontWeight: 800, fontSize: 40, color: WHITE, transform: `scale(${pop(frame, 6, fps, 12)})` }}><EmphasisText text={pp.big1 ?? ""} emphasisColor={TEAL} /></div>
          </div>
          <Burn at={bigAt} text={pp.big2 ?? ""} top={VF.h - 270} size={60} />
          {frame >= payAt && (
            <div style={{ position: "absolute", left: 0, right: 0, top: VF.h - 180, display: "flex", justifyContent: "center", alignItems: "center", gap: 16, transform: `scale(${pop(frame, payAt, fps, 11)})` }}>
              <div style={{ padding: "6px 12px", borderRadius: 10, backgroundColor: GOLD, fontFamily: BODY, fontWeight: 800, fontSize: 20, color: NAVY, letterSpacing: 2 }}>EXAMPLE</div>
              <div style={{ padding: "8px 24px", borderRadius: 22, background: GRAD, boxShadow: `0 16px 30px ${TEAL}55`, fontFamily: HEAD, fontWeight: 800, fontSize: 62, color: WHITE, whiteSpace: "nowrap", letterSpacing: -2 }}>{rupee(pay)}<span style={{ fontSize: 26, fontFamily: BODY, fontWeight: 700 }}> /mahina tak*</span></div>
            </div>
          )}
          {frame >= payAt + 24 && <div style={{ position: "absolute", left: 0, right: 0, top: VF.h - 96, textAlign: "center", fontFamily: BODY, fontWeight: 600, fontSize: 18, color: "#C9D9E8" }}>*Example revenue, kharche aur tax se pehle. Income ki guarantee nahi.</div>}
        </>
      }
    />
  );
};

const List: React.FC<SceneProps> = (props) => {
  const p = usePp(props);
  const { frame, pp, cue } = p;
  const cards = pp.cards ?? [];
  const ats = seq(cards, cue, 24, 30);
  const cur = ats.reduce((a, at, i) => (frame >= at ? i : a), -1);
  return <Shell p={p} cards={cards} ats={ats} vf={cur >= 0 ? <Burn key={cur} at={ats[cur]} text={(pp.burns ?? [])[cur] ?? cards[cur].label} /> : null} />;
};

const Money: React.FC<SceneProps> = (props) => {
  const p = usePp(props);
  const { frame, fps, dur, pp, cue } = p;
  const unit = pp.unit ?? 7500;
  const unitAt = cue(pp.unitCue, 6, 30);
  const stages = pp.stages ?? [];
  const sAts = seq(stages, cue, unitAt + 20, 40);
  const target = stages[stages.length - 1]?.n ?? 6;
  const cards: PpCard[] = Array.from({ length: target }, (_, i) => ({ label: `Shoot ${i + 1}`, big: rupee(unit).replace(",", ","), sub: "EXAMPLE", tone: i === target - 1 ? "teal" : "blue" }));
  const ats = cards.map((_, i) => { const si = stages.findIndex((s) => s.n > i); const prev = si > 0 ? stages[si - 1].n : 0; return (sAts[si] ?? 0) + (i - prev) * 6; });
  const shown = ats.filter((a) => frame >= a).length;
  const costAt = Math.max((sAts[sAts.length - 1] ?? unitAt) + 24, cue(pp.costCue, (sAts[sAts.length - 1] ?? unitAt) + 6, dur - 70));
  return (
    <Shell p={p} cards={cards} ats={ats} dim={0.45} shots={shown}
      vf={
        <>
          {frame >= unitAt && frame < (sAts[0] ?? 9999) && (
            <div style={{ position: "absolute", left: 0, right: 0, top: VF.h - 300, display: "flex", justifyContent: "center", alignItems: "center", gap: 16, transform: `scale(${pop(frame, unitAt, fps, 11)})` }}>
              <div style={{ padding: "10px 24px", borderRadius: 999, border: `3px solid ${WHITE}`, fontFamily: HEAD, fontWeight: 800, fontSize: 40, color: WHITE }}>1 shoot</div>
              <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 44, color: "#C9D9E8" }}>=</div>
              <div style={{ padding: "10px 26px", borderRadius: 999, background: GRAD, fontFamily: HEAD, fontWeight: 800, fontSize: 44, color: WHITE }}>{rupee(unit)}</div>
            </div>
          )}
          {frame >= (sAts[0] ?? 9999) && (
            <div style={{ position: "absolute", left: 0, right: 0, top: VF.h - 330, textAlign: "center" }}>
              <div style={{ display: "inline-block", padding: "6px 16px", borderRadius: 999, backgroundColor: "#0B1622CC", fontFamily: BODY, fontWeight: 800, fontSize: 26, color: TEAL, letterSpacing: 4, marginBottom: 12 }}>{shown} SHOOTS · EXAMPLE</div>
              <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 96, color: WHITE, letterSpacing: -4, lineHeight: 1.05, textShadow: "0 10px 30px #0008" }}>{rupee(shown * unit)}</div>
              <div style={{ display: "flex", justifyContent: "center", gap: 14, marginTop: 6 }}>
                {stages.map((s, i) => <div key={i} style={{ padding: "8px 18px", borderRadius: 999, backgroundColor: frame >= sAts[i] ? (i === stages.length - 1 ? TEAL : BLUE) : "#FFFFFF22", fontFamily: BODY, fontWeight: 800, fontSize: 22, color: WHITE }}>{s.label} · {s.n}</div>)}
              </div>
            </div>
          )}
          {frame >= costAt && (
            <div style={{ position: "absolute", left: 30, right: 30, top: VF.h - 128, padding: "8px 16px", borderRadius: 22, backgroundColor: "#FFFFFFF0", transform: `scale(${pop(frame, costAt, fps, 11)})` }}>
              <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "nowrap" }}>
                <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 17, color: GREY, letterSpacing: 1, whiteSpace: "nowrap" }}>KHARCHE ISI MEIN SE:</div>
                {(pp.costs ?? []).map((c, i) => <div key={i} style={{ padding: "6px 16px", borderRadius: 999, backgroundColor: "#EEF3F8", fontFamily: BODY, fontWeight: 800, fontSize: 19, color: NAVY, whiteSpace: "nowrap", opacity: interpolate(frame - costAt, [6 + i * 6, 12 + i * 6], [0, 1], clamp) }}>− {c}</div>)}
              </div>
            </div>
          )}
        </>
      }
    />
  );
};

const Packages: React.FC<SceneProps> = (props) => {
  const p = usePp(props);
  const { frame, pp, cue } = p;
  const cards = pp.cards ?? [];
  const ats = seq(cards, cue, 20, 50);
  const mainAt = Math.max((ats[1] ?? 40) + 8, cue(pp.mainCue, ats[1] ?? 40, (ats[1] ?? 40) + 30));
  return <Shell p={p} cards={cards} ats={ats} dim={0.2} mainOn={frame >= mainAt} vf={<div style={{ position: "absolute", left: 0, right: 0, top: VF.h - 150, textAlign: "center" }}><div style={{ display: "inline-block", padding: "8px 18px", borderRadius: 999, backgroundColor: "#0B1622CC", fontFamily: BODY, fontWeight: 800, fontSize: 24, color: TEAL, letterSpacing: 3 }}>3 PACKAGES · EXAMPLE PRICES</div></div>} />;
};

const Steps: React.FC<SceneProps> = (props) => {
  const p = usePp(props);
  const { frame, fps, pp, cue } = p;
  const cards = pp.cards ?? [];
  const ats = seq(cards, cue, 24, 34);
  const step = ats.reduce((a, at, i) => (frame >= at ? i : a), -1);
  const W = VF.w - 28, H = VF.h - 28;
  return (
    <Shell p={p} cards={cards} ats={ats}
      vf={
        <>
          {step >= 0 && (
            <div style={{ position: "absolute", left: 0, top: 0, width: W * 0.55, height: H, background: "linear-gradient(100deg, #FFF6D8AA, transparent 75%)", opacity: interpolate(frame - ats[0], [0, 12], [0, 1], clamp) }} />
          )}
          {step >= 0 && <div style={{ position: "absolute", left: 24, top: 78, padding: "8px 16px", borderRadius: 999, backgroundColor: GOLD, fontFamily: BODY, fontWeight: 800, fontSize: 22, color: NAVY, transform: `scale(${pop(frame, ats[0], fps, 10)})` }}>FLASH OFF · WINDOW LIGHT</div>}
          {step >= 1 && <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: H * 0.3, background: "linear-gradient(180deg, transparent, #FFFFFFB0)", opacity: interpolate(frame - ats[1], [0, 12], [0, 1], clamp) }} />}
          {step >= 2 && [0, 45].map((deg, i) => (
            <div key={deg} style={{ position: "absolute", left: W * 0.8, top: H * 0.5, width: 160, height: 4, backgroundColor: i ? TEAL : WHITE, transformOrigin: "0 50%", transform: `rotate(${-90 + deg}deg) scaleX(${interpolate(frame - ats[2] - i * 6, [0, 10], [0, 1], clamp)})`, boxShadow: "0 0 10px #0006" }}>
              <div style={{ position: "absolute", right: -10, top: -18, fontFamily: BODY, fontWeight: 800, fontSize: 22, color: i ? TEAL : WHITE, transform: `rotate(${90 - deg}deg)` }}>{i ? "45°" : "FRONT"}</div>
            </div>
          ))}
          {step >= 3 && (
            <div style={{ position: "absolute", right: 24, top: 78, display: "flex", gap: 4, padding: 6, borderRadius: 12, backgroundColor: "#0B1622CC", transform: `scale(${pop(frame, ats[3], fps, 10)})` }}>
              {["#C0392B", "#E67E22", "#F1C40F", "#27AE60", "#2980B9", "#8E44AD", "#ECF0F1", "#7F8C8D"].map((c) => <div key={c} style={{ width: 30, height: 30, borderRadius: 4, backgroundColor: c }} />)}
            </div>
          )}
          {step >= 0 && <Burn key={step} at={ats[step]} text={(pp.burns ?? [])[step] ?? cards[step].label} />}
        </>
      }
    />
  );
};

const Plan: React.FC<SceneProps> = (props) => {
  const p = usePp(props);
  const { frame, pp, cue } = p;
  const cards = pp.cards ?? [];
  const ats = seq(cards, cue, 30, 40);
  const cur = ats.reduce((a, at, i) => (frame >= at ? i : a), -1);
  return <Shell p={p} cards={cards} ats={ats} dim={0.2} vf={cur >= 0 ? <Burn key={cur} at={ats[cur]} text={(pp.burns ?? [])[cur] ?? cards[cur].label} /> : null} />;
};

const Rule: React.FC<SceneProps> = (props) => {
  const p = usePp(props);
  const { frame, dur, pp, cue } = p;
  const stampAt = cue(pp.stampCue, 4, 20);
  const checks = pp.checks ?? [];
  const cAts = seq(checks, cue, stampAt + 10, 14);
  const s2 = Math.max((cAts[cAts.length - 1] ?? 40) + 10, cue(pp.stamp2Cue, stampAt + 20, dur - 50));
  const cards = pp.cards ?? [];
  const ats = seq(cards, cue, stampAt + 8, 30);
  return (
    <Shell p={p} cards={cards} ats={ats} dim={0.4} overlay={<Confetti at={s2} y={1200} />}
      vf={
        <>
          {pp.stamp && <Stamp at={stampAt} text={pp.stamp} color={GOLD} x={50} y={VF.h - 372} rot={-4} size={44} />}
          <div style={{ position: "absolute", left: 60, right: 60, top: VF.h - 262, padding: "12px 24px", borderRadius: 22, backgroundColor: "#FFFFFFF2", boxShadow: "0 24px 50px #0008", opacity: interpolate(frame - stampAt - 8, [0, 8], [0, 1], clamp) }}>
            <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 22, color: GREY, letterSpacing: 3 }}>SHOT LIST · CLIENT KE SAATH</div>
            {checks.map((c, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 12 }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: frame >= cAts[i] ? GRAD : WHITE, border: frame >= cAts[i] ? "none" : `3px solid ${LINE}`, display: "flex", alignItems: "center", justifyContent: "center" }}>{frame >= cAts[i] && <svg width="22" height="22" viewBox="0 0 30 30"><path d="M6 16 L12 22 L25 8" fill="none" stroke={WHITE} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></svg>}</div>
                <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 32, color: NAVY }}>{c.text}</div>
              </div>
            ))}
          </div>
          {pp.stamp2 && <Stamp at={s2} text={pp.stamp2} color={TEAL} x={470} y={VF.h - 372} rot={-4} size={40} />}
        </>
      }
    />
  );
};

export const PpScene: React.FC<SceneProps> = (props) => {
  const mode = ((props.scene as any).pp as PpStep | undefined)?.mode ?? "list";
  const M = { hook: Hook, list: List, money: Money, packages: Packages, steps: Steps, plan: Plan, rule: Rule }[mode] ?? List;
  return <M {...props} />;
};
