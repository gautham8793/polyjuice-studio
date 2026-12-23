// "ed" scenes: VIDEO EDITING KA BUSINESS. The reel is a video-editor screen in Ads Easy Media colours on a light
// page: app bar (logo, project name, Export button), a preview monitor with the photo shown whole (FullImg) and
// burned-in captions, a tool row, and a timeline (ruler, V1 clips, T captions from the real narration timings, A1
// waveform) with a moving playhead. Each scene drops its points onto V1 as clips when the voice says them.
// Modes: hook / list / money / packages / edit (strong line moves to the front, "umm" gaps are cut, captions appear,
// cuts every 3-5 s) / plan / rule. Every ₹ tagged EXAMPLE. No emojis / SFX / music.
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadJakarta } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadSora } from "@remotion/google-fonts/Sora";
import { AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { PhotoOrCutout } from "../../components/CutoutImg";
import { FullImg } from "../../components/FullImg";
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
const RED = "#E5484D";
const GOLD = "#E8B33A";
const GRAD = `linear-gradient(120deg, ${BLUE}, ${TEAL})`;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const rupee = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

const MON = { x: 48, y: 168, w: 984, h: 820 };
const CAN = { x: MON.x + 14, y: MON.y + 14, w: MON.w - 28, h: MON.h - 28 };
const TL = { x: 48, y: 1196, w: 984, h: 372 };
const TRACK_X = 92; // inside TL
const TRACK_W = TL.w - TRACK_X - 24;
const ROW = { ruler: 46, v: 112, t: 200, a: 262 }; // y inside TL
const ROW_H = { v: 76, t: 48, a: 82 };

export type EdClip = { label: string; cue?: string; w?: number; tone?: "blue" | "teal" | "navy" | "gold" | "red" };
export type EdLine = { text: string; cue?: string; tag?: string };
export type EdStage = { label: string; clients: number; cue?: string };
export type EdPack = { name: string; price: string; videos: number; items: string; cue?: string; main?: boolean };
export type EdStep = {
  mode: "hook" | "list" | "money" | "packages" | "edit" | "plan" | "rule";
  n: number;
  total?: number;
  title?: string;
  logo?: string;
  photo?: { asset: string; label?: string };
  tool?: "cut" | "text" | "audio" | "speed" | "export";
  clips?: EdClip[];
  lines?: EdLine[];
  big1?: string;
  big2?: string;
  bigCue?: string;
  pay?: number;
  payCue?: string;
  stamp?: string;
  stampCue?: string;
  unit?: number;
  unitCue?: string;
  stages?: EdStage[];
  costs?: string[];
  costCue?: string;
  packs?: EdPack[];
  mainCue?: string;
  cues?: Record<string, string>;
  stamp2?: string;
  stamp2Cue?: string;
};

const useEd = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const ed = (props.scene as any).ed as EdStep;
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const words = (props.words as Word[] | undefined) ?? [];
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  return { frame, fps, dur: durationInFrames, ed, src, cue, words };
};
const seq = (items: { cue?: string }[] | undefined, cue: (c: string | undefined, a: number, f: number) => number, first: number, gap = 26) => {
  const ats: number[] = [];
  (items ?? []).forEach((it, i) => ats.push(Math.max(i ? ats[i - 1] + 6 : first, cue(it.cue, i ? ats[i - 1] : first - 4, i ? ats[i - 1] + gap : first))));
  return ats;
};
const toneBg = (t?: EdClip["tone"]) => (t === "teal" ? `linear-gradient(120deg, ${TEAL}, #5FE0C4)` : t === "navy" ? `linear-gradient(120deg, #17304A, ${NAVY})` : t === "gold" ? `linear-gradient(120deg, ${GOLD}, #F6D77A)` : t === "red" ? `linear-gradient(120deg, ${RED}, #FF7A7E)` : `linear-gradient(120deg, ${BLUE}, #4FB0F0)`);

// ───────────── shell ─────────────
const Backdrop: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #F7FAFD 0%, #EDF3F9 100%)" }} />
      <div style={{ position: "absolute", left: -300 + Math.sin(frame / 60) * 30, top: -300, width: 900, height: 900, borderRadius: 450, background: `radial-gradient(circle, ${BLUE}26, transparent 66%)` }} />
      <div style={{ position: "absolute", right: -340, top: 1100 + Math.cos(frame / 70) * 30, width: 980, height: 980, borderRadius: 490, background: `radial-gradient(circle, ${TEAL}26, transparent 66%)` }} />
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(#C9D6E3 2px, transparent 2px)", backgroundSize: "36px 36px", opacity: 0.45 }} />
    </>
  );
};

