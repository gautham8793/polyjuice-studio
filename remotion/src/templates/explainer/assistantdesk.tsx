// "va" scenes: VIRTUAL ASSISTANT KA BUSINESS (AEM 90-day series, Day 6), first reel of layout block 2 (Days 6–10,
// harsh Dec 23 2026: "every 5 reel change the layout"). Layout: SPLIT SCREEN. Left column = a "client desk" window
// holding the photo whole (header with an INBOX counter that drops as tasks get done) and a focus card under it
// (the line being said, big). Right column = a full-height TASK SHEET whose rows slide in on their cue word and
// tick themselves off. Modes: hook / list / money / packages / steps / plan / rule. Every ₹ tagged EXAMPLE.
// No emojis / SFX / music.
import { loadFont as loadJakarta } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadSora } from "@remotion/google-fonts/Sora";
import { AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BizDeco, type DecoTheme } from "../../components/BizDeco";
import { EmphasisText } from "../../components/EmphasisText";
import { assetSrc } from "../../components/SceneVisual";
import type { Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const HEAD = loadSora("normal", { weights: ["600", "700", "800"], subsets: ["latin", "latin-ext"] }).fontFamily;
const BODY = loadJakarta("normal", { weights: ["500", "600", "700", "800"], subsets: ["latin", "latin-ext"] }).fontFamily;
const NAVY = "#0B1622";
const BLUE = "#1A88D9";
const TEAL = "#32CEAD";
const WHITE = "#FFFFFF";
const GREY = "#6B7C8E";
const LINE = "#E3EAF1";
const GOLD = "#E8B33A";
const GRAD = `linear-gradient(120deg, ${BLUE}, ${TEAL})`;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const rupee = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

// geometry (1080×1920; captions live below y≈1640)
const DESK = { x: 40, y: 172, w: 500, h: 770 };
const DH = 64; // desk header
const FC = { x: 40, y: 966, w: 500, h: 610 };
const TS = { x: 562, y: 172, w: 478, h: 1404 };
const TSH = 150; // task sheet header

export type VaCard = { label: string; big?: string; sub?: string; cue?: string; tone?: "blue" | "teal" | "navy" | "gold"; main?: boolean };
export type VaStep = {
  mode: "hook" | "list" | "money" | "packages" | "steps" | "plan" | "rule";
  n: number;
  total?: number;
  title?: string;
  topic?: string; // top bar, e.g. "VIRTUAL ASSISTANT KA"
  skin?: "task" | "chat" | "ledger"; // task = Day 6 task sheet; chat = Day 7 automation flow (chat bubbles, read ticks)
  deco?: DecoTheme;
  logo?: string;
  photo?: { asset: string; label?: string };
  cards?: VaCard[];
  burns?: string[];
  big1?: string;
  big2?: string;
  bigCue?: string;
  pay?: number;
  payCue?: string;
  unit?: number;
  unitCue?: string;
  unitLabel?: string; // "client"
  unitSub?: string; // money card note, default "EXAMPLE · /mahina"
  stages?: { label: string; n: number; cue?: string }[];
  costs?: string[];
  costCue?: string;
  mainCue?: string;
  stamp?: string;
  stampCue?: string;
  stamp2?: string;
  stamp2Cue?: string;
  ruleHead?: string;
  checks?: { text: string; cue?: string }[];
};

const useVa = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const va = (props.scene as any).va as VaStep;
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const words = (props.words as Word[] | undefined) ?? [];
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  return { frame, fps, dur: durationInFrames, va, src, cue };
};
const seq = (items: { cue?: string }[] | undefined, cue: (c: string | undefined, a: number, f: number) => number, first: number, gap = 26) => {
  const ats: number[] = [];
  (items ?? []).forEach((it, i) => ats.push(Math.max(i ? ats[i - 1] + 6 : first, cue(it.cue, i ? ats[i - 1] : first - 4, i ? ats[i - 1] + gap : first))));
  return ats;
};
const accent = (t?: VaCard["tone"]) => (t === "teal" ? TEAL : t === "navy" ? NAVY : t === "gold" ? GOLD : BLUE);
const curOf = (ats: number[], frame: number) => ats.reduce((a, at, i) => (frame >= at ? i : a), -1);

// ───────────── shell ─────────────
const Backdrop: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #F8FAFC 0%, #EDF2F7 100%)" }} />
      <div style={{ position: "absolute", left: -360 + Math.sin(frame / 60) * 30, top: 700, width: 900, height: 900, borderRadius: 450, background: `radial-gradient(circle, ${BLUE}22, transparent 66%)` }} />
      <div style={{ position: "absolute", right: -360, top: -200 + Math.cos(frame / 70) * 30, width: 900, height: 900, borderRadius: 450, background: `radial-gradient(circle, ${TEAL}22, transparent 66%)` }} />
    </>
  );
};

