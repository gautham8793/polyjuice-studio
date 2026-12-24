// "cn" scenes: a cinematic, chaptered format (black letterbox, film grain, big condensed type, an accent
// stroke). A fifth look for the brand-story series. The reel is split into named chapters shown at the top
// (e.g. JUST / DO / IT); the open loop promises the trick in the last chapter.
// Modes:
//   cold    words of the line slam in one by one on black, a stroke draws, logo + "3 chapters" promise
//   shot    full-bleed photos between letterbox bars, cut on cue words, cinematic subtitle lines
//   versus  two bars (qualitative, no numbers), the leader marked
//   think   "RUKO." pause: question + blank slots + 3-2-1 ring (re-hook / comment bait)
//   lesson  the last chapter: trick steps + brand asset
// Any mode can open with a chapter card (cn.chapter) for its first ~1.3 s.
// Shot photos are shown whole (FullImg). cn.promise / cn.pause / cn.assetLabel replace the Hinglish brand-story words.
// No emojis, no sound effects.
import { AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { FullImg } from "../../components/FullImg";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { CnStep, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const MINT = "#32CEAD";
const BLUE = "#1A88D9";
const BAR_TOP = 250;
const BAR_BOTTOM = 1560;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const useCn = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const cn = props.scene.cn as CnStep;
  const color = cn.color ?? "#FF6B00";
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const words = props.words as Word[] | undefined;
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  return { frame, fps, dur: durationInFrames, theme, cn, color, src, cue };
};

const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "overlay", opacity: 0.22 }}>
      <svg width="100%" height="100%">
        <filter id={`cg${frame % 5}`}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={frame % 5} /></filter>
        <rect width="100%" height="100%" filter={`url(#cg${frame % 5})`} />
      </svg>
    </AbsoluteFill>
  );
};

// Letterbox bars; the top one carries the chapter nav.
const Bars: React.FC<{ cn: CnStep; color: string }> = ({ cn, color }) => {
  const theme = useTheme();
  const chs = cn.chapters ?? [];
  return (
    <>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: BAR_TOP, backgroundColor: "#000", display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 26, paddingBottom: 46 }}>
        {chs.map((c, i) => {
          const on = i === cn.current;
          const done = (cn.current ?? -1) > i;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 26 }}>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, letterSpacing: 4, color: on ? color : done ? "#FFFFFFAA" : "#FFFFFF44" }}>
                <span style={{ fontSize: 26, marginRight: 8 }}>{String(i + 1).padStart(2, "0")}</span>
                {c}
              </div>
              {i < chs.length - 1 && <div style={{ width: 60, height: 4, backgroundColor: done ? color : "#FFFFFF33" }} />}
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: BAR_BOTTOM, left: 0, right: 0, bottom: 0, backgroundColor: "#000" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 14, display: "flex" }}>
          <div style={{ flex: 1, backgroundColor: color }} />
          <div style={{ flex: 1, background: `linear-gradient(90deg, ${BLUE}, ${MINT})` }} />
        </div>
      </div>
    </>
  );
};

const ChapterCard: React.FC<{ n: number; word: string; sub?: string; color: string; len: number }> = ({ n, word, sub, color, len }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  const fill = interpolate(frame, [4, 18], [0, 100], clamp);
  const out = interpolate(frame, [len - 6, len], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", alignItems: "center", justifyContent: "center", opacity: out }}>
      <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 40, letterSpacing: 14, color: "#FFFFFF88" }}>CHAPTER {String(n).padStart(2, "0")}</div>
      <div style={{ position: "relative", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 300, lineHeight: 1, letterSpacing: 6, color: "transparent", WebkitTextStroke: "4px #FFFFFF" }}>
        {word}
        <div style={{ position: "absolute", inset: 0, color: "#FFFFFF", WebkitTextStroke: "0", clipPath: `inset(0 ${100 - fill}% 0 0)` }}>{word}</div>
      </div>
      <div style={{ width: interpolate(frame, [8, 22], [0, 520], clamp), height: 10, backgroundColor: color, marginTop: 20 }} />
      {sub && <div style={{ marginTop: 30, fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 44, color: "#FFFFFFCC", opacity: interpolate(frame, [14, 22], [0, 1], clamp) }}>{sub}</div>}
    </AbsoluteFill>
  );
};

