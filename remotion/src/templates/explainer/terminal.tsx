// "tm" scenes: the whole screen is a dark CODE TERMINAL ("AEM TERMINAL"). Big headline is TYPED in mono with a
// block cursor, a `$ command` types itself on its cue word, output lines print in green/amber, skill folders pop
// in as chips, and an "AGENT REPLY" card answers a sample question line by line. Bottom: an install progress bar
// of 7 segments = the countdown (segment 7 = COMMAND, the open loop paid off in the install scene). Entry: CRT
// power-on line. Exit: glitch slices. Teaser: "$ next >" sticker in the last 50 frames. No emojis / SFX.
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { useTheme } from "../../theme";
import type { Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const MONO = loadMono("normal", { weights: ["500", "800"], subsets: ["latin"] }).fontFamily;
const BG = "#070B16";
const PAGE = "#FFFFFF";
const INK = "#1B2540";
const WIN = "#0E1424";
const GREEN = "#3DF58B";
const AMBER = "#FFC14D";
const CYAN = "#4FD8FF";
const PINK = "#FF5C8A";
const DIM = "#7C8AA8";
const WHITE = "#F2F6FF";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

type TmLine = { text: string; cue?: string; kind?: "ok" | "out" | "warn" | "dim" | "err" };
export type TmStep = {
  mode?: "hook" | "skills" | "install";
  n?: number;
  total?: number;
  title?: string; // big typed headline, *emphasis*
  cue?: string;
  cmd?: string; // typed after "$ "
  cmdCue?: string;
  lines?: TmLine[];
  chips?: { text: string; cue?: string }[];
  chipsCue?: string;
  stat?: { value: number; label: string; cue?: string; suffix?: string };
  ask?: string; // question shown in the reply card
  reply?: TmLine[];
  replyCue?: string;
  tag?: string; // small label on the reply card, e.g. EXAMPLE
  badges?: { text: string; cue?: string }[];
  repo?: string;
  pasteCue?: string;
  enterCue?: string;
  next?: string;
  lock?: string; // locked text for the hook, e.g. "INSTALL LINE: END MEIN"
  lockCue?: string;
};

// window geometry (captions live below 1540)
const WX = 40;
const WW = 1000;
const WT = 150;
const WH = 760;
const PT = 940; // lower panel top
const PB = 1400;

const useTm = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const tm = props.scene.tm as TmStep;
  const words = props.words as Word[] | undefined;
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  return { frame, fps, dur: durationInFrames, theme, tm, cue };
};

// typed text with *emphasis* segments, revealing `count` visible characters
const Typed: React.FC<{ text: string; count: number; color: string; emph: string; cursor?: boolean }> = ({ text, count, color, emph, cursor }) => {
  const frame = useCurrentFrame();
  const parts = text.split("*");
  let left = Math.max(0, Math.floor(count));
  const total = text.replace(/\*/g, "").length;
  return (
    <span>
      {parts.map((p, i) => {
        const shown = p.slice(0, left);
        left -= shown.length;
        return <span key={i} style={{ color: i % 2 ? emph : color, textShadow: i % 2 ? `0 0 18px ${emph}88` : undefined }}>{shown}</span>;
      })}
      {cursor && <span style={{ display: "inline-block", width: "0.55em", height: "0.95em", marginLeft: 4, verticalAlign: "-0.1em", backgroundColor: GREEN, opacity: count < total || Math.floor(frame / 8) % 2 ? 1 : 0 }} />}
    </span>
  );
};

const lineColor = (k?: TmLine["kind"]) => (k === "ok" ? GREEN : k === "warn" ? AMBER : k === "err" ? PINK : k === "dim" ? DIM : WHITE);
const linePrefix = (k?: TmLine["kind"]) => (k === "ok" ? "[OK] " : k === "warn" ? "[!] " : k === "err" ? "[X] " : "> ");

const seq = (items: { cue?: string }[] | undefined, cue: (c: string | undefined, a: number, f: number) => number, first: number, gap: number) => {
  const ats: number[] = [];
  (items ?? []).forEach((it, i) => ats.push(Math.max(i ? ats[i - 1] + 4 : first, cue(it.cue, i ? ats[i - 1] : first - 2, i ? ats[i - 1] + gap : first))));
  return ats;
};

