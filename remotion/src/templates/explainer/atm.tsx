// "atm" scenes: the reel happens on an ATM. A navy kiosk, a steel machine with a big blue screen, side keys that
// light up, keypad, card slot and cash slot. Retention: the LED token board "AAPSE AAGE: NN LOG" counts the queue
// down across the reel (atm.q0 → atm.q1); at 0 it reads "AAPKI BAARI!" and the trick comes out of the cash slot.
// Every scene opens with a screen-refresh scan. Real photos show whole on the screen (FullImg). Modes:
//   hook    the line typed on screen, "YE LINE YAAD HAI?", logo, promise on a lit side key
//   night   alert header, two generic notes stamped BAND, then real queue photos with place/date tags
//   ad      a newspaper page with a full-page ad (illustration of the tagline) + founder photo
//   stats   receipt rows with counting numbers; a receipt prints out of the cash slot
//   poll    menu with A/B on the side keys, comment bait
//   heart   photos cross-cut on screen, a drawn QR standee, stamp
//   lesson  AAPKI BAARI, points, ticket out of the cash slot, brand-asset card
// No emojis, no sound effects.
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { FullImg } from "../../components/FullImg";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { AtmStep, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const NAVY = "#002E6E";
const SKY = "#00BAF2";
const MINT = "#32CEAD";
const INK = "#0B1530";
const RED = "#E53935";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
// screen box (inner)
const SX = 150;
const SY = 300;
const SW = 780;
const SH = 840;
const KEYS = [400, 580, 760, 940];

const useAtm = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const atm = props.scene.atm as AtmStep;
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const words = props.words as Word[] | undefined;
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  return { frame, fps, dur: durationInFrames, theme, atm, src, cue };
};

const seq = (items: { cue?: string }[] | undefined, cue: (c: string | undefined, a: number, f: number) => number, first = 6, gap = 30) => {
  const ats: number[] = [];
  (items ?? []).forEach((it, i) => ats.push(Math.max(i ? ats[i - 1] + 4 : first, cue(it.cue, i ? ats[i - 1] : 0, i ? ats[i - 1] + gap : first + 4))));
  return ats;
};

const PARTY = [SKY, "#FFB300", "#EC407A", MINT, "#7C4DFF", RED];

// colour confetti + coins bursting out of the screen at each scene start
const Burst: React.FC<{ c: string }> = ({ c }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  if (frame > 26) return null;
  const k = interpolate(frame, [0, 26], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: 34 }, (_, i) => {
        const a = random(`ba${i}`) * Math.PI * 2;
        const v = 500 + random(`bv${i}`) * 700;
        const x = 540 + Math.cos(a) * v * k;
        const y = 720 + Math.sin(a) * v * k + 900 * k * k;
        const coin = i % 6 === 0;
        const col = i % 7 === 0 ? c : PARTY[i % PARTY.length];
        return coin ? (
          <div key={i} style={{ position: "absolute", left: x - 30, top: y - 30, width: 60, height: 60, borderRadius: 30, backgroundColor: "#FFC93C", border: "5px solid #E0A100", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32, color: "#8A5A00", opacity: 1 - k * 0.6, transform: `rotateY(${frame * 30 + i * 40}deg)` }}>₹</div>
        ) : (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: 22 + (i % 3) * 8, height: 12, backgroundColor: col, opacity: 1 - k * 0.7, transform: `rotate(${frame * (12 + i) + i * 30}deg)` }} />
        );
      })}
    </div>
  );
};

// BREAKING NEWS stinger (full screen, first ~30 frames)
const Stinger: React.FC<{ text?: string }> = ({ text = "BREAKING NEWS" }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  if (frame > 32) return null;
  const inK = interpolate(frame, [0, 7], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  const outK = interpolate(frame, [24, 32], [0, 1], { ...clamp, easing: (t) => t * t });
  const flash = frame < 3 ? 1 - frame / 3 : 0;
  const slam = interpolate(frame, [3, 10], [2.2, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
      {[RED, "#FFFFFF", RED, "#FFB300"].map((c, i) => (
        <div key={i} style={{ position: "absolute", left: -300, right: -300, top: 380 + i * 170, height: 170, backgroundColor: c, transform: `skewY(-8deg) translateX(${(i % 2 ? 1 : -1) * ((1 - inK) * 1600 + outK * 1600)}px)` }} />
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", transform: `skewY(-8deg) scale(${slam}) translateX(${outK * -1400}px)`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 132, lineHeight: 0.95, color: "#FFFFFF", textShadow: `0 8px 0 ${INK}, 0 0 30px #000` }}>
        {text.split(" ").map((w, i) => <div key={i} style={{ color: i ? "#FFE082" : "#FFFFFF" }}>{w}</div>)}
      </div>
      <div style={{ position: "absolute", inset: 0, backgroundColor: "#FFFFFF", opacity: flash }} />
    </div>
  );
};

// a colour wipe that sweeps across a box (photo swaps)
const Wipe: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < 0 || f > 14) return null;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
      {[SKY, "#FFB300", "#EC407A"].map((c, i) => {
        const k = interpolate(f - i * 2, [0, 10], [-1.2, 1.2], clamp);
        return <div key={i} style={{ position: "absolute", top: 0, bottom: 0, left: `${k * 100}%`, width: "100%", backgroundColor: c, transform: "skewX(-15deg)" }} />;
      })}
    </div>
  );
};

const Ticker: React.FC<{ text: string; f0: number }> = ({ text, f0 }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  const x = -((f0 + frame) * 5);
  const live = Math.floor((f0 + frame) / 15) % 2 === 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 22, height: 64, display: "flex", backgroundColor: "#FFD400", overflow: "hidden", boxShadow: "0 6px 14px #00000055" }}>
      <div style={{ position: "relative", zIndex: 2, flexShrink: 0, padding: "0 22px", backgroundColor: RED, display: "flex", alignItems: "center", gap: 10, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 34, color: "#FFFFFF" }}>
        <div style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: live ? "#FFFFFF" : "#FF9A9A" }} />BREAKING
      </div>
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, height: 64, display: "flex", alignItems: "center", whiteSpace: "nowrap", transform: `translateX(${x}px)`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32, color: INK }}>
          {Array.from({ length: 10 }, () => text).join("   ·   ")}
        </div>
      </div>
    </div>
  );
};