const TopBar: React.FC<{ logo?: string; topic: string }> = ({ logo, topic }) => {
  const frame = useCurrentFrame();
  const shine = interpolate(frame % 120, [0, 40], [-30, 130], clamp);
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: 40, height: 104, display: "flex", alignItems: "center", gap: 18 }}>
      {logo && <div style={{ width: 90, height: 90, borderRadius: 45, backgroundColor: WHITE, boxShadow: `0 10px 24px ${BLUE}33, 0 0 0 4px ${WHITE}, 0 0 0 7px ${TEAL}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Img src={logo} style={{ width: 76, height: 76, objectFit: "contain" }} /></div>}
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: Math.min(40, 780 / ((topic.length + 9) * 0.66)), color: NAVY, letterSpacing: -1, lineHeight: 1, whiteSpace: "nowrap" }}>
          {topic}{" "}
          <span style={{ backgroundImage: `linear-gradient(100deg, ${BLUE} ${shine - 30}%, #7FD8FF ${shine}%, ${TEAL} ${shine + 30}%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>BUSINESS</span>
        </div>
        <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 21, color: GREY, marginTop: 8, letterSpacing: 4 }}>ADS EASY MEDIA</div>
      </div>
      <div style={{ padding: "12px 22px", borderRadius: 999, background: GRAD, boxShadow: `0 10px 22px ${BLUE}44`, fontFamily: HEAD, fontWeight: 800, fontSize: 30, color: WHITE }}>2027</div>
    </div>
  );
};

// Left top: the client desk window. The photo is shown whole (contain) on navy; the INBOX counter falls as tasks tick.
const Desk: React.FC<{ photo?: string; label?: string; inbox: number; skin?: string; children?: React.ReactNode }> = ({ photo, label, inbox, skin = "task", children }) => {
  const chat = skin === "chat";
  const ledger = skin === "ledger";
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = spring({ frame: frame - 2, fps, config: { damping: 16, mass: 0.8 } });
  const clear = inbox <= 0;
  const zoom = interpolate(frame, [0, 300], [1, 1.035], clamp);
  return (
    <div style={{ position: "absolute", left: DESK.x, top: DESK.y, width: DESK.w, height: DESK.h, borderRadius: 30, backgroundColor: "#0E1B29", boxShadow: "0 36px 70px rgba(11,22,34,0.30)", transform: `translateX(${(1 - k) * -80}px)`, opacity: Math.min(1, k * 1.6), overflow: "hidden", border: `2px solid ${LINE}` }}>
      <div style={{ height: DH, display: "flex", alignItems: "center", gap: 12, padding: "0 18px", backgroundColor: WHITE, borderBottom: `2px solid ${LINE}` }}>
        <div style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: "#28C840", boxShadow: `0 0 0 ${4 + Math.sin(frame / 6) * 2}px #28C84033` }} />
        <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 21, color: NAVY, letterSpacing: 2, whiteSpace: "nowrap" }}>{chat ? "BUSINESS CHAT" : ledger ? "SHOP KE BOOKS" : "CLIENT DESK"}</div>
        {!clear && <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 17, color: GREY, whiteSpace: "nowrap" }}>· online</div>}
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8, padding: "7px 14px", borderRadius: 999, background: clear ? GRAD : "#FDECEC", fontFamily: BODY, fontWeight: 800, fontSize: 18, color: clear ? WHITE : "#D64545", whiteSpace: "nowrap" }}>
          <svg width="20" height="16" viewBox="0 0 20 16"><rect x="1" y="1" width="18" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M1 3 L10 9 L19 3" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
          {chat ? (clear ? "ALL REPLIED" : `${inbox} NEW`) : ledger ? (clear ? "BOOKS CLEAN" : `${inbox} BILLS`) : clear ? "INBOX CLEAR" : `INBOX ${inbox}`}
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: DH, bottom: 0, overflow: "hidden" }}>
        {photo && <Img src={photo} style={{ width: "100%", height: "100%", objectFit: "contain", transform: `scale(${zoom})` }} />}
        <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 70%, rgba(11,22,34,0.7) 100%)" }} />
        {label && <div style={{ position: "absolute", right: 16, bottom: 12, fontFamily: BODY, fontWeight: 600, fontSize: 15, color: "#9FB3C6" }}>{label}</div>}
        {children}
      </div>
    </div>
  );
};