const AppBar: React.FC<{ logo?: string; exportK: number; exportLabel?: string }> = ({ logo, exportK, exportLabel }) => {
  const frame = useCurrentFrame();
  const shine = interpolate(frame % 120, [0, 40], [-30, 130], clamp);
  return (
    <div style={{ position: "absolute", left: 48, right: 48, top: 40, height: 108, display: "flex", alignItems: "center", gap: 18 }}>
      {logo && <div style={{ width: 92, height: 92, borderRadius: 46, backgroundColor: WHITE, boxShadow: `0 10px 24px ${BLUE}33, 0 0 0 4px ${WHITE}, 0 0 0 7px ${TEAL}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Img src={logo} style={{ width: 78, height: 78, objectFit: "contain" }} /></div>}
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 44, color: NAVY, letterSpacing: -1, lineHeight: 1 }}>
          VIDEO EDITING KA{" "}
          <span style={{ backgroundImage: `linear-gradient(100deg, ${BLUE} ${shine - 30}%, #7FD8FF ${shine}%, ${TEAL} ${shine + 30}%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>BUSINESS</span>
        </div>
        <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 21, color: GREY, marginTop: 8, letterSpacing: 4 }}>ADS EASY MEDIA · 2027</div>
      </div>
      <div style={{ position: "relative", width: 168, height: 70, borderRadius: 18, overflow: "hidden", backgroundColor: "#DCE7F1", boxShadow: exportK > 0 ? `0 10px 22px ${BLUE}44` : "none" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${exportK * 100}%`, background: GRAD }} />
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BODY, fontWeight: 800, fontSize: 24, color: exportK > 0.45 ? WHITE : NAVY, letterSpacing: 1 }}>{exportLabel ?? "Export"}</div>
      </div>
    </div>
  );
};

const Corners: React.FC = () => (
  <>
    {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y], i) => (
      <div key={i} style={{ position: "absolute", left: x ? undefined : 22, right: x ? 22 : undefined, top: y ? undefined : 22, bottom: y ? 22 : undefined, width: 44, height: 44, borderLeft: x ? undefined : "4px solid #FFFFFFAA", borderRight: x ? "4px solid #FFFFFFAA" : undefined, borderTop: y ? undefined : "4px solid #FFFFFFAA", borderBottom: y ? "4px solid #FFFFFFAA" : undefined }} />
    ))}
  </>
);

const Monitor: React.FC<{ photo?: string; label?: string; dim?: number; children?: React.ReactNode }> = ({ photo, label, dim = 0, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = spring({ frame: frame - 2, fps, config: { damping: 16, mass: 0.8 } });
  const tc = (f: number) => { const s = Math.floor(f / 30); return `00:${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}:${String(f % 30).padStart(2, "0")}`; };
  return (
    <div style={{ position: "absolute", left: MON.x, top: MON.y, width: MON.w, height: MON.h, borderRadius: 34, backgroundColor: WHITE, boxShadow: "0 40px 80px rgba(11,22,34,0.16), 0 8px 18px rgba(11,22,34,0.06)", border: `2px solid ${LINE}`, transform: `scale(${0.96 + 0.04 * k})`, opacity: Math.min(1, k * 1.6) }}>
      <div style={{ position: "absolute", left: 14, top: 14, right: 14, bottom: 14, borderRadius: 24, overflow: "hidden", backgroundColor: "#0E1B29" }}>
        {photo && <PhotoOrCutout src={photo} band={0.42} fill={0.96} deco="editing" />}
        {photo && <div style={{ position: "absolute", top: 0, bottom: 0, width: 200, left: interpolate(frame, [10, 40], [-260, 1100], clamp), background: "linear-gradient(90deg, transparent, #FFFFFF55, transparent)", transform: "skewX(-18deg)" }} />}
        <AbsoluteFill style={{ backgroundColor: `rgba(11,22,34,${dim})` }} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(11,22,34,0.45) 0%, transparent 22%, transparent 55%, rgba(11,22,34,0.7) 100%)" }} />
        <Corners />
        <div style={{ position: "absolute", left: 30, top: 28, display: "flex", alignItems: "center", gap: 10, padding: "8px 16px", borderRadius: 999, backgroundColor: "#0B1622B3" }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: RED, opacity: Math.floor(frame / 15) % 2 ? 1 : 0.35 }} />
          <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 22, color: WHITE, letterSpacing: 1 }}>{tc(frame)}</div>
        </div>
        <div style={{ position: "absolute", right: 30, top: 28, padding: "8px 16px", borderRadius: 999, backgroundColor: "#0B1622B3", fontFamily: BODY, fontWeight: 800, fontSize: 22, color: TEAL, letterSpacing: 1 }}>9:16 · 1080p</div>
        {label && <div style={{ position: "absolute", right: 30, bottom: 24, padding: "4px 12px", borderRadius: 999, backgroundColor: "#0B1622AA", fontFamily: BODY, fontWeight: 600, fontSize: 16, color: "#C9D9E8" }}>{label}</div>}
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
    <div style={{ position: "absolute", left: 52, right: 52, top: 1012, height: 74, display: "flex", alignItems: "center", gap: 18 }}>
      <div style={{ padding: "8px 16px", borderRadius: 999, background: GRAD, fontFamily: BODY, fontWeight: 800, fontSize: 22, color: WHITE, whiteSpace: "nowrap", letterSpacing: 1, transform: `scale(${pop(frame, 2, fps, 12)})` }}>CLIP {String(n).padStart(2, "0")}/{String(total).padStart(2, "0")}</div>
      <div style={{ display: "flex", gap: 14, overflow: "hidden", paddingBottom: 4 }}>
        {words.map((w, i) => {
          const k = spring({ frame: frame - 6 - i * 4, fps, config: { damping: 14, mass: 0.6 } });
          return <div key={i} style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 54, color: NAVY, lineHeight: 1.05, letterSpacing: -1.5, transform: `translateY(${(1 - k) * 70}px)`, opacity: k }}>{w}</div>;
        })}
      </div>
    </div>
  );
};

const ToolIcon: React.FC<{ id: string; color: string }> = ({ id, color }) => {
  const s = { fill: "none", stroke: color, strokeWidth: 3.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (id === "cut") return <svg width="38" height="38" viewBox="0 0 40 40"><circle cx="11" cy="29" r="6" {...s} /><circle cx="29" cy="29" r="6" {...s} /><path d="M15 25 L30 6 M25 25 L10 6" {...s} /></svg>;
  if (id === "text") return <svg width="38" height="38" viewBox="0 0 40 40"><path d="M8 9 H32 M20 9 V33 M14 33 H26" {...s} /></svg>;
  if (id === "audio") return <svg width="38" height="38" viewBox="0 0 40 40"><path d="M6 20 V20 M12 14 V26 M18 8 V32 M24 12 V28 M30 16 V24 M35 19 V21" {...s} /></svg>;
  if (id === "speed") return <svg width="38" height="38" viewBox="0 0 40 40"><path d="M6 28 A15 15 0 1 1 34 28" {...s} /><path d="M20 26 L28 14" {...s} /></svg>;
  return <svg width="38" height="38" viewBox="0 0 40 40"><path d="M20 6 V26 M12 18 L20 26 L28 18 M8 33 H32" {...s} /></svg>;
};

const Tools: React.FC<{ active?: string }> = ({ active }) => {
  const frame = useCurrentFrame();
  const tools = [["cut", "Cut"], ["text", "Text"], ["audio", "Audio"], ["speed", "Speed"], ["export", "Export"]];
  return (
    <div style={{ position: "absolute", left: 52, right: 52, top: 1100, height: 80, display: "flex", gap: 14 }}>
      {tools.map(([id, label]) => {
        const on = id === active;
        return (
          <div key={id} style={{ flex: 1, borderRadius: 20, background: on ? GRAD : WHITE, border: on ? "none" : `2px solid ${LINE}`, boxShadow: on ? `0 12px 24px ${BLUE}44` : "0 6px 14px #0B16220F", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, transform: `scale(${on ? 1 + 0.03 * Math.sin(frame / 5) : 1})` }}>
            <ToolIcon id={id} color={on ? WHITE : NAVY} />
            <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 24, color: on ? WHITE : NAVY }}>{label}</div>
          </div>
        );
      })}
    </div>
  );
};

type Placed = { x: number; w: number; label: string; at: number; tone?: EdClip["tone"]; key?: string };

const Timeline: React.FC<{ clips: Placed[]; words: Word[]; cuts?: { x: number; w: number; at: number; label: string }[]; markers?: { x: number; at: number }[]; capsAt?: number }> = ({ clips, words, cuts = [], markers = [], capsAt = 0 }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: dur } = useVideoConfig();
  const k = spring({ frame: frame - 4, fps, config: { damping: 16, mass: 0.8 } });
  const ph = interpolate(frame, [0, dur - 1], [0, 1], clamp);
  const sec = dur / fps;
  const groups: { s: number; e: number }[] = [];
  for (let i = 0; i < words.length; i += 3) groups.push({ s: words[i].start, e: words[Math.min(words.length - 1, i + 2)].end });
  // waveform: cut segments shrink to zero and the rest closes up
  const bars = 64;
  const cutK = cuts.map((c) => interpolate(frame - c.at, [10, 26], [0, 1], { ...clamp, easing: ease }));
  return (
    <div style={{ position: "absolute", left: TL.x, top: TL.y, width: TL.w, height: TL.h, borderRadius: 30, backgroundColor: WHITE, border: `2px solid ${LINE}`, boxShadow: "0 30px 60px rgba(11,22,34,0.12)", overflow: "hidden", transform: `translateY(${(1 - k) * 60}px)`, opacity: Math.min(1, k * 1.5) }}>
      {/* ruler */}
      <div style={{ position: "absolute", left: TRACK_X, right: 24, top: 14, height: 26 }}>
        {Array.from({ length: 9 }, (_, i) => (
          <div key={i} style={{ position: "absolute", left: `${(i / 8) * 100}%`, top: 0, height: "100%", borderLeft: `2px solid ${LINE}` }}>
            <div style={{ marginLeft: 6, fontFamily: BODY, fontWeight: 700, fontSize: 16, color: GREY }}>{Math.round((i / 8) * sec)}s</div>
          </div>
        ))}
      </div>
      {[["V1", ROW.v, ROW_H.v], ["T", ROW.t, ROW_H.t], ["A1", ROW.a, ROW_H.a]].map(([l, y, h]) => (
        <div key={l as string} style={{ position: "absolute", left: 18, top: (y as number) + (h as number) / 2 - 20, width: 58, height: 40, borderRadius: 12, backgroundColor: "#EEF3F8", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BODY, fontWeight: 800, fontSize: 18, color: NAVY }}>{l}</div>
      ))}
      <div style={{ position: "absolute", left: TRACK_X, right: 24, top: ROW.v, height: ROW_H.v, borderRadius: 14, backgroundColor: "#F4F7FA" }} />
      <div style={{ position: "absolute", left: TRACK_X, right: 24, top: ROW.t, height: ROW_H.t, borderRadius: 12, backgroundColor: "#F4F7FA" }} />
      <div style={{ position: "absolute", left: TRACK_X, right: 24, top: ROW.a, height: ROW_H.a, borderRadius: 14, backgroundColor: "#F4F7FA" }} />
      {/* V1 clips */}
      {clips.map((c, i) => {
        if (frame < c.at) return null;
        const d = spring({ frame: frame - c.at, fps, config: { damping: 13, mass: 0.6 } });
        return (
          <div key={c.key ?? i} style={{ position: "absolute", left: TRACK_X + c.x * TRACK_W + 3, top: ROW.v + 4, width: Math.max(10, c.w * TRACK_W - 6), height: ROW_H.v - 8, borderRadius: 12, background: toneBg(c.tone), boxShadow: frame - c.at < 12 ? `0 0 22px ${TEAL}` : "0 4px 10px #0B16221A", transform: `translateY(${(1 - d) * -90}px)`, opacity: Math.min(1, d * 2), overflow: "hidden", display: "flex", alignItems: "center", padding: "0 14px" }}>
            <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(90deg, #FFFFFF22 0 2px, transparent 2px 46px)" }} />
            <div style={{ position: "relative", fontFamily: BODY, fontWeight: 800, fontSize: 22, color: c.tone === "gold" ? NAVY : WHITE, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.label}</div>
          </div>
        );
      })}
      {/* T: caption blocks from the real narration */}
      {frame >= capsAt && groups.map((g, i) => {
        const at = Math.round(g.s * fps);
        if (frame < at) return null;
        const x = g.s / sec;
        const w = Math.max(0.02, (g.e - g.s) / sec);
        return <div key={`t${i}`} style={{ position: "absolute", left: TRACK_X + x * TRACK_W + 2, top: ROW.t + 6, width: w * TRACK_W - 4, height: ROW_H.t - 12, borderRadius: 8, backgroundColor: frame - at < 8 ? TEAL : "#BFEFE3", border: `2px solid ${TEAL}` }} />;
      })}
      {/* A1 waveform */}
      <div style={{ position: "absolute", left: TRACK_X + 8, right: 32, top: ROW.a, height: ROW_H.a, display: "flex", alignItems: "center", gap: 3 }}>
        {Array.from({ length: bars }, (_, i) => {
          const x = i / bars;
          const ci = cuts.findIndex((c) => x >= c.x && x < c.x + c.w);
          const shrink = ci >= 0 ? 1 - cutK[ci] : 1;
          const h = ci >= 0 ? 8 : 14 + random(`wf${i}`) * 52;
          const played = x <= ph;
          return <div key={i} style={{ flex: shrink, height: h, minWidth: 0, borderRadius: 3, backgroundColor: ci >= 0 ? RED : played ? TEAL : "#C9D6E3", opacity: ci >= 0 ? shrink : 1 }} />;
        })}
      </div>
      {cuts.map((c, i) => frame >= c.at && cutK[i] < 1 && (
        <div key={`c${i}`} style={{ position: "absolute", left: TRACK_X + 8 + c.x * (TRACK_W - 16), top: ROW.a - 34, padding: "2px 10px", borderRadius: 8, backgroundColor: RED, fontFamily: BODY, fontWeight: 800, fontSize: 16, color: WHITE, opacity: 1 - cutK[i], transform: `scale(${pop(frame, c.at, fps, 8)})` }}>{c.label}</div>
      ))}
      {markers.map((m, i) => frame >= m.at && (
        <div key={`m${i}`} style={{ position: "absolute", left: TRACK_X + m.x * TRACK_W - 2, top: ROW.v - 10, width: 4, height: ROW_H.v + 20, backgroundColor: GOLD, borderRadius: 2, boxShadow: `0 0 10px ${GOLD}`, transform: `scaleY(${pop(frame, m.at, fps, 8)})` }} />
      ))}
      {/* playhead */}
      <div style={{ position: "absolute", left: TRACK_X + ph * TRACK_W - 2, top: 10, width: 4, bottom: 16, backgroundColor: NAVY, borderRadius: 2 }}>
        <div style={{ position: "absolute", left: -10, top: -2, width: 24, height: 24, backgroundColor: NAVY, transform: "rotate(45deg)", borderRadius: 4 }} />
      </div>
    </div>
  );
};

const Stamp: React.FC<{ at: number; text: string; color?: string; x: number; y: number; rot?: number; size?: number }> = ({ at, text, color = BLUE, x, y, rot = -8, size = 76 }) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const k = interpolate(frame - at, [0, 6], [2.2, 1], clamp);
  return <div style={{ position: "absolute", left: x, top: y, zIndex: 9, padding: "8px 26px", border: `6px solid ${color}`, borderRadius: 18, backgroundColor: "#FFFFFFEE", boxShadow: "0 14px 28px #0B162244", fontFamily: HEAD, fontWeight: 800, fontSize: size, color, whiteSpace: "nowrap", letterSpacing: -1, transform: `rotate(${rot}deg) scale(${k})`, opacity: interpolate(frame - at, [0, 3], [0, 1], clamp) }}>{text}</div>;
};

const Confetti: React.FC<{ at: number; y?: number }> = ({ at, y = 600 }) => {
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < 0 || f > 50) return null;
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 11, pointerEvents: "none" }}>
      {Array.from({ length: 60 }, (_, i) => {
        const a = random(`eda${i}${at}`) * Math.PI * 2;
        const v = 14 + random(`edv${i}${at}`) * 20;
        return <div key={i} style={{ position: "absolute", left: 540 + Math.cos(a) * v * f, top: y + Math.sin(a) * v * f - 10 * f + 0.9 * f * f, width: 14, height: 20, borderRadius: 3, backgroundColor: [BLUE, TEAL, GOLD, NAVY][i % 4], transform: `rotate(${f * 14 + i * 20}deg)`, opacity: interpolate(f, [36, 50], [1, 0], clamp) }} />;
      })}
    </div>
  );
};

// burned-in caption box in the lower part of the monitor
const Burn: React.FC<{ at: number; text: string; top?: number; size?: number; accent?: string }> = ({ at, text, top = CAN.h - 230, size = 60, accent = TEAL }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const k = pop(frame, at, fps, 10);
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top, display: "flex", justifyContent: "center", transform: `scale(${k})` }}>
      <div style={{ padding: "14px 30px", borderRadius: 22, backgroundColor: "#0B1622E6", boxShadow: "0 18px 40px #0008", borderLeft: `10px solid ${accent}`, fontFamily: HEAD, fontWeight: 800, fontSize: size, color: WHITE, lineHeight: 1.08, letterSpacing: -1.5, textAlign: "center" }}><EmphasisText text={text} emphasisColor={accent} /></div>
    </div>
  );
};

const lay = (items: { w?: number }[] | EdLine[]) => {
  const tot = (items as { w?: number }[]).reduce((a, b) => a + (b.w ?? 1), 0) || 1;
  let x = 0;
  return (items as { w?: number }[]).map((it) => { const w = (it.w ?? 1) / tot; const r = { x, w }; x += w; return r; });
};

const Shell: React.FC<{ p: ReturnType<typeof useEd>; tl: React.ReactNode; monitor: React.ReactNode; overlay?: React.ReactNode; exportK?: number; exportLabel?: string; dim?: number }> = ({ p, tl, monitor, overlay, exportK = 0, exportLabel, dim }) => {
  const { frame, dur, ed, src } = p;
  const exitK = interpolate(frame, [dur - 7, dur], [0, 1], { ...clamp, easing: (t) => t * t });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Backdrop />
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${-exitK * 40}px)`, opacity: 1 - exitK * 0.5, filter: exitK > 0 ? `blur(${exitK * 6}px)` : undefined }}>
        <AppBar logo={src(ed.logo)} exportK={exportK} exportLabel={exportLabel} />
        <Monitor photo={src(ed.photo?.asset)} label={ed.photo?.label} dim={dim}>{monitor}</Monitor>
        {ed.title && <TitleRow n={ed.n} total={ed.total ?? 7} title={ed.title} />}
        <Tools active={ed.tool} />
        {tl}
        {overlay}
      </div>
    </AbsoluteFill>
  );
};

// ───────────── modes ─────────────
const Hook: React.FC<SceneProps> = (props) => {
  const p = useEd(props);
  const { frame, fps, ed, cue, words } = p;
  const clips = ed.clips ?? [];
  const ats = seq(clips, cue, 8, 30);
  const L = lay(clips);
  const bigAt = cue(ed.bigCue, 20, 60);
  const payAt = cue(ed.payCue, bigAt + 10, bigAt + 70);
  const stampAt = cue(ed.stampCue, 10, 40);
  const pay = interpolate(frame, [payAt, payAt + 30], [0, ed.pay ?? 40000], { ...clamp, easing: ease });
  const yr = interpolate(frame, [cue("2027", 2, 20), cue("2027", 2, 20) + 10], [0, 1], clamp);
  return (
    <Shell p={p} exportK={interpolate(frame, [payAt, payAt + 30], [0, 1], clamp)} exportLabel={frame >= payAt + 30 ? "Ready" : "Export"}
      tl={<Timeline clips={clips.map((c, i) => ({ ...L[i], label: c.label, tone: c.tone, at: ats[i] }))} words={words} />}
      overlay={<Confetti at={payAt + 30} y={640} />}
      monitor={
        <>
          <div style={{ position: "absolute", left: 30, top: 90, width: 170, borderRadius: 18, overflow: "hidden", backgroundColor: WHITE, boxShadow: "0 16px 30px #0006", transform: `rotate(-5deg) scale(${pop(frame, 0, fps, 12)})` }}>
            <div style={{ height: 36, background: GRAD, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BODY, fontWeight: 800, fontSize: 18, color: WHITE, letterSpacing: 3 }}>NAYA SAAL</div>
            <div style={{ height: 88, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontWeight: 800, fontSize: 52, color: yr >= 0.5 ? NAVY : "#B5C2CF", transform: `scaleY(${Math.abs(Math.cos(yr * Math.PI))})` }}>{yr < 0.5 ? "2026" : "2027"}</div>
          </div>
          
          <div style={{ position: "absolute", left: 40, right: 40, top: CAN.h - 340, textAlign: "center" }}>
            <div style={{ display: "inline-block", padding: "10px 24px", borderRadius: 18, backgroundColor: "#0B1622D9", fontFamily: BODY, fontWeight: 800, fontSize: 42, color: WHITE, transform: `scale(${pop(frame, 6, fps, 12)})` }}><EmphasisText text={ed.big1 ?? ""} emphasisColor={TEAL} /></div>
          </div>
          <Burn at={bigAt} text={ed.big2 ?? ""} top={CAN.h - 262} size={62} />
          {frame >= payAt && (
            <div style={{ position: "absolute", left: 0, right: 0, top: CAN.h - 172, display: "flex", justifyContent: "center", alignItems: "center", gap: 18, transform: `scale(${pop(frame, payAt, fps, 11)})` }}>
              <div style={{ padding: "6px 12px", borderRadius: 10, backgroundColor: GOLD, fontFamily: BODY, fontWeight: 800, fontSize: 20, color: NAVY, letterSpacing: 2 }}>EXAMPLE</div>
              <div style={{ padding: "8px 26px", borderRadius: 22, background: GRAD, boxShadow: `0 16px 30px ${TEAL}55`, fontFamily: HEAD, fontWeight: 800, fontSize: 66, color: WHITE, whiteSpace: "nowrap", letterSpacing: -2 }}>{rupee(pay)}<span style={{ fontSize: 28, fontFamily: BODY, fontWeight: 700 }}> /mahina tak*</span></div>
            </div>
          )}
          {frame >= payAt + 24 && <div style={{ position: "absolute", left: 0, right: 0, top: CAN.h - 64, textAlign: "center", fontFamily: BODY, fontWeight: 600, fontSize: 19, color: "#C9D9E8" }}>*Example revenue, kharche aur tax se pehle. Income ki guarantee nahi.</div>}
        </>
      }
    />
  );
};

const List: React.FC<SceneProps> = (props) => {
  const p = useEd(props);
  const { frame, ed, cue, words } = p;
  const clips = ed.clips ?? [];
  const ats = seq(clips, cue, 24, 30);
  const L = lay(clips);
  const cur = ats.reduce((a, at, i) => (frame >= at ? i : a), -1);
  return (
    <Shell p={p}
      tl={<Timeline clips={clips.map((c, i) => ({ ...L[i], label: c.label, tone: c.tone, at: ats[i] }))} words={words} />}
      monitor={
        <>
          <div style={{ position: "absolute", left: 30, top: 90, display: "flex", flexDirection: "column", gap: 10 }}>
            {clips.map((c, i) => frame >= ats[i] && (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 16px 8px 10px", borderRadius: 999, backgroundColor: i === cur ? WHITE : "#FFFFFFCC", boxShadow: "0 8px 18px #0005", opacity: interpolate(frame - ats[i], [0, 6], [0, 1], clamp), transform: `translateX(${interpolate(frame - ats[i], [0, 10], [-40, 0], { ...clamp, easing: ease })}px)` }}>
                <div style={{ width: 34, height: 34, borderRadius: 17, background: GRAD, display: "flex", alignItems: "center", justifyContent: "center" }}><svg width="20" height="20" viewBox="0 0 30 30"><path d="M6 16 L12 22 L25 8" fill="none" stroke={WHITE} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
                <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 26, color: NAVY }}>{c.label}</div>
              </div>
            ))}
          </div>
          {cur >= 0 && <Burn key={cur} at={ats[cur]} text={(ed.lines ?? [])[cur]?.text ?? clips[cur].label} />}
        </>
      }
    />
  );
};