// Cinematic subtitle stack: small label + big line, bottom-left of the picture.
const Lines: React.FC<{ lines: { text: string; at: number; label?: string }[]; color: string }> = ({ lines, color }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  const shown = lines.filter((l) => frame >= l.at).slice(-2);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, bottom: 1920 - BAR_BOTTOM + 60, display: "flex", flexDirection: "column", gap: 10 }}>
      {shown.map((l, i) => {
        const q = spring({ frame: frame - l.at, fps, config: { damping: 14, mass: 0.6 } });
        const last = i === shown.length - 1;
        return (
          <div key={l.text} style={{ clipPath: `inset(0 ${100 - q * 100}% 0 0)`, opacity: last ? 1 : 0.5 }}>
            {l.label && <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 30, letterSpacing: 8, color }}>{l.label}</div>}
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: last ? 96 : 60, lineHeight: 1, color: "#FFFFFF", textTransform: "uppercase", textShadow: "0 6px 24px #000000CC" }}>
              <EmphasisText text={l.text} emphasisColor={color} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

const withChapter = (props: SceneProps, body: React.ReactNode) => {
  const frame = useCurrentFrame();
  const cn = props.scene.cn as CnStep;
  const len = cn.chapterLen ?? 40;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      {body}
      <Grain />
      <Bars cn={cn} color={cn.color ?? "#FF6B00"} />
      {cn.chapter !== undefined && frame < len && <ChapterCard n={cn.chapter + 1} word={(cn.chapters ?? [])[cn.chapter] ?? ""} sub={cn.chapterSub} color={cn.color ?? "#FF6B00"} len={len} />}
    </AbsoluteFill>
  );
};

// ── modes ──
const Cold: React.FC<SceneProps> = (props) => {
  const { frame, fps, dur, theme, cn, color, src, cue } = useCn(props);
  const ws = (cn.line ?? "").split(" ");
  const ats = ws.map((w, i) => cue(w.replace(/[^a-z]/gi, "").toLowerCase(), i === 0 ? 0 : 0, i * 10));
  const fixed: number[] = [];
  ats.forEach((a, i) => fixed.push(i === 0 ? a : Math.max(a, fixed[i - 1] + 4)));
  const strokeAt = fixed[fixed.length - 1] + 6;
  const stroke = interpolate(frame, [strokeAt, strokeAt + 14], [0, 1], clamp);
  const promiseAt = cue(cn.cue ?? "teesre", strokeAt + 10, dur - 60);
  const logo = props.scene.logo;
  const shake = frame < strokeAt ? (random(`s${frame}`) - 0.5) * 6 : 0;
  return withChapter(
    props,
    <>
      {src(props.scene.visual?.asset) && frame > strokeAt && (
        <AbsoluteFill style={{ opacity: interpolate(frame, [strokeAt, strokeAt + 20], [0, 0.45], clamp) }}>
          <FullImg src={src(props.scene.visual?.asset)!} from={strokeAt} filter="grayscale(1) contrast(1.2)" />
        </AbsoluteFill>
      )}
      <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", transform: `translateX(${shake}px)` }}>
        {ws.map((w, i) => {
          const q = spring({ frame: frame - fixed[i], fps, config: { damping: 9, mass: 0.4 } });
          return frame >= fixed[i] ? (
            <div key={i} style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 250, lineHeight: 0.92, color: "#FFFFFF", textTransform: "uppercase", transform: `scale(${interpolate(q, [0, 1], [2.2, 1])})`, opacity: Math.min(1, q * 3) }}>{w}</div>
          ) : (
            <div key={i} style={{ height: 230 }} />
          );
        })}
      </div>
      <svg style={{ position: "absolute", top: 1230, left: 140 }} width="800" height="80" viewBox="0 0 800 80">
        <path d="M10 60 C 260 70, 520 40, 790 10" fill="none" stroke={color} strokeWidth="16" strokeLinecap="round" strokeDasharray="900" strokeDashoffset={900 * (1 - stroke)} />
      </svg>
      {logo && frame > strokeAt + 8 && (
        <Img src={src(logo.asset)!} style={{ position: "absolute", top: 330, left: "50%", width: 260, transform: `translateX(-50%) scale(${pop(frame, strokeAt + 8, fps, 10)})`, filter: "invert(1)" }} />
      )}
      <div style={{ position: "absolute", top: 1360, left: 60, right: 60, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, color: "#FFFFFF", opacity: interpolate(frame, [promiseAt, promiseAt + 8], [0, 1], clamp) }}>
        {cn.promise ? <EmphasisText text={cn.promise} emphasisColor={color} /> : <>3 SHABD. 3 CHAPTERS. <span style={{ color }}>CHAPTER 3 MEIN AAPKI TRICK.</span></>}
      </div>
    </>,
  );
};

