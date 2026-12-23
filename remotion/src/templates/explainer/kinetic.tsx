// "kt" scenes: a light, fast-cut kinetic format for the brand-story series (a different look from the dark
// "bs" motion-graphic kit, so consecutive reels don't feel the same). Built for watching to the end:
//   - a top "FOUNDER TRICK" loop bar that fills across the reel and unlocks in the lesson scene (open loop)
//   - hard cuts between photos on cue words, with a 2-frame flash and punch-in zoom
//   - a mid-reel quiz with a 3-2-1 countdown (re-hook + comment bait)
// Modes:
//   hook    the ad line slams in word by word on alternating colour cuts, then "ye line yaad hai?" + loop card
//   cuts    photo montage (shots cut on cue words) over a cream panel of kinetic words
//   quiz    question + two option cards, countdown ring, answer revealed on its cue
//   split   PEHLE / AB split screen, the divider wipes on its cue
//   lesson  the lock opens: the founder trick + the brand asset, steps ticked on cues
// No emojis, no sound effects.
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { KtStep, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const NAVY = "#0B1622";
const MINT = "#32CEAD";
const BLUE = "#1A88D9";
const CREAM = "#FFF6EC";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const useKt = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const kt = props.scene.kt as KtStep;
  const color = kt.color ?? theme.accent;
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const words = props.words as Word[] | undefined;
  const cue = (c: string | undefined, after: number, fallback: number) => cueAfter(c, words, fps, after, fallback);
  return { frame, fps, dur: durationInFrames, theme, kt, color, src, cue, words };
};

// ── shared pieces ──
const Lock: React.FC<{ open: number; size?: number; color?: string }> = ({ open, size = 40, color = NAVY }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <path d={`M12 18 V12 a8 8 0 0 1 16 0 V${18 - open * 8}`} fill="none" stroke={color} strokeWidth="4.5" strokeLinecap="round" transform={`translate(${open * 6} ${-open * 4})`} />
    <rect x="7" y="18" width="26" height="19" rx="4" fill={color} />
    <circle cx="20" cy="27" r="3" fill="#FFFFFF" />
  </svg>
);

// Top loop bar: "FOUNDER TRICK: END MEIN" filling from p0 to p1 across the scene; unlocked in the lesson.
const LoopBar: React.FC<{ kt: KtStep; frame: number; dur: number; unlocked?: number }> = ({ kt, frame, dur, unlocked = 0 }) => {
  const theme = useTheme();
  const p = interpolate(frame, [0, dur], [kt.p0 ?? 0, kt.p1 ?? 1], clamp);
  return (
    <div style={{ position: "absolute", top: 70, left: 70, right: 70, height: 74, borderRadius: 37, backgroundColor: "#FFFFFF", boxShadow: "0 10px 30px #0B162233", overflow: "hidden", border: `4px solid ${NAVY}` }}>
      <div style={{ position: "absolute", inset: 0, width: `${p * 100}%`, background: `linear-gradient(90deg, ${BLUE}, ${MINT})` }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 14, paddingLeft: 22, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32, letterSpacing: 2, color: NAVY }}>
        <Lock open={unlocked} size={40} />
        {unlocked > 0.5 ? "FOUNDER TRICK: UNLOCKED" : "FOUNDER TRICK: END MEIN"}
      </div>
    </div>
  );
};

// Thin strip along the bottom: brand colour | AEM blue → mint.
const Strip: React.FC<{ color: string }> = ({ color }) => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 14, display: "flex" }}>
    <div style={{ flex: 1, backgroundColor: color }} />
    <div style={{ flex: 1, background: `linear-gradient(90deg, ${BLUE}, ${MINT})` }} />
  </div>
);

const Flash: React.FC<{ at: number[] }> = ({ at }) => {
  const frame = useCurrentFrame();
  const o = Math.max(0, ...at.map((a) => interpolate(frame, [a, a + 1, a + 4], [0, 0.85, 0], clamp)));
  return o > 0 ? <AbsoluteFill style={{ backgroundColor: "#FFFFFF", opacity: o }} /> : null;
};

