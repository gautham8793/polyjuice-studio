// "ladder" scenes: a price / value ladder drawn as a rising STAGE TIMELINE (cheapest stage bottom
// left, top stage top right). The project lists the stages once (project.ladder.levels); each ladder
// scene lights its stage on the timeline, moves a ₹ coin there and builds that stage's page: tag,
// title, a counting price range, a photo, the Meta and Google audiences to target, and when to move
// up to the next stage. Stages ahead stay "?" and the top stage stays padlocked until its scene (FOMO).
//   mode "teaser"  (on the hook): big timeline, the coin races up and bounces off the locked top stage.
//   mode "summary": every stage lit, `chips` pop in on cues.
// No sound effects: voice + the project's music only. Built for a light (white) theme.
import { AbsoluteFill, Easing, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { LadderLevel, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";

const W = 1080;
const GOLD = "#E0A100";
const GOLD_DARK = "#A86B00";
const META = "#1877F2";
const GOOGLE = "#34A853";
const INK = "#0B1622";
const MUTED = "#5B6B7B";
const TEAL = "#1696A3";
const TEAL_LIGHT = "#BFE8EC";

const mix = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
};

// every number in "₹5,000 – ₹10,000" counts up from 0, in Indian grouping
const countUp = (value: string, k: number) =>
  value.replace(/\d[\d,]*/g, (m) => Math.round(Number(m.replace(/,/g, "")) * k).toLocaleString("en-IN"));

// frame of the first word starting with `cue` at or after `after`
const cueAfter = (cue: string | undefined, words: Word[] | undefined, fps: number, after: number, fallback: number) => {
  const c = cue?.toLowerCase().replace(/[^a-z]/g, "");
  const w = c ? words?.find((x) => x.start * fps - 3 >= after && x.text.toLowerCase().replace(/[^a-z]/g, "").startsWith(c)) : undefined;
  return w ? Math.max(2, Math.round(w.start * fps) - 3) : fallback;
};

type Box = { left: number; right: number; bottom: number; top: number; node: number };

export const LadderScene: React.FC<SceneProps> = ({ scene, projectPath, index, words, project }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const levels = project?.ladder?.levels ?? [];
  const n = Math.max(1, levels.length);
  const step = scene.ladder ?? {};
  const mode = step.mode ?? "level";
  const teaser = mode === "teaser";
  const summary = mode === "summary";
  const k = levels.findIndex((l) => l.id === step.level);
  const level = k >= 0 ? levels[k] : undefined;
  const finale = k === n - 1;

  const earlier = new Set(
    (project?.scenes ?? []).slice(0, index).map((s) => s.ladder?.level).filter(Boolean) as string[],
  );
  const prevK = Math.max(-1, ...levels.map((l, i) => (earlier.has(l.id) ? i : -1)));

  // timeline geometry: compact band at the top for stage pages, big in the middle for teaser / summary
  const box: Box = mode === "level" ? { left: 95, right: 940, bottom: 450, top: 280, node: 62 } : { left: 110, right: 970, bottom: 1440, top: 900, node: 92 };
  const pt = (i: number) => ({
    x: box.left + (n === 1 ? 0 : (i * (box.right - box.left)) / (n - 1)),
    y: box.bottom - (n === 1 ? 0 : (i * (box.bottom - box.top)) / (n - 1)),
  });
  const tone = (i: number) => (i === n - 1 ? GOLD : mix("#0FA88A", "#1A55D9", n <= 2 ? 0 : i / (n - 2)));

  // timing
  const arriveAt = cueAfter(step.cue, words, fps, 0, 8);
  const countAt = Math.max(arriveAt + 6, cueAfter(step.priceCue, words, fps, arriveAt, arriveAt + 6));
  const sareeAt = cueAfter(step.sareeCue ?? "stock", words, fps, arriveAt, arriveAt + 40);
  const metaAt = cueAfter(step.metaCue ?? "meta", words, fps, sareeAt, sareeAt + 60);
  const googleAt = cueAfter(step.googleCue ?? "google", words, fps, metaAt, metaAt + 50);
  const nextAt = cueAfter(step.nextCue ?? "move", words, fps, googleAt, googleAt + 50);
  const card = spring({ frame: frame - arriveAt, fps, config: { damping: 14, mass: 0.7 } });
  const photo = spring({ frame: frame - arriveAt - 6, fps, config: { damping: 14, mass: 0.8 } });
  const count = interpolate(frame, [countAt, countAt + (finale ? 34 : 22)], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulse = 0.5 + 0.5 * Math.sin(frame / 6);

  // progress along the line (in stage units) and the coin
  const RUN_FROM = 6;
  const RUN_STEP = 10;
  const lockHit = RUN_FROM + (n - 1) * RUN_STEP;
  let progress: number; // how far the lit line reaches
  let coinT: number; // coin position in stage units
  let coinLift = 0;
  if (teaser) {
    const run = Math.min((frame - RUN_FROM) / RUN_STEP, n - 1.3);
    if (frame < lockHit) {
      coinT = Math.max(0, run);
    } else {
      const back = spring({ frame: frame - lockHit, fps, config: { damping: 10, mass: 0.6 } });
      coinT = n - 1.3 - 0.7 * back;
      coinLift = Math.sin(Math.min(1, back) * Math.PI) * 50;
    }
    progress = -1;
  } else if (summary) {
    progress = interpolate(frame, [2, 50], [0, n - 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    coinT = progress;
  } else {
    const hop = interpolate(frame, [arriveAt - 6, arriveAt + 24], [0, 1], { easing: Easing.inOut(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const from = Math.max(0, prevK);
    coinT = from + (k - from) * hop;
    progress = coinT;
    coinLift = Math.sin(hop * Math.PI) * (k > from ? 40 : 0);
  }
  const at = (t: number) => {
    const i = Math.max(0, Math.min(n - 2, Math.floor(t)));
    const f = Math.max(0, Math.min(1, t - i));
    const a = pt(i);
    const b = pt(Math.min(n - 1, i + 1));
    return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
  };
  const coin = at(coinT);

  const lit = (i: number) => (summary ? progress >= i - 0.01 : !teaser && (i <= prevK || (i === k && frame >= arriveAt + 8)));
  const locked = (i: number) => i === n - 1 && !summary && !(finale && frame >= arriveAt + 8);
  const shake = teaser && frame >= lockHit && frame < lockHit + 14 ? Math.sin((frame - lockHit) * 2.4) * (14 - (frame - lockHit)) * 0.8 : 0;

  const asset = scene.visual?.type === "photo" || scene.visual?.type === "illustration" ? scene.visual.asset : null;

  return (
    <AbsoluteFill style={{ backgroundColor: "#FFFFFF", overflow: "hidden" }}>
      {/* faint photo wash behind the teaser / summary */}
      {asset && mode !== "level" && (
        <AbsoluteFill style={{ opacity: 0.14 }}>
          <Img src={staticFile(assetSrc(asset, projectPath))} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(0.3)" }} />
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #FFFFFFEE 0%, #FFFFFFB0 50%, #FFFFFFF2 100%)" }} />
      <Backdrop badge={mode === "level" ? String(k + 1) : teaser ? "?" : "₹"} />

      {/* ── the stage timeline ── */}
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${shake}px)` }}>
        {mode === "level" && (
          <div style={{ position: "absolute", top: 120, left: 60, fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 32, letterSpacing: 3, color: TEAL, textTransform: "uppercase" }}>
            {project?.ladder?.title ?? "Value Ladder"} · <span style={{ color: k === n - 1 ? GOLD_DARK : tone(Math.max(0, k)) }}>Stage {k + 1}/{n}</span>
          </div>
        )}
        <svg width={W} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <path d={levels.map((_, i) => `${i ? "L" : "M"} ${pt(i).x} ${pt(i).y}`).join(" ")} fill="none" stroke="#0B16221F" strokeWidth={box.node * 0.28} strokeLinecap="round" strokeLinejoin="round" />
          {progress > 0 && (
            <path
              d={[`M ${pt(0).x} ${pt(0).y}`, ...levels.map((_, i) => i).filter((i) => i >= 1 && i <= Math.floor(progress)).map((i) => `L ${pt(i).x} ${pt(i).y}`), `L ${at(progress).x} ${at(progress).y}`].join(" ")}
              fill="none"
              stroke={tone(Math.max(0, Math.min(n - 2, Math.round(progress))))}
              strokeWidth={box.node * 0.28}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </svg>
        {levels.map((l, i) => {
          const p = pt(i);
          const on = lit(i);
          const current = mode === "level" && i === k;
          const flash = teaser && frame < lockHit + 2 && coinT >= i - 0.05;
          const size = box.node * (current && on ? 1.18 : 1);
          return (
            <div key={l.id} style={{ position: "absolute", left: p.x - size / 2, top: p.y - size / 2, width: size, height: size }}>
              {current && on && <div style={{ position: "absolute", inset: -10 - 8 * pulse, borderRadius: "50%", border: `4px solid ${tone(i)}`, opacity: 0.8 - 0.5 * pulse }} />}
              <div
                style={{
                  width: size,
                  height: size,
                  borderRadius: "50%",
                  backgroundColor: on ? tone(i) : flash ? `${tone(i)}55` : "#FFFFFF",
                  border: `${Math.round(box.node * 0.08)}px ${on || flash ? "solid" : "dashed"} ${on ? "#FFFFFF" : "#0B162255"}`,
                  boxShadow: on ? `0 6px 18px ${tone(i)}66` : "0 4px 10px #0B16221A",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: theme.headlineFont,
                  fontWeight: 900,
                  fontSize: box.node * 0.5,
                  color: on ? (i === n - 1 ? INK : "#FFFFFF") : MUTED,
                }}
              >
                {on || flash ? i + 1 : "?"}
              </div>
              {/* price under the node once reached */}
              {on && (
                <div style={{ position: "absolute", top: size + 8, left: -40, right: -40, textAlign: "center", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: box.node * 0.42, color: i === n - 1 ? GOLD_DARK : INK, whiteSpace: "nowrap" }}>
                  {l.short}
                </div>
              )}
              {locked(i) && <Padlock size={box.node * 0.95} x={size / 2} y={-8} glow={teaser ? pulse : 0.3} />}
              {i === n - 1 && !locked(i) && <Crown size={box.node * 1.3} x={size / 2} y={-6} at={summary ? 30 : arriveAt + 8} />}
            </div>
          );
        })}
        {/* ₹ coin */}
        {!summary && !(teaser && frame < RUN_FROM) && !(finale && frame >= arriveAt + 8) && <Coin x={coin.x} y={coin.y - box.node * 0.95 - coinLift} size={box.node * 0.9} />}
      </div>

      {/* ── teaser: headline + FOMO badge ── */}
      {teaser && scene.onScreenText && <Headline text={scene.onScreenText} top={230} />}
      {teaser && <FomoBadge at={lockHit + 4} text={step.badge ?? `STAGE ${n} UNLOCKS AT THE END`} />}

      {/* ── summary: headline + ticked lines ── */}
      {summary && (
        <>
          {scene.onScreenText && <Headline text={scene.onScreenText} top={200} />}
          <div style={{ position: "absolute", top: 420, left: 60, right: 60, display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
            {(step.chips ?? [])
              .reduce<{ at: number; c: { text: string; cue?: string } }[]>((acc, c, i) => {
                const prev = acc.length ? acc[acc.length - 1].at + 1 : 0;
                acc.push({ c, at: cueAfter(c.cue, words, fps, prev, Math.max(prev, 14 + i * 16)) });
                return acc;
              }, [])
              .map(({ c, at: t }, i) => {
                const p = spring({ frame: frame - t, fps, config: { damping: 12, mass: 0.6 } });
                return (
                  <div key={i} style={{ opacity: Math.min(1, p * 2), transform: `scale(${0.6 + 0.4 * p}) translateY(${(1 - p) * 30}px)` }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "16px 34px", borderRadius: 20, backgroundColor: "#FFFFFF", border: `4px solid ${GOLD}`, boxShadow: "0 10px 26px #0B16221F" }}>
                      <span style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 52, color: GOOGLE }}>✓</span>
                      <span style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 60, color: INK, textTransform: "uppercase" }}>
                        <EmphasisText text={c.text} emphasisColor={GOLD_DARK} />
                      </span>
                    </div>
                  </div>
                );
              })}
          </div>
        </>
      )}

      {/* ── stage page ── */}
      {mode === "level" && level && (
        <>
          <div style={{ position: "absolute", left: 60, top: 548, width: asset ? 660 : 960, transform: `translateX(${(1 - card) * -50}px)`, opacity: Math.min(1, card * 1.5) }}>
            <StageHead level={level} color={tone(k)} finale={finale} price={countUp(level.price, count)} />
          </div>
          {asset && (
            <div
              style={{
                position: "absolute",
                left: 750,
                top: 540,
                width: 270,
                height: 290,
                padding: 10,
                backgroundColor: "#FFFFFF",
                borderRadius: 10,
                boxShadow: "0 16px 40px #0B162233",
                transform: `rotate(${3 * photo}deg) scale(${photo})`,
                opacity: Math.min(1, photo * 2),
              }}
            >
              <Img src={staticFile(assetSrc(asset, projectPath))} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 4 }} />
            </div>
          )}
          {level.sarees && <SareeCard sarees={level.sarees} purity={level.purity} at={sareeAt} />}
          <div style={{ position: "absolute", left: 50, right: 50, top: 1128, display: "flex", gap: 24 }}>
            <AudienceCard title="META AUDIENCES" color={META} icon="∞" lines={level.meta ?? []} at={metaAt} />
            <AudienceCard title="GOOGLE AUDIENCES" color={GOOGLE} icon="G" lines={level.google ?? []} at={googleAt} />
          </div>
          {level.next && <NextStrip text={level.next} at={nextAt} last={finale} />}
        </>
      )}

      {mode === "level" && finale && <Confetti at={arriveAt + 10} />}
    </AbsoluteFill>
  );
};

const StageHead: React.FC<{ level: LadderLevel; color: string; finale: boolean; price: string }> = ({ level, color, finale, price }) => {
  const theme = useTheme();
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
      <div style={{ backgroundColor: color, color: finale ? INK : "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, padding: "6px 20px 2px", borderRadius: 10 }}>{level.tag}</div>
      <div style={{ marginTop: 12, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 68, lineHeight: 1, color: INK, textTransform: "uppercase" }}>{level.title}</div>
      <div style={{ marginTop: 12, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 60, lineHeight: 1, color: GOLD_DARK, whiteSpace: "nowrap" }}>{price}</div>
    </div>
  );
};

const AudienceCard: React.FC<{ title: string; color: string; icon: string; lines: string[]; at: number }> = ({ title, color, icon, lines, at }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at, fps, config: { damping: 14, mass: 0.6 } });
  return (
    <div
      style={{
        flex: 1,
        minHeight: 270,
        borderRadius: 20,
        backgroundColor: "#FFFFFF",
        border: "2px solid #DCE7EE",
        boxShadow: "0 10px 28px #0B162214",
        overflow: "hidden",
        opacity: Math.min(1, p * 2),
        transform: `translateY(${(1 - p) * 40}px) scale(${0.92 + 0.08 * p})`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 20px", backgroundColor: `${color}14`, borderBottom: `2px solid ${color}33`, color, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 30, letterSpacing: 1.5 }}>
        <span style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: color, color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.bodyFont, fontSize: 32, fontWeight: 900 }}>{icon}</span>
        {title}
      </div>
      <div style={{ padding: "16px 22px", display: "flex", flexDirection: "column", gap: 14 }}>
        {lines.map((l, i) => {
          const q = spring({ frame: frame - at - 10 - i * 10, fps, config: { damping: 14, mass: 0.5 } });
          return (
            <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start", opacity: Math.min(1, q * 2), transform: `translateX(${(1 - q) * 20}px)` }}>
              <span style={{ marginTop: 12, width: 12, height: 12, minWidth: 12, borderRadius: 6, backgroundColor: color }} />
              <span style={{ fontFamily: theme.bodyFont, fontWeight: 700, fontSize: 30, lineHeight: 1.2, color: INK }}>{l}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const SareeCard: React.FC<{ sarees: string[]; purity?: string; at: number }> = ({ sarees, purity, at }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at, fps, config: { damping: 14, mass: 0.6 } });
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 862, opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 30}px)` }}>
      <div style={{ borderRadius: 20, backgroundColor: "#FFFFFF", border: "2px solid #DCE7EE", boxShadow: "0 10px 28px #0B162214", overflow: "hidden" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 22px", backgroundColor: `${TEAL}14`, borderBottom: `2px solid ${TEAL}33` }}>
          <span style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 30, letterSpacing: 1.5, color: TEAL }}>SAREE OPTIONS</span>
          {purity && (
            <span style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 24, letterSpacing: 1, color: "#FFFFFF", backgroundColor: TEAL, padding: "5px 14px", borderRadius: 999 }}>PURITY</span>
          )}
        </div>
        <div style={{ display: "flex", padding: "14px 22px 16px", gap: 18 }}>
          <div style={{ flex: 1.15, display: "flex", flexDirection: "column", gap: 8 }}>
            {sarees.map((t, i) => {
              const q = spring({ frame: frame - at - 8 - i * 10, fps, config: { damping: 14, mass: 0.5 } });
              return (
                <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start", opacity: Math.min(1, q * 2), transform: `translateX(${(1 - q) * 20}px)` }}>
                  <span style={{ marginTop: 11, width: 11, height: 11, minWidth: 11, borderRadius: 6, backgroundColor: TEAL }} />
                  <span style={{ fontFamily: theme.bodyFont, fontWeight: 700, fontSize: 30, lineHeight: 1.2, color: INK }}>{t}</span>
                </div>
              );
            })}
          </div>
          {purity && (
            <div style={{ flex: 0.85, borderRadius: 14, backgroundColor: "#FFF6DD", border: `2px solid ${GOLD}66`, padding: "12px 16px", display: "flex", gap: 10, alignItems: "flex-start" }}>
              <span style={{ fontSize: 34, lineHeight: 1, color: GOLD_DARK, fontFamily: theme.bodyFont, fontWeight: 900 }}>✔</span>
              <span style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 28, lineHeight: 1.22, color: INK }}>{purity}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// White page with teal ribbons and swooshes (Ads Easy Media's carousel look) and a corner badge.
const Backdrop: React.FC<{ badge: string }> = ({ badge }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 40) * 6;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 0% 100%, ${TEAL_LIGHT}66 0%, transparent 45%), radial-gradient(ellipse at 100% 0%, ${TEAL_LIGHT}55 0%, transparent 40%)` }} />
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        {/* top-left ribbons */}
        <path d="M 0 40 L 330 40 L 300 62 L 0 62 Z" fill={TEAL} />
        <path d="M 0 74 L 210 74 L 190 88 L 0 88 Z" fill={TEAL_LIGHT} />
        {/* bottom-right swooshes */}
        {Array.from({ length: 7 }, (_, i) => (
          <path key={i} d={`M ${1080 - 60 - i * 34} 1920 C ${1080 - 40 - i * 30} ${1760 - i * 18 + drift}, ${1080 - i * 8} ${1640 - i * 22}, 1080 ${1560 - i * 26}`} fill="none" stroke={TEAL} strokeOpacity={0.28 - i * 0.025} strokeWidth={3} />
        ))}
        {/* left-edge hatch */}
        {Array.from({ length: 9 }, (_, i) => (
          <path key={`h${i}`} d={`M 0 ${1180 + i * 26} C 70 ${1150 + i * 26}, 120 ${1230 + i * 26}, 190 ${1200 + i * 26}`} fill="none" stroke={TEAL} strokeOpacity={0.12} strokeWidth={2.5} />
        ))}
        {/* thick diagonal accent, bottom right */}
        <path d="M 1080 1500 L 1080 1560 L 960 1680 L 960 1620 Z" fill={TEAL} opacity={0.85} />
      </svg>
      {/* corner badge */}
      <div style={{ position: "absolute", left: 1080 - 175, top: -95, width: 270, height: 270, borderRadius: "50%", backgroundColor: TEAL, boxShadow: `0 10px 30px ${TEAL}55` }}>
        <div style={{ position: "absolute", left: 40, top: 120, width: 110, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 92, lineHeight: 1, color: "#FFFFFF" }}>{badge}</div>
      </div>
    </AbsoluteFill>
  );
};

const NextStrip: React.FC<{ text: string; at: number; last: boolean }> = ({ text, at, last }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at, fps, config: { damping: 13, mass: 0.6 } });
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 1425, opacity: Math.min(1, p * 2), transform: `scale(${0.9 + 0.1 * p})` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "18px 26px", borderRadius: 22, backgroundColor: last ? "#FFF6DD" : "#E9F8F3", border: `4px solid ${last ? GOLD : "#0FA88A"}` }}>
        <div style={{ fontSize: 52, lineHeight: 1, color: last ? GOLD_DARK : "#0FA88A", fontFamily: theme.bodyFont, fontWeight: 900 }}>{last ? "★" : "⬆"}</div>
        <div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, letterSpacing: 1.5, color: last ? GOLD_DARK : "#0B7F68" }}>{last ? "THE TOP STAGE" : "MOVE TO THE NEXT STAGE WHEN"}</div>
          <div style={{ marginTop: 4, fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 34, lineHeight: 1.2, color: INK }}>{text}</div>
        </div>
      </div>
    </div>
  );
};

const Headline: React.FC<{ text: string; top: number }> = ({ text, top }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 12, mass: 0.6 } });
  return (
    <div style={{ position: "absolute", top, left: 50, right: 50, textAlign: "center", transform: `scale(${0.75 + 0.25 * p})`, opacity: Math.min(1, p * 2) }}>
      <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 104, lineHeight: 1.02, color: INK, textTransform: "uppercase" }}>
        <EmphasisText text={text} emphasisColor={GOLD_DARK} />
      </div>
    </div>
  );
};

const FomoBadge: React.FC<{ at: number; text: string }> = ({ at, text }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at, fps, config: { damping: 10, mass: 0.6 } });
  const blink = frame > at + 10 ? 0.8 + 0.2 * Math.sin(frame / 4) : 1;
  return (
    <div style={{ position: "absolute", top: 600, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, p * 2) * blink, transform: `scale(${0.6 + 0.4 * p}) rotate(-2deg)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 30px", borderRadius: 16, backgroundColor: "#E5383B", color: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 50, boxShadow: "0 12px 28px #E5383B55" }}>
        <span>🔒</span>
        <span>{text}</span>
      </div>
    </div>
  );
};

const Coin: React.FC<{ x: number; y: number; size: number }> = ({ x, y, size }) => (
  <div
    style={{
      position: "absolute",
      left: x - size / 2,
      top: y - size / 2,
      width: size,
      height: size,
      borderRadius: "50%",
      background: `radial-gradient(circle at 35% 30%, #FFF3C4 0%, ${GOLD} 50%, ${GOLD_DARK} 100%)`,
      border: "4px solid #FFFFFF",
      boxShadow: "0 6px 16px #A86B0066",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "sans-serif",
      fontWeight: 900,
      fontSize: size * 0.55,
      color: "#5A3A00",
    }}
  >
    ₹
  </div>
);

const Padlock: React.FC<{ size: number; x: number; y: number; glow: number }> = ({ size, x, y, glow }) => (
  <svg width={size} height={size * 1.15} viewBox="0 0 100 115" style={{ position: "absolute", left: x - size / 2, top: y - size * 1.15, overflow: "visible", filter: `drop-shadow(0 0 ${6 + 10 * glow}px ${GOLD})` }}>
    <path d="M28 52 V34 a22 22 0 0 1 44 0 V52" fill="none" stroke={GOLD_DARK} strokeWidth={11} strokeLinecap="round" />
    <rect x={14} y={50} width={72} height={58} rx={12} fill={GOLD} stroke="#FFFFFF" strokeWidth={4} />
    <circle cx={50} cy={74} r={8} fill="#5A3A00" />
    <rect x={46} y={76} width={8} height={18} rx={3} fill="#5A3A00" />
  </svg>
);

const Crown: React.FC<{ size: number; x: number; y: number; at: number }> = ({ size, x, y, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at, fps, config: { damping: 9, mass: 0.6 } });
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 100 80" style={{ position: "absolute", left: x - size / 2, top: y - size * 0.8 - 16 * (1 - p), opacity: Math.min(1, p * 2), transform: `scale(${p})`, overflow: "visible", filter: "drop-shadow(0 4px 8px #A86B0066)" }}>
      <path d="M8 70 L14 22 L34 44 L50 8 L66 44 L86 22 L92 70 Z" fill={GOLD} stroke="#FFFFFF" strokeWidth={4} strokeLinejoin="round" />
      <circle cx={50} cy={52} r={6} fill="#E5383B" />
    </svg>
  );
};

const Confetti: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0 || t > 90) return null;
  const colors = [GOLD, "#0FA88A", META, "#E5383B"];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 70 }, (_, i) => {
        const angle = random(`la${i}`) * Math.PI * 2;
        const speed = 12 + random(`ls${i}`) * 20;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 985 + Math.cos(angle) * speed * t,
              top: 270 + Math.sin(angle) * speed * t + 0.9 * t * t,
              width: 16,
              height: 26,
              borderRadius: 3,
              backgroundColor: colors[i % colors.length],
              transform: `rotate(${random(`lr${i}`) * 720 * (t / 30)}deg)`,
              opacity: interpolate(t, [60, 90], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