// the ad line slammed in word by word (words between *…* in the accent colour)
const WordSlam: React.FC<{ text: string; from: number; gap?: number; size: number; acc: string }> = ({ text, from, gap = 5, size, acc }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  let emph = false;
  const toks = text.split(" ").map((w) => {
    if (w.startsWith("*")) emph = true;
    const t = { w: w.replace(/\*/g, ""), e: emph };
    if (w.replace(/[!?.,]+$/, "").endsWith("*")) emph = false;
    return t;
  });
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0 22px", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1.02, textTransform: "uppercase" }}>
      {toks.map((t, i) => {
        const a = from + i * gap;
        if (frame < a) return <span key={i} style={{ opacity: 0 }}>{t.w}</span>;
        const k = interpolate(frame, [a, a + 6], [0, 1], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
        const flash = frame < a + 4;
        return <span key={i} style={{ display: "inline-block", color: flash ? "#FFE082" : t.e ? acc : "#FFFFFF", transform: `scale(${2.4 - 1.4 * k}) rotate(${(1 - k) * (i % 2 ? 8 : -8)}deg)`, textShadow: t.e ? `0 0 24px ${acc}` : "0 6px 0 #00000055" }}>{t.w}</span>;
      })}
    </div>
  );
};

// gold rays behind the payoff
const Rays: React.FC<{ at: number; x: number; y: number }> = ({ at, x, y }) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const k = interpolate(frame, [at, at + 12], [0, 1], clamp);
  return (
    <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <g transform={`translate(${x} ${y}) rotate(${frame * 1.5}) scale(${k})`}>
        {Array.from({ length: 16 }, (_, i) => <path key={i} d="M0 0 L-40 -700 L40 -700 Z" fill={i % 2 ? "#FFD400" : "#FFB300"} opacity={0.35} transform={`rotate(${i * 22.5})`} />)}
      </g>
    </svg>
  );
};