const Pill: React.FC<{ text: string; bg: string; fg?: string; x: number; y: number; at: number; rot?: number; size?: number }> = ({ text, bg, fg = "#FFFFFF", x, y, at, rot = -4, size = 40 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  const q = spring({ frame: frame - at, fps, config: { damping: 9, mass: 0.5 } });
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${interpolate(q, [0, 1], [1.8, 1])})`, opacity: Math.min(1, q * 3), padding: "12px 28px", borderRadius: 14, backgroundColor: bg, color: fg, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, whiteSpace: "nowrap", boxShadow: "0 12px 28px #0B162244" }}>
      {text}
    </div>
  );
};

// ── hook ──
const Hook: React.FC<SceneProps> = (props) => {
  const { frame, fps, dur, theme, kt, color, src, cue, words } = useKt(props);
  const lineWords = (kt.line ?? "").split(" ");
  // each word of the line lands on the matching spoken word
  const ats = lineWords.map((_, i) => (words?.[i] ? Math.max(0, Math.round(words[i].start * fps) - 2) : i * 8));
  const lineEnd = cue(kt.cue ?? "ye", ats[ats.length - 1] + 4, ats[ats.length - 1] + 14);
  const cur = ats.filter((a) => frame >= a).length - 1;
  const settled = frame >= lineEnd;
  const loopAt = cue(kt.loopCue ?? "end", lineEnd, lineEnd + 60);
  const loop = pop(frame, loopAt, fps, 10);
  const logo = props.scene.logo;
  if (!settled) {
    const a = ats[Math.max(0, cur)];
    const q = spring({ frame: frame - a, fps, config: { damping: 10, mass: 0.5 } });
    const bg = cur % 2 === 0 ? color : CREAM;
    return (
      <AbsoluteFill style={{ backgroundColor: bg, overflow: "hidden" }}>
        {cur >= 0 && (
          <div style={{ position: "absolute", top: 640, left: 40, right: 40, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 230, lineHeight: 1, color: cur % 2 === 0 ? "#FFFFFF" : color, textTransform: "uppercase", transform: `scale(${interpolate(q, [0, 1], [1.7, 1])}) rotate(${cur % 2 ? 3 : -3}deg)` }}>
            {lineWords[cur].replace(/[!?.]/g, "")}
          </div>
        )}
        <Flash at={ats} />
        <Strip color={color} />
      </AbsoluteFill>
    );
  }
  const t = frame - lineEnd;
  const card = pop(frame, lineEnd, fps, 12);
  return (
    <AbsoluteFill style={{ backgroundColor: CREAM, overflow: "hidden" }}>
      {/* photo panel */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1000, overflow: "hidden" }}>
        {src(props.scene.visual?.asset) && <Img src={src(props.scene.visual?.asset)!} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${interpolate(t, [0, dur], [1.2, 1.05], clamp)})` }} />}
        <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NAVY}66 0%, transparent 40%, ${CREAM} 100%)` }} />
      </div>
      {logo && (
        <div style={{ position: "absolute", top: 200, left: "50%", transform: `translateX(-50%) scale(${pop(frame, lineEnd + 4, fps, 10)})`, backgroundColor: "#FFFFFF", borderRadius: 24, padding: "14px 30px", boxShadow: "0 12px 30px #0B162255" }}>
          <Img src={src(logo.asset)!} style={{ height: 110, display: "block" }} />
        </div>
      )}
      <div style={{ position: "absolute", top: 860, left: 60, right: 60, padding: "36px 40px", borderRadius: 34, backgroundColor: color, color: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 88, lineHeight: 1.02, textAlign: "center", textTransform: "uppercase", transform: `rotate(-2deg) scale(${card})`, boxShadow: "0 18px 40px #0B162255" }}>
        “{kt.line}”
      </div>
      <Pill text="YE LINE YAAD HAI?" bg={NAVY} x={540} y={1215} at={lineEnd + 3} rot={3} size={46} />
      {/* open loop card */}
      <div style={{ position: "absolute", top: 1300, left: 120, right: 120, display: "flex", alignItems: "center", gap: 20, padding: "22px 30px", borderRadius: 24, backgroundColor: "#FFFFFF", border: `5px solid ${NAVY}`, transform: `translateY(${(1 - loop) * 200}px)`, opacity: Math.min(1, loop * 2) }}>
        <Lock open={0} size={64} />
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 44, color: NAVY, lineHeight: 1.05 }}>
          END MEIN: <span style={{ color: BLUE }}>1 FOUNDER TRICK</span>
        </div>
      </div>
      <LoopBar kt={kt} frame={frame} dur={dur} />
      <Strip color={color} />
    </AbsoluteFill>
  );
};

// ── cuts ──
const Cuts: React.FC<SceneProps> = (props) => {
  const { frame, fps, dur, theme, kt, color, src, cue } = useKt(props);
  const shots = kt.shots ?? [{ asset: props.scene.visual?.asset ?? "" }];
  const shotAts: number[] = [];
  shots.forEach((s, i) => shotAts.push(i === 0 ? 0 : cue(s.cue, shotAts[i - 1] + 6, shotAts[i - 1] + 45)));
  const cur = Math.max(0, shotAts.filter((a) => frame >= a).length - 1);
  const t = frame - shotAts[cur];
  const words = kt.words ?? [];
  const wAts: number[] = [];
  words.forEach((w, i) => wAts.push(cue(w.cue, i === 0 ? 0 : wAts[i - 1] + 4, (i === 0 ? 4 : wAts[i - 1]) + 30)));
  const shown = words.map((w, i) => ({ ...w, at: wAts[i] })).filter((w) => frame >= w.at).slice(-3);
  const shot = shots[cur];
  return (
    <AbsoluteFill style={{ backgroundColor: CREAM, overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1180, overflow: "hidden" }}>
        {src(shot.asset) && <Img src={src(shot.asset)!} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: shot.pos ?? "50% 50%", transform: `scale(${interpolate(t, [0, 6, 90], [1.25, 1.1, 1.03], clamp)})`, filter: shot.mono ? "grayscale(1) contrast(1.1)" : undefined }} />}
        <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NAVY}55 0%, transparent 30%, transparent 70%, ${CREAM} 100%)` }} />
        {shot.label && <Pill key={cur} text={shot.label} bg={color} x={250} y={260} at={shotAts[cur] + 2} rot={-6} size={64} />}
      </div>
      {/* kinetic words: newest at the bottom, solid colour block */}
      <div style={{ position: "absolute", top: 1120, left: 60, right: 60, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 14 }}>
        {shown.map((w, i) => {
          const q = spring({ frame: frame - w.at, fps, config: { damping: 11, mass: 0.5 } });
          const last = i === shown.length - 1;
          return (
            <div key={w.text} style={{ padding: "8px 22px", borderRadius: 12, backgroundColor: last ? color : "transparent", color: last ? "#FFFFFF" : NAVY, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: last ? 92 : 60, lineHeight: 1.02, textTransform: "uppercase", transform: `translateX(${(1 - q) * -500}px) rotate(${last ? -2 : 0}deg)`, opacity: last ? 1 : 0.55 }}>
              {w.text}
            </div>
          );
        })}
      </div>
      <Flash at={shotAts.slice(1)} />
      <LoopBar kt={kt} frame={frame} dur={dur} />
      <Strip color={color} />
    </AbsoluteFill>
  );
};