const Shot: React.FC<SceneProps> = (props) => {
  const { frame, dur, cn, color, src, cue } = useCn(props);
  const len = cn.chapter !== undefined ? cn.chapterLen ?? 40 : 0;
  const shots = cn.shots ?? [{ asset: props.scene.visual?.asset ?? "" }];
  const sAts: number[] = [];
  shots.forEach((s, i) => sAts.push(i === 0 ? len : Math.max(len, cue(s.cue, sAts[i - 1] + 6, sAts[i - 1] + 50))));
  const cur = Math.max(0, sAts.filter((a) => frame >= a).length - 1);
  const t = frame - sAts[cur];
  const lAts: { text: string; at: number; label?: string }[] = [];
  (cn.lines ?? []).forEach((l, i) => lAts.push({ ...l, at: Math.max(len, cue(l.cue, i === 0 ? len : lAts[i - 1].at + 4, (i === 0 ? len + 6 : lAts[i - 1].at + 40))) }));
  const s = shots[cur];
  return withChapter(
    props,
    <>
      <div style={{ position: "absolute", top: BAR_TOP, left: 0, right: 0, height: BAR_BOTTOM - BAR_TOP, overflow: "hidden" }}>
        {/* whole photo, never cropped (FullImg: contain + blurred fill) */}
        {src(s.asset) && <FullImg key={cur} src={src(s.asset)!} from={sAts[cur]} filter={s.mono ? "grayscale(1) contrast(1.15)" : "contrast(1.05)"} />}
        <AbsoluteFill style={{ background: "linear-gradient(180deg, #00000055 0%, transparent 30%, transparent 50%, #000000DD 100%)" }} />
      </div>
      <Lines lines={lAts} color={color} />
      {sAts.slice(1).some((a) => frame >= a && frame < a + 2) && <AbsoluteFill style={{ backgroundColor: "#000" }} />}
    </>,
  );
};

const Versus: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, cn, color, cue } = useCn(props);
  const len = cn.chapter !== undefined ? cn.chapterLen ?? 40 : 0;
  const bars = cn.bars ?? [];
  const at = Math.max(len, cue(cn.cue, len, len + 6));
  const stampAt = cue(cn.stampCue, at + 20, at + 50);
  return withChapter(
    props,
    <>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, #222 0%, #000 70%)` }} />
      <div style={{ position: "absolute", top: 380, left: 70, right: 70, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 170, color: "#FFFFFF", opacity: frame >= at ? 1 : 0 }}>{cn.year}</div>
      <div style={{ position: "absolute", top: 640, left: 70, right: 70, display: "flex", flexDirection: "column", gap: 50 }}>
        {bars.map((b, i) => {
          const w = interpolate(frame, [at + 6 + i * 6, at + 30 + i * 6], [0, b.value], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
          return (
            <div key={i}>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 64, color: b.lead ? "#FFFFFF" : color, marginBottom: 12 }}>{b.label}</div>
              <div style={{ height: 90, width: `${w}%`, backgroundColor: b.lead ? "#FFFFFF" : color, borderRadius: 8 }} />
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: 1150, left: 0, right: 0, textAlign: "center" }}>
        <span style={{ display: "inline-block", padding: "16px 40px", border: `8px solid ${color}`, color, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 90, letterSpacing: 6, transform: `rotate(-6deg) scale(${interpolate(pop(frame, stampAt, fps, 8), [0, 1], [2, 1])})`, opacity: frame >= stampAt ? 1 : 0 }}>{cn.stamp}</span>
      </div>
    </>,
  );
};