const Backdrop: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: PAGE, overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(#DCE3F0 1px, transparent 1px), linear-gradient(90deg, #DCE3F0 1px, transparent 1px)", backgroundSize: "60px 60px", opacity: 0.8, transform: `translateY(${(frame * 0.6) % 60}px)` }} />
      <div style={{ position: "absolute", left: -200 + Math.sin(frame / 50) * 80, top: 200, width: 700, height: 700, borderRadius: 350, background: `radial-gradient(circle, ${GREEN}26, transparent 70%)` }} />
      <div style={{ position: "absolute", right: -220 + Math.cos(frame / 60) * 80, top: 900, width: 760, height: 760, borderRadius: 380, background: `radial-gradient(circle, ${CYAN}22, transparent 70%)` }} />
      {Array.from({ length: 22 }, (_, i) => {
        const x = random(`bx${i}`) * 1080;
        const sp = 1 + random(`bs${i}`) * 2;
        const y = ((random(`by${i}`) * 1600 + frame * sp) % 1600) - 40;
        return <div key={i} style={{ position: "absolute", left: x, top: y, fontFamily: MONO, fontSize: 26, color: "#1FA463", opacity: 0.16 }}>{random(`bc${i}`) > 0.5 ? "1" : "0"}{random(`bd${i}`) > 0.5 ? "1" : "0"}</div>;
      })}
    </AbsoluteFill>
  );
};

