// "ws" scenes: WEBSITE DESIGN KA BUSINESS (AEM 90-day series, Day 5). Format: a browser window (traffic-light dots,
// URL that types itself, loading bar that fills on each cue) holds the photo whole on top; below it a page builder
// where every card loads in as a website section, first as grey skeleton bars, then the real content. Modes:
// hook / list / money / packages / steps / plan / rule. Every ₹ tagged EXAMPLE. No emojis / SFX / music.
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
const BH = 744 - 74; // browser body height (window minus address + loading bar)
const BD = { x: 48, y: 1006, w: 984, h: 566 };

export type WsCard = { label: string; big?: string; sub?: string; cue?: string; tone?: "blue" | "teal" | "navy" | "gold"; main?: boolean };
export type WsStep = {
  mode: "hook" | "list" | "money" | "packages" | "steps" | "plan" | "rule";
  n: number;
  total?: number;
  title?: string;
  logo?: string;
  photo?: { asset: string; label?: string };
  cards?: WsCard[];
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

const useWs = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const ws = (props.scene as any).ws as WsStep;
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const words = (props.words as Word[] | undefined) ?? [];
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  return { frame, fps, dur: durationInFrames, ws, src, cue };
};
const seq = (items: { cue?: string }[] | undefined, cue: (c: string | undefined, a: number, f: number) => number, first: number, gap = 26) => {
  const ats: number[] = [];
  (items ?? []).forEach((it, i) => ats.push(Math.max(i ? ats[i - 1] + 6 : first, cue(it.cue, i ? ats[i - 1] : first - 4, i ? ats[i - 1] + gap : first))));
  return ats;
};
const tone = (t?: WsCard["tone"]) => (t === "teal" ? `linear-gradient(140deg, ${TEAL}, #7FE3CC)` : t === "navy" ? `linear-gradient(140deg, #17304A, ${NAVY})` : t === "gold" ? `linear-gradient(140deg, ${GOLD}, #F6D77A)` : `linear-gradient(140deg, ${BLUE}, #5BB6F5)`);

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
          WEBSITE DESIGN KA{" "}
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
  const url = "yourbusiness.in";
  const typed = url.slice(0, Math.max(0, Math.min(url.length, Math.floor((frame - 6) / 1.6))));
  const done = flashes.filter((f) => frame >= f).length;
  const prog = interpolate(frame - (flashes[done - 1] ?? 0), [0, 16], [0, 1], clamp);
  const load = flashes.length ? Math.min(1, (Math.max(0, done - 1) + prog) / flashes.length) : interpolate(frame, [6, 40], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: VF.x, top: VF.y, width: VF.w, height: VF.h, borderRadius: 30, backgroundColor: "#F2F6FA", boxShadow: "0 40px 80px rgba(11,22,34,0.28)", transform: `scale(${0.96 + 0.04 * k})`, opacity: Math.min(1, k * 1.6), overflow: "hidden", border: `2px solid ${LINE}` }}>
      <div style={{ height: 68, display: "flex", alignItems: "center", gap: 14, padding: "0 22px", backgroundColor: WHITE, borderBottom: `2px solid ${LINE}` }}>
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <div key={c} style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: c }} />)}
        <div style={{ flex: 1, height: 42, marginLeft: 12, borderRadius: 21, backgroundColor: "#EEF3F8", display: "flex", alignItems: "center", gap: 10, padding: "0 18px", fontFamily: BODY, fontWeight: 700, fontSize: 22, color: INK }}>
          <svg width="18" height="20" viewBox="0 0 18 20"><rect x="2" y="8" width="14" height="11" rx="2" fill={TEAL} /><path d="M5 8 V5 a4 4 0 0 1 8 0 V8" fill="none" stroke={TEAL} strokeWidth="2.5" /></svg>
          <span style={{ color: GREY }}>https://</span><span>{typed}</span>{frame % 30 < 15 && typed.length < url.length && <span style={{ width: 2, height: 24, backgroundColor: BLUE }} />}
        </div>
        <div style={{ padding: "8px 16px", borderRadius: 999, background: GRAD, fontFamily: BODY, fontWeight: 800, fontSize: 19, color: WHITE }}>SECTIONS {shots}</div>
      </div>
      <div style={{ height: 6, backgroundColor: "#E3EAF1" }}><div style={{ width: `${load * 100}%`, height: "100%", background: GRAD }} /></div>
      <div style={{ position: "relative", height: BH, overflow: "hidden", backgroundColor: "#0E1B29" }}>
        {photo && <PhotoOrCutout src={photo} band={0.42} fill={0.96} deco="website" />}
        <AbsoluteFill style={{ backgroundColor: `rgba(11,22,34,${dim})` }} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 0%, transparent 60%, rgba(11,22,34,0.75) 100%)" }} />
        <div style={{ position: "absolute", left: 30, right: 30, bottom: 18, display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: BODY, fontWeight: 800, fontSize: 21, color: "#DCE7F1", zIndex: 5 }}>
          <div style={{ display: "flex", gap: 20 }}><span>MOBILE FIRST</span><span>SPEED TEST</span><span style={{ color: TEAL }}>BOOKING BUTTON</span></div>
          {label && <div style={{ fontWeight: 600, fontSize: 16, color: "#9FB3C6" }}>{label}</div>}
        </div>
        {children}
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
      <div style={{ padding: "8px 16px", borderRadius: 999, background: GRAD, fontFamily: BODY, fontWeight: 800, fontSize: 22, color: WHITE, whiteSpace: "nowrap", letterSpacing: 1, transform: `scale(${pop(frame, 2, fps, 12)})` }}>PAGE {String(n).padStart(2, "0")}/{String(total).padStart(2, "0")}</div>
      <div style={{ display: "flex", gap: 14, overflow: "hidden", paddingBottom: 4 }}>
        {words.map((w, i) => {
          const k = spring({ frame: frame - 6 - i * 4, fps, config: { damping: 14, mass: 0.6 } });
          return <div key={i} style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 54, color: NAVY, lineHeight: 1.05, letterSpacing: -1.5, transform: `translateY(${(1 - k) * 70}px)`, opacity: k }}>{w}</div>;
        })}
      </div>
    </div>
  );
};