const Machine: React.FC<{ atm: AtmStep; lit?: ("L" | "R" | null)[]; screen: React.ReactNode; slot?: React.ReactNode; children?: React.ReactNode; shakeAt?: number; stinger?: boolean; punches?: number[] }> = ({ atm, lit = [], screen, slot, children, shakeAt, stinger, punches = [] }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const acc = atm.accent ?? SKY;
  const qf = (f: number) => Math.ceil(interpolate(f, [0, durationInFrames - 1], [atm.q0 ?? 0, atm.q1 ?? 0], clamp));
  const q = qf(frame);
  let since = 99;
  for (let d = 0; d < 8; d++) if (qf(frame - d) !== qf(frame - d - 1)) { since = d; break; }
  const qPop = since < 8 ? interpolate(since, [0, 8], [1.5, 1], clamp) : 1;
  const turn = q <= 0;
  const st = stinger ? 30 : 0;
  const punch = punches.reduce((m, p) => Math.max(m, frame >= p ? interpolate(frame - p, [0, 3, 14], [0, 1, 0], clamp) : 0), 0);
  const push = interpolate(frame, [st, st + 14], [1.05, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) }) + punch * 0.07;
  const nextAt = durationInFrames - 50;
  const last = !turn && q <= 5;
  const scan = interpolate(frame, [st, st + 10], [0, 1], clamp);
  const on = interpolate(frame, [st + 2, st + 9], [0, 1], clamp);
  const blink = Math.floor(frame / 12) % 2 === 0;
  const sh = shakeAt !== undefined && frame >= shakeAt && frame < shakeAt + 10 ? (10 - (frame - shakeAt)) * 2.2 : 0;
  const shx = sh ? (random(`sx${frame}`) - 0.5) * sh * 2 : 0;
  const shy = sh ? (random(`sy${frame}`) - 0.5) * sh * 2 : 0;
  const glow = 0.6 + 0.4 * Math.sin(frame / 6);
  const sheen = ((frame + (atm.f0 ?? 0)) % 75) / 75;
  return (
    <AbsoluteFill style={{ backgroundColor: NAVY, overflow: "hidden" }}>
      {/* moving diagonal colour stripes */}
      <div style={{ position: "absolute", inset: -200, background: `repeating-linear-gradient(135deg, ${NAVY} 0 70px, #0A3F8F 70px 140px, ${acc}33 140px 170px)`, transform: `translateX(${(frame * 2) % 170}px)` }} />
      <div style={{ position: "absolute", inset: 0, transform: `translate(${shx}px, ${shy}px) scale(${push})`, transformOrigin: "540px 720px" }}>
        {/* body */}
        <div style={{ position: "absolute", left: 40, top: 96, width: 1000, height: 1440, borderRadius: 44, background: "linear-gradient(180deg, #E6ECF2, #AEB8C3)", boxShadow: `0 30px 60px #00000066, 0 0 ${40 * glow}px ${acc}AA, inset 0 4px 0 #FFFFFF` }} />
        {/* chase lights down both edges */}
        {Array.from({ length: 26 }, (_, i) => (["L", "R"] as const).map((s) => {
          const on2 = (Math.floor(frame / 3) + i) % 6;
          const c = PARTY[(i + Math.floor(frame / 6)) % PARTY.length];
          return <div key={`${s}${i}`} style={{ position: "absolute", left: s === "L" ? 48 : 1018, top: 280 + i * 47, width: 14, height: 14, borderRadius: 7, backgroundColor: on2 < 2 ? c : "#7D8794", boxShadow: on2 < 2 ? `0 0 12px ${c}` : "none" }} />;
        }))}
        {/* header + LED token board */}
        <div style={{ position: "absolute", left: 70, top: 120, width: 940, height: 130, borderRadius: 26, background: `linear-gradient(90deg, ${NAVY}, #0B4AA8)`, display: "flex", alignItems: "center", padding: "0 26px", gap: 20 }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: "#FFFFFF", lineHeight: 0.95 }}>
            AEM<br /><span style={{ color: acc }}>ATM</span>
          </div>
          <div style={{ flex: 1, height: 84, borderRadius: 14, backgroundColor: "#06080F", border: `4px solid ${turn ? MINT : last && blink ? "#FF3B30" : "#23304A"}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>
            {turn ? (
              <span style={{ fontFamily: "'Courier New', monospace", fontWeight: 900, fontSize: 50, color: MINT, textShadow: `0 0 ${10 + 10 * glow}px ${MINT}`, letterSpacing: 2 }}>AAPKI BAARI: TRICK!</span>
            ) : (
              <>
                <span style={{ fontFamily: "'Courier New', monospace", fontWeight: 900, fontSize: 34, color: last && blink ? "#FFFFFF" : "#FFB300", letterSpacing: 1 }}>{last ? "BAS AUR" : "AAPSE AAGE"}</span>
                <span style={{ fontFamily: "'Courier New', monospace", fontWeight: 900, fontSize: 64, color: "#FF3B30", textShadow: "0 0 16px #FF3B30", minWidth: 80, textAlign: "center", display: "inline-block", transform: `scale(${qPop})` }}>{String(q).padStart(2, "0")}</span>
                <span style={{ fontFamily: "'Courier New', monospace", fontWeight: 900, fontSize: 34, color: "#FFB300" }}>LOG</span>
              </>
            )}
          </div>
        </div>
        {/* side keys */}
        {KEYS.map((y, i) => (
          <div key={i}>
            {(["L", "R"] as const).map((s) => {
              const isLit = lit[i] === s;
              return <div key={s} style={{ position: "absolute", left: s === "L" ? 62 : 950, top: y - 28, width: 68, height: 56, borderRadius: 12, backgroundColor: isLit ? "#FFB300" : "#8E99A6", boxShadow: isLit ? "0 0 24px #FFB300, inset 0 -5px 0 #00000033" : "inset 0 -5px 0 #00000033" }} />;
            })}
          </div>
        ))}
        {/* screen */}
        <div style={{ position: "absolute", left: SX - 18, top: SY - 18, width: SW + 36, height: SH + 36, borderRadius: 24, backgroundColor: "#1B2433", boxShadow: `inset 0 0 0 6px ${acc}, 0 0 ${30 * glow}px ${acc}` }} />
        <div style={{ position: "absolute", left: SX, top: SY, width: SW, height: SH, borderRadius: 10, overflow: "hidden", background: `linear-gradient(${160 + Math.sin(frame / 20) * 20}deg, #1257C9, #062A6B 60%, ${acc}55)` }}>
          <div style={{ position: "absolute", inset: 0, opacity: on }}>{screen}</div>
          <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(180deg, #FFFFFF08 0 2px, transparent 2px 5px)", pointerEvents: "none" }} />
          <div style={{ position: "absolute", top: -200, bottom: -200, left: `${sheen * 160 - 40}%`, width: 120, background: "linear-gradient(90deg, transparent, #FFFFFF22, transparent)", transform: "rotate(18deg)", pointerEvents: "none" }} />
          {scan < 1 && <div style={{ position: "absolute", left: 0, right: 0, top: scan * SH - 60, height: 60, background: `linear-gradient(180deg, transparent, ${acc}AA, #FFFFFF)` }} />}
        </div>
        {/* keypad */}
        <div style={{ position: "absolute", left: 120, top: 1190, width: 400, height: 320, borderRadius: 20, backgroundColor: "#9AA5B1", padding: 18, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          {["1", "2", "3", "", "4", "5", "6", "", "7", "8", "9", "", "*", "0", "#", ""].map((k, i) => {
            const press = k && (Math.floor((frame + (atm.f0 ?? 0)) / 9) * 7) % 16 === i;
            return (
              <div key={i} style={{ borderRadius: 10, backgroundColor: i % 4 === 3 ? ["#E53935", "#FFB300", "#43A047", "#6C7A89"][Math.floor(i / 4)] : press ? acc : "#E9EEF3", boxShadow: press ? `0 0 14px ${acc}` : "inset 0 -5px 0 #00000026", transform: press ? "translateY(3px)" : "none", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32, color: INK }}>{k}</div>
            );
          })}
        </div>
        {/* card slot */}
        <div style={{ position: "absolute", left: 580, top: 1200, width: 380, height: 110, borderRadius: 18, backgroundColor: "#8E99A6", display: "flex", alignItems: "center", justifyContent: "center", gap: 16 }}>
          <div style={{ width: 230, height: 18, borderRadius: 9, backgroundColor: "#141A24", boxShadow: `0 0 10px ${acc}` }} />
          <div style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: blink ? "#3DFF7A" : "#1E5F33", boxShadow: blink ? "0 0 12px #3DFF7A" : "none" }} />
        </div>
        {/* cash slot */}
        <div style={{ position: "absolute", left: 580, top: 1340, width: 380, height: 150, borderRadius: 18, backgroundColor: "#8E99A6" }}>
          <div style={{ position: "absolute", left: 30, right: 30, top: 30, height: 26, borderRadius: 8, backgroundColor: "#0A0E15", boxShadow: `0 0 12px ${acc}` }} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 18, textAlign: "center", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 22, letterSpacing: 4, color: "#3E4856" }}>CASH</div>
        </div>
        {slot}
        {children}
      </div>
      {atm.next && frame >= nextAt && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1450, zIndex: 5, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 28px", borderRadius: 40, backgroundColor: "#FFD400", border: `5px solid ${INK}`, boxShadow: "0 12px 26px #00000077", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: INK, textTransform: "uppercase", transform: `rotate(-3deg) scale(${pop(frame, nextAt, 30, 9)}) translateY(${Math.sin(frame / 4) * 4}px)` }}>
            <span style={{ padding: "2px 12px", borderRadius: 20, backgroundColor: RED, color: "#FFFFFF", fontSize: 30 }}>AAGE</span>
            <EmphasisText text={atm.next} emphasisColor={RED} />
            <span style={{ width: 0, height: 0, borderTop: "14px solid transparent", borderBottom: "14px solid transparent", borderLeft: `20px solid ${INK}` }} />
          </div>
        </div>
      )}
      {atm.ticker && <Ticker text={atm.ticker} f0={atm.f0 ?? 0} />}
      <Burst c={acc} />
      {stinger && <Stinger />}
      {/* caption strip */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, bottom: 0, background: "linear-gradient(180deg, #0A1A3A, #050B18)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, height: 14, display: "flex" }}>
        {PARTY.map((c, i) => <div key={i} style={{ flex: 1, backgroundColor: PARTY[(i + Math.floor(frame / 10)) % PARTY.length] }} />)}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 14, display: "flex" }}>
        <div style={{ flex: 1, backgroundColor: "#6A1B9A" }} />
        <div style={{ flex: 1, backgroundColor: RED }} />
        <div style={{ flex: 1, background: `linear-gradient(90deg, #1A88D9, ${MINT})` }} />
      </div>
    </AbsoluteFill>
  );
};