// ── quiz ──
const Quiz: React.FC<SceneProps> = (props) => {
  const { frame, fps, dur, theme, kt, color, cue } = useKt(props);
  const opts = kt.options ?? ["A", "B"];
  const optAts: number[] = [];
  opts.forEach((_, i) => optAts.push(cue(kt.optionCues?.[i], i === 0 ? 10 : optAts[i - 1] + 4, i === 0 ? 30 : optAts[i - 1] + 30)));
  const ans = cue(kt.answerCue ?? "jawab", optAts[optAts.length - 1] + 10, dur - 45);
  const cdStart = optAts[optAts.length - 1] + 12;
  const cdLen = Math.max(1, ans - cdStart);
  const n = Math.ceil(interpolate(frame, [cdStart, ans], [3, 0], clamp));
  return (
    <AbsoluteFill style={{ backgroundColor: CREAM, overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundImage: `radial-gradient(${color}22 3px, transparent 3px)`, backgroundSize: "44px 44px" }} />
      <Pill text="GUESS KARO" bg={NAVY} x={540} y={300} at={2} rot={-3} size={54} />
      <div style={{ position: "absolute", top: 400, left: 70, right: 70, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 100, lineHeight: 1.02, color: NAVY, textTransform: "uppercase" }}>
        <EmphasisText text={kt.question ?? ""} emphasisColor={color} />
      </div>
      <div style={{ position: "absolute", top: 760, left: 70, right: 70, display: "flex", flexDirection: "column", gap: 34 }}>
        {opts.map((o, i) => {
          const q = pop(frame, optAts[i], fps, 11);
          const right = i === (kt.answer ?? 1);
          const done = frame >= ans;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 30, padding: "30px 36px", borderRadius: 30, backgroundColor: done && right ? color : "#FFFFFF", border: `6px solid ${done && right ? color : NAVY}`, transform: `translateX(${(1 - q) * (i ? 900 : -900)}px) scale(${done && right ? 1 + 0.06 * pop(frame, ans, fps, 8) : 1})`, opacity: done && !right ? 0.35 : 1, boxShadow: "0 14px 30px #0B162222" }}>
              <div style={{ width: 110, height: 110, minWidth: 110, borderRadius: 55, backgroundColor: done && right ? "#FFFFFF" : NAVY, color: done && right ? color : "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 64 }}>
                {done && right ? "✓" : String.fromCharCode(65 + i)}
              </div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 72, color: done && right ? "#FFFFFF" : NAVY, textDecoration: done && !right ? "line-through" : "none" }}>{o}</div>
            </div>
          );
        })}
      </div>
      {/* countdown ring */}
      {frame >= cdStart && frame < ans + 4 && (
        <div style={{ position: "absolute", top: 1240, left: 440, width: 200, height: 200 }}>
          <svg width="200" height="200" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r="86" fill="#FFFFFF" stroke="#0B162222" strokeWidth="14" />
            <circle cx="100" cy="100" r="86" fill="none" stroke={BLUE} strokeWidth="14" strokeLinecap="round" strokeDasharray={540} strokeDashoffset={540 * interpolate(frame, [cdStart, cdStart + cdLen], [0, 1], clamp)} transform="rotate(-90 100 100)" />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 96, color: NAVY }}>{Math.max(1, n)}</div>
        </div>
      )}
      <Pill text="COMMENT: A YA B?" bg={MINT} fg={NAVY} x={540} y={1340} at={ans + 8} rot={2} size={50} />
      <LoopBar kt={kt} frame={frame} dur={dur} />
      <Strip color={color} />
    </AbsoluteFill>
  );
};