const Think: React.FC<SceneProps> = (props) => {
  const { frame, fps, dur, theme, cn, color, cue } = useCn(props);
  const qAt = cue(cn.cue, 8, 20);
  const end = cue(cn.endCue, qAt + 20, dur - 20);
  const n = Math.max(1, Math.ceil(interpolate(frame, [qAt + 10, end], [3, 0], clamp)));
  const slots = cn.slots ?? 3;
  return withChapter(
    props,
    <>
      <AbsoluteFill style={{ backgroundColor: "#000" }} />
      <div style={{ position: "absolute", top: 420, left: 0, right: 0, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 260, color, transform: `scale(${interpolate(pop(frame, 0, fps, 8), [0, 1], [1.8, 1])})` }}>{cn.pause ?? "RUKO."}</div>
      <div style={{ position: "absolute", top: 760, left: 70, right: 70, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 84, lineHeight: 1.05, color: "#FFFFFF", textTransform: "uppercase", opacity: interpolate(frame, [qAt, qAt + 8], [0, 1], clamp) }}>
        <EmphasisText text={cn.question ?? ""} emphasisColor={color} />
      </div>
      <div style={{ position: "absolute", top: 1060, left: 90, right: 90, display: "flex", gap: 40 }}>
        {Array.from({ length: slots }, (_, i) => (
          <div key={i} style={{ flex: 1, height: 12, backgroundColor: frame > qAt + 10 + i * 8 ? "#FFFFFF" : "#FFFFFF33", borderRadius: 6 }} />
        ))}
      </div>
      {frame >= qAt + 10 && (
        <div style={{ position: "absolute", top: 1190, left: 440, width: 200, height: 200 }}>
          <svg width="200" height="200" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r="86" fill="none" stroke="#FFFFFF22" strokeWidth="12" />
            <circle cx="100" cy="100" r="86" fill="none" stroke={color} strokeWidth="12" strokeLinecap="round" strokeDasharray={540} strokeDashoffset={540 * interpolate(frame, [qAt + 10, end], [0, 1], clamp)} transform="rotate(-90 100 100)" />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 100, color: "#FFFFFF" }}>{frame >= end ? "✓" : n}</div>
        </div>
      )}
    </>,
  );
};

const Lesson: React.FC<SceneProps> = (props) => {
  const { frame, fps, dur, theme, cn, color, cue } = useCn(props);
  const len = cn.chapter !== undefined ? cn.chapterLen ?? 40 : 0;
  const pts = cn.points ?? [];
  const ats: number[] = [];
  pts.forEach((p, i) => ats.push(Math.max(len, cue(p.cue, i === 0 ? len : ats[i - 1] + 4, (i === 0 ? len + 10 : ats[i - 1] + 30)))));
  const assetAt = cue(cn.assetCue, ats[ats.length - 1] ?? len, dur - 40);
  return withChapter(
    props,
    <>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 30%, #1d1d1d 0%, #000 70%)" }} />
      <div style={{ position: "absolute", top: 340, left: 70, right: 70, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 110, lineHeight: 1, color: "#FFFFFF", textTransform: "uppercase" }}>
        <EmphasisText text={cn.title ?? "Founder *trick*"} emphasisColor={color} />
      </div>
      <div style={{ position: "absolute", top: 600, left: 70, right: 70, display: "flex", flexDirection: "column", gap: 30 }}>
        {pts.map((p, i) => {
          const q = pop(frame, ats[i], fps, 12);
          return (
            <div key={i} style={{ display: "flex", alignItems: "baseline", gap: 26, opacity: Math.min(1, q * 2), transform: `translateX(${(1 - q) * -120}px)` }}>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 70, color }}>{String(i + 1).padStart(2, "0")}</div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 70, color: "#FFFFFF", textTransform: "uppercase", lineHeight: 1 }}>{p.text}</div>
            </div>
          );
        })}
      </div>
      {cn.assetName && (
        <div style={{ position: "absolute", top: 1180, left: 70, right: 70, padding: "24px 30px", border: `5px solid ${color}`, transform: `scale(${pop(frame, assetAt, fps, 10)})` }}>
          <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 30, letterSpacing: 6, color }}>{cn.assetLabel ?? `BRAND ASSET: ${(cn.assetType ?? "").toUpperCase()}`}</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 72, color: "#FFFFFF", textTransform: "uppercase" }}>{cn.assetName}</div>
        </div>
      )}
    </>,
  );
};

export const CineScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.cn?.mode ?? "shot";
  const M = { cold: Cold, shot: Shot, versus: Versus, think: Think, lesson: Lesson }[mode];
  return <M {...props} />;
};