// screen title bar
const Bar: React.FC<{ text: string; bg?: string }> = ({ text, bg = "#00000033" }) => {
  const theme = useTheme();
  return <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 70, backgroundColor: bg, display: "flex", alignItems: "center", padding: "0 28px", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 28, letterSpacing: 3, color: "#FFFFFF" }}>{text}</div>;
};

// option row on screen, beside side key i (L or R)
const Opt: React.FC<{ i: number; side: "L" | "R"; text: string; at: number; bg?: string; fg?: string; size?: number; top?: number }> = ({ i, side, text, at, bg = "#FFFFFF", fg = INK, size = 44, top }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  const q = pop(frame, at, fps, 12);
  const y = top ?? KEYS[i] - SY - 50;
  return (
    <div style={{ position: "absolute", top: y, [side === "L" ? "left" : "right"]: 0, maxWidth: SW - 40, height: 100, display: "flex", alignItems: "center", flexDirection: side === "L" ? "row" : "row-reverse", transform: `translateX(${(1 - q) * (side === "L" ? -300 : 300)}px)` } as React.CSSProperties}>
      <div style={{ width: 0, height: 0, borderTop: "22px solid transparent", borderBottom: "22px solid transparent", [side === "L" ? "borderLeft" : "borderRight"]: `26px solid ${bg}` } as React.CSSProperties} />
      <div style={{ padding: "14px 26px", borderRadius: 14, backgroundColor: bg, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1.05, color: fg, textTransform: "uppercase", whiteSpace: "nowrap", margin: "0 8px" }}>
        <EmphasisText text={text} emphasisColor={fg === INK ? RED : "#FFE082"} />
      </div>
    </div>
  );
};