// Left bottom: focus card, holds whatever is being said now
const Focus: React.FC<{ children?: React.ReactNode; deco?: boolean; theme?: DecoTheme }> = ({ children, deco = true, theme = "assistant" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = spring({ frame: frame - 6, fps, config: { damping: 16, mass: 0.8 } });
  return (
    <div style={{ position: "absolute", left: FC.x, top: FC.y, width: FC.w, height: FC.h, borderRadius: 30, backgroundColor: WHITE, border: `2px solid ${LINE}`, boxShadow: "0 30px 60px rgba(11,22,34,0.10)", overflow: "hidden", transform: `translateY(${(1 - k) * 60}px)`, opacity: Math.min(1, k * 1.5) }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 10, background: GRAD }} />
      {deco && <div style={{ position: "absolute", inset: 0, opacity: 0.55 }}><BizDeco theme={theme} dark={false} size={78} maxY={0.9} seed={2} /></div>}
      {children}
    </div>
  );
};

// Right: the task sheet. Rows slide in on cue and tick themselves off.
const Sheet: React.FC<{ n: number; total: number; title: string; cards: VaCard[]; ats: number[]; mainOn?: boolean; kind?: string; skin?: string }> = ({ n, total, title, cards, ats, mainOn, kind = "TASK", skin = "task" }) => {
  const chat = skin === "chat";
  const ledger = skin === "ledger";
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = spring({ frame: frame - 3, fps, config: { damping: 16, mass: 0.8 } });
  const done = ats.filter((a) => frame >= a + 12).length;
  const cur = curOf(ats, frame);
  const shownN = ats.filter((a) => frame >= a).length;
  const gap = cards.length > 6 ? 10 : 18;
  const areaH = TS.h - TSH - 40;
  const rh = Math.min(250, (areaH - gap * (cards.length - 1)) / Math.max(1, cards.length));
  const top0 = TSH + 20 + (areaH - (rh * cards.length + gap * (cards.length - 1))) / 2;
  const tw = title.split(" ");
  const compact = rh < 140;
  const bgImg = chat ? "radial-gradient(#D5E1EA 2.5px, transparent 2.5px)" : ledger ? "linear-gradient(90deg, transparent 72px, #EFA3A3 72px, #EFA3A3 75px, transparent 75px), linear-gradient(#D6E2EE 2px, transparent 2px)" : "linear-gradient(#E6EDF4 2px, transparent 2px)";
  const bgSize = chat ? "26px 26px" : ledger ? "100% 100%, 100% 46px" : "100% 46px";
  return (
    <div style={{ position: "absolute", left: TS.x, top: TS.y, width: TS.w, height: TS.h, borderRadius: 30, backgroundColor: ledger ? "#FBF8F1" : "#F4F8FB", border: `2px solid ${LINE}`, boxShadow: "0 36px 70px rgba(11,22,34,0.16)", overflow: "hidden", transform: `translateX(${(1 - k) * 90}px)`, opacity: Math.min(1, k * 1.6), backgroundImage: bgImg, backgroundSize: bgSize }}>
      <div style={{ height: TSH, background: `linear-gradient(140deg, #17304A, ${NAVY})`, padding: "18px 24px 0", boxSizing: "border-box" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <svg width="26" height="26" viewBox="0 0 100 100"><rect x="12" y="12" width="76" height="76" rx="10" fill="none" stroke={TEAL} strokeWidth="9" /><path d="M12 40h76M40 12v76" stroke={TEAL} strokeWidth="7" /></svg>
          <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 19, color: "#9FB3C6", letterSpacing: 3, whiteSpace: "nowrap" }}>{chat ? "BOOKING FLOW" : ledger ? "LEDGER" : "TASK SHEET"} · {String(n).padStart(2, "0")}/{String(total).padStart(2, "0")}</div>
          <div style={{ marginLeft: "auto", fontFamily: BODY, fontWeight: 800, fontSize: 18, color: TEAL, whiteSpace: "nowrap" }}>{done}/{cards.length} {chat ? "LIVE" : ledger ? "MATCHED" : "DONE"}</div>
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 10, overflow: "hidden", height: 60 }}>
          {tw.map((w, i) => {
            const s = spring({ frame: frame - 6 - i * 4, fps, config: { damping: 14, mass: 0.6 } });
            return <div key={i} style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 46, color: WHITE, letterSpacing: -1.5, lineHeight: 1.15, transform: `translateY(${(1 - s) * 60}px)`, opacity: s }}>{w}</div>;
          })}
        </div>
        <div style={{ position: "absolute", left: 24, right: 24, top: TSH - 14, height: 6, borderRadius: 3, backgroundColor: "#FFFFFF22" }}>
          <div style={{ width: `${(cards.length ? interpolate(done, [0, cards.length], [0, 100]) : 0)}%`, height: "100%", borderRadius: 3, background: GRAD }} />
        </div>
      </div>
      {chat && shownN > 0 && (() => {
        const y0 = top0 + rh / 2, y1 = top0 + (shownN - 1) * (rh + gap) + rh / 2;
        const lastAt = ats[shownN - 1] ?? 0;
        const grow = interpolate(frame - lastAt, [0, 10], [shownN > 1 ? y1 - (rh + gap) : y0, y1], clamp);
        const dotY = y0 + ((frame % 45) / 45) * Math.max(0, grow - y0);
        return (
          <>
            <div style={{ position: "absolute", left: 45, top: y0, width: 4, height: Math.max(0, grow - y0), borderRadius: 2, background: `linear-gradient(180deg, ${BLUE}, ${TEAL})` }} />
            {grow > y0 + 10 && <div style={{ position: "absolute", left: 39, top: dotY - 8, width: 16, height: 16, borderRadius: 8, backgroundColor: WHITE, border: `4px solid ${TEAL}`, zIndex: 4 }} />}
          </>
        );
      })()}
      {cards.map((c, i) => {
        const at = ats[i];
        if (at === undefined || frame < at) return null;
        const s = spring({ frame: frame - at, fps, config: { damping: 15, mass: 0.7 } });
        const tick = interpolate(frame - at, [10, 20], [0, 1], clamp);
        const isMain = !!(c.main && mainOn);
        const isCur = i === cur;
        const acc = accent(c.tone);
        const bigSize = Math.min(compact ? 34 : rh > 200 ? 54 : 44, (TS.w - (ledger ? 250 : 150)) / Math.max(4, (c.big ?? "").length * 0.62));
        return (
          <div key={i}>
          {chat && <div style={{ position: "absolute", left: 20, top: top0 + i * (rh + gap) + rh / 2 - 27, width: 54, height: 54, borderRadius: 27, zIndex: 5, background: tick > 0 ? GRAD : WHITE, border: tick > 0 ? `3px solid ${WHITE}` : `3px solid ${LINE}`, boxShadow: "0 8px 16px #0B162226", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${Math.min(1, s * 1.4) * (1 + Math.sin(tick * Math.PI) * 0.18)})` }}>
            <svg width="34" height="22" viewBox="0 0 34 22"><path d="M2 12 L8 18 L20 4" fill="none" stroke={tick > 0 ? WHITE : LINE} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /><path d="M13 16 L15 18 L27 4" fill="none" stroke={tick > 0 ? WHITE : LINE} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="24" strokeDashoffset={24 * (1 - tick)} /></svg>
          </div>}
          {ledger && <div style={{ position: "absolute", left: 0, width: 72, top: top0 + i * (rh + gap), height: rh, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontWeight: 800, fontSize: compact ? 22 : 28, color: "#C46A6A", opacity: Math.min(1, s * 1.5) }}>{String(i + 1).padStart(2, "0")}</div>}
          <div style={{ position: "absolute", left: chat || ledger ? 88 : 20, right: 20, top: top0 + i * (rh + gap), height: rh, borderRadius: chat ? "24px 24px 24px 6px" : ledger ? 8 : 22, backgroundColor: ledger ? "#FFFEFA" : WHITE, border: `2px solid ${isMain ? TEAL : isCur ? acc : LINE}`, boxShadow: isMain ? `0 0 0 5px ${TEAL}55, 0 20px 36px #0B162233` : isCur ? "0 20px 36px #0B16222B" : "0 8px 18px #0B162214", transform: `translateX(${(1 - s) * 120}px) scale(${isMain ? 1.03 : 1})`, opacity: Math.min(1, s * 1.5) * (isCur || isMain ? 1 : 0.92), display: "flex", alignItems: "center", gap: 18, padding: ledger ? "0 96px 0 14px" : "0 20px 0 0", overflow: "hidden", zIndex: isMain ? 3 : 1 }}>
            {ledger && tick > 0 && <div style={{ position: "absolute", right: 14, top: rh / 2 - (compact ? 30 : 38), width: compact ? 60 : 76, height: compact ? 60 : 76, borderRadius: 40, border: `4px solid ${TEAL}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontWeight: 800, fontSize: compact ? 13 : 15, color: TEAL, letterSpacing: 1, transform: `rotate(-14deg) scale(${interpolate(tick, [0, 1], [2, 1])})`, opacity: tick }}>MATCH</div>}
            <div style={{ width: chat || ledger ? 0 : 10, alignSelf: "stretch", backgroundColor: acc, marginRight: chat ? 6 : 0 }} />
            {!chat && !ledger && <div style={{ width: 54, height: 54, borderRadius: 14, flexShrink: 0, background: tick > 0 ? GRAD : WHITE, border: tick > 0 ? "none" : `3px solid ${LINE}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + Math.sin(tick * Math.PI) * 0.18})` }}>
              <svg width="32" height="32" viewBox="0 0 30 30"><path d="M6 16 L12 22 L25 8" fill="none" stroke={WHITE} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="30" strokeDashoffset={30 * (1 - tick)} /></svg>
            </div>}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: compact ? "none" : "flex", alignItems: "center", gap: 10 }}>
                <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 18, color: c.tone === "gold" ? "#B7861A" : acc === NAVY ? "#3B5770" : acc, letterSpacing: 2, whiteSpace: "nowrap" }}>{kind === "none" ? c.label.toUpperCase() : c.label.toUpperCase()}</div>
                {isMain && <div style={{ padding: "3px 10px", borderRadius: 999, backgroundColor: GOLD, fontFamily: BODY, fontWeight: 800, fontSize: 14, color: NAVY, letterSpacing: 1 }}>BEST</div>}
              </div>
              {c.big && <div style={{ display: "flex", alignItems: "baseline", gap: 12, fontFamily: HEAD, fontWeight: 800, fontSize: bigSize, color: NAVY, letterSpacing: -1.5, lineHeight: 1.08, marginTop: compact ? 0 : 4, whiteSpace: "nowrap" }}>{compact && <span style={{ fontFamily: BODY, fontSize: 16, letterSpacing: 2, color: acc === NAVY ? "#3B5770" : acc }}>{c.label.toUpperCase()}</span>}{c.big}</div>}
              {!compact && c.sub && <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: rh > 200 ? 23 : 20, color: GREY, lineHeight: 1.2, marginTop: 6 }}>{c.sub}</div>}
            </div>
          </div>
          </div>
        );
      })}
    </div>
  );
};

const Big: React.FC<{ at: number; text: string; idx?: number; of?: number }> = ({ at, text, idx, of }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const s = spring({ frame: frame - at, fps, config: { damping: 14, mass: 0.6 } });
  return (
    <div style={{ position: "absolute", left: 40, right: 30, top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 18 }}>
      {idx !== undefined && (
        <div style={{ display: "flex", alignItems: "baseline", gap: 10, transform: `translateY(${(1 - s) * 30}px)`, opacity: s }}>
          <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 120, lineHeight: 0.9, color: "transparent", WebkitTextStroke: `3px ${BLUE}`, letterSpacing: -4 }}>{String(idx + 1).padStart(2, "0")}</div>
          {of !== undefined && <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 24, color: GREY }}>/ {String(of).padStart(2, "0")}</div>}
        </div>
      )}
      <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 54, color: NAVY, lineHeight: 1.1, letterSpacing: -1.5, transform: `scale(${pop(frame, at, fps, 10)})`, transformOrigin: "left center" }}><EmphasisText text={text} emphasisColor={BLUE} /></div>
      {of !== undefined && idx !== undefined && (
        <div style={{ display: "flex", gap: 10 }}>{Array.from({ length: of }, (_, i) => <div key={i} style={{ width: i === idx ? 46 : 16, height: 16, borderRadius: 8, background: i <= idx ? GRAD : LINE }} />)}</div>
      )}
    </div>
  );
};

const Stamp: React.FC<{ at: number; text: string; color?: string; x: number; y: number; rot?: number; size?: number }> = ({ at, text, color = BLUE, x, y, rot = -8, size = 64 }) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const k = interpolate(frame - at, [0, 6], [2.2, 1], clamp);
  return <div style={{ position: "absolute", left: x, top: y, zIndex: 9, padding: "8px 22px", border: `6px solid ${color}`, borderRadius: 18, backgroundColor: "#FFFFFFEE", boxShadow: "0 14px 28px #0B162244", fontFamily: HEAD, fontWeight: 800, fontSize: size, color, whiteSpace: "nowrap", letterSpacing: -1, transform: `rotate(${rot}deg) scale(${k})`, opacity: interpolate(frame - at, [0, 3], [0, 1], clamp) }}>{text}</div>;
};

const Confetti: React.FC<{ at: number; x?: number; y?: number }> = ({ at, x = 540, y = 900 }) => {
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < 0 || f > 50) return null;
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 11, pointerEvents: "none" }}>
      {Array.from({ length: 60 }, (_, i) => {
        const a = random(`vaa${i}${at}`) * Math.PI * 2;
        const v = 14 + random(`vav${i}${at}`) * 20;
        return <div key={i} style={{ position: "absolute", left: x + Math.cos(a) * v * f, top: y + Math.sin(a) * v * f - 10 * f + 0.9 * f * f, width: 14, height: 20, borderRadius: 3, backgroundColor: [BLUE, TEAL, GOLD, NAVY][i % 4], transform: `rotate(${f * 14 + i * 20}deg)`, opacity: interpolate(f, [36, 50], [1, 0], clamp) }} />;
      })}
    </div>
  );
};

const Shell: React.FC<{ p: ReturnType<typeof useVa>; cards: VaCard[]; ats: number[]; focus: React.ReactNode; desk?: React.ReactNode; mainOn?: boolean; overlay?: React.ReactNode; inboxStart?: number }> = ({ p, cards, ats, focus, desk, mainOn, overlay, inboxStart }) => {
  const { frame, dur, va, src } = p;
  const exitK = interpolate(frame, [dur - 7, dur], [0, 1], { ...clamp, easing: (t) => t * t });
  const done = ats.filter((a) => frame >= a + 12).length;
  const start = inboxStart ?? Math.max(6, cards.length * 6);
  const inbox = cards.length ? Math.round(start * (1 - done / cards.length)) : start;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Backdrop />
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${-exitK * 40}px)`, opacity: 1 - exitK * 0.5, filter: exitK > 0 ? `blur(${exitK * 6}px)` : undefined }}>
        <TopBar logo={src(va.logo)} topic={va.topic ?? "VIRTUAL ASSISTANT KA"} />
        <Desk photo={src(va.photo?.asset)} label={va.photo?.label} inbox={inbox} skin={va.skin}>{desk}</Desk>
        <Focus theme={va.deco}>{focus}</Focus>
        <Sheet n={va.n} total={va.total ?? 7} title={va.title ?? "Shuruaat"} cards={cards} ats={ats} mainOn={mainOn} skin={va.skin} />
        {overlay}
      </div>
    </AbsoluteFill>
  );
};

// ───────────── modes ─────────────
const Hook: React.FC<SceneProps> = (props) => {
  const p = useVa(props);
  const { frame, fps, va, cue } = p;
  const cards = va.cards ?? [];
  const ats = seq(cards, cue, 10, 30);
  const bigAt = cue(va.bigCue, 20, 60);
  const payAt = cue(va.payCue, bigAt + 10, bigAt + 70);
  const pay = interpolate(frame, [payAt, payAt + 30], [0, va.pay ?? 60000], { ...clamp, easing: ease });
  const yAt = cue("2027", 2, 20);
  const yr = interpolate(frame, [yAt, yAt + 10], [0, 1], clamp);
  return (
    <Shell p={p} cards={cards} ats={ats} inboxStart={47} overlay={<Confetti at={payAt + 30} x={290} y={1300} />}
      desk={
        <div style={{ position: "absolute", left: 18, top: 18, width: 150, borderRadius: 16, overflow: "hidden", backgroundColor: WHITE, boxShadow: "0 16px 30px #0006", transform: `rotate(-5deg) scale(${pop(frame, 0, fps, 12)})` }}>
          <div style={{ height: 32, background: GRAD, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BODY, fontWeight: 800, fontSize: 16, color: WHITE, letterSpacing: 3 }}>NAYA SAAL</div>
          <div style={{ height: 74, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontWeight: 800, fontSize: 46, color: yr >= 0.5 ? NAVY : "#B5C2CF", transform: `scaleY(${Math.abs(Math.cos(yr * Math.PI))})` }}>{yr < 0.5 ? "2026" : "2027"}</div>
        </div>
      }
      focus={
        <div style={{ position: "absolute", left: 40, right: 30, top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 20 }}>
          <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 46, color: NAVY, lineHeight: 1.12, letterSpacing: -1.2, transform: `scale(${pop(frame, 6, fps, 12)})`, transformOrigin: "left center" }}><EmphasisText text={va.big1 ?? ""} emphasisColor={BLUE} /></div>
          {frame >= bigAt && <div style={{ alignSelf: "flex-start", padding: "10px 22px", borderRadius: 18, backgroundColor: NAVY, borderLeft: `10px solid ${TEAL}`, fontFamily: HEAD, fontWeight: 800, fontSize: 42, color: WHITE, letterSpacing: -1, transform: `scale(${pop(frame, bigAt, fps, 10)})`, transformOrigin: "left center" }}><EmphasisText text={va.big2 ?? ""} emphasisColor={TEAL} /></div>}
          {frame >= payAt && (
            <div style={{ transform: `scale(${pop(frame, payAt, fps, 11)})`, transformOrigin: "left center" }}>
              <div style={{ display: "inline-block", padding: "5px 12px", borderRadius: 10, backgroundColor: GOLD, fontFamily: BODY, fontWeight: 800, fontSize: 19, color: NAVY, letterSpacing: 2 }}>EXAMPLE</div>
              <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 76, letterSpacing: -3, lineHeight: 1.05, backgroundImage: GRAD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", whiteSpace: "nowrap" }}>{rupee(pay)}<span style={{ fontSize: 26, fontFamily: BODY, fontWeight: 700, color: GREY, WebkitTextFillColor: GREY }}> /mahina tak*</span></div>
            </div>
          )}
          {frame >= payAt + 24 && <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 17, color: GREY, lineHeight: 1.3 }}>*Example revenue, kharche aur tax se pehle. Income ki guarantee nahi.</div>}
        </div>
      }
    />
  );
};

