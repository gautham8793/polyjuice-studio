// "wm" scenes: a front-load washing machine. Top: control panel (program dial, LCD countdown wm.m0 → wm.m1
// minutes, cycle lights WASH · RINSE · SPIN · DONE lit by wm.p0 → wm.p1). Below: the round glass door with a
// spinning drum (drawn clothes with mud stains, water). At DONE the founder trick comes out. Photos are stuck
// on the glass as cards, always whole (FullImg). Modes:
//   hook   mud-splat line over the door, "YE LINE YAAD HAI?", brand pill, the DONE promise
//   same   three identical "other detergent" ad cards + SAME stamp
//   flip   "DAAG = BURA" flips to "DAAG = ACHHE", year chip
//   photo  a photo card on the door + caption chips on cue
//   poll   two options, comment bait
//   heart  a photo card + emotional lines
//   lesson door opens, points + brand asset + photo
// No emojis, no sound effects.
import { AbsoluteFill, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { FullImg } from "../../components/FullImg";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { WmStep, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const MINT = "#32CEAD";
const NAVY = "#0B1622";
const MUD = "#7A5230";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const DX = 540;
const DY = 860;
const R = 400;

const useWm = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const wm = props.scene.wm as WmStep;
  const color = wm.color ?? "#1F4FBF";
  const accent = wm.accent ?? "#FF7A00";
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const words = props.words as Word[] | undefined;
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  return { frame, fps, dur: durationInFrames, theme, wm, color, accent, src, cue };
};

const seq = (items: { cue?: string }[] | undefined, cue: (c: string | undefined, a: number, f: number) => number, first = 6, gap = 30) => {
  const ats: number[] = [];
  (items ?? []).forEach((it, i) => ats.push(Math.max(i ? ats[i - 1] + 4 : first, cue(it.cue, i ? ats[i - 1] : 0, i ? ats[i - 1] + gap : first + 4))));
  return ats;
};

const Shirt: React.FC<{ c: string; stain?: boolean; s?: number }> = ({ c, stain, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M-60 -70 L-25 -82 Q0 -66 25 -82 L60 -70 L90 -30 L62 -12 L55 -26 L55 80 L-55 80 L-55 -26 L-62 -12 L-90 -30 Z" fill={c} stroke="#00000033" strokeWidth="3" />
    {stain && (
      <g fill={MUD} opacity="0.85">
        <ellipse cx="-12" cy="20" rx="26" ry="18" />
        <circle cx="18" cy="38" r="10" />
        <circle cx="-34" cy="48" r="7" />
        <circle cx="26" cy="6" r="6" />
      </g>
    )}
  </g>
);

const Machine: React.FC<{ wm: WmStep; color: string; accent: string; open?: number; stain?: boolean; children?: React.ReactNode }> = ({ wm, color, accent, open = 0, stain = true, children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const theme = useTheme();
  const p = interpolate(frame, [0, durationInFrames], [wm.p0 ?? 0, wm.p1 ?? 0], clamp);
  const mins = interpolate(frame, [0, durationInFrames], [wm.m0 ?? 45, wm.m1 ?? 45], clamp);
  const done = p >= 0.995;
  const steps = ["WASH", "RINSE", "SPIN", "DONE"];
  const cur = done ? 3 : Math.min(2, Math.floor(p * 3));
  const speed = cur === 2 ? 9 : 3;
  const rot = (frame * speed) % 360;
  const mm = Math.floor(mins);
  const ss = Math.floor((mins - mm) * 60);
  return (
    <AbsoluteFill style={{ backgroundColor: "#DCE3EA", overflow: "hidden" }}>
      {/* tiles */}
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(#C9D2DB 2px, transparent 2px), linear-gradient(90deg, #C9D2DB 2px, transparent 2px)", backgroundSize: "120px 120px" }} />
      {/* body */}
      <div style={{ position: "absolute", left: 40, right: 40, top: 30, bottom: 340, borderRadius: 44, background: "linear-gradient(180deg, #FFFFFF, #EEF2F6)", boxShadow: "0 30px 60px #0B162240, inset 0 0 0 4px #FFFFFF" }} />
      {/* panel */}
      <div style={{ position: "absolute", left: 70, right: 70, top: 60, height: 250, borderRadius: 26, backgroundColor: "#F4F7FA", border: "3px solid #D5DDE5", display: "flex", alignItems: "center", padding: "0 30px", gap: 26 }}>
        <div style={{ position: "relative", width: 150, height: 150, borderRadius: 75, background: "radial-gradient(circle at 40% 35%, #FFFFFF, #C7D0DA)", boxShadow: "0 6px 14px #0B162233", flexShrink: 0 }}>
          <div style={{ position: "absolute", left: 71, top: 14, width: 8, height: 50, borderRadius: 4, backgroundColor: accent, transformOrigin: "4px 61px", transform: `rotate(${-120 + cur * 80}deg)` }} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, letterSpacing: 2, color, marginBottom: 10 }}>AEM WASH · FOUNDER TRICK</div>
          <div style={{ display: "flex", gap: 10 }}>
            {steps.map((s, i) => (
              <div key={s} style={{ flex: 1, textAlign: "center", padding: "10px 0", borderRadius: 10, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 28, color: i <= cur ? "#FFFFFF" : "#8A96A3", backgroundColor: i < cur ? color : i === cur ? (done ? MINT : accent) : "#E3E9EF", boxShadow: i === cur && !done && Math.floor(frame / 15) % 2 ? `0 0 16px ${accent}` : undefined }}>{s === "DONE" ? "TRICK" : s}</div>
            ))}
          </div>
        </div>
        <div style={{ width: 200, height: 110, borderRadius: 14, backgroundColor: "#0E1A22", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Courier New', monospace", fontWeight: 900, fontSize: 64, color: done ? MINT : "#7CF5D2", textShadow: "0 0 10px #32CEAD88", flexShrink: 0 }}>
          {done ? "END" : `${mm}:${String(ss).padStart(2, "0")}`}
        </div>
      </div>
      {/* door */}
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <clipPath id="drum"><circle cx={DX} cy={DY} r={R - 40} /></clipPath>
          <radialGradient id="glass" cx="40%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.35" />
            <stop offset="60%" stopColor="#FFFFFF" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#0B1622" stopOpacity="0.25" />
          </radialGradient>
        </defs>
        <circle cx={DX} cy={DY} r={R + 34} fill="#E3E9EF" stroke="#C4CDD6" strokeWidth="6" />
        <circle cx={DX} cy={DY} r={R} fill="#9AA6B2" />
        <g clipPath="url(#drum)">
          <rect x={DX - R} y={DY - R} width={2 * R} height={2 * R} fill="#2B3A48" />
          {Array.from({ length: 40 }, (_, i) => (
            <circle key={i} cx={DX - R + 30 + (i % 8) * 100} cy={DY - R + 40 + Math.floor(i / 8) * 170} r="10" fill="#22303C" />
          ))}
          <g transform={`rotate(${rot} ${DX} ${DY})`}>
            {[0, 1, 2, 3].map((i) => (
              <g key={i} transform={`rotate(${i * 90} ${DX} ${DY}) translate(${DX} ${DY - 180}) rotate(${i * 37})`}>
                <Shirt c={["#FFFFFF", "#F4D35E", "#9AD1F5", "#FFFFFF"][i]} stain={stain && i % 2 === 0} s={1.1} />
              </g>
            ))}
          </g>
          {/* water */}
          <path d={`M ${DX - R} ${DY + 120 + Math.sin(frame / 8) * 14} ${Array.from({ length: 17 }, (_, i) => `Q ${DX - R + i * 50 + 25} ${DY + 100 + Math.sin(frame / 6 + i) * 22} ${DX - R + (i + 1) * 50} ${DY + 120 + Math.sin(frame / 8 + i * 0.7) * 14}`).join(" ")} L ${DX + R} ${DY + R} L ${DX - R} ${DY + R} Z`} fill="#5BB6F0" opacity="0.55" />
          {Array.from({ length: 16 }, (_, i) => {
            const y = DY + R - ((frame * (1 + random(`by${i}`)) * 3 + random(`bo${i}`) * 600) % 600);
            return <circle key={i} cx={DX - 300 + random(`bx${i}`) * 600} cy={y} r={4 + random(`br${i}`) * 10} fill="none" stroke="#FFFFFFAA" strokeWidth="3" />;
          })}
        </g>
        <circle cx={DX} cy={DY} r={R - 40} fill="url(#glass)" />
        <circle cx={DX} cy={DY} r={R - 40} fill="none" stroke="#FFFFFF" strokeWidth="10" opacity="0.6" />
        <path d={`M ${DX - 250} ${DY - 230} A ${R - 70} ${R - 70} 0 0 1 ${DX + 60} ${DY - 330}`} stroke="#FFFFFF" strokeWidth="18" strokeLinecap="round" fill="none" opacity="0.35" />
        <rect x={DX + R + 6} y={DY - 70} width="26" height="140" rx="13" fill="#B9C3CD" />
      </svg>
      {open > 0 && <div style={{ position: "absolute", left: 40, right: 40, top: 330, height: 1220, borderRadius: 36, backgroundColor: "#F4F7FA", opacity: open * 0.94 }} />}
      {children}
      {/* caption strip */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1580, bottom: 0, background: `linear-gradient(180deg, ${NAVY}, #05080B)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 14, display: "flex" }}>
        <div style={{ flex: 1, backgroundColor: color }} />
        <div style={{ flex: 1, backgroundColor: accent }} />
        <div style={{ flex: 1, background: `linear-gradient(90deg, #1A88D9, ${MINT})` }} />
      </div>
      <div style={{ display: "none" }}>{fps}</div>
    </AbsoluteFill>
  );
};

const Card: React.FC<{ src: string; at: number; x: number; y: number; w: number; h: number; tilt?: number }> = ({ src, at, x, y, w, h, tilt = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, border: "10px solid #FFFFFF", borderRadius: 14, boxShadow: "0 24px 50px #0B162266", overflow: "hidden", backgroundColor: "#FFFFFF", transform: `rotate(${tilt}deg) scale(${pop(frame, at, fps, 11)})` }}>
      <FullImg src={src} from={at} />
    </div>
  );
};

const Chip: React.FC<{ text: string; at: number; x: number; y: number; w?: number; bg: string; fg?: string; size?: number; tilt?: number; center?: boolean }> = ({ text, at, x, y, w, bg, fg = "#FFFFFF", size = 52, tilt = 0, center }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  const body = (
    <div style={{ padding: "14px 28px", borderRadius: 16, backgroundColor: bg, boxShadow: "0 12px 26px #0B162244", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1.05, color: fg, textTransform: "uppercase", transform: `rotate(${tilt}deg) scale(${pop(frame, at, fps, 10)})`, textAlign: "center", width: w }}>
      <EmphasisText text={text} emphasisColor={fg === "#FFFFFF" ? "#FFE08A" : "#D0021B"} />
    </div>
  );
  return center ? <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center" }}>{body}</div> : <div style={{ position: "absolute", left: x, top: y }}>{body}</div>;
};

const Splat: React.FC<{ text: string; at: number; y: number }> = ({ text, at, y }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  const q = pop(frame, at, fps, 8);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", transform: `scale(${interpolate(q, [0, 1], [1.8, 1])})`, opacity: Math.min(1, q * 2) }}>
      <div style={{ position: "relative", padding: "30px 50px" }}>
        <svg width="940" height="250" viewBox="0 0 900 260" preserveAspectRatio="none" style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)" }}>
          <path d="M70 120 Q60 40 180 50 Q260 0 360 40 Q470 -5 560 40 Q680 10 760 60 Q870 70 840 140 Q890 210 780 220 Q690 265 560 225 Q450 262 340 228 Q210 262 130 215 Q20 200 70 120 Z" fill={MUD} />
          {[[40, 40, 18], [870, 200, 22], [820, 30, 12], [30, 230, 14], [460, 250, 10]].map(([x, yy, r], i) => <circle key={i} cx={x} cy={yy} r={r} fill={MUD} />)}
        </svg>
        <div style={{ position: "relative", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 96, color: "#FFFFFF", whiteSpace: "nowrap", textShadow: "0 6px 0 #00000033" }}>
          <EmphasisText text={text} emphasisColor="#FFE08A" />
        </div>
      </div>
    </div>
  );
};

// ── modes ──
const Hook: React.FC<SceneProps> = (props) => {
  const { cue, wm, color, accent, dur } = useWm(props);
  const yaadAt = cue("ye", 14, 50);
  const brandAt = cue(wm.cue ?? "brand", yaadAt + 10, yaadAt + 60);
  const promAt = cue(wm.endCue ?? "trick", yaadAt + 6, dur - 40);
  return (
    <Machine wm={wm} color={color} accent={accent}>
      <Splat text={wm.line ?? ""} at={2} y={420} />
      <Chip text="Ye line yaad hai?" at={yaadAt} x={0} y={980} bg={NAVY} size={56} center />
      <Chip text="Trick: cycle *DONE* pe" at={promAt} x={0} y={1110} bg={MINT} fg={NAVY} size={44} center />
      <Chip text={wm.brand ?? ""} at={brandAt} x={0} y={1250} bg={color} size={66} tilt={-2} center />
    </Machine>
  );
};

const Same: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, wm, color, accent, cue } = useWm(props);
  const cards = wm.cards ?? [];
  const ats = seq(cards, cue, 4, 14);
  const stampAt = cue(wm.stampCue, (ats[ats.length - 1] ?? 20) + 6, 90);
  return (
    <Machine wm={wm} color={color} accent={accent}>
      <div style={{ position: "absolute", left: 70, top: 470, width: 940, display: "flex", gap: 20, justifyContent: "center" }}>
        {cards.map((c, i) => frame >= ats[i] ? (
          <div key={i} style={{ width: 290, padding: "24px 16px", borderRadius: 18, backgroundColor: "#FFFFFF", boxShadow: "0 18px 40px #0B162255", textAlign: "center", transform: `rotate(${(i - 1) * 3}deg) scale(${pop(frame, ats[i], fps, 10)})` }}>
            <svg width="200" height="200" viewBox="-100 -100 200 200"><Shirt c="#FFFFFF" s={0.95} /><path d="M-70 -80 L-50 -100 M70 -80 L50 -100 M0 -95 V-120" stroke="#FFD34D" strokeWidth="8" strokeLinecap="round" /></svg>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 34, color: NAVY, lineHeight: 1.05 }}>{c.text}</div>
            <div style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 24, color: "#7A8794", marginTop: 6 }}>BRAND {String.fromCharCode(88 + i)}</div>
          </div>
        ) : <div key={i} style={{ width: 290 }} />)}
      </div>
      {frame >= stampAt && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1080, display: "flex", justifyContent: "center" }}>
          <div style={{ padding: "14px 40px", border: `10px solid #D0021B`, color: "#D0021B", backgroundColor: "#FFFFFFEE", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 84, transform: `rotate(-6deg) scale(${interpolate(pop(frame, stampAt, fps, 8), [0, 1], [2, 1])})` }}>{wm.stamp}</div>
        </div>
      )}
    </Machine>
  );
};