const Tag: React.FC<{ text: string; at: number; x: number; y: number; bg?: string; fg?: string; size?: number; tilt?: number }> = ({ text, at, x, y, bg = "#FFB300", fg = INK, size = 34, tilt = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, padding: "8px 18px", borderRadius: 10, backgroundColor: bg, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, color: fg, textTransform: "uppercase", whiteSpace: "nowrap", transform: `rotate(${tilt}deg) scale(${pop(frame, at, fps, 10)})`, transformOrigin: "left", boxShadow: "0 8px 18px #00000055" }}>
      <EmphasisText text={text} emphasisColor={fg === INK ? RED : "#FFE082"} />
    </div>
  );
};

// a generic note (no real banknote art): colour, rupee sign and value only
const Note: React.FC<{ v: string; c: string; at: number; bandAt: number; x: number; y: number; tilt: number }> = ({ v, c, at, bandAt, x, y, tilt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  const band = frame >= bandAt;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 360, height: 170, transform: `rotate(${tilt}deg) scale(${pop(frame, at, fps, 11)})` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 12, backgroundColor: c, border: "6px solid #FFFFFF55", filter: band ? "grayscale(0.7) brightness(0.8)" : "none" }}>
        <div style={{ position: "absolute", left: 20, top: 14, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: "#FFFFFFCC" }}>₹</div>
        <div style={{ position: "absolute", right: 22, bottom: 8, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 84, color: "#FFFFFF" }}>{v}</div>
        <div style={{ position: "absolute", left: 120, top: 40, width: 90, height: 90, borderRadius: 45, border: "5px solid #FFFFFF55" }} />
      </div>
      {band && (
        <div style={{ position: "absolute", left: 60, top: 40, padding: "4px 22px", border: `8px solid ${RED}`, color: RED, backgroundColor: "#FFFFFFEE", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 64, transform: `rotate(-12deg) scale(${interpolate(pop(frame, bandAt, fps, 8), [0, 1], [2, 1])})` }}>BAND</div>
      )}
    </div>
  );
};

// a generic, non-scannable QR pattern
const QR: React.FC<{ size: number }> = ({ size }) => {
  const n = 21;
  const c = size / n;
  const finder = (x: number, y: number) => (
    <g key={`f${x}${y}`}>
      <rect x={x * c} y={y * c} width={7 * c} height={7 * c} fill={INK} />
      <rect x={(x + 1) * c} y={(y + 1) * c} width={5 * c} height={5 * c} fill="#FFFFFF" />
      <rect x={(x + 2) * c} y={(y + 2) * c} width={3 * c} height={3 * c} fill={INK} />
    </g>
  );
  const inF = (i: number, j: number) => (i < 8 && j < 8) || (i > 12 && j < 8) || (i < 8 && j > 12);
  return (
    <svg width={size} height={size}>
      <rect width={size} height={size} fill="#FFFFFF" />
      {Array.from({ length: n * n }, (_, k) => {
        const i = k % n;
        const j = Math.floor(k / n);
        return !inF(i, j) && random(`q${k}`) < 0.48 ? <rect key={k} x={i * c} y={j * c} width={c + 0.5} height={c + 0.5} fill={INK} /> : null;
      })}
      {finder(0, 0)}
      {finder(14, 0)}
      {finder(0, 14)}
    </svg>
  );
};

// ── modes ──
const Hook: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, atm, src, cue, dur } = useAtm(props);
  const yaadAt = cue("ye", 14, 50);
  const logoAt = cue(atm.cue ?? "paytm", yaadAt + 20, yaadAt + 60);
  const promAt = cue(atm.endCue ?? "trick", yaadAt + 6, dur - 40);
  const logo = props.scene.logo;
  return (
    <Machine
      atm={atm}
      punches={[yaadAt, logoAt, promAt]}
      lit={[]}
      screen={
        <>
          <Bar text="AEM BANK · SWAGAT HAI" />
          <div style={{ position: "absolute", left: 40, right: 40, top: 110 }}>
            <WordSlam text={atm.line ?? ""} from={3} gap={5} size={88} acc={SKY} />
          </div>
          {frame >= yaadAt && (
            <div style={{ position: "absolute", left: 40, top: 400, padding: "10px 24px", borderRadius: 10, backgroundColor: "#FFB300", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 52, color: INK, transform: `scale(${pop(frame, yaadAt, fps, 10)})`, transformOrigin: "left" }}>YE LINE YAAD HAI?</div>
          )}
          {logo && frame >= logoAt && (
            <div style={{ position: "absolute", left: 40, top: 510, width: 340, padding: "18px 24px", borderRadius: 18, backgroundColor: "#FFFFFF", transform: `scale(${pop(frame, logoAt, fps, 10)})`, transformOrigin: "left" }}>
              <Img src={src(logo.asset)!} style={{ width: "100%" }} />
            </div>
          )}
          <Opt i={3} side="R" text="Queue khatam = *aapki trick*" at={promAt} bg={MINT} size={38} top={SH - 130} />
        </>
      }
    />
  );
};