const ListLike: React.FC<SceneProps & { first: number; gap: number }> = ({ first, gap, ...props }) => {
  const p = useVa(props);
  const { frame, va, cue } = p;
  const cards = va.cards ?? [];
  const ats = seq(cards, cue, first, gap);
  const cur = curOf(ats, frame);
  return <Shell p={p} cards={cards} ats={ats} focus={cur >= 0 ? <Big key={cur} at={ats[cur]} text={(va.burns ?? [])[cur] ?? cards[cur].label} idx={cur} of={cards.length} /> : null} />;
};
const List: React.FC<SceneProps> = (props) => <ListLike {...props} first={24} gap={30} />;
const Steps: React.FC<SceneProps> = (props) => <ListLike {...props} first={24} gap={34} />;
const Plan: React.FC<SceneProps> = (props) => <ListLike {...props} first={30} gap={40} />;

const Money: React.FC<SceneProps> = (props) => {
  const p = useVa(props);
  const { frame, fps, dur, va, cue } = p;
  const unit = va.unit ?? 15000;
  const ul = va.unitLabel ?? "client";
  const unitAt = cue(va.unitCue, 6, 30);
  const stages = va.stages ?? [];
  const sAts = seq(stages, cue, unitAt + 20, 40);
  const target = stages[stages.length - 1]?.n ?? 3;
  const cards: VaCard[] = Array.from({ length: target }, (_, i) => ({ label: `${ul} ${i + 1}`, big: rupee(unit), sub: va.unitSub ?? "EXAMPLE · /mahina", tone: i === target - 1 ? "teal" : "blue" }));
  const ats = cards.map((_, i) => { const si = stages.findIndex((s) => s.n > i); const prev = si > 0 ? stages[si - 1].n : 0; return (sAts[si] ?? 0) + (i - prev) * 6; });
  const shown = ats.filter((a) => frame >= a).length;
  const costAt = Math.max((sAts[sAts.length - 1] ?? unitAt) + 24, cue(va.costCue, (sAts[sAts.length - 1] ?? unitAt) + 6, dur - 70));
  const total = interpolate(frame, [ats[Math.max(0, shown - 1)] ?? 0, (ats[Math.max(0, shown - 1)] ?? 0) + 14], [Math.max(0, shown - 1) * unit, shown * unit], clamp);
  return (
    <Shell p={p} cards={cards} ats={ats}
      focus={
        <div style={{ position: "absolute", left: 40, right: 30, top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 18 }}>
          {frame >= unitAt && (
            <div style={{ display: "flex", alignItems: "center", gap: 12, transform: `scale(${pop(frame, unitAt, fps, 11)})`, transformOrigin: "left center" }}>
              <div style={{ padding: "8px 18px", borderRadius: 999, border: `3px solid ${NAVY}`, fontFamily: HEAD, fontWeight: 800, fontSize: 30, color: NAVY }}>1 {ul}</div>
              <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 34, color: GREY }}>=</div>
              <div style={{ padding: "8px 18px", borderRadius: 999, background: GRAD, fontFamily: HEAD, fontWeight: 800, fontSize: 32, color: WHITE, whiteSpace: "nowrap" }}>{rupee(unit)}</div>
            </div>
          )}
          {shown > 0 && (
            <div>
              <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 22, color: TEAL, letterSpacing: 3 }}>{shown} {ul.toUpperCase()}S · EXAMPLE</div>
              <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 92, color: NAVY, letterSpacing: -4, lineHeight: 1.05 }}>{rupee(total)}</div>
              <div style={{ display: "flex", gap: 10, marginTop: 8, flexWrap: "wrap" }}>
                {stages.map((s, i) => <div key={i} style={{ padding: "7px 14px", borderRadius: 999, backgroundColor: frame >= sAts[i] ? (i === stages.length - 1 ? TEAL : BLUE) : "#EEF3F8", fontFamily: BODY, fontWeight: 800, fontSize: 19, color: frame >= sAts[i] ? WHITE : GREY }}>{s.label} · {s.n}</div>)}
              </div>
            </div>
          )}
          {frame >= costAt && (
            <div style={{ transform: `scale(${pop(frame, costAt, fps, 11)})`, transformOrigin: "left center" }}>
              <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 17, color: GREY, letterSpacing: 1, marginBottom: 8 }}>KHARCHE ISI MEIN SE:</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {(va.costs ?? []).map((c, i) => <div key={i} style={{ padding: "6px 14px", borderRadius: 999, backgroundColor: "#EEF3F8", fontFamily: BODY, fontWeight: 800, fontSize: 19, color: NAVY, whiteSpace: "nowrap", opacity: interpolate(frame - costAt, [6 + i * 6, 12 + i * 6], [0, 1], clamp) }}>− {c}</div>)}
              </div>
            </div>
          )}
        </div>
      }
    />
  );
};