// Page builder: each card is a website section; it appears as skeleton bars, then the content loads in
const Board: React.FC<{ cards: WsCard[]; ats: number[]; mainOn?: boolean; top?: number }> = ({ cards, ats, mainOn, top = BD.y }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = cards.length;
  const cols = n <= 4 ? n : n <= 6 ? 3 : 5;
  const rows = Math.ceil(n / cols);
  const gap = 22;
  const cw = Math.min(n <= 3 ? 280 : 218, (BD.w - 60 - gap * (cols - 1)) / cols);
  const ch = rows > 1 ? (BD.h - 60 - gap * (rows - 1)) / rows : Math.min(cw * 1.5, BD.h - 60);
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
        const ld = interpolate(frame - at, [8, 20], [0, 1], clamp);
        const isMain = c.main && mainOn;
        const acc = c.tone === "teal" ? TEAL : c.tone === "navy" ? NAVY : c.tone === "gold" ? GOLD : BLUE;
        const sh = interpolate((frame - at) % 30, [0, 30], [-100, 200]);
        return (
          <div key={i} style={{ position: "absolute", left: tx, top: ty, width: cw, height: ch, borderRadius: 18, backgroundColor: WHITE, border: `2px solid ${isMain ? TEAL : LINE}`, boxShadow: isMain ? `0 0 0 5px ${TEAL}55, 0 24px 40px #0B162244` : "0 16px 30px #0B16221F", overflow: "hidden", transform: `translateY(${(1 - k) * 60}px) scale(${(isMain ? 1.06 : 1) * (0.9 + 0.1 * k)})`, opacity: Math.min(1, k * 1.5), zIndex: isMain ? 5 : 2 }}>
            <div style={{ height: 30, backgroundColor: acc, display: "flex", alignItems: "center", gap: 6, padding: "0 10px" }}>
              {[0, 1, 2].map((j) => <div key={j} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c.tone === "gold" ? NAVY : WHITE, opacity: 0.7 }} />)}
              <div style={{ marginLeft: "auto", fontFamily: BODY, fontWeight: 800, fontSize: 14, color: c.tone === "gold" ? NAVY : WHITE, letterSpacing: 1, whiteSpace: "nowrap", overflow: "hidden" }}>{c.label.toUpperCase()}</div>
            </div>
            {/* skeleton */}
            <div style={{ position: "absolute", left: 16, right: 16, top: 50, bottom: 16, display: "flex", flexDirection: "column", gap: 12, opacity: 1 - ld }}>
              {[0.9, 0.6, 1, 0.75, 0.5].map((w, j) => <div key={j} style={{ width: `${w * 100}%`, height: j === 0 ? 40 : 16, borderRadius: 8, background: `linear-gradient(90deg, #E9EFF5 ${sh - 40}%, #F7FAFC ${sh}%, #E9EFF5 ${sh + 40}%)` }} />)}
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 30, bottom: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, padding: "6px 10px", opacity: ld, transform: `translateY(${(1 - ld) * 12}px)` }}>
              {c.big && <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: Math.min(cw > 260 ? 64 : 50, (cw - 36) / (c.big.length * 0.64)), color: NAVY, letterSpacing: -2, lineHeight: 1, textAlign: "center", whiteSpace: "nowrap" }}>{c.big}</div>}
              {c.sub && <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: cw > 260 ? 22 : 18, color: GREY, textAlign: "center", lineHeight: 1.2 }}>{c.sub}</div>}
              <div style={{ marginTop: 4, padding: "6px 16px", borderRadius: 999, backgroundColor: acc, fontFamily: BODY, fontWeight: 800, fontSize: 15, color: c.tone === "gold" ? NAVY : WHITE, letterSpacing: 1 }}>{isMain ? "BEST" : "LIVE"}</div>
            </div>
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