const Money: React.FC<SceneProps> = (props) => {
  const p = useEd(props);
  const { frame, fps, dur, ed, cue, words } = p;
  const unit = ed.unit ?? 8000;
  const unitAt = cue(ed.unitCue, 6, 30);
  const stages = ed.stages ?? [];
  const sAts = seq(stages, cue, unitAt + 20, 40);
  const costAt = Math.max((sAts[sAts.length - 1] ?? unitAt) + 20, cue(ed.costCue, (sAts[sAts.length - 1] ?? unitAt) + 6, dur - 70));
  const target = stages[stages.length - 1]?.clients ?? 5;
  let clients = 0;
  stages.forEach((s, i) => { if (frame >= sAts[i]) clients = s.clients; });
  const shown = interpolate(frame, [sAts[0] ?? 0, (sAts[0] ?? 0) + 1], [0, 1], clamp) ? clients : 0;
  const clips: Placed[] = Array.from({ length: target }, (_, i) => {
    const si = stages.findIndex((s) => s.clients > i);
    return { x: i / target, w: 1 / target, label: `Client ${i + 1}`, tone: i === target - 1 ? "teal" : "blue", at: (sAts[si] ?? 0) + (i - (si > 0 ? stages[si - 1].clients : 0)) * 5, key: `c${i}` };
  });
  const total = shown * unit;
  return (
    <Shell p={p} dim={0.45} exportK={shown / target} exportLabel={rupee(shown * unit).replace(",000", "K")}
      tl={<Timeline clips={clips} words={words} />}
      monitor={
        <>
          {frame >= unitAt && frame < (sAts[0] ?? 9999) && (
            <div style={{ position: "absolute", left: 0, right: 0, top: CAN.h - 300, display: "flex", justifyContent: "center", alignItems: "center", gap: 16, transform: `scale(${pop(frame, unitAt, fps, 11)})` }}>
              <div style={{ padding: "10px 24px", borderRadius: 999, border: `3px solid ${WHITE}`, fontFamily: HEAD, fontWeight: 800, fontSize: 40, color: WHITE }}>1 client</div>
              <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 44, color: "#C9D9E8" }}>=</div>
              <div style={{ padding: "10px 26px", borderRadius: 999, background: GRAD, fontFamily: HEAD, fontWeight: 800, fontSize: 44, color: WHITE }}>{rupee(unit)}<span style={{ fontSize: 24 }}> /mahina</span></div>
            </div>
          )}
          {frame >= (sAts[0] ?? 9999) && (
            <div style={{ position: "absolute", left: 0, right: 0, top: CAN.h - 345, textAlign: "center" }}>
              <div style={{ display: "inline-block", padding: "6px 16px", borderRadius: 999, backgroundColor: "#0B1622CC", fontFamily: BODY, fontWeight: 800, fontSize: 26, color: TEAL, letterSpacing: 4, marginBottom: 14 }}>{shown} CLIENTS · EXAMPLE</div>
              <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 104, color: WHITE, letterSpacing: -4, lineHeight: 1.05, textShadow: "0 10px 30px #0008" }}>{rupee(total)}</div>
              <div style={{ display: "flex", justifyContent: "center", gap: 14, marginTop: 6 }}>
                {stages.map((s, i) => <div key={i} style={{ padding: "8px 18px", borderRadius: 999, backgroundColor: frame >= sAts[i] ? (i === stages.length - 1 ? TEAL : BLUE) : "#FFFFFF22", fontFamily: BODY, fontWeight: 800, fontSize: 22, color: WHITE }}>{s.label} · {s.clients}</div>)}
              </div>
            </div>
          )}
          {frame >= costAt && (
            <div style={{ position: "absolute", left: 40, right: 40, top: CAN.h - 118, padding: "8px 16px", borderRadius: 22, backgroundColor: "#FFFFFFF0", transform: `scale(${pop(frame, costAt, fps, 11)})` }}>
              <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "nowrap" }}>
                <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 17, color: GREY, letterSpacing: 1, whiteSpace: "nowrap" }}>KHARCHE ISI MEIN SE:</div>
                {(ed.costs ?? []).map((c, i) => <div key={i} style={{ padding: "6px 16px", borderRadius: 999, backgroundColor: "#EEF3F8", fontFamily: BODY, fontWeight: 800, fontSize: 19, color: NAVY, whiteSpace: "nowrap", opacity: interpolate(frame - costAt, [6 + i * 6, 12 + i * 6], [0, 1], clamp) }}>− {c}</div>)}
              </div>
            </div>
          )}
        </>
      }
    />
  );
};