const Night: React.FC<SceneProps> = (props) => {
  const { frame, theme, atm, src, cue } = useAtm(props);
  const bandAt = cue(atm.cue ?? "band", 20, 90);
  const ph = atm.photos ?? [];
  const pAts = seq(ph, cue, bandAt + 20, 40);
  const shown = pAts.filter((a) => frame >= a).length;
  const cur = ph[shown - 1];
  return (
    <Machine
      atm={atm}
      punches={[bandAt, ...pAts]}
      stinger
      shakeAt={bandAt}
      screen={
        <>
          <Bar text={atm.alert ?? ""} bg={Math.floor(frame / 10) % 2 ? RED : "#B71C1C"} />
          <Note v="500" c="#6E7A3C" at={34} bandAt={bandAt} x={60} y={170} tilt={-6} />
          <Note v="1000" c="#9C5B7A" at={40} bandAt={bandAt + 6} x={360} y={420} tilt={5} />
          {frame >= bandAt && frame < bandAt + 6 && <div style={{ position: "absolute", inset: 0, backgroundColor: RED, opacity: 0.5 }} />}
          <div style={{ position: "absolute", left: 40, bottom: 50, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 64, lineHeight: 1, color: "#FFFFFF", opacity: frame >= bandAt ? 1 : 0 }}>
            NOTE BAND. <span style={{ color: "#FFE082" }}>CASH GAYAB.</span>
          </div>
          {cur && (
            <div key={shown} style={{ position: "absolute", inset: 0 }}>
              <FullImg src={src(cur.asset)!} from={pAts[shown - 1]} />
              <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 64, backgroundColor: RED, display: "flex", alignItems: "center", gap: 14, padding: "0 20px", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 34, color: "#FFFFFF" }}>
                <span style={{ padding: "2px 12px", backgroundColor: "#FFFFFF", color: RED, borderRadius: 6 }}>LIVE</span>CASH KE LIYE LAMBI LINE
              </div>
              <Tag text={cur.label ?? ""} at={pAts[shown - 1] + 4} x={24} y={SH - 90} bg="#FFD400" />
            </div>
          )}
          {pAts.map((a, i) => <Wipe key={i} at={a - 6} />)}
        </>
      }
      slot={frame >= bandAt + 10 ? <div style={{ position: "absolute", left: 640, top: 1420, fontFamily: "'Courier New', monospace", fontWeight: 900, fontSize: 30, color: Math.floor(frame / 8) % 2 ? RED : "#7A1C1C" }}>NO CASH</div> : null}
    />
  );
};

const Ad: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, atm, src, cue } = useAtm(props);
  const adAt = cue(atm.cue ?? "ab", 10, 40);
  const fAt = cue(atm.cue2 ?? "founder", adAt + 10, adAt + 60);
  const chips = atm.chips ?? [];
  const cAts = seq(chips, cue, fAt + 10, 20);
  const page = interpolate(frame, [0, 20], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  return (
    <Machine
      atm={atm}
      punches={[adAt, fAt]}
      screen={
        <div style={{ position: "absolute", inset: 0, backgroundColor: "#F2ECDD", transform: `scale(${0.08 + page * 0.92}) rotate(${(1 - page) * 720}deg)` }}>
          <div style={{ position: "absolute", left: 30, right: 30, top: 24, borderBottom: "4px double #222", paddingBottom: 8, textAlign: "center", fontFamily: "Georgia, serif", fontWeight: 900, fontSize: 46, color: "#222", whiteSpace: "nowrap" }}>{atm.masthead ?? "AGLI SUBAH"}</div>
          <div style={{ position: "absolute", left: 30, right: 30, top: 108, display: "flex", justifyContent: "space-between", fontFamily: "Georgia, serif", fontSize: 20, color: "#555" }}>
            <span>FULL-PAGE AD</span><span>(illustration, not the original ad)</span>
          </div>
          {frame >= adAt && (
            <div style={{ position: "absolute", left: 30, right: 30, top: 150, bottom: 30, backgroundColor: NAVY, padding: 36, transform: `scaleY(${pop(frame, adAt, fps, 12)})`, transformOrigin: "top" }}>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 84, lineHeight: 1, color: "#FFFFFF", textTransform: "uppercase" }}>
                <EmphasisText text={atm.line ?? ""} emphasisColor={SKY} />
              </div>
              <div style={{ position: "absolute", right: 36, bottom: 30, width: 170, height: 290, borderRadius: 26, backgroundColor: "#111", padding: 12 }}>
                <div style={{ width: "100%", height: "100%", borderRadius: 20, backgroundColor: "#FFFFFF", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
                  <QR size={112} />
                  <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 26, color: NAVY }}>SCAN · PAY</div>
                </div>
              </div>
            </div>
          )}
        </div>
      }
    >
      {src(atm.photo) && frame >= fAt && (
        <div style={{ position: "absolute", left: 640, top: 940, width: 340, height: 440, backgroundColor: "#FFFFFF", padding: 12, paddingBottom: 70, boxShadow: "0 20px 40px #00000066", transform: `rotate(4deg) scale(${pop(frame, fAt, fps, 11)})` }}>
          <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
            <FullImg src={src(atm.photo)!} from={fAt} />
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 12, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 26, color: INK, lineHeight: 1.05 }}>{atm.photoLabel}</div>
        </div>
      )}
      {chips.map((c, i) => <Tag key={i} text={c.text} at={cAts[i]} x={60 + i * 40} y={1300 + i * 100} bg={i % 2 ? RED : "#FFB300"} fg={i % 2 ? "#FFFFFF" : INK} size={44} tilt={i % 2 ? 2 : -2} />)}
    </Machine>
  );
};