// ── split ──
const Split: React.FC<SceneProps> = (props) => {
  const { frame, fps, dur, theme, kt, color, src, cue } = useKt(props);
  const at = cue(kt.splitCue ?? "ab", 20, Math.round(dur / 2));
  const wipe = interpolate(frame, [at, at + 14], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  const half = (side: KtStep["before"], top: number, on: number, mono: boolean, tag: string, tagBg: string) => (
    <div style={{ position: "absolute", top, left: 0, right: 0, height: 760, overflow: "hidden", opacity: on }}>
      {src(side?.asset) && <Img src={src(side?.asset)!} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: side?.pos ?? "50% 50%", filter: mono ? "grayscale(1) brightness(0.9)" : "saturate(1.15)", transform: `scale(${interpolate(frame, [0, dur], [1.05, 1.15])})` }} />}
      <div style={{ position: "absolute", left: 50, top: 150, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 10 }}>
        <div style={{ padding: "10px 26px", borderRadius: 12, backgroundColor: tagBg, color: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 54, letterSpacing: 3 }}>{tag}</div>
        <div style={{ padding: "8px 22px", borderRadius: 12, backgroundColor: "#FFFFFF", color: NAVY, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 60, textTransform: "uppercase" }}>{side?.label}</div>
      </div>
    </div>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: NAVY, overflow: "hidden" }}>
      {half(kt.before, 170, Math.min(1, pop(frame, 2, fps, 12) * 2), true, "PEHLE", NAVY)}
      <div style={{ position: "absolute", top: 930, left: 0, right: 0, height: 760, overflow: "hidden", clipPath: `inset(0 ${100 - wipe * 100}% 0 0)` }}>
        {half(kt.after, 0, 1, false, "AB", color)}
      </div>
      <div style={{ position: "absolute", top: 905, left: 0, width: `${wipe * 100}%`, height: 26, background: `linear-gradient(90deg, ${BLUE}, ${MINT})` }} />
      {wipe > 0.9 && <Pill text={kt.title ?? "SAME PRODUCT, NAYI AUDIENCE"} bg={color} x={540} y={918} at={at + 14} rot={-2} size={48} />}
      <LoopBar kt={kt} frame={frame} dur={dur} />
      <Strip color={color} />
    </AbsoluteFill>
  );
};