const Packages: React.FC<SceneProps> = (props) => {
  const p = useEd(props);
  const { frame, fps, ed, cue, words } = p;
  const packs = ed.packs ?? [];
  const ats = seq(packs, cue, 20, 50);
  const mainAt = Math.max((ats[1] ?? 40) + 8, cue(ed.mainCue, ats[1] ?? 40, (ats[1] ?? 40) + 30));
  const tot = packs.reduce((a, b) => a + b.videos, 0);
  let x = 0;
  const clips: Placed[] = packs.map((pk, i) => { const r = { x, w: pk.videos / tot, label: `${pk.name} · ${pk.videos} videos`, tone: (pk.main ? "teal" : i === 2 ? "navy" : "blue") as EdClip["tone"], at: ats[i] }; x += pk.videos / tot; return r; });
  const cw = (CAN.w - 80 - 2 * 16) / 3;
  return (
    <Shell p={p} dim={0.5}
      tl={<Timeline clips={clips} words={words} />}
      monitor={
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 96, textAlign: "center", fontFamily: BODY, fontWeight: 800, fontSize: 24, color: TEAL, letterSpacing: 4 }}>EXPORT PRESETS · EXAMPLE PRICES</div>
          {packs.map((pk, i) => {
            if (frame < ats[i]) return null;
            const isMain = pk.main && frame >= mainAt;
            const k = pop(frame, ats[i], fps, 10);
            return (
              <div key={i} style={{ position: "absolute", left: 40 + i * (cw + 16), top: 150, width: cw, height: 470, borderRadius: 28, background: isMain ? GRAD : WHITE, boxShadow: isMain ? `0 0 0 5px ${WHITE}, 0 26px 50px #0009` : "0 20px 40px #0007", padding: "26px 16px", display: "flex", flexDirection: "column", alignItems: "center", gap: 12, transform: `scale(${k * (isMain ? 1.06 : 1)}) translateY(${isMain ? -10 : 0}px)`, zIndex: isMain ? 2 : 1, overflow: "hidden" }}>
                {isMain && <div style={{ position: "absolute", top: 18, right: -50, width: 180, transform: "rotate(35deg)", backgroundColor: NAVY, textAlign: "center", fontFamily: BODY, fontWeight: 800, fontSize: 18, color: TEAL, padding: "4px 0", letterSpacing: 2 }}>BEST</div>}
                <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 24, color: isMain ? WHITE : GREY, letterSpacing: 3 }}>{pk.name.toUpperCase()}</div>
                <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 62, color: isMain ? WHITE : NAVY, letterSpacing: -2, whiteSpace: "nowrap" }}>{pk.price}</div>
                <div style={{ width: 92, height: 92, borderRadius: 46, backgroundColor: isMain ? "#FFFFFF33" : "#EEF3F8", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontWeight: 800, fontSize: 40, color: isMain ? WHITE : BLUE }}>{pk.videos}</div>
                <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 20, color: isMain ? WHITE : GREY, letterSpacing: 2 }}>VIDEOS</div>
                <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 25, color: isMain ? WHITE : INK, textAlign: "center", lineHeight: 1.2 }}>{pk.items}</div>
              </div>
            );
          })}
          <div style={{ position: "absolute", left: 0, right: 0, top: CAN.h - 70, textAlign: "center", fontFamily: BODY, fontWeight: 600, fontSize: 20, color: "#C9D9E8" }}>Example prices · apne kaam aur shehar ke hisaab se check karo</div>
        </>
      }
    />
  );
};