const Flip: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, wm, color, accent, cue } = useWm(props);
  const flipAt = cue(wm.cue, 10, 40);
  const k = interpolate(frame, [flipAt, flipAt + 14], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  const after = k >= 0.5;
  const rx = after ? (1 - k) * 180 : k * 180;
  const ruleAt = cue(wm.endCue, flipAt + 10, flipAt + 50);
  return (
    <Machine wm={wm} color={color} accent={accent} stain={!after}>
      <Chip text={wm.year ?? ""} at={2} x={0} y={380} bg={accent} size={70} center />
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", perspective: 1400 }}>
        <div style={{ padding: "30px 50px", borderRadius: 26, backgroundColor: after ? color : "#FFFFFF", border: `8px solid ${after ? accent : "#D0021B"}`, boxShadow: "0 24px 50px #0B162266", transform: `rotateX(${rx}deg) scale(${pop(frame, 4, fps, 10)})`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 110, color: after ? "#FFFFFF" : "#D0021B", whiteSpace: "nowrap" }}>
          {after ? <>DAAG = <span style={{ color: "#FFE08A" }}>ACHHE</span></> : "DAAG = BURA"}
        </div>
      </div>
      <Chip text={wm.note ?? ""} at={ruleAt} x={0} y={1120} bg={NAVY} size={46} center />
    </Machine>
  );
};