const Burn: React.FC<{ at: number; text: string; top?: number; size?: number }> = ({ at, text, top = BH - 230, size = 58 }) => {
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

const Shell: React.FC<{ p: ReturnType<typeof useWs>; cards: WsCard[]; ats: number[]; vf: React.ReactNode; dim?: number; mainOn?: boolean; overlay?: React.ReactNode; shots?: number }> = ({ p, cards, ats, vf, dim, mainOn, overlay, shots }) => {
  const { frame, dur, ws, src } = p;
  const exitK = interpolate(frame, [dur - 7, dur], [0, 1], { ...clamp, easing: (t) => t * t });
  const taken = ats.filter((a) => frame >= a).length;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Backdrop />
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${-exitK * 40}px)`, opacity: 1 - exitK * 0.5, filter: exitK > 0 ? `blur(${exitK * 6}px)` : undefined }}>
        <TopBar logo={src(ws.logo)} />
        <BoardBg />
        <Viewfinder photo={src(ws.photo?.asset)} label={ws.photo?.label} shots={shots ?? taken} flashes={ats} dim={dim}>{vf}</Viewfinder>
        {ws.title && <TitleRow n={ws.n} total={ws.total ?? 7} title={ws.title} />}
        <Board cards={cards} ats={ats} mainOn={mainOn} />
        {overlay}
      </div>
    </AbsoluteFill>
  );
};

// ───────────── modes ─────────────
const Hook: React.FC<SceneProps> = (props) => {
  const p = useWs(props);
  const { frame, fps, ws, cue } = p;
  const cards = ws.cards ?? [];
  const ats = seq(cards, cue, 10, 30);
  const bigAt = cue(ws.bigCue, 20, 60);
  const payAt = cue(ws.payCue, bigAt + 10, bigAt + 70);
  const pay = interpolate(frame, [payAt, payAt + 30], [0, ws.pay ?? 75000], { ...clamp, easing: ease });
  const yAt = cue("2027", 2, 20);
  const yr = interpolate(frame, [yAt, yAt + 10], [0, 1], clamp);
  return (
    <Shell p={p} cards={cards} ats={ats} overlay={<Confetti at={payAt + 30} y={560} />}
      vf={
        <>
          <div style={{ position: "absolute", left: 30, top: 24, width: 160, borderRadius: 16, overflow: "hidden", backgroundColor: WHITE, boxShadow: "0 16px 30px #0006", transform: `rotate(-5deg) scale(${pop(frame, 0, fps, 12)})` }}>
            <div style={{ height: 34, background: GRAD, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BODY, fontWeight: 800, fontSize: 17, color: WHITE, letterSpacing: 3 }}>NAYA SAAL</div>
            <div style={{ height: 80, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontWeight: 800, fontSize: 48, color: yr >= 0.5 ? NAVY : "#B5C2CF", transform: `scaleY(${Math.abs(Math.cos(yr * Math.PI))})` }}>{yr < 0.5 ? "2026" : "2027"}</div>
          </div>
          <div style={{ position: "absolute", left: 30, right: 30, top: BH - 345, textAlign: "center" }}>
            <div style={{ display: "inline-block", padding: "10px 24px", borderRadius: 18, backgroundColor: "#0B1622D9", fontFamily: BODY, fontWeight: 800, fontSize: 40, color: WHITE, transform: `scale(${pop(frame, 6, fps, 12)})` }}><EmphasisText text={ws.big1 ?? ""} emphasisColor={TEAL} /></div>
          </div>
          <Burn at={bigAt} text={ws.big2 ?? ""} top={BH - 270} size={60} />
          {frame >= payAt && (
            <div style={{ position: "absolute", left: 0, right: 0, top: BH - 180, display: "flex", justifyContent: "center", alignItems: "center", gap: 16, transform: `scale(${pop(frame, payAt, fps, 11)})` }}>
              <div style={{ padding: "6px 12px", borderRadius: 10, backgroundColor: GOLD, fontFamily: BODY, fontWeight: 800, fontSize: 20, color: NAVY, letterSpacing: 2 }}>EXAMPLE</div>
              <div style={{ padding: "8px 24px", borderRadius: 22, background: GRAD, boxShadow: `0 16px 30px ${TEAL}55`, fontFamily: HEAD, fontWeight: 800, fontSize: 62, color: WHITE, whiteSpace: "nowrap", letterSpacing: -2 }}>{rupee(pay)}<span style={{ fontSize: 26, fontFamily: BODY, fontWeight: 700 }}> /mahina tak*</span></div>
            </div>
          )}
          {frame >= payAt + 24 && <div style={{ position: "absolute", left: 0, right: 0, top: BH - 96, textAlign: "center", fontFamily: BODY, fontWeight: 600, fontSize: 18, color: "#C9D9E8" }}>*Example revenue, kharche aur tax se pehle. Income ki guarantee nahi.</div>}
        </>
      }
    />
  );
};

const List: React.FC<SceneProps> = (props) => {
  const p = useWs(props);
  const { frame, ws, cue } = p;
  const cards = ws.cards ?? [];
  const ats = seq(cards, cue, 24, 30);
  const cur = ats.reduce((a, at, i) => (frame >= at ? i : a), -1);
  return <Shell p={p} cards={cards} ats={ats} vf={cur >= 0 ? <Burn key={cur} at={ats[cur]} text={(ws.burns ?? [])[cur] ?? cards[cur].label} /> : null} />;
};

const Money: React.FC<SceneProps> = (props) => {
  const p = useWs(props);
  const { frame, fps, dur, ws, cue } = p;
  const unit = ws.unit ?? 25000;
  const unitAt = cue(ws.unitCue, 6, 30);
  const stages = ws.stages ?? [];
  const sAts = seq(stages, cue, unitAt + 20, 40);
  const target = stages[stages.length - 1]?.n ?? 3;
  const cards: WsCard[] = Array.from({ length: target }, (_, i) => ({ label: `Project ${i + 1}`, big: rupee(unit).replace(",", ","), sub: "EXAMPLE", tone: i === target - 1 ? "teal" : "blue" }));
  const ats = cards.map((_, i) => { const si = stages.findIndex((s) => s.n > i); const prev = si > 0 ? stages[si - 1].n : 0; return (sAts[si] ?? 0) + (i - prev) * 6; });
  const shown = ats.filter((a) => frame >= a).length;
  const costAt = Math.max((sAts[sAts.length - 1] ?? unitAt) + 24, cue(ws.costCue, (sAts[sAts.length - 1] ?? unitAt) + 6, dur - 70));
  return (
    <Shell p={p} cards={cards} ats={ats} dim={0.45} shots={shown}
      vf={
        <>
          {frame >= unitAt && frame < (sAts[0] ?? 9999) && (
            <div style={{ position: "absolute", left: 0, right: 0, top: BH - 300, display: "flex", justifyContent: "center", alignItems: "center", gap: 16, transform: `scale(${pop(frame, unitAt, fps, 11)})` }}>
              <div style={{ padding: "10px 24px", borderRadius: 999, border: `3px solid ${WHITE}`, fontFamily: HEAD, fontWeight: 800, fontSize: 40, color: WHITE }}>1 project</div>
              <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 44, color: "#C9D9E8" }}>=</div>
              <div style={{ padding: "10px 26px", borderRadius: 999, background: GRAD, fontFamily: HEAD, fontWeight: 800, fontSize: 44, color: WHITE }}>{rupee(unit)}</div>
            </div>
          )}
          {frame >= (sAts[0] ?? 9999) && (
            <div style={{ position: "absolute", left: 0, right: 0, top: BH - 330, textAlign: "center" }}>
              <div style={{ display: "inline-block", padding: "6px 16px", borderRadius: 999, backgroundColor: "#0B1622CC", fontFamily: BODY, fontWeight: 800, fontSize: 26, color: TEAL, letterSpacing: 4, marginBottom: 12 }}>{shown} PROJECTS · EXAMPLE</div>
              <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 96, color: WHITE, letterSpacing: -4, lineHeight: 1.05, textShadow: "0 10px 30px #0008" }}>{rupee(shown * unit)}</div>
              <div style={{ display: "flex", justifyContent: "center", gap: 14, marginTop: 6 }}>
                {stages.map((s, i) => <div key={i} style={{ padding: "8px 18px", borderRadius: 999, backgroundColor: frame >= sAts[i] ? (i === stages.length - 1 ? TEAL : BLUE) : "#FFFFFF22", fontFamily: BODY, fontWeight: 800, fontSize: 22, color: WHITE }}>{s.label} · {s.n}</div>)}
              </div>
            </div>
          )}
          {frame >= costAt && (
            <div style={{ position: "absolute", left: 30, right: 30, top: BH - 128, padding: "8px 16px", borderRadius: 22, backgroundColor: "#FFFFFFF0", transform: `scale(${pop(frame, costAt, fps, 11)})` }}>
              <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "nowrap" }}>
                <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 17, color: GREY, letterSpacing: 1, whiteSpace: "nowrap" }}>KHARCHE ISI MEIN SE:</div>
                {(ws.costs ?? []).map((c, i) => <div key={i} style={{ padding: "6px 16px", borderRadius: 999, backgroundColor: "#EEF3F8", fontFamily: BODY, fontWeight: 800, fontSize: 19, color: NAVY, whiteSpace: "nowrap", opacity: interpolate(frame - costAt, [6 + i * 6, 12 + i * 6], [0, 1], clamp) }}>− {c}</div>)}
              </div>
            </div>
          )}
        </>
      }
    />
  );
};

const Packages: React.FC<SceneProps> = (props) => {
  const p = useWs(props);
  const { frame, ws, cue } = p;
  const cards = ws.cards ?? [];
  const ats = seq(cards, cue, 20, 50);
  const mainAt = Math.max((ats[1] ?? 40) + 8, cue(ws.mainCue, ats[1] ?? 40, (ats[1] ?? 40) + 30));
  return <Shell p={p} cards={cards} ats={ats} dim={0.2} mainOn={frame >= mainAt} vf={<div style={{ position: "absolute", left: 0, right: 0, top: BH - 150, textAlign: "center" }}><div style={{ display: "inline-block", padding: "8px 18px", borderRadius: 999, backgroundColor: "#0B1622CC", fontFamily: BODY, fontWeight: 800, fontSize: 24, color: TEAL, letterSpacing: 3 }}>3 PACKAGES · EXAMPLE PRICES</div></div>} />;
};

const Steps: React.FC<SceneProps> = (props) => {
  const p = useWs(props);
  const { frame, fps, ws, cue } = p;
  const cards = ws.cards ?? [];
  const ats = seq(cards, cue, 24, 34);
  const step = ats.reduce((a, at, i) => (frame >= at ? i : a), -1);
  return (
    <Shell p={p} cards={cards} ats={ats}
      vf={
        <>
          {step >= 0 && (
            <div style={{ position: "absolute", left: 30, top: 24, display: "flex", flexDirection: "column", gap: 10, zIndex: 6 }}>
              {cards.map((c, i) => frame >= ats[i] && <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 14px 6px 6px", borderRadius: 999, backgroundColor: i === step ? GOLD : "#0B1622CC", transform: `scale(${pop(frame, ats[i], fps, 10)})`, transformOrigin: "left center" }}>
                <div style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: i === step ? NAVY : TEAL, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BODY, fontWeight: 800, fontSize: 16, color: WHITE }}>{i + 1}</div>
                <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 19, color: i === step ? NAVY : WHITE, whiteSpace: "nowrap" }}>{c.label}</div>
              </div>)}
            </div>
          )}
          {step >= 0 && <Burn key={step} at={ats[step]} text={(ws.burns ?? [])[step] ?? cards[step].label} />}
        </>
      }
    />
  );
};

const Plan: React.FC<SceneProps> = (props) => {
  const p = useWs(props);
  const { frame, ws, cue } = p;
  const cards = ws.cards ?? [];
  const ats = seq(cards, cue, 30, 40);
  const cur = ats.reduce((a, at, i) => (frame >= at ? i : a), -1);
  return <Shell p={p} cards={cards} ats={ats} dim={0.2} vf={cur >= 0 ? <Burn key={cur} at={ats[cur]} text={(ws.burns ?? [])[cur] ?? cards[cur].label} /> : null} />;
};

const Rule: React.FC<SceneProps> = (props) => {
  const p = useWs(props);
  const { frame, dur, ws, cue } = p;
  const stampAt = cue(ws.stampCue, 4, 20);
  const checks = ws.checks ?? [];
  const cAts = seq(checks, cue, stampAt + 10, 14);
  const s2 = Math.max((cAts[cAts.length - 1] ?? 40) + 10, cue(ws.stamp2Cue, stampAt + 20, dur - 50));
  const cards = ws.cards ?? [];
  const ats = seq(cards, cue, stampAt + 8, 30);
  return (
    <Shell p={p} cards={cards} ats={ats} dim={0.4} overlay={<Confetti at={s2} y={1200} />}
      vf={
        <>
          {ws.stamp && <Stamp at={stampAt} text={ws.stamp} color={GOLD} x={50} y={BH - 372} rot={-4} size={44} />}
          <div style={{ position: "absolute", left: 60, right: 60, top: BH - 262, padding: "12px 24px", borderRadius: 22, backgroundColor: "#FFFFFFF2", boxShadow: "0 24px 50px #0008", opacity: interpolate(frame - stampAt - 8, [0, 8], [0, 1], clamp) }}>
            <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 22, color: GREY, letterSpacing: 3 }}>HANDOVER SE PEHLE · CLIENT KE SAATH</div>
            {checks.map((c, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 12 }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: frame >= cAts[i] ? GRAD : WHITE, border: frame >= cAts[i] ? "none" : `3px solid ${LINE}`, display: "flex", alignItems: "center", justifyContent: "center" }}>{frame >= cAts[i] && <svg width="22" height="22" viewBox="0 0 30 30"><path d="M6 16 L12 22 L25 8" fill="none" stroke={WHITE} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></svg>}</div>
                <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 32, color: NAVY }}>{c.text}</div>
              </div>
            ))}
          </div>
          {ws.stamp2 && <Stamp at={s2} text={ws.stamp2} color={TEAL} x={470} y={BH - 372} rot={-4} size={40} />}
        </>
      }
    />
  );
};

export const WsScene: React.FC<SceneProps> = (props) => {
  const mode = ((props.scene as any).ws as WsStep | undefined)?.mode ?? "list";
  const M = { hook: Hook, list: List, money: Money, packages: Packages, steps: Steps, plan: Plan, rule: Rule }[mode] ?? List;
  return <M {...props} />;
};