const Edit: React.FC<SceneProps> = (props) => {
  const p = useEd(props);
  const { frame, fps, ed, cue, words } = p;
  const c = ed.cues ?? {};
  const strongAt = cue(c.strong, 6, 30);
  const ummAt = cue(c.umm, strongAt + 20, strongAt + 60);
  const capAt = cue(c.caption, ummAt + 30, ummAt + 70);
  const visAt = cue(c.visual, capAt + 20, capAt + 60);
  const mv = interpolate(frame, [strongAt + 6, strongAt + 24], [0, 1], { ...clamp, easing: ease });
  // V1: three clips + STRONG LINE that slides from the end to the start
  const base = [{ label: "Intro", w: 0.24 }, { label: "Baat", w: 0.3 }, { label: "Outro", w: 0.22 }];
  const sw = 0.24;
  const clips: Placed[] = [
    { x: sw * mv + 0, w: 0.24, label: base[0].label, tone: "blue", at: 0, key: "a" },
    { x: 0.24 + sw * mv, w: 0.3, label: base[1].label, tone: "blue", at: 0, key: "b" },
    { x: 0.54 + sw * mv - (mv > 0.99 ? 0 : 0), w: 0.22, label: base[2].label, tone: "blue", at: 0, key: "c" },
    { x: 0.76 * (1 - mv), w: sw, label: "STRONG LINE", tone: "gold", at: 0, key: "s" },
  ];
  const cuts = [{ x: 0.18, w: 0.06, at: ummAt, label: "umm" }, { x: 0.46, w: 0.07, at: ummAt + 6, label: "pause" }, { x: 0.72, w: 0.06, at: ummAt + 12, label: "repeat" }];
  const markers = [0.18, 0.36, 0.54, 0.72, 0.9].map((x, i) => ({ x, at: visAt + i * 4 }));
  const step = frame >= visAt ? 3 : frame >= capAt ? 2 : frame >= ummAt ? 1 : 0;
  const tool = ["cut", "cut", "text", "speed"][step] as EdStep["tool"];
  const burns = ["*Strong line* pehle 3 sec", "*Umm* aur pauses kaato", "*Badi* captions", "Har *3-5 sec* naya visual"];
  const steps = ["Hook 0-3s", "Cut umm", "Captions", "Visual 3-5s"];
  return (
    <Shell p={{ ...p, ed: { ...ed, tool } }}
      tl={<Timeline clips={clips} words={words} cuts={cuts} markers={markers} capsAt={capAt} />}
      monitor={
        <>
          <div style={{ position: "absolute", left: 30, right: 30, top: 90, display: "flex", gap: 10 }}>
            {steps.map((s, i) => (
              <div key={s} style={{ flex: 1, padding: "10px 0", borderRadius: 14, textAlign: "center", background: i < step || (i === step && frame >= strongAt) ? GRAD : "#FFFFFF2A", fontFamily: BODY, fontWeight: 800, fontSize: 21, color: WHITE, transform: `scale(${i === step ? 1.06 : 1})` }}>{String(i + 1).padStart(2, "0")} · {s}</div>
            ))}
          </div>
          {frame >= strongAt && <Burn key={step} at={[strongAt, ummAt, capAt, visAt][step]} text={burns[step]} size={step === 2 ? 92 : 68} />}
        </>
      }
    />
  );
};