// install progress bar = countdown. Segment `total` = COMMAND.
const Progress: React.FC<{ n: number; total: number; done?: boolean }> = ({ n, total, done }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: dur } = useVideoConfig();
  const fill = done ? interpolate(frame, [10, 50], [(total - 1) / total, 1], { ...clamp, easing: ease }) : interpolate(frame, [0, dur], [(n - 1) / total, n / total], clamp);
  const left = total - n;
  return (
    <div style={{ position: "absolute", left: WX, width: WW, top: 1416, height: 112, fontFamily: MONO }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, fontWeight: 800, color: INK }}>
        <span><span style={{ color: "#1FA463" }}>$</span> installing marketing-skills</span>
        <span style={{ color: done ? "#1FA463" : left <= 2 ? "#D9480F" : "#0B7FB0" }}>{done ? "100% DONE" : left === 1 ? "BAS AGLA: COMMAND" : `BAS AUR ${left}`}</span>
      </div>
      <div style={{ position: "relative", marginTop: 12, display: "flex", gap: 8, height: 56 }}>
        {Array.from({ length: total }, (_, i) => {
          const segFill = interpolate(fill * total - i, [0, 1], [0, 1], clamp);
          const last = i === total - 1;
          const cur = !done && i === n - 1;
          return (
            <div key={i} style={{ position: "relative", flex: last ? 1.8 : 1, borderRadius: 10, border: `3px solid ${last ? "#E0A030" : cur ? "#1FA463" : "#C5CEDF"}`, backgroundColor: "#EEF2F8", overflow: "hidden", boxShadow: cur ? `0 0 18px ${GREEN}66` : undefined }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${segFill * 100}%`, background: last ? `repeating-linear-gradient(45deg, ${AMBER} 0 14px, #E0A030 14px 28px)` : `repeating-linear-gradient(45deg, ${GREEN} 0 14px, #2BD474 14px 28px)` }} />
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: last ? 22 : 24, fontWeight: 800, color: segFill > 0.5 ? BG : last ? "#B5760F" : "#8090AC" }}>{last ? "COMMAND" : i + 1}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

type ShellProps = { tm: TmStep; children?: React.ReactNode; panel?: React.ReactNode; punches?: number[]; done?: boolean; path?: string };

const Shell: React.FC<ShellProps> = ({ tm, children, panel, punches = [], done, path }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: dur, fps } = useVideoConfig();
  const theme = useTheme();
  const n = tm.n ?? 1;
  const total = tm.total ?? 7;
  const punch = Math.max(0, ...punches.map((p) => (frame >= p && frame < p + 10 ? 1 - (frame - p) / 10 : 0)));
  const on = interpolate(frame, [0, 9], [0.012, 1], { ...clamp, easing: ease });
  const flash = interpolate(frame, [0, 4, 12], [1, 0.8, 0], clamp);
  const g = interpolate(frame, [dur - 9, dur - 1], [0, 1], clamp);
  const nextAt = dur - 50;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Backdrop />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1540, transform: `scale(${1 + punch * 0.014})` }}>
        {/* header */}
        <div style={{ position: "absolute", left: WX, right: WX, top: 46, height: 76, display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: MONO }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 24px", borderRadius: 14, backgroundColor: "#0F1A30", border: `3px solid ${GREEN}`, boxShadow: `0 0 20px ${GREEN}44` }}>
            <div style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: GREEN, opacity: Math.floor(frame / 12) % 2 ? 1 : 0.35 }} />
            <span style={{ fontWeight: 800, fontSize: 34, color: WHITE, letterSpacing: 2 }}>AEM TERMINAL</span>
          </div>
          <div style={{ padding: "10px 22px", borderRadius: 14, backgroundColor: "#0F1A30", border: `3px solid ${CYAN}`, fontWeight: 800, fontSize: 30, color: CYAN }}>
            STEP {Math.min(n, total)}/{total}
          </div>
        </div>
        {/* window */}
        <div style={{ position: "absolute", left: WX, top: WT, width: WW, height: WH, transform: `scaleY(${on}) translateX(${g > 0 ? (random(`gx${frame}`) - 0.5) * 60 * g : 0}px) skewX(${g * 8}deg)`, opacity: 1 - g * 0.6 }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 26, backgroundColor: WIN, border: "3px solid #24314F", boxShadow: "0 30px 60px #1B254040, 0 8px 20px #1B254030", overflow: "hidden" }}>
            <div style={{ height: 64, display: "flex", alignItems: "center", gap: 14, padding: "0 26px", backgroundColor: "#151D33", borderBottom: "2px solid #24314F" }}>
              {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <div key={c} style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: c }} />)}
              <div style={{ flex: 1, textAlign: "center", fontFamily: MONO, fontWeight: 500, fontSize: 26, color: DIM, marginRight: 80 }}>{path ?? "~/marketing-skills"}</div>
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 64, bottom: 0, padding: "30px 40px" }}>{children}</div>
            {/* scanlines */}
            <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg, #FFFFFF06 0 2px, transparent 2px 5px)", pointerEvents: "none" }} />
            {g > 0 && Array.from({ length: 6 }, (_, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: random(`gs${i}${frame}`) * WH, height: 20 + random(`gh${i}${frame}`) * 50, backgroundColor: [GREEN, PINK, CYAN][i % 3], opacity: 0.5 * g, transform: `translateX(${(random(`gt${i}${frame}`) - 0.5) * 300}px)` }} />)}
          </div>
          {tm.next && frame >= nextAt && (
            <div style={{ position: "absolute", right: 24, top: -26, padding: "10px 22px", borderRadius: 12, backgroundColor: AMBER, fontFamily: MONO, fontWeight: 800, fontSize: 30, color: BG, whiteSpace: "nowrap", transform: `scale(${pop(frame, nextAt, fps, 9)}) rotate(2deg)`, transformOrigin: "right", boxShadow: "0 8px 18px #0009" }}>
              $ next &gt; <EmphasisText text={tm.next} emphasisColor={PINK} />
            </div>
          )}
        </div>
        {/* CRT power-on flash line */}
        {flash > 0 && <div style={{ position: "absolute", left: 0, right: 0, top: WT + WH / 2 - 4, height: 8, backgroundColor: WHITE, opacity: flash, boxShadow: `0 0 40px ${WHITE}` }} />}
        {/* lower panel */}
        <div style={{ position: "absolute", left: WX, width: WW, top: PT, height: PB - PT }}>{panel}</div>
        <Progress n={n} total={total} done={done} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1540, height: 5, backgroundColor: "#1FA463", opacity: 0.8 }} />
      {theme && null}
    </AbsoluteFill>
  );
};

