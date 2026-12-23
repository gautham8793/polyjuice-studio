// "iv" scenes: DIGITAL WEDDING INVITATIONS KA BUSINESS (AEM 90-day series, Day 4). Format: a wedding-invite frame
// (deep navy card, gold double border, jharokha arch, bead toran) holds the photo whole on top; below it the cards
// arrive as the SCREENS of a video invite (cream 9:16 screens with a gold arch, screen dots), sliding in like a
// story. Modes: hook / list / money / packages / steps / plan / rule. Every ₹ tagged EXAMPLE. No emojis / SFX / music.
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

export type IvCard = { label: string; big?: string; sub?: string; cue?: string; tone?: "blue" | "teal" | "navy" | "gold"; main?: boolean };
export type IvStep = {
  mode: "hook" | "list" | "money" | "packages" | "steps" | "plan" | "rule";
  n: number;
  total?: number;
  title?: string;
  logo?: string;
  photo?: { asset: string; label?: string };
  cards?: IvCard[];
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

const useIv = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const iv = (props.scene as any).iv as IvStep;
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const words = (props.words as Word[] | undefined) ?? [];
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  return { frame, fps, dur: durationInFrames, iv, src, cue };
};
const seq = (items: { cue?: string }[] | undefined, cue: (c: string | undefined, a: number, f: number) => number, first: number, gap = 26) => {
  const ats: number[] = [];
  (items ?? []).forEach((it, i) => ats.push(Math.max(i ? ats[i - 1] + 6 : first, cue(it.cue, i ? ats[i - 1] : first - 4, i ? ats[i - 1] + gap : first))));
  return ats;
};
const tone = (t?: IvCard["tone"]) => (t === "teal" ? `linear-gradient(140deg, ${TEAL}, #7FE3CC)` : t === "navy" ? `linear-gradient(140deg, #17304A, ${NAVY})` : t === "gold" ? `linear-gradient(140deg, ${GOLD}, #F6D77A)` : `linear-gradient(140deg, ${BLUE}, #5BB6F5)`);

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
          WEDDING INVITE KA{" "}
          <span style={{ backgroundImage: `linear-gradient(100deg, ${BLUE} ${shine - 30}%, #7FD8FF ${shine}%, ${TEAL} ${shine + 30}%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>BUSINESS</span>
        </div>
        <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 21, color: GREY, marginTop: 8, letterSpacing: 4 }}>ADS EASY MEDIA</div>
      </div>
      <div style={{ padding: "12px 22px", borderRadius: 999, background: GRAD, boxShadow: `0 10px 22px ${BLUE}44`, fontFamily: HEAD, fontWeight: 800, fontSize: 30, color: WHITE }}>2027</div>
    </div>
  );
};

const Arch: React.FC<{ w: number; color: string; sw?: number }> = ({ w, color, sw = 4 }) => (
  <svg width={w} height={w * 0.2} viewBox="0 0 500 100" style={{ display: "block" }}>
    <path d="M0 100 L0 70 Q60 70 90 46 Q130 14 170 28 Q210 0 250 4 Q290 0 330 28 Q370 14 410 46 Q440 70 500 70 L500 100" fill="none" stroke={color} strokeWidth={sw} />
    <circle cx="250" cy="16" r="7" fill={color} />
  </svg>
);

const Viewfinder: React.FC<{ photo?: string; label?: string; shots: number; flashes: number[]; dim?: number; children?: React.ReactNode }> = ({ photo, label, shots, flashes, dim = 0, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = spring({ frame: frame - 2, fps, config: { damping: 16, mass: 0.8 } });
  // gold shimmer on each cue (replaces a camera flash)
  const glint = Math.max(0, ...flashes.map((f) => (frame >= f && frame < f + 14 ? 1 - (frame - f) / 14 : 0)));
  return (
    <div style={{ position: "absolute", left: VF.x, top: VF.y, width: VF.w, height: VF.h, borderRadius: 36, background: "linear-gradient(160deg, #13263A, #0B1622)", boxShadow: "0 40px 80px rgba(11,22,34,0.3)", transform: `scale(${0.96 + 0.04 * k})`, opacity: Math.min(1, k * 1.6), padding: 14 }}>
      <div style={{ position: "absolute", inset: 8, borderRadius: 30, border: `3px solid ${GOLD}`, pointerEvents: "none", zIndex: 3 }} />
      <div style={{ position: "absolute", inset: 18, borderRadius: 22, border: `1.5px solid ${GOLD}99`, pointerEvents: "none", zIndex: 3 }} />
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 24, overflow: "hidden", backgroundColor: "#0E1B29" }}>
        {photo && <PhotoOrCutout src={photo} band={0.42} fill={0.96} deco="wedding" />}
        <AbsoluteFill style={{ backgroundColor: `rgba(11,22,34,${dim})` }} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(11,22,34,0.5) 0%, transparent 16%, transparent 60%, rgba(11,22,34,0.75) 100%)" }} />
        {/* bead toran along the top */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 60, zIndex: 4 }}>
          {Array.from({ length: 24 }, (_, i) => {
            const x = 20 + i * ((VF.w - 68) / 23);
            const y = 8 + Math.sin((i / 23) * Math.PI) * 26 + Math.sin(frame / 18 + i) * 2;
            const on = interpolate(frame, [4 + i * 0.8, 10 + i * 0.8], [0, 1], clamp);
            return <div key={i} style={{ position: "absolute", left: x, top: y, width: i % 3 ? 12 : 18, height: i % 3 ? 12 : 22, borderRadius: i % 3 ? 6 : "50% 50% 50% 50% / 40% 40% 60% 60%", backgroundColor: i % 3 ? GOLD : TEAL, boxShadow: `0 0 10px ${GOLD}88`, transform: `scale(${on})` }} />;
          })}
        </div>
        {/* HUD */}
        <div style={{ position: "absolute", left: 30, right: 30, top: 76, display: "flex", justifyContent: "space-between", alignItems: "center", zIndex: 5 }}>
          <div style={{ padding: "6px 14px", borderRadius: 999, backgroundColor: "#0B1622B3", border: `1.5px solid ${GOLD}`, fontFamily: BODY, fontWeight: 800, fontSize: 19, color: GOLD, letterSpacing: 2 }}>DIGITAL INVITE</div>
          <div style={{ padding: "6px 16px", borderRadius: 999, backgroundColor: "#0B1622B3", fontFamily: BODY, fontWeight: 800, fontSize: 20, color: WHITE }}>SCREENS <span style={{ color: TEAL }}>{shots}</span></div>
        </div>
        <div style={{ position: "absolute", left: 30, right: 30, bottom: 18, display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: BODY, fontWeight: 800, fontSize: 21, color: "#DCE7F1", zIndex: 5 }}>
          <div style={{ display: "flex", gap: 20 }}><span>9:16</span><span>MP4 + JPG</span><span style={{ color: GOLD }}>WHATSAPP READY</span></div>
          {label && <div style={{ fontWeight: 600, fontSize: 16, color: "#9FB3C6" }}>{label}</div>}
        </div>
        {children}
        <AbsoluteFill style={{ background: `linear-gradient(115deg, transparent ${interpolate(glint, [0, 1], [120, 20])}%, ${GOLD}55 ${interpolate(glint, [0, 1], [130, 35])}%, transparent ${interpolate(glint, [0, 1], [140, 50])}%)`, opacity: glint, pointerEvents: "none" }} />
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
      <div style={{ padding: "8px 16px", borderRadius: 999, background: GRAD, fontFamily: BODY, fontWeight: 800, fontSize: 22, color: WHITE, whiteSpace: "nowrap", letterSpacing: 1, transform: `scale(${pop(frame, 2, fps, 12)})` }}>SCREEN {String(n).padStart(2, "0")}/{String(total).padStart(2, "0")}</div>
      <div style={{ display: "flex", gap: 14, overflow: "hidden", paddingBottom: 4 }}>
        {words.map((w, i) => {
          const k = spring({ frame: frame - 6 - i * 4, fps, config: { damping: 14, mass: 0.6 } });
          return <div key={i} style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 54, color: NAVY, lineHeight: 1.05, letterSpacing: -1.5, transform: `translateY(${(1 - k) * 70}px)`, opacity: k }}>{w}</div>;
        })}
      </div>
    </div>
  );
};

// Invite screens: each card is a cream 9:16 screen of a video invite (gold arch, screen dots) that slides in
const Board: React.FC<{ cards: IvCard[]; ats: number[]; mainOn?: boolean; top?: number }> = ({ cards, ats, mainOn, top = BD.y }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = cards.length;
  const cols = n <= 4 ? n : n <= 6 ? 3 : 5;
  const rows = Math.ceil(n / cols);
  const gap = 22;
  const cw = Math.min(n <= 3 ? 280 : 218, (BD.w - 60 - gap * (cols - 1)) / cols);
  const ch = rows > 1 ? (BD.h - 60 - gap * (rows - 1)) / rows : Math.min(cw * 1.62, BD.h - 60);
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
        const k = spring({ frame: frame - at, fps, config: { damping: 15, mass: 0.7 } });
        const isMain = c.main && mainOn;
        const ink = c.tone === "navy" ? WHITE : NAVY;
        const bg = c.tone === "navy" ? "linear-gradient(170deg, #17304A, #0B1622)" : c.tone === "teal" ? "linear-gradient(170deg, #E6FBF5, #FFFFFF)" : c.tone === "gold" ? "linear-gradient(170deg, #FFF3D6, #FFFFFF)" : "linear-gradient(170deg, #EAF4FD, #FFFFFF)";
        const acc = c.tone === "teal" ? TEAL : c.tone === "blue" || !c.tone ? BLUE : GOLD;
        return (
          <div key={i} style={{ position: "absolute", left: tx, top: ty, width: cw, height: ch, borderRadius: 22, background: bg, border: `3px solid ${GOLD}`, boxShadow: isMain ? `0 0 0 6px ${TEAL}, 0 24px 40px #0B162244` : "0 18px 34px #0B162233", overflow: "hidden", transform: `translateX(${(1 - k) * 160}px) rotateY(${(1 - k) * -40}deg) scale(${(isMain ? 1.06 : 1) * (0.85 + 0.15 * k)})`, opacity: Math.min(1, k * 1.5), zIndex: isMain ? 5 : 2 }}>
            <div style={{ position: "absolute", left: 10, right: 10, top: 8, display: "flex", gap: 4 }}>{cards.map((_, j) => <div key={j} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: j < i ? acc : j === i ? acc : `${ink}22`, opacity: j === i ? interpolate(frame - at, [0, 30], [0.3, 1], clamp) : 1 }} />)}</div>
            <div style={{ position: "absolute", left: "50%", top: 22, transform: "translateX(-50%)" }}><Arch w={cw - 40} color={GOLD} sw={6} /></div>
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, padding: "40px 10px 10px" }}>
              <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 800, fontSize: cw > 260 ? 30 : 25, color: c.tone === "navy" ? GOLD : acc, whiteSpace: "nowrap" }}>{c.label}</div>
              {c.big && <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: Math.min(cw > 260 ? 66 : 52, (cw - 36) / (c.big.length * 0.64)), color: ink, letterSpacing: -2, lineHeight: 1, textAlign: "center", whiteSpace: "nowrap" }}>{c.big}</div>}
              <div style={{ width: 60, height: 3, backgroundColor: GOLD, borderRadius: 2 }} />
              {c.sub && <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: cw > 260 ? 23 : 19, color: ink, opacity: 0.85, textAlign: "center", lineHeight: 1.2 }}>{c.sub}</div>}
            </div>
            {isMain && <div style={{ position: "absolute", top: 34, right: -44, width: 160, transform: "rotate(35deg)", backgroundColor: NAVY, textAlign: "center", fontFamily: BODY, fontWeight: 800, fontSize: 16, color: TEAL, padding: "3px 0", letterSpacing: 2 }}>BEST</div>}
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