const Plan: React.FC<SceneProps> = (props) => {
  const p = useEd(props);
  const { frame, fps, ed, cue, words } = p;
  const lines = ed.lines ?? [];
  const ats = seq(lines, cue, 30, 40);
  const L = lay(lines);
  const cur = ats.reduce((a, at, i) => (frame >= at ? i : a), -1);
  return (
    <Shell p={p} dim={0.25}
      tl={<Timeline clips={lines.map((l, i) => ({ ...L[i], label: `${l.tag}`, tone: i === lines.length - 1 ? "teal" : "blue", at: ats[i] }))} words={words} />}
      monitor={
        cur >= 0 ? (
          <div key={cur} style={{ position: "absolute", left: 50, right: 50, top: CAN.h - 250, padding: "20px 28px", borderRadius: 28, backgroundColor: "#FFFFFFF2", boxShadow: "0 24px 50px #0008", transform: `scale(${pop(frame, ats[cur], fps, 10)})` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ padding: "8px 18px", borderRadius: 999, backgroundColor: NAVY, fontFamily: BODY, fontWeight: 800, fontSize: 26, color: TEAL, letterSpacing: 2 }}>{lines[cur].tag}</div>
              <div style={{ flex: 1, height: 10, borderRadius: 5, backgroundColor: "#EEF3F8", overflow: "hidden" }}><div style={{ height: "100%", width: `${((cur + 1) / lines.length) * 100}%`, background: GRAD }} /></div>
              <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 26, color: BLUE }}>{cur + 1}/{lines.length}</div>
            </div>
            <div style={{ marginTop: 14, fontFamily: HEAD, fontWeight: 800, fontSize: 52, color: NAVY, letterSpacing: -1.5, lineHeight: 1.08 }}><EmphasisText text={lines[cur].text} emphasisColor={BLUE} /></div>
          </div>
        ) : null
      }
    />
  );
};