// big typed headline + $ command + output lines (the window body)
const Body: React.FC<{ tm: TmStep; tAt: number; cAt: number; lAts: number[]; size?: number }> = ({ tm, tAt, cAt, lAts, size = 84 }) => {
  const frame = useCurrentFrame();
  const title = tm.title ?? "";
  const tCount = frame < tAt ? 0 : (frame - tAt) * 1.5;
  const cCount = frame < cAt ? 0 : (frame - cAt) * 1.8;
  const cmdDone = cCount >= (tm.cmd ?? "").length;
  return (
    <div style={{ fontFamily: MONO }}>
      <div style={{ fontWeight: 800, fontSize: size, lineHeight: 1.12, color: WHITE, textTransform: "uppercase", minHeight: size * 1.12 }}>
        {frame >= tAt && <Typed text={title} count={tCount} color={WHITE} emph={GREEN} cursor={!tm.cmd || frame < cAt} />}
      </div>
      {tm.cmd && frame >= cAt && (
        <div style={{ marginTop: 34, fontWeight: 800, fontSize: 38, lineHeight: 1.3, color: WHITE, wordBreak: "break-all" }}>
          <span style={{ color: GREEN }}>$ </span>
          <Typed text={tm.cmd} count={cCount} color={CYAN} emph={AMBER} cursor={!cmdDone || !lAts.length} />
        </div>
      )}
      <div style={{ marginTop: 18 }}>
        {(tm.lines ?? []).map((l, i) => {
          if (frame < lAts[i]) return null;
          const k = interpolate(frame - lAts[i], [0, 6], [0, 1], clamp);
          return (
            <div key={i} style={{ fontWeight: l.kind === "ok" ? 800 : 500, fontSize: 36, lineHeight: 1.45, color: lineColor(l.kind), opacity: k, transform: `translateX(${(1 - k) * -30}px)` }}>
              {linePrefix(l.kind)}<EmphasisText text={l.text} emphasisColor={AMBER} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

const StatPanel: React.FC<{ stat: NonNullable<TmStep["stat"]>; at: number; lock?: string; lockAt?: number }> = ({ stat, at, lock, lockAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const k = interpolate(frame, [at, at + 36], [0, 1], { ...clamp, easing: ease });
  const v = Math.round(stat.value * k);
  const q = pop(frame, at, fps, 11);
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", gap: 24, fontFamily: MONO }}>
      <div style={{ flex: 1.3, borderRadius: 24, backgroundColor: "#0F1A30", border: `4px solid ${AMBER}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${q})`, boxShadow: `0 0 30px ${AMBER}33` }}>
        <svg width="70" height="70" viewBox="0 0 24 24"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 20.9l1.6-7L2 9.2l7.1-.6z" fill={AMBER} /></svg>
        <div style={{ fontWeight: 800, fontSize: 108, lineHeight: 1, color: AMBER }}>{v.toLocaleString("en-IN")}{stat.suffix ?? ""}</div>
        <div style={{ fontWeight: 800, fontSize: 30, color: WHITE, letterSpacing: 2, textTransform: "uppercase" }}>{stat.label}</div>
      </div>
      {lock && lockAt !== undefined && frame >= lockAt && (
        <div style={{ flex: 1, borderRadius: 24, backgroundColor: "#1A1020", border: `4px dashed ${PINK}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, transform: `scale(${pop(frame, lockAt, fps, 10)}) rotate(${Math.sin(frame / 5) * 1.5}deg)` }}>
          <svg width="80" height="90" viewBox="0 0 40 46"><rect x="4" y="20" width="32" height="24" rx="5" fill={PINK} /><path d="M11 20v-7a9 9 0 0 1 18 0v7" fill="none" stroke={PINK} strokeWidth="5" /><circle cx="20" cy="31" r="4" fill={BG} /></svg>
          <div style={{ fontWeight: 800, fontSize: 32, lineHeight: 1.15, color: WHITE, textAlign: "center", textTransform: "uppercase", padding: "0 16px" }}><EmphasisText text={lock} emphasisColor={PINK} /></div>
        </div>
      )}
    </div>
  );
};

const Chips: React.FC<{ chips: NonNullable<TmStep["chips"]>; at: number; stat?: TmStep["stat"]; statAt?: number }> = ({ chips, at, stat, statAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sk = statAt !== undefined ? interpolate(frame, [statAt, statAt + 40], [0, 1], { ...clamp, easing: ease }) : 0;
  return (
    <div style={{ position: "absolute", inset: 0, fontFamily: MONO }}>
      {stat && statAt !== undefined && frame >= statAt && (
        <div style={{ position: "absolute", right: 0, top: -6, padding: "6px 22px", borderRadius: 14, backgroundColor: AMBER, fontWeight: 800, fontSize: 40, color: BG, transform: `scale(${pop(frame, statAt, fps, 10)})` }}>{Math.round(stat.value * sk)} {stat.label}</div>
      )}
      <div style={{ position: "absolute", left: 0, right: 0, top: 80, display: "flex", flexWrap: "wrap", gap: 16 }}>
        {chips.map((c, i) => {
          const a = at + i * 4;
          if (frame < a) return null;
          const q = pop(frame, a, fps, 10);
          const more = c.text.startsWith("+");
          return (
            <div key={i} style={{ padding: "14px 24px", borderRadius: 12, backgroundColor: more ? PINK : "#0F1A30", border: `3px solid ${more ? PINK : [GREEN, CYAN, AMBER][i % 3]}`, fontWeight: 800, fontSize: 32, color: more ? WHITE : WHITE, transform: `scale(${q})` }}>
              {!more && <span style={{ color: [GREEN, CYAN, AMBER][i % 3] }}>/</span>}{c.text}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Reply: React.FC<{ tm: TmStep; at: number; ats: number[] }> = ({ tm, at, ats }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const q = pop(frame, at, fps, 12);
  return (
    <div style={{ position: "absolute", inset: 0, borderRadius: 24, backgroundColor: "#F4F7FF", border: `4px solid ${GREEN}`, padding: "30px 34px", fontFamily: MONO, transform: `translateY(${(1 - q) * 80}px)`, opacity: Math.min(1, q * 2), boxShadow: `0 0 30px ${GREEN}44` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 52, height: 52, borderRadius: 26, background: `linear-gradient(135deg, ${GREEN}, ${CYAN})`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 24, color: BG }}>AI</div>
        <div style={{ flex: 1, fontWeight: 800, fontSize: 28, color: "#1B2540" }}>AGENT REPLY</div>
        {tm.tag && <div style={{ padding: "4px 14px", borderRadius: 8, backgroundColor: "#1B2540", fontWeight: 800, fontSize: 22, color: AMBER }}>{tm.tag}</div>}
      </div>
      <div style={{ marginTop: 14 }}>
        {(tm.reply ?? []).map((l, i) => {
          if (frame < ats[i]) return null;
          const k = interpolate(frame - ats[i], [0, 6], [0, 1], clamp);
          return (
            <div key={i} style={{ display: "flex", gap: 14, alignItems: "baseline", fontWeight: 800, fontSize: 40, lineHeight: 1.6, color: "#1B2540", opacity: k, transform: `translateX(${(1 - k) * 30}px)` }}>
              <span style={{ color: "#0E9F55" }}>{i + 1}.</span><span><EmphasisText text={l.text} emphasisColor="#E0337A" /></span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Generic: React.FC<SceneProps> = (props) => {
  const { tm, cue, dur } = useTm(props);
  const tAt = cue(tm.cue, 2, 6);
  const cAt = cue(tm.cmdCue, tAt + 10, tAt + 40);
  const lAts = seq(tm.lines, cue, cAt + 24, 22);
  const statAt = tm.stat ? cue(tm.stat.cue, 6, 60) : undefined;
  const lockAt = tm.lock ? cue(tm.lockCue, (statAt ?? 30) + 10, dur - 70) : undefined;
  const chipsAt = tm.chips ? cue(tm.chipsCue, tAt + 10, 50) : undefined;
  const replyAt = tm.reply ? cue(tm.replyCue, cAt + 10, cAt + 50) : undefined;
  const rAts = seq(tm.reply, cue, (replyAt ?? 0) + 14, 26);
  let panel: React.ReactNode = null;
  if (tm.reply && replyAt !== undefined) panel = <Reply tm={tm} at={replyAt} ats={rAts} />;
  else if (tm.chips && chipsAt !== undefined) panel = <Chips chips={tm.chips} at={chipsAt} stat={tm.stat} statAt={statAt} />;
  else if (tm.stat && statAt !== undefined) panel = <StatPanel stat={tm.stat} at={statAt} lock={tm.lock} lockAt={lockAt} />;
  const punches = [tAt, cAt, ...lAts, ...(statAt ? [statAt] : []), ...(lockAt ? [lockAt] : []), ...(chipsAt ? [chipsAt] : []), ...(replyAt ? [replyAt] : []), ...rAts];
  return (
    <Shell tm={tm} panel={panel} punches={punches}>
      <Body tm={tm} tAt={tAt} cAt={cAt} lAts={lAts} size={(tm.title ?? "").length > 40 ? 70 : 84} />
    </Shell>
  );
};

// payoff: the install command, pasted and run
const Install: React.FC<SceneProps> = (props) => {
  const { frame, fps, tm, cue, dur } = useTm(props);
  const tAt = cue(tm.cue, 2, 6);
  const cAt = cue(tm.cmdCue, tAt + 8, tAt + 30);
  const pasteAt = cue(tm.pasteCue, cAt, cAt + 20);
  const enterAt = cue(tm.enterCue, pasteAt + 10, pasteAt + 40);
  const lAts = (tm.lines ?? []).map((_, i) => enterAt + 12 + i * 10);
  const bAts = seq(tm.badges, cue, enterAt + 20, 20);
  const pasted = frame >= pasteAt;
  const cmd = tm.cmd ?? "";
  const shown = pasted ? cmd.length : 0;
  const keyDown = frame >= enterAt && frame < enterAt + 8;
  const panel = (
    <div style={{ position: "absolute", inset: 0, fontFamily: MONO }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 40, height: 170, borderRadius: 24, backgroundColor: "#0F1A30", border: `4px solid ${CYAN}`, display: "flex", alignItems: "center", gap: 22, padding: "0 30px", opacity: frame >= enterAt + 20 ? 1 : 0.25 }}>
        <svg width="70" height="70" viewBox="0 0 24 24"><path fill={WHITE} d="M12 .5a11.5 11.5 0 0 0-3.6 22.4c.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6A11.5 11.5 0 0 0 12 .5z" /></svg>
        <div>
          <div style={{ fontWeight: 800, fontSize: 24, color: DIM, letterSpacing: 2 }}>REPO LINK · CAPTION MEIN</div>
          <div style={{ fontWeight: 800, fontSize: 34, color: WHITE }}>{tm.repo}</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 260, display: "flex", gap: 18 }}>
        {(tm.badges ?? []).map((b, i) => frame >= bAts[i] && (
          <div key={i} style={{ flex: 1, padding: "28px 10px", borderRadius: 18, backgroundColor: [GREEN, AMBER, CYAN][i % 3], textAlign: "center", fontWeight: 800, fontSize: 36, color: BG, transform: `scale(${pop(frame, bAts[i], fps, 9)}) rotate(${i % 2 ? 2 : -2}deg)` }}>{b.text}</div>
        ))}
      </div>
    </div>
  );
  return (
    <Shell tm={tm} panel={panel} punches={[tAt, cAt, pasteAt, enterAt, ...bAts]} done path="~/my-project">
      <div style={{ fontFamily: MONO }}>
        <div style={{ fontWeight: 800, fontSize: 84, lineHeight: 1.12, color: WHITE, textTransform: "uppercase" }}>
          <Typed text={tm.title ?? ""} count={frame < tAt ? 0 : (frame - tAt) * 1.5} color={WHITE} emph={AMBER} />
        </div>
        {frame >= cAt && (
          <div style={{ position: "relative", marginTop: 34, padding: "28px 30px", borderRadius: 20, backgroundColor: "#050810", border: `4px solid ${pasted ? GREEN : "#2B3858"}`, boxShadow: pasted ? `0 0 34px ${GREEN}55` : undefined, transform: `scale(${pop(frame, cAt, fps, 12)})` }}>
            <div style={{ fontWeight: 800, fontSize: 46, lineHeight: 1.3, color: CYAN, wordBreak: "normal", overflowWrap: "anywhere" }}>
              <span style={{ color: GREEN }}>$ </span>
              {pasted ? <Typed text={cmd} count={shown} color={CYAN} emph={AMBER} cursor={frame < enterAt} /> : <span style={{ color: DIM }}>paste karo...<span style={{ display: "inline-block", width: 24, height: 44, marginLeft: 6, verticalAlign: "-6px", backgroundColor: GREEN, opacity: Math.floor(frame / 8) % 2 ? 1 : 0 }} /></span>}
            </div>
            {!pasted && <div style={{ position: "absolute", right: 24, bottom: -30, padding: "8px 20px", borderRadius: 10, backgroundColor: AMBER, fontWeight: 800, fontSize: 28, color: BG }}>CTRL + V</div>}
            {pasted && frame < enterAt + 30 && (
              <div style={{ position: "absolute", right: 24, bottom: -34, padding: "8px 26px", borderRadius: 12, backgroundColor: keyDown ? GREEN : WHITE, border: `4px solid ${GREEN}`, fontWeight: 800, fontSize: 30, color: BG, transform: `translateY(${keyDown ? 6 : 0}px)`, boxShadow: keyDown ? "none" : `0 6px 0 ${GREEN}` }}>ENTER</div>
            )}
          </div>
        )}
        <div style={{ marginTop: 40 }}>
          {(tm.lines ?? []).map((l, i) => frame >= lAts[i] && (
            <div key={i} style={{ fontWeight: l.kind === "ok" ? 800 : 500, fontSize: 36, lineHeight: 1.45, color: lineColor(l.kind) }}>{linePrefix(l.kind)}<EmphasisText text={l.text} emphasisColor={AMBER} /></div>
          ))}
        </div>
      </div>
      {dur && null}
    </Shell>
  );
};

export const TerminalScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.tm?.mode ?? "skills";
  return mode === "install" ? <Install {...props} /> : <Generic {...props} />;
};