// ── lesson ──
const Lesson: React.FC<SceneProps> = (props) => {
  const { frame, fps, dur, theme, kt, color, cue } = useKt(props);
  const lockAt = cue(kt.cue ?? "trick", 2, 20);
  const open = interpolate(frame, [lockAt, lockAt + 10], [0, 1], clamp);
  const burst = pop(frame, lockAt + 6, fps, 9);
  const pts = kt.points ?? [];
  const ats: number[] = [];
  pts.forEach((p, i) => ats.push(cue(p.cue, i === 0 ? lockAt + 10 : ats[i - 1] + 8, (i === 0 ? lockAt + 30 : ats[i - 1] + 40))));
  const assetAt = cue(kt.assetCue, ats[ats.length - 1] ?? lockAt, dur - 50);
  return (
    <AbsoluteFill style={{ backgroundColor: color, overflow: "hidden" }}>
      {/* rays */}
      <AbsoluteFill style={{ background: `repeating-conic-gradient(from ${frame * 0.4}deg at 50% 33%, #FFFFFF14 0deg 10deg, transparent 10deg 20deg)`, opacity: burst }} />
      <div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ width: 230, height: 230, borderRadius: 115, backgroundColor: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + 0.15 * Math.sin(Math.min(1, open) * Math.PI)})`, boxShadow: `0 0 ${60 * burst}px ${MINT}` }}>
          <Lock open={open} size={150} color={NAVY} />
        </div>
      </div>
      <div style={{ position: "absolute", top: 580, left: 60, right: 60, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 120, lineHeight: 1, color: "#FFFFFF", textTransform: "uppercase", transform: `scale(${burst})` }}>
        <EmphasisText text={kt.title ?? "Founder *trick*"} emphasisColor={MINT} />
      </div>
      <div style={{ position: "absolute", top: 760, left: 70, right: 70, display: "flex", flexDirection: "column", gap: 22 }}>
        {pts.map((p, i) => {
          const q = pop(frame, ats[i], fps, 11);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 24, padding: "22px 28px", borderRadius: 22, backgroundColor: "#FFFFFF", transform: `translateY(${(1 - q) * 80}px)`, opacity: Math.min(1, q * 2) }}>
              <div style={{ width: 70, height: 70, minWidth: 70, borderRadius: 35, backgroundColor: color, color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40 }}>{i + 1}</div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 52, lineHeight: 1.05, color: NAVY }}>{p.text}</div>
            </div>
          );
        })}
      </div>
      {kt.assetName && (
        <div style={{ position: "absolute", top: 1260, left: 110, right: 110, padding: "20px 30px", borderRadius: 24, border: `5px dashed ${MINT}`, textAlign: "center", transform: `scale(${pop(frame, assetAt, fps, 10)})` }}>
          <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 30, letterSpacing: 5, color: MINT }}>BRAND ASSET: {(kt.assetType ?? "").toUpperCase()}</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 62, color: "#FFFFFF" }}>“{kt.assetName}”</div>
        </div>
      )}
      <LoopBar kt={kt} frame={frame} dur={dur} unlocked={open} />
      <Strip color={color} />
    </AbsoluteFill>
  );
};

export const KineticScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.kt?.mode ?? "cuts";
  const M = { hook: Hook, cuts: Cuts, quiz: Quiz, split: Split, lesson: Lesson }[mode];
  return <M {...props} />;
};