const Packages: React.FC<SceneProps> = (props) => {
  const p = useVa(props);
  const { frame, fps, va, cue } = p;
  const cards = va.cards ?? [];
  const ats = seq(cards, cue, 20, 50);
  const mainAt = Math.max((ats[1] ?? 40) + 8, cue(va.mainCue, ats[1] ?? 40, (ats[1] ?? 40) + 30));
  const cur = curOf(ats, frame);
  const c = cur >= 0 ? cards[cur] : undefined;
  return (
    <Shell p={p} cards={cards} ats={ats} mainOn={frame >= mainAt}
      focus={
        <div style={{ position: "absolute", left: 40, right: 30, top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 16 }}>
          <div style={{ alignSelf: "flex-start", padding: "6px 14px", borderRadius: 999, backgroundColor: "#EEF3F8", fontFamily: BODY, fontWeight: 800, fontSize: 20, color: BLUE, letterSpacing: 3 }}>3 PACKAGES · EXAMPLE PRICES</div>
          {c && (
            <div key={cur} style={{ transform: `scale(${pop(frame, ats[cur], fps, 10)})`, transformOrigin: "left center" }}>
              <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 24, color: accent(c.tone) === NAVY ? "#3B5770" : accent(c.tone), letterSpacing: 3 }}>{c.label.toUpperCase()}</div>
              <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 96, color: NAVY, letterSpacing: -4, lineHeight: 1.05 }}>{c.big}</div>
              <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 28, color: GREY, lineHeight: 1.25, marginTop: 6 }}>{c.sub}</div>
            </div>
          )}
        </div>
      }
    />
  );
};