const Stats: React.FC<SceneProps> = (props) => {
  const { frame, theme, atm, cue, dur } = useAtm(props);
  const rows = atm.rows ?? [];
  const ats = seq(rows, cue, 10, 50);
  const print = interpolate(frame, [ats[0] ?? 10, dur - 10], [0, 1], clamp);
  return (
    <Machine
      atm={atm}
      punches={ats}
      screen={
        <>
          <Bar text="BREAKING · PAYTM NUMBERS · NOV 2016" bg={Math.floor(frame / 10) % 2 ? RED : "#B71C1C"} />
          {rows.map((r, i) => {
            if (frame < ats[i]) return null;
            const k = interpolate(frame, [ats[i], ats[i] + 24], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
            const n = r.value !== undefined ? Math.round((r.value ?? 0) * k) : null;
            return (
              <div key={i} style={{ position: "absolute", left: 36, right: 36, top: 110 + i * 220, padding: "18px 26px", borderRadius: 18, backgroundColor: ["#FFD400", SKY, "#EC407A"][i % 3], boxShadow: k < 1 ? `0 0 ${40 * (1 - k)}px #FFFFFF` : "0 8px 0 #00000033", opacity: Math.min(1, k * 3), transform: `translateY(${(1 - k) * 40}px) scale(${1 + (1 - k) * 0.15})` }}>
                <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 28, letterSpacing: 2, color: i % 3 === 0 ? "#5B4A00" : "#FFFFFFDD" }}>{r.label}</div>
                <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 84, lineHeight: 1, color: i % 3 === 0 ? NAVY : "#FFFFFF" }}>
                  {r.pre}{n !== null ? n.toLocaleString("en-IN") : ""}<span style={{ color: i % 3 === 0 ? RED : NAVY }}>{r.post}</span>
                </div>
              </div>
            );
          })}
          <div style={{ position: "absolute", left: 36, bottom: 24, fontFamily: theme.bodyFont, fontWeight: 700, fontSize: 24, color: "#FFFFFFAA" }}>{atm.note}</div>
        </>
      }
      slot={
        <div style={{ position: "absolute", left: 640, top: 1380, width: 260, height: 400 * print, overflow: "hidden", backgroundColor: "#FFFDF5", boxShadow: "0 10px 20px #00000055", padding: print > 0.1 ? "14px 16px" : 0, fontFamily: "'Courier New', monospace", fontWeight: 900, fontSize: 22, color: INK, lineHeight: 1.4 }}>
          AEM ATM RECEIPT<br />----------------<br />STATUS: SUCCESS<br />MOMENT: PAKDA<br />----------------<br />NEXT: TRICK
        </div>
      }
    />
  );
};

const Poll: React.FC<SceneProps> = (props) => {
  const { frame, theme, atm, cue } = useAtm(props);
  const opts = atm.options ?? [];
  const ats = opts.map((o, i) => cue(o.cue, 10, 30 + i * 20));
  const cAt = cue(atm.endCue, (ats[ats.length - 1] ?? 30) + 6, 100);
  const pick = frame >= cAt ? Math.floor((frame - cAt) / 10) % 2 : -1;
  return (
    <Machine
      atm={atm}
      punches={[...ats, cAt]}
      lit={[null, pick === 0 ? "L" : null, pick === 1 ? "R" : null, null]}
      screen={
        <>
          <Bar text="OPTION CHUNIYE" />
          <div style={{ position: "absolute", left: 40, right: 40, top: 100, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 76, lineHeight: 1, color: "#FFFFFF", textTransform: "uppercase" }}>
            <EmphasisText text={atm.question ?? ""} emphasisColor="#FFE082" />
          </div>
          {opts[0] && <Opt i={1} side="L" text={`A: ${opts[0].text}`} at={ats[0]} bg="#FFB300" size={42} />}
          {opts[1] && <Opt i={2} side="R" text={`B: ${opts[1].text}`} at={ats[1]} bg={SKY} size={42} />}
          {frame >= cAt && <Opt i={3} side="L" text="Comment: *A ya B?*" at={cAt} bg={MINT} size={44} />}
        </>
      }
    />
  );
};