const Rule: React.FC<SceneProps> = (props) => {
  const p = useEd(props);
  const { frame, fps, dur, ed, cue, words } = p;
  const stampAt = cue(ed.stampCue, 4, 20);
  const lines = ed.lines ?? [];
  const ats = seq(lines, cue, stampAt + 14, 30);
  const s2 = Math.max((ats[ats.length - 1] ?? 40) + 10, cue(ed.stamp2Cue, stampAt + 20, dur - 50));
  const clips: Placed[] = [
    { x: 0, w: 0.3, label: "Revision 1", tone: "blue", at: ats[0] ?? 20, key: "r1" },
    { x: 0.3, w: 0.3, label: "Revision 2", tone: "blue", at: (ats[0] ?? 20) + 8, key: "r2" },
    { x: 0.6, w: 0.4, label: "LIMIT · package mein", tone: "gold", at: ats[1] ?? 40, key: "l" },
  ];
  return (
    <Shell p={p} dim={0.35}
      tl={<Timeline clips={clips} words={words} />}
      overlay={<Confetti at={s2} y={900} />}
      monitor={
        <>
          {ed.stamp && <Stamp at={stampAt} text={ed.stamp} color={GOLD} x={50} y={CAN.h - 380} rot={-4} size={46} />}
          <div style={{ position: "absolute", left: 60, right: 60, top: CAN.h - 290, padding: "18px 26px", borderRadius: 28, backgroundColor: "#FFFFFFF2", boxShadow: "0 24px 50px #0008", opacity: interpolate(frame - (ats[0] ?? 30), [0, 8], [0, 1], clamp) }}>
            <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 22, color: GREY, letterSpacing: 3 }}>PACKAGE · TERMS</div>
            {lines.map((l, i) => frame >= ats[i] && (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 16, transform: `translateX(${interpolate(frame - ats[i], [0, 10], [30, 0], { ...clamp, easing: ease })}px)`, opacity: interpolate(frame - ats[i], [0, 6], [0, 1], clamp) }}>
                <div style={{ width: 44, height: 44, borderRadius: 22, background: GRAD, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><svg width="24" height="24" viewBox="0 0 30 30"><path d="M6 16 L12 22 L25 8" fill="none" stroke={WHITE} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
                <div style={{ fontFamily: i === 1 ? SERIF : BODY, fontStyle: i === 1 ? "italic" : "normal", fontWeight: 800, fontSize: i === 1 ? 50 : 40, color: i === 1 ? BLUE : NAVY, lineHeight: 1.1 }}><EmphasisText text={l.text} emphasisColor={BLUE} /></div>
              </div>
            ))}
          </div>
          {ed.stamp2 && <Stamp at={s2} text={ed.stamp2} color={BLUE} x={480} y={CAN.h - 380} rot={-4} size={42} />}
        </>
      }
    />
  );
};

export const EdScene: React.FC<SceneProps> = (props) => {
  const mode = ((props.scene as any).ed as EdStep | undefined)?.mode ?? "list";
  const M = { hook: Hook, list: List, money: Money, packages: Packages, edit: Edit, plan: Plan, rule: Rule }[mode] ?? List;
  return <M {...props} />;
};