const Photo: React.FC<SceneProps> = (props) => {
  const { wm, color, accent, src, cue } = useWm(props);
  const tags = wm.tags ?? [];
  const ats = seq(tags, cue, 10, 30);
  return (
    <Machine wm={wm} color={color} accent={accent}>
      <Card src={src(wm.photo)!} at={2} x={110} y={420} w={860} h={600} tilt={-1.5} />
      {tags.map((t, i) => <Chip key={i} text={t.text} at={ats[i]} x={i % 2 ? 380 : 90} y={1080 + i * 130} bg={i % 2 ? accent : color} size={52} tilt={i % 2 ? 2 : -2} />)}
    </Machine>
  );
};

const Poll: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, wm, color, accent, cue } = useWm(props);
  const opts = wm.options ?? [];
  const ats = opts.map((o, i) => cue(o.cue, 10, 30 + i * 20));
  const cAt = cue(wm.endCue, (ats[ats.length - 1] ?? 30) + 6, 100);
  return (
    <Machine wm={wm} color={color} accent={accent}>
      <Chip text={wm.question ?? ""} at={2} x={0} y={400} bg={NAVY} size={70} center />
      {opts.map((o, i) => frame >= ats[i] ? (
        <div key={i} style={{ position: "absolute", left: 130, top: 650 + i * 230, width: 820, padding: "24px 30px", borderRadius: 22, backgroundColor: i ? accent : color, display: "flex", alignItems: "center", gap: 24, boxShadow: "0 18px 36px #0B162255", transform: `scale(${pop(frame, ats[i], fps, 10)})` }}>
          <div style={{ width: 90, height: 90, borderRadius: 45, backgroundColor: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, color: i ? accent : color }}>{String.fromCharCode(65 + i)}</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 62, color: "#FFFFFF", textTransform: "uppercase" }}>{o.text}</div>
        </div>
      ) : null)}
      {frame >= cAt && <Chip text="Comment: A ya B?" at={cAt} x={0} y={1200} bg={MINT} fg={NAVY} size={56} center />}
    </Machine>
  );
};