const Rule: React.FC<SceneProps> = (props) => {
  const p = useVa(props);
  const { frame, dur, va, cue } = p;
  const stampAt = cue(va.stampCue, 4, 20);
  const checks = va.checks ?? [];
  const cAts = seq(checks, cue, stampAt + 10, 14);
  const s2 = Math.max((cAts[cAts.length - 1] ?? 40) + 10, cue(va.stamp2Cue, stampAt + 20, dur - 50));
  const cards = va.cards ?? [];
  const ats = seq(cards, cue, stampAt + 8, 30);
  return (
    <Shell p={p} cards={cards} ats={ats} overlay={<Confetti at={s2} x={290} y={1250} />}
      focus={
        <>
          {va.stamp && <Stamp at={stampAt} text={va.stamp} color={GOLD} x={40} y={44} rot={-4} size={46} />}
          <div style={{ position: "absolute", left: 34, right: 24, top: 160, opacity: interpolate(frame - stampAt - 8, [0, 8], [0, 1], clamp) }}>
            <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 19, color: GREY, letterSpacing: 3 }}>{va.ruleHead ?? "CLIENT KA DATA · SAFE"}</div>
            {checks.map((c, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 16 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, flexShrink: 0, background: frame >= cAts[i] ? GRAD : WHITE, border: frame >= cAts[i] ? "none" : `3px solid ${LINE}`, display: "flex", alignItems: "center", justifyContent: "center" }}>{frame >= cAts[i] && <svg width="24" height="24" viewBox="0 0 30 30"><path d="M6 16 L12 22 L25 8" fill="none" stroke={WHITE} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></svg>}</div>
                <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 30, color: NAVY, lineHeight: 1.15 }}>{c.text}</div>
              </div>
            ))}
          </div>
          {va.stamp2 && <Stamp at={s2} text={va.stamp2} color={TEAL} x={150} y={470} rot={-4} size={52} />}
        </>
      }
    />
  );
};

export const VaScene: React.FC<SceneProps> = (props) => {
  const mode = ((props.scene as any).va as VaStep | undefined)?.mode ?? "list";
  const M = { hook: Hook, list: List, money: Money, packages: Packages, steps: Steps, plan: Plan, rule: Rule }[mode] ?? List;
  return <M {...props} />;
};