const Shell: React.FC<{ p: ReturnType<typeof useIv>; cards: IvCard[]; ats: number[]; vf: React.ReactNode; dim?: number; mainOn?: boolean; overlay?: React.ReactNode; shots?: number }> = ({ p, cards, ats, vf, dim, mainOn, overlay, shots }) => {
  const { frame, dur, iv, src } = p;
  const exitK = interpolate(frame, [dur - 7, dur], [0, 1], { ...clamp, easing: (t) => t * t });
  const taken = ats.filter((a) => frame >= a).length;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Backdrop />
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${-exitK * 40}px)`, opacity: 1 - exitK * 0.5, filter: exitK > 0 ? `blur(${exitK * 6}px)` : undefined }}>
        <TopBar logo={src(iv.logo)} />
        <BoardBg />
        <Viewfinder photo={src(iv.photo?.asset)} label={iv.photo?.label} shots={shots ?? taken} flashes={ats} dim={dim}>{vf}</Viewfinder>
        {iv.title && <TitleRow n={iv.n} total={iv.total ?? 7} title={iv.title} />}
        <Board cards={cards} ats={ats} mainOn={mainOn} />
        {overlay}
      </div>
    </AbsoluteFill>
  );
};

// ───────────── modes ─────────────
const Hook: React.FC<SceneProps> = (props) => {
  const p = useIv(props);
  const { frame, fps, iv, cue } = p;
  const cards = iv.cards ?? [];
  const ats = seq(cards, cue, 10, 30);
  const bigAt = cue(iv.bigCue, 20, 60);
  const payAt = cue(iv.payCue, bigAt + 10, bigAt + 70);
  const pay = interpolate(frame, [payAt, payAt + 30], [0, iv.pay ?? 40000], { ...clamp, easing: ease });
  const yAt = cue("2027", 2, 20);
  const yr = interpolate(frame, [yAt, yAt + 10], [0, 1], clamp);
  return (
    <Shell p={p} cards={cards} ats={ats} overlay={<Confetti at={payAt + 30} y={560} />}
      vf={
        <>
          <div style={{ position: "absolute", left: 30, top: 140, width: 160, borderRadius: 16, overflow: "hidden", backgroundColor: WHITE, boxShadow: "0 16px 30px #0006", transform: `rotate(-5deg) scale(${pop(frame, 0, fps, 12)})` }}>
            <div style={{ height: 34, background: GRAD, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BODY, fontWeight: 800, fontSize: 17, color: WHITE, letterSpacing: 3 }}>NAYA SAAL</div>
            <div style={{ height: 80, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontWeight: 800, fontSize: 48, color: yr >= 0.5 ? NAVY : "#B5C2CF", transform: `scaleY(${Math.abs(Math.cos(yr * Math.PI))})` }}>{yr < 0.5 ? "2026" : "2027"}</div>
          </div>
          <div style={{ position: "absolute", left: 30, right: 30, top: VF.h - 345, textAlign: "center" }}>
            <div style={{ display: "inline-block", padding: "10px 24px", borderRadius: 18, backgroundColor: "#0B1622D9", fontFamily: BODY, fontWeight: 800, fontSize: 40, color: WHITE, transform: `scale(${pop(frame, 6, fps, 12)})` }}><EmphasisText text={iv.big1 ?? ""} emphasisColor={TEAL} /></div>
          </div>
          <Burn at={bigAt} text={iv.big2 ?? ""} top={VF.h - 270} size={60} />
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
  const p = useIv(props);
  const { frame, iv, cue } = p;
  const cards = iv.cards ?? [];
  const ats = seq(cards, cue, 24, 30);
  const cur = ats.reduce((a, at, i) => (frame >= at ? i : a), -1);
  return <Shell p={p} cards={cards} ats={ats} vf={cur >= 0 ? <Burn key={cur} at={ats[cur]} text={(iv.burns ?? [])[cur] ?? cards[cur].label} /> : null} />;
};

const Money: React.FC<SceneProps> = (props) => {
  const p = useIv(props);
  const { frame, fps, dur, iv, cue } = p;
  const unit = iv.unit ?? 4000;
  const unitAt = cue(iv.unitCue, 6, 30);
  const stages = iv.stages ?? [];
  const sAts = seq(stages, cue, unitAt + 20, 40);
  const target = stages[stages.length - 1]?.n ?? 10;
  const cards: IvCard[] = Array.from({ length: target }, (_, i) => ({ label: `Order ${i + 1}`, big: rupee(unit).replace(",", ","), sub: "EXAMPLE", tone: i === target - 1 ? "teal" : "blue" }));
  const ats = cards.map((_, i) => { const si = stages.findIndex((s) => s.n > i); const prev = si > 0 ? stages[si - 1].n : 0; return (sAts[si] ?? 0) + (i - prev) * 6; });
  const shown = ats.filter((a) => frame >= a).length;
  const costAt = Math.max((sAts[sAts.length - 1] ?? unitAt) + 24, cue(iv.costCue, (sAts[sAts.length - 1] ?? unitAt) + 6, dur - 70));
  return (
    <Shell p={p} cards={cards} ats={ats} dim={0.45} shots={shown}
      vf={
        <>
          {frame >= unitAt && frame < (sAts[0] ?? 9999) && (
            <div style={{ position: "absolute", left: 0, right: 0, top: VF.h - 300, display: "flex", justifyContent: "center", alignItems: "center", gap: 16, transform: `scale(${pop(frame, unitAt, fps, 11)})` }}>
              <div style={{ padding: "10px 24px", borderRadius: 999, border: `3px solid ${WHITE}`, fontFamily: HEAD, fontWeight: 800, fontSize: 40, color: WHITE }}>1 order</div>
              <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 44, color: "#C9D9E8" }}>=</div>
              <div style={{ padding: "10px 26px", borderRadius: 999, background: GRAD, fontFamily: HEAD, fontWeight: 800, fontSize: 44, color: WHITE }}>{rupee(unit)}</div>
            </div>
          )}
          {frame >= (sAts[0] ?? 9999) && (
            <div style={{ position: "absolute", left: 0, right: 0, top: VF.h - 330, textAlign: "center" }}>
              <div style={{ display: "inline-block", padding: "6px 16px", borderRadius: 999, backgroundColor: "#0B1622CC", fontFamily: BODY, fontWeight: 800, fontSize: 26, color: TEAL, letterSpacing: 4, marginBottom: 12 }}>{shown} ORDERS · EXAMPLE</div>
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
                {(iv.costs ?? []).map((c, i) => <div key={i} style={{ padding: "6px 16px", borderRadius: 999, backgroundColor: "#EEF3F8", fontFamily: BODY, fontWeight: 800, fontSize: 19, color: NAVY, whiteSpace: "nowrap", opacity: interpolate(frame - costAt, [6 + i * 6, 12 + i * 6], [0, 1], clamp) }}>− {c}</div>)}
              </div>
            </div>
          )}
        </>
      }
    />
  );
};

const Packages: React.FC<SceneProps> = (props) => {
  const p = useIv(props);
  const { frame, iv, cue } = p;
  const cards = iv.cards ?? [];
  const ats = seq(cards, cue, 20, 50);
  const mainAt = Math.max((ats[1] ?? 40) + 8, cue(iv.mainCue, ats[1] ?? 40, (ats[1] ?? 40) + 30));
  return <Shell p={p} cards={cards} ats={ats} dim={0.2} mainOn={frame >= mainAt} vf={<div style={{ position: "absolute", left: 0, right: 0, top: VF.h - 150, textAlign: "center" }}><div style={{ display: "inline-block", padding: "8px 18px", borderRadius: 999, backgroundColor: "#0B1622CC", fontFamily: BODY, fontWeight: 800, fontSize: 24, color: TEAL, letterSpacing: 3 }}>3 PACKAGES · EXAMPLE PRICES</div></div>} />;
};

const Steps: React.FC<SceneProps> = (props) => {
  const p = useIv(props);
  const { frame, fps, iv, cue } = p;
  const cards = iv.cards ?? [];
  const ats = seq(cards, cue, 24, 34);
  const step = ats.reduce((a, at, i) => (frame >= at ? i : a), -1);
  return (
    <Shell p={p} cards={cards} ats={ats}
      vf={
        <>
          {step >= 0 && (
            <div style={{ position: "absolute", left: 30, top: 130, display: "flex", flexDirection: "column", gap: 10, zIndex: 6 }}>
              {cards.map((c, i) => frame >= ats[i] && <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 14px 6px 6px", borderRadius: 999, backgroundColor: i === step ? GOLD : "#0B1622CC", transform: `scale(${pop(frame, ats[i], fps, 10)})`, transformOrigin: "left center" }}>
                <div style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: i === step ? NAVY : TEAL, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BODY, fontWeight: 800, fontSize: 16, color: WHITE }}>{i + 1}</div>
                <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 19, color: i === step ? NAVY : WHITE, whiteSpace: "nowrap" }}>{c.label}</div>
              </div>)}
            </div>
          )}
          {step >= 0 && <Burn key={step} at={ats[step]} text={(iv.burns ?? [])[step] ?? cards[step].label} />}
        </>
      }
    />
  );
};

const Plan: React.FC<SceneProps> = (props) => {
  const p = useIv(props);
  const { frame, iv, cue } = p;
  const cards = iv.cards ?? [];
  const ats = seq(cards, cue, 30, 40);
  const cur = ats.reduce((a, at, i) => (frame >= at ? i : a), -1);
  return <Shell p={p} cards={cards} ats={ats} dim={0.2} vf={cur >= 0 ? <Burn key={cur} at={ats[cur]} text={(iv.burns ?? [])[cur] ?? cards[cur].label} /> : null} />;
};

const Rule: React.FC<SceneProps> = (props) => {
  const p = useIv(props);
  const { frame, dur, iv, cue } = p;
  const stampAt = cue(iv.stampCue, 4, 20);
  const checks = iv.checks ?? [];
  const cAts = seq(checks, cue, stampAt + 10, 14);
  const s2 = Math.max((cAts[cAts.length - 1] ?? 40) + 10, cue(iv.stamp2Cue, stampAt + 20, dur - 50));
  const cards = iv.cards ?? [];
  const ats = seq(cards, cue, stampAt + 8, 30);
  return (
    <Shell p={p} cards={cards} ats={ats} dim={0.4} overlay={<Confetti at={s2} y={1200} />}
      vf={
        <>
          {iv.stamp && <Stamp at={stampAt} text={iv.stamp} color={GOLD} x={50} y={VF.h - 372} rot={-4} size={44} />}
          <div style={{ position: "absolute", left: 60, right: 60, top: VF.h - 262, padding: "12px 24px", borderRadius: 22, backgroundColor: "#FFFFFFF2", boxShadow: "0 24px 50px #0008", opacity: interpolate(frame - stampAt - 8, [0, 8], [0, 1], clamp) }}>
            <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 22, color: GREY, letterSpacing: 3 }}>FINAL FILE SE PEHLE · COUPLE KE SAATH</div>
            {checks.map((c, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 12 }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: frame >= cAts[i] ? GRAD : WHITE, border: frame >= cAts[i] ? "none" : `3px solid ${LINE}`, display: "flex", alignItems: "center", justifyContent: "center" }}>{frame >= cAts[i] && <svg width="22" height="22" viewBox="0 0 30 30"><path d="M6 16 L12 22 L25 8" fill="none" stroke={WHITE} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></svg>}</div>
                <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 32, color: NAVY }}>{c.text}</div>
              </div>
            ))}
          </div>
          {iv.stamp2 && <Stamp at={s2} text={iv.stamp2} color={TEAL} x={470} y={VF.h - 372} rot={-4} size={40} />}
        </>
      }
    />
  );
};

export const IvScene: React.FC<SceneProps> = (props) => {
  const mode = ((props.scene as any).iv as IvStep | undefined)?.mode ?? "list";
  const M = { hook: Hook, list: List, money: Money, packages: Packages, steps: Steps, plan: Plan, rule: Rule }[mode] ?? List;
  return <M {...props} />;
};