const Heart: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, wm, color, accent, src, cue } = useWm(props);
  const lines = wm.lines ?? [];
  const ats = seq(lines, cue, 6, 30);
  return (
    <Machine wm={wm} color={color} accent={accent}>
      <Card src={src(wm.photo)!} at={1} x={150} y={400} w={780} h={540} tilt={1.5} />
      <div style={{ position: "absolute", left: 80, top: 1000, width: 920, display: "flex", flexDirection: "column", gap: 12 }}>
        {lines.map((l, i) => {
          if (frame < ats[i]) return null;
          const q = pop(frame, ats[i], fps, 14);
          const last = i === lines.length - 1;
          return (
            <div key={i} style={{ alignSelf: "center", padding: "10px 26px", borderRadius: 14, backgroundColor: last ? color : "#FFFFFFEE", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: last ? 80 : 58, color: last ? "#FFFFFF" : NAVY, textTransform: "uppercase", opacity: Math.min(1, q * 2), transform: `translateY(${(1 - q) * 30}px)`, boxShadow: "0 10px 24px #0B162233" }}>
              <EmphasisText text={l.text} emphasisColor={last ? "#FFE08A" : accent} />
            </div>
          );
        })}
      </div>
    </Machine>
  );
};

const Lesson: React.FC<SceneProps> = (props) => {
  const { frame, fps, dur, theme, wm, color, accent, src, cue } = useWm(props);
  const pts = wm.points ?? [];
  const ats = seq(pts, cue, 14, 30);
  const assetAt = cue(wm.assetCue, ats[ats.length - 1] ?? 20, dur - 40);
  const open = interpolate(frame, [0, 14], [0, 1], clamp);
  return (
    <Machine wm={wm} color={color} accent={accent} open={open} stain={false}>
      <div style={{ position: "absolute", left: 80, top: 350, width: 920, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 92, lineHeight: 1, color: NAVY, transform: `scale(${interpolate(pop(frame, 4, fps, 9), [0, 1], [1.3, 1])})`, transformOrigin: "left" }}>
        CYCLE DONE. <span style={{ color: accent }}>TRICK!</span>
      </div>
      <div style={{ position: "absolute", left: 80, top: 490, width: 560, display: "flex", flexDirection: "column", gap: 22 }}>
        {pts.map((p, i) => {
          const q = pop(frame, ats[i], fps, 12);
          return (
            <div key={i} style={{ padding: "18px 22px", borderRadius: 16, backgroundColor: "#FFFFFF", borderLeft: `12px solid ${i % 2 ? accent : color}`, boxShadow: "0 10px 22px #0B162222", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 46, lineHeight: 1.05, color: NAVY, textTransform: "uppercase", opacity: Math.min(1, q * 2), transform: `translateX(${(1 - q) * -200}px)` }}>
              <EmphasisText text={p.text} emphasisColor={accent} />
            </div>
          );
        })}
      </div>
      {src(wm.photo) && <Card src={src(wm.photo)!} at={cue(wm.cue, 10, 40)} x={680} y={500} w={320} h={420} tilt={3} />}
      {wm.photoNote && frame >= cue(wm.cue, 10, 40) && <div style={{ position: "absolute", left: 680, top: 950, width: 320, textAlign: "center", fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 26, color: NAVY }}>{wm.photoNote}</div>}
      {wm.assetName && (
        <div style={{ position: "absolute", left: 80, top: 1080, width: 920, padding: "24px 30px", borderRadius: 22, backgroundColor: color, border: `6px solid ${accent}`, transform: `scale(${pop(frame, assetAt, fps, 10)})` }}>
          <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 28, letterSpacing: 4, color: "#FFE08A" }}>BRAND ASSET: {(wm.assetType ?? "").toUpperCase()}</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 70, color: "#FFFFFF", textTransform: "uppercase" }}>{wm.assetName}</div>
        </div>
      )}
    </Machine>
  );
};

export const WasherScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.wm?.mode ?? "hook";
  const M = { hook: Hook, same: Same, flip: Flip, photo: Photo, poll: Poll, tag: Poll, heart: Heart, lesson: Lesson }[mode];
  return <M {...props} />;
};