const Heart: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, atm, src, cue } = useAtm(props);
  const ph = atm.photos ?? [];
  const pAts = seq(ph, cue, 2, 50);
  const shown = Math.max(1, pAts.filter((a) => frame >= a).length);
  const cur = ph[shown - 1];
  const qrAt = cue(atm.cue ?? "qr", 20, 120);
  const stampAt = cue(atm.stampCue ?? "rozi", qrAt + 10, qrAt + 80);
  return (
    <Machine
      atm={atm}
      punches={[qrAt, stampAt, ...pAts.slice(1)]}
      screen={
        cur ? (
          <div key={shown} style={{ position: "absolute", inset: 0 }}>
            <FullImg src={src(cur.asset)!} from={pAts[shown - 1]} />
            <Tag text={cur.label ?? ""} at={pAts[shown - 1] + 4} x={24} y={SH - 90} bg="#FFD400" />
            {pAts.slice(1).map((a, i) => <Wipe key={i} at={a - 6} />)}
            {atm.stamp && frame >= stampAt && (
              <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center" }}>
                <div style={{ padding: "12px 34px", border: `10px solid ${MINT}`, color: "#FFFFFF", backgroundColor: "#0A7F66EE", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 96, transform: `rotate(-6deg) scale(${interpolate(pop(frame, stampAt, fps, 8), [0, 1], [2, 1])})`, whiteSpace: "nowrap" }}>{atm.stamp}</div>
              </div>
            )}
          </div>
        ) : null
      }
    >
      {frame >= qrAt && (
        <div style={{ position: "absolute", left: 130, top: 1000, width: 360, padding: 20, borderRadius: 26, backgroundColor: SKY, boxShadow: "0 24px 44px #00000077", transform: `rotate(-4deg) scale(${pop(frame, qrAt, fps, 10)})`, textAlign: "center" }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: NAVY, marginBottom: 12 }}>SCAN KARO, PAY KARO</div>
          <div style={{ display: "flex", justifyContent: "center", backgroundColor: "#FFFFFF", borderRadius: 14, padding: 14 }}><QR size={260} /></div>
          <div style={{ marginTop: 10, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 20, color: NAVY }}>(example standee)</div>
        </div>
      )}
    </Machine>
  );
};

const Lesson: React.FC<SceneProps> = (props) => {
  const { frame, fps, dur, theme, atm, src, cue } = useAtm(props);
  const pts = atm.points ?? [];
  const ats = seq(pts, cue, 12, 30);
  const assetAt = cue(atm.assetCue, ats[ats.length - 1] ?? 20, dur - 40);
  const out = interpolate(frame, [6, 26], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  return (
    <Machine
      atm={atm}
      punches={[...ats, assetAt]}
      screen={
        <>
          <Bar text="AAPKI BAARI · FOUNDER TRICK" bg="#0A7F66" />
          <div style={{ position: "absolute", left: 36, right: 36, top: 100, display: "flex", flexDirection: "column", gap: 20 }}>
            {pts.map((p, i) => {
              const q = pop(frame, ats[i], fps, 12);
              return (
                <div key={i} style={{ padding: "20px 24px", borderRadius: 16, backgroundColor: "#FFFFFF", borderLeft: `14px solid ${[SKY, "#FFB300", MINT][i % 3]}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 50, lineHeight: 1.05, color: INK, textTransform: "uppercase", opacity: frame >= ats[i] ? Math.min(1, q * 2) : 0, transform: `translateX(${(1 - q) * -260}px)` }}>
                  <EmphasisText text={p.text} emphasisColor={RED} />
                </div>
              );
            })}
          </div>
          {src(atm.photo) && (
            <div style={{ position: "absolute", right: 36, bottom: 30, width: 300, height: 220, border: "6px solid #FFFFFF", overflow: "hidden", opacity: interpolate(frame, [ats[ats.length - 1] ?? 40, (ats[ats.length - 1] ?? 40) + 10], [0, 1], clamp) }}>
              <FullImg src={src(atm.photo)!} />
            </div>
          )}
        </>
      }
      slot={
        <>
        <Rays at={6} x={770} y={1470} />
        <div style={{ position: "absolute", left: 620, top: 1370, width: 300, height: 200 * out, overflow: "hidden", borderRadius: "0 0 14px 14px", backgroundColor: "#FFB300", boxShadow: "0 12px 24px #00000066", display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 18, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, color: INK }}>TRICK</div>
        </>
      }
    >
      {atm.assetName && frame >= assetAt && (
        <div style={{ position: "absolute", left: 70, top: 1160, width: 940, padding: "24px 30px", borderRadius: 22, backgroundColor: "#FFFFFF", border: `6px solid ${SKY}`, boxShadow: "0 18px 36px #00000066", transform: `scale(${pop(frame, assetAt, fps, 10)})` }}>
          <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 28, letterSpacing: 4, color: RED }}>BRAND ASSET: {(atm.assetType ?? "").toUpperCase()}</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 64, lineHeight: 1.05, color: NAVY, textTransform: "uppercase" }}>{atm.assetName}</div>
        </div>
      )}
    </Machine>
  );
};

export const AtmScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.atm?.mode ?? "hook";
  const M = { hook: Hook, night: Night, ad: Ad, stats: Stats, poll: Poll, tag: Poll, heart: Heart, lesson: Lesson }[mode];
  return <M {...props} />;
};
