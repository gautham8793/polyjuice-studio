// "aida" scenes: the AIDA ad framework (Attention → Interest → Desire → Action) taught by BUILDING an ad.
//   mode "ad"        a phone shows a feed ad that assembles block by block on cue words (image + headline,
//                    body lines, proof chips, CTA button). A callout on the right explains each block, and a
//                    rail at the top ticks off the four stages.
//   mode "teaser"    (hook) an ad scrolls past in a feed and gets "SKIPPED"; an industry strip with the last
//                    example padlocked (FOMO).
//   mode "framework" the four stages as a funnel, each row popping on its cue.
//   mode "platforms" where each stage lives on Meta Ads, Google Ads and a landing page.
// White Ads Easy Media look (teal ribbons). No sound effects: voice + the project's music only.
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { AidaAd, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";

const W = 1080;
const INK = "#0B1622";
const MUTED = "#5B6B7B";
const TEAL = "#1696A3";
const TEAL_LIGHT = "#BFE8EC";
const SKEL = "#E6ECF1";
const META = "#1877F2";
const STAGES = [
  { key: "attention", letter: "A", word: "Attention", color: "#E5383B" },
  { key: "interest", letter: "I", word: "Interest", color: "#1A73E8" },
  { key: "desire", letter: "D", word: "Desire", color: "#C2185B" },
  { key: "action", letter: "A", word: "Action", color: "#0FA88A" },
] as const;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
// frame of the first word starting with `cue` at or after frame `after`
export const cueAfter = (cue: string | undefined, words: Word[] | undefined, fps: number, after: number, fallback: number) => {
  const c = cue ? norm(cue) : "";
  const w = c ? words?.find((x) => x.start * fps - 3 >= after && norm(x.text).startsWith(c)) : undefined;
  return w ? Math.max(2, Math.round(w.start * fps) - 3) : fallback;
};
export const pop = (frame: number, at: number, fps: number, damping = 13) => spring({ frame: frame - at, fps, config: { damping, mass: 0.6 } });

export const AidaScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.aida?.mode ?? "ad";
  return (
    <AbsoluteFill style={{ backgroundColor: "#FFFFFF", overflow: "hidden" }}>
      <Backdrop badge={mode === "ad" ? String(props.scene.aida?.index ?? 1) : mode === "teaser" ? "?" : mode === "framework" ? "4" : mode === "platforms" ? "3" : "✓"} />
      {mode === "finale" ? <Finale {...props} /> : mode === "teaser" ? <Teaser {...props} /> : mode === "framework" ? <Framework {...props} /> : mode === "platforms" ? <Platforms {...props} /> : <AdBuild {...props} />}
    </AbsoluteFill>
  );
};

// ───────────────────────── mode "ad" ─────────────────────────
const AdBuild: React.FC<SceneProps> = ({ scene, projectPath, words }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step = scene.aida ?? {};
  const ad = step.ad as AidaAd;
  const cues = step.cues ?? {};
  const asset = scene.visual?.type === "photo" || scene.visual?.type === "illustration" ? scene.visual.asset : null;

  // stage start frames, each after the one before
  const ats: number[] = [];
  let after = 0;
  STAGES.forEach((s, i) => {
    const at = cueAfter(cues[s.key] ?? s.key, words, fps, after, after + (i === 0 ? 20 : 70));
    ats.push(at);
    after = at + 4;
  });
  const shown = (i: number) => frame >= ats[i];
  const active = STAGES.reduce((a, _, i) => (shown(i) ? i : a), -1);
  const p = ats.map((at) => pop(frame, at, fps));
  const enter = pop(frame, 0, fps, 15);

  // phone geometry
  const PX = 46;
  const PY = 400;
  const PW = 560;
  const PH = 1060;
  const SX = PX + 14;
  const SW = PW - 28;
  const blocks = {
    header: { y: PY + 18, h: 74 },
    image: { y: PY + 92, h: 480 },
    interest: { y: PY + 588, h: 120 },
    desire: { y: PY + 716, h: 126 },
    action: { y: PY + 856, h: 84 },
  };
  const blockOf = [blocks.image, blocks.interest, blocks.desire, blocks.action];
  const ring = (i: number) => (active === i ? `0 0 0 5px ${STAGES[i].color}, 0 0 ${20 + 10 * Math.sin(frame / 5)}px ${STAGES[i].color}88` : "none");
  const pulse = 1 + (shown(3) ? 0.035 * Math.sin((frame - ats[3]) / 4) : 0);

  // callouts: [top, block centre y]
  const callY = [PY + 190, PY + 560, PY + 718, PY + 876];

  return (
    <AbsoluteFill style={{ opacity: Math.min(1, enter * 2) }}>
      {/* title */}
      <div style={{ position: "absolute", top: 118, left: 60, right: 60 }}>
        <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 32, letterSpacing: 3, color: TEAL }}>
          EXAMPLE {step.index ?? 1}/{step.total ?? 5} · {ad.industry}
        </div>
        <div style={{ marginTop: 6, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 60, lineHeight: 1.05, color: INK }}>{ad.campaign}</div>
      </div>
      {/* AIDA rail */}
      <div style={{ position: "absolute", top: 292, left: 46, right: 46, display: "flex", gap: 14 }}>
        {STAGES.map((s, i) => {
          const on = shown(i);
          const cur = active === i;
          return (
            <div key={i} style={{ flex: 1, display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 18, backgroundColor: on ? (cur ? s.color : `${s.color}18`) : "#F2F5F8", border: `3px solid ${on ? s.color : "#DCE3EA"}`, transform: `scale(${cur ? 1 + 0.06 * p[i] - 0.06 * Math.max(0, p[i] - 1) : 1})` }}>
              <div style={{ width: 52, height: 52, minWidth: 52, borderRadius: 26, display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: cur ? "#FFFFFF" : on ? s.color : "#DCE3EA", color: cur ? s.color : "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32 }}>
                {on && !cur ? "✓" : s.letter}
              </div>
              <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 25, color: cur ? "#FFFFFF" : on ? s.color : "#9AA8B5" }}>{s.word}</div>
            </div>
          );
        })}
      </div>

      {/* phone */}
      <div style={{ position: "absolute", left: PX, top: PY, width: PW, height: PH, borderRadius: 60, backgroundColor: "#101820", boxShadow: "0 24px 60px #0B162233", transform: `translateY(${(1 - enter) * 60}px)` }} />
      <div style={{ position: "absolute", left: SX, top: PY + 14, width: SW, height: PH - 28, borderRadius: 48, backgroundColor: "#FFFFFF", overflow: "hidden" }}>
        {/* header */}
        <div style={{ position: "absolute", left: 22, top: blocks.header.y - PY - 10, display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 56, height: 56, borderRadius: 28, background: "linear-gradient(135deg, #F58529, #DD2A7B, #8134AF)", padding: 3 }}>
            <div style={{ width: "100%", height: "100%", borderRadius: 26, backgroundColor: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 24, color: INK }}>
              {ad.handle.replace(/^your\.?/, "").slice(0, 1).toUpperCase()}
            </div>
          </div>
          <div>
            <div style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 26, color: INK }}>{ad.handle}</div>
            <div style={{ fontFamily: theme.bodyFont, fontWeight: 600, fontSize: 20, color: MUTED }}>Sponsored · {ad.platform ?? "Meta Ads"}</div>
          </div>
        </div>
      </div>
      {/* image + headline (Attention) */}
      <Block x={SX} y={blockOf[0].y} w={SW} h={blockOf[0].h} ring={ring(0)} radius={0}>
        {!shown(0) ? (
          <Skeleton w={SW} h={blockOf[0].h} shimmer={frame} />
        ) : (
          <>
            {asset && <Img src={staticFile(assetSrc(asset, projectPath))} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: Math.min(1, p[0] * 1.5), transform: `scale(${1.25 - 0.15 * Math.min(1, p[0]) + (frame - ats[0]) * 0.0006})` }} />}
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 260, background: "linear-gradient(180deg, transparent, #000000CC)" }} />
            <div style={{ position: "absolute", left: 26, right: 26, bottom: 26, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 50, lineHeight: 1.04, color: "#FFFFFF", textTransform: "uppercase", textShadow: "0 3px 12px #00000099", opacity: Math.min(1, Math.max(0, p[0] * 2 - 0.6)), transform: `scale(${1.5 - 0.5 * Math.min(1, p[0])})`, transformOrigin: "left bottom" }}>
              {ad.attention}
            </div>
          </>
        )}
      </Block>
      {/* body (Interest) */}
      <Block x={SX + 14} y={blockOf[1].y} w={SW - 28} h={blockOf[1].h} ring={ring(1)} radius={14}>
        {!shown(1) ? (
          <div style={{ padding: "16px 10px", display: "flex", flexDirection: "column", gap: 14 }}>
            <Skeleton w={SW - 60} h={24} shimmer={frame} />
            <Skeleton w={(SW - 60) * 0.7} h={24} shimmer={frame} />
          </div>
        ) : (
          <div style={{ padding: "8px 10px", display: "flex", flexDirection: "column", gap: 6 }}>
            {ad.interest.map((t, i) => {
              const q = pop(frame, ats[1] + i * 7, fps);
              return (
                <div key={i} style={{ fontFamily: theme.bodyFont, fontWeight: i === 0 ? 800 : 600, fontSize: 27, lineHeight: 1.2, color: INK, opacity: Math.min(1, q * 2), transform: `translateX(${(1 - q) * 30}px)` }}>
                  {t}
                </div>
              );
            })}
          </div>
        )}
      </Block>
      {/* proof chips (Desire) */}
      <Block x={SX + 14} y={blockOf[2].y} w={SW - 28} h={blockOf[2].h} ring={ring(2)} radius={14}>
        <div style={{ padding: "8px 8px", display: "flex", flexWrap: "wrap", gap: 10 }}>
          {!shown(2)
            ? [150, 190, 130].map((w, i) => <Skeleton key={i} w={w} h={44} shimmer={frame} round />)
            : ad.desire.map((t, i) => {
                const q = pop(frame, ats[2] + i * 6, fps, 11);
                return (
                  <div key={i} style={{ padding: "8px 16px", borderRadius: 999, backgroundColor: "#FCE4EC", border: `2px solid ${STAGES[2].color}55`, fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 23, color: "#7A0E3A", transform: `scale(${q})` }}>
                    {t}
                  </div>
                );
              })}
        </div>
      </Block>
      {/* CTA (Action) */}
      <Block x={SX + 14} y={blockOf[3].y} w={SW - 28} h={blockOf[3].h} ring={ring(3)} radius={16}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 16, backgroundColor: shown(3) ? META : SKEL, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 26px", transform: `scale(${pulse})` }}>
          {shown(3) && (
            <>
              <span style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 32, color: "#FFFFFF", opacity: Math.min(1, p[3] * 2) }}>{ad.action}</span>
              <span style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 40, color: "#FFFFFF" }}>›</span>
            </>
          )}
        </div>
      </Block>
      {shown(3) && <Tap x={SX + SW - 110} y={blockOf[3].y + 42} at={ats[3] + 14} />}
      {/* reactions row */}
      <div style={{ position: "absolute", left: SX + 26, top: PY + 958, display: "flex", gap: 28, fontSize: 36, opacity: 0.55 }}>
        <span>♡</span>
        <span>💬</span>
        <span>➤</span>
      </div>

      {/* callouts */}
      {STAGES.map((s, i) => {
        if (!shown(i)) return null;
        const q = p[i];
        const top = callY[i];
        const midY = blockOf[i].y + blockOf[i].h / 2;
        return (
          <div key={i}>
            <svg width={W} height={1920} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
              <path d={`M ${SX + SW + 4} ${midY} C ${SX + SW + 30} ${midY}, ${636 - 30} ${top + 50}, ${636} ${top + 50}`} fill="none" stroke={s.color} strokeWidth={4} strokeDasharray="10 8" strokeDashoffset={-frame} opacity={Math.min(1, q)} />
              <circle cx={SX + SW + 4} cy={midY} r={9} fill={s.color} opacity={Math.min(1, q)} />
            </svg>
            <div style={{ position: "absolute", left: 636, width: 404, top, opacity: Math.min(1, q * 2), transform: `translateX(${(1 - q) * 60}px) scale(${active === i ? 1 : 0.94})`, transformOrigin: "left center" }}>
              <div style={{ borderRadius: 20, backgroundColor: "#FFFFFF", border: `3px solid ${s.color}`, boxShadow: active === i ? `0 12px 30px ${s.color}33` : "0 6px 16px #0B162212", overflow: "hidden" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 14px", backgroundColor: `${s.color}16` }}>
                  <span style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: s.color, color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 26 }}>{s.letter}</span>
                  <span style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 26, letterSpacing: 1.5, color: s.color }}>{s.word.toUpperCase()}</span>
                </div>
                <div style={{ padding: "8px 16px 12px", fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 27, lineHeight: 1.18, color: INK }}>{ad.why[s.key]}</div>
              </div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Block: React.FC<{ x: number; y: number; w: number; h: number; ring: string; radius: number; children: React.ReactNode }> = ({ x, y, w, h, ring, radius, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: radius, overflow: "hidden", boxShadow: ring }}>{children}</div>
);

export const Skeleton: React.FC<{ w: number; h: number; shimmer: number; round?: boolean }> = ({ w, h, shimmer, round }) => {
  const x = ((shimmer * 12) % (w + 300)) - 150;
  return (
    <div style={{ position: "relative", width: w, height: h, borderRadius: round ? 999 : 10, backgroundColor: SKEL, overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 0, bottom: 0, left: x, width: 150, background: "linear-gradient(90deg, transparent, #FFFFFFAA, transparent)" }} />
    </div>
  );
};

export const Tap: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const frame = useCurrentFrame();
  const t = (frame - at) % 36;
  if (frame < at) return null;
  const r = interpolate(t, [0, 24], [10, 70], { extrapolateRight: "clamp" });
  const o = interpolate(t, [0, 24], [0.8, 0], { extrapolateRight: "clamp" });
  const press = t < 6 ? 0.9 : 1;
  return (
    <>
      <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", border: "5px solid #FFFFFF", opacity: o }} />
      <div style={{ position: "absolute", left: x - 10, top: y - 6, fontSize: 70, transform: `scale(${press}) rotate(-15deg)`, filter: "drop-shadow(0 4px 6px #00000055)" }}>👆</div>
    </>
  );
};

// ───────────────────────── mode "teaser" (hook) ─────────────────────────
const Teaser: React.FC<SceneProps> = ({ scene, words, project, projectPath }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step = scene.aida ?? {};
  const list = step.industries ?? [];
  const head = pop(frame, 0, fps, 12);
  const stripAt = cueAfter(step.cues?.interest, words, fps, 0, 40);
  const badgeAt = cueAfter(step.badgeCue, words, fps, stripAt, stripAt + 60);
  const badge = pop(frame, badgeAt, fps, 10);
  const blink = frame > badgeAt + 10 ? 0.82 + 0.18 * Math.sin(frame / 4) : 1;

  // feed: posts scroll up fast, each stamped SKIPPED as it leaves
  const PX = 250;
  const PY = 400;
  const PW = 580;
  const PH = 760;
  // the feed shows the photos of the ads built later in the video
  const photos = (project?.scenes ?? [])
    .filter((x) => x.aida?.mode === "ad" && (x.visual?.type === "photo" || x.visual?.type === "illustration") && x.visual.asset)
    .map((x) => assetSrc(x.visual!.asset as string, projectPath));
  const POST = 430;
  const scroll = frame * 9;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 150, left: 50, right: 50, textAlign: "center", transform: `scale(${0.75 + 0.25 * head})`, opacity: Math.min(1, head * 2) }}>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 100, lineHeight: 1.02, color: INK, textTransform: "uppercase" }}>
          <EmphasisText text={scene.onScreenText} emphasisColor="#E5383B" />
        </div>
      </div>
      <div style={{ position: "absolute", left: PX, top: PY, width: PW, height: PH, borderRadius: 60, backgroundColor: "#101820", boxShadow: "0 24px 60px #0B162233" }} />
      <div style={{ position: "absolute", left: PX + 14, top: PY + 14, width: PW - 28, height: PH - 28, borderRadius: 48, backgroundColor: "#FFFFFF", overflow: "hidden" }}>
        {Array.from({ length: 12 }, (_, i) => {
          const y = i * (POST + 20) - (scroll % ((POST + 20) * 4)) + 20;
          if (y < -POST - 40 || y > PH) return null;
          return (
            <div key={i} style={{ position: "absolute", left: 20, right: 20, top: y, height: POST }}>
              <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <div style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: SKEL }} />
                <div style={{ width: 180, height: 20, borderRadius: 8, backgroundColor: SKEL }} />
              </div>
              <div style={{ marginTop: 14, height: 270, borderRadius: 14, overflow: "hidden", backgroundColor: ["#F7D6D6", "#D6E4F7", "#F7EBD6", "#DDF2E6"][i % 4] }}>
                {photos.length > 0 && <Img src={staticFile(photos[i % photos.length])} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
              </div>
              <div style={{ marginTop: 14, width: "80%", height: 20, borderRadius: 8, backgroundColor: SKEL }} />
              <div style={{ marginTop: 10, width: "55%", height: 20, borderRadius: 8, backgroundColor: SKEL }} />
              {y < 170 && (
                <div style={{ position: "absolute", top: 150, left: 70, opacity: Math.min(1, (170 - y) / 30), padding: "6px 22px", border: "6px solid #E5383B", borderRadius: 12, color: "#E5383B", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 52, transform: "rotate(-12deg)", backgroundColor: "#FFFFFFCC" }}>SKIPPED</div>
              )}
            </div>
          );
        })}
      </div>
      {/* thumb swiping */}
      <div style={{ position: "absolute", left: PX + PW - 150, top: PY + 520 - ((frame * 6) % 260), fontSize: 110, opacity: 0.9, filter: "drop-shadow(0 6px 10px #00000044)" }}>👆</div>

      {/* opening slam: a big stamp over the phone in the first second */}
      {step.slam && (() => {
        const at = cueAfter(step.slam.cue, words, fps, 0, 6);
        const end = cueAfter(step.slam.until, words, fps, at + 10, at + 75);
        if (frame < at || frame > end + 10) return null;
        const q = spring({ frame: frame - at, fps, config: { damping: 9, mass: 0.5 } });
        const out = interpolate(frame, [end, end + 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const shake = frame - at < 8 ? Math.sin((frame - at) * 3) * (8 - (frame - at)) * 2 : 0;
        return (
          <div style={{ position: "absolute", left: 0, right: 0, top: PY + PH / 2 - 110, display: "flex", justifyContent: "center", opacity: out * Math.min(1, q * 3), transform: `translateX(${shake}px) scale(${2.4 - 1.4 * Math.min(1, q)}) rotate(-10deg)` }}>
            <div style={{ padding: "14px 48px", border: "12px solid #E5383B", borderRadius: 22, color: "#E5383B", backgroundColor: "#FFFFFFE6", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 120, letterSpacing: 4, boxShadow: "0 20px 50px #E5383B55" }}>{step.slam.text}</div>
          </div>
        );
      })()}

      {/* industry strip */}
      <div style={{ position: "absolute", left: 40, right: 40, top: 1268, display: "flex", gap: 12 }}>
        {list.map((it, i) => {
          const q = pop(frame, it.cue ? cueAfter(it.cue, words, fps, 0, stripAt + i * 5) : stripAt + i * 5, fps, 12);
          const locked = step.lockLast !== false && i === list.length - 1;
          return (
            <div key={i} style={{ flex: 1, height: 150, borderRadius: 20, backgroundColor: locked ? "#FFF1F1" : "#FFFFFF", border: `3px solid ${locked ? "#E5383B" : TEAL}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, transform: `scale(${q}) translateY(${locked ? Math.sin(frame / 5) * 3 : 0}px)` }}>
              <div style={{ fontSize: 54, filter: locked ? "blur(6px)" : "none" }}>{it.emoji}</div>
              <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 21, color: locked ? "#E5383B" : INK, textAlign: "center", lineHeight: 1.05 }}>{locked ? "🔒 #5" : it.label}</div>
            </div>
          );
        })}
      </div>
      {step.badge && frame >= badgeAt && (
        <div style={{ position: "absolute", top: 1180, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, badge * 2) * blink, transform: `scale(${0.6 + 0.4 * badge}) rotate(-2deg)` }}>
          <div style={{ padding: "10px 26px", borderRadius: 14, backgroundColor: "#E5383B", color: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, boxShadow: "0 12px 28px #E5383B55" }}>{step.badge}</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ───────────────────────── mode "framework" ─────────────────────────
const Framework: React.FC<SceneProps> = ({ scene, words }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step = scene.aida ?? {};
  const rows = step.rows ?? STAGES.map((s) => ({ word: s.word, hint: "", cue: s.key }));
  const head = pop(frame, 0, fps, 12);
  let after = 0;
  const ats = rows.map((r, i) => {
    const at = cueAfter(r.cue ?? STAGES[i].key, words, fps, after, after + 30 + i * 60);
    after = at + 4;
    return at;
  });
  const footAt = cueAfter(step.footnote?.cue, words, fps, ats[ats.length - 1] ?? 0, (ats[ats.length - 1] ?? 0) + 70);
  const foot = pop(frame, footAt, fps);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 130, left: 60, right: 60, textAlign: "center", opacity: Math.min(1, head * 2), transform: `scale(${0.8 + 0.2 * head})` }}>
        <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 34, letterSpacing: 4, color: TEAL }}>THE FORMULA</div>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 150, lineHeight: 1, letterSpacing: 14, color: INK }}>
          {STAGES.map((s, i) => (
            <span key={i} style={{ color: frame >= ats[i] ? s.color : "#C9D3DC" }}>{s.letter}</span>
          ))}
        </div>
      </div>
      {rows.map((r, i) => {
        const q = pop(frame, ats[i], fps, 12);
        const s = STAGES[i];
        const w = 980 - i * 110;
        const cur = frame >= ats[i] && (i === rows.length - 1 || frame < ats[i + 1]);
        return (
          <div key={i} style={{ position: "absolute", top: 380 + i * 235, left: (W - w) / 2, width: w, height: 210, opacity: Math.min(1, q * 2), transform: `translateY(${(1 - q) * 50}px) scale(${cur ? 1.03 : 1})` }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 30, backgroundColor: s.color, boxShadow: cur ? `0 18px 40px ${s.color}66` : `0 8px 18px ${s.color}33`, display: "flex", alignItems: "center", gap: 26, padding: "0 30px" }}>
              <div style={{ width: 130, height: 130, minWidth: 130, borderRadius: 26, backgroundColor: "#FFFFFF", color: s.color, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 100 }}>{s.letter}</div>
              <div>
                <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 58, color: "#FFFFFF", lineHeight: 1 }}>{r.word}</div>
                <div style={{ marginTop: 8, fontFamily: theme.bodyFont, fontWeight: 800, fontSize: i > 1 ? 32 : 36, color: "#FFFFFFE6", lineHeight: 1.1 }}>{r.hint}</div>
              </div>
            </div>
          </div>
        );
      })}
      {step.footnote && frame >= footAt && (
        <div style={{ position: "absolute", top: 1345, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, foot * 2), transform: `scale(${0.8 + 0.2 * foot})` }}>
          <div style={{ padding: "12px 28px", borderRadius: 999, backgroundColor: "#FFF6DD", border: "3px solid #E0A100", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 32, color: "#7A5200" }}>{step.footnote.text}</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ───────────────────────── mode "platforms" ─────────────────────────
const Platforms: React.FC<SceneProps> = ({ scene, words }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step = scene.aida ?? {};
  const list = step.platforms ?? [];
  const head = pop(frame, 0, fps, 12);
  let after = 0;
  const ats = list.map((pl, i) => {
    const at = cueAfter(pl.cue, words, fps, after, after + 20 + i * 150);
    after = at + 4;
    return at;
  });
  const brand = { meta: META, google: "#34A853", landing: "#8134AF" } as const;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 125, left: 60, right: 60, opacity: Math.min(1, head * 2) }}>
        <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 32, letterSpacing: 3, color: TEAL }}>ONE FORMULA · EVERY PLATFORM</div>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 64, lineHeight: 1.05, color: INK }}>Where AIDA lives</div>
      </div>
      {list.map((pl, i) => {
        const q = pop(frame, ats[i], fps, 13);
        const cur = frame >= ats[i] && (i === list.length - 1 || frame < ats[i + 1]);
        const c = brand[pl.kind];
        return (
          <div key={i} style={{ position: "absolute", left: 46, right: 46, top: 300 + i * 390, height: 365, opacity: Math.min(1, q * 2), transform: `translateX(${(1 - q) * 80}px) scale(${cur ? 1 : 0.97})` }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 26, backgroundColor: "#FFFFFF", border: `4px solid ${cur ? c : "#DCE3EA"}`, boxShadow: cur ? `0 16px 36px ${c}33` : "0 6px 16px #0B162210", overflow: "hidden" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 24px", backgroundColor: `${c}12`, borderBottom: `2px solid ${c}33` }}>
                <span style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: c }}>{pl.name}</span>
                {pl.note && <span style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 24, color: "#FFFFFF", backgroundColor: c, padding: "6px 16px", borderRadius: 999 }}>{pl.note}</span>}
              </div>
              <div style={{ display: "flex", gap: 22, padding: "20px 24px", alignItems: "center" }}>
                <MiniMock kind={pl.kind} />
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
                  {pl.parts.map((t, j) => {
                    const r = pop(frame, ats[i] + 8 + j * 7, fps, 13);
                    const s = STAGES[j];
                    return (
                      <div key={j} style={{ display: "flex", alignItems: "center", gap: 12, opacity: Math.min(1, r * 2), transform: `translateX(${(1 - r) * 30}px)` }}>
                        <span style={{ width: 44, height: 44, minWidth: 44, borderRadius: 11, backgroundColor: s.color, color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 28 }}>{s.letter}</span>
                        <span style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 30, color: INK }}>{t}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// little wireframes of a feed ad, a search ad and a landing page, with A/I/D/A colour bands
const MiniMock: React.FC<{ kind: "meta" | "google" | "landing" }> = ({ kind }) => {
  const [a, i, d, x] = STAGES.map((s) => s.color);
  const box = { width: 230, height: 250, borderRadius: 18, border: "3px solid #DCE3EA", backgroundColor: "#F8FAFC", position: "relative" as const, overflow: "hidden" as const };
  const bar = (top: number, h: number, color: string, w = "84%", left = "8%", r = 6) => (
    <div style={{ position: "absolute", top, left, width: w, height: h, borderRadius: r, backgroundColor: color }} />
  );
  if (kind === "meta")
    return (
      <div style={box}>
        {bar(12, 16, "#DCE3EA", "50%")}
        {bar(38, 112, `${a}CC`)}
        {bar(160, 14, `${i}AA`)}
        {bar(180, 14, `${i}66`, "60%")}
        {bar(204, 12, `${d}99`, "45%")}
        {bar(222, 18, x, "40%", "52%", 6)}
      </div>
    );
  if (kind === "google")
    return (
      <div style={box}>
        {bar(16, 12, "#DCE3EA", "35%")}
        {bar(38, 22, `${a}CC`, "84%")}
        {bar(66, 18, `${i}99`, "70%")}
        {bar(98, 12, `${d}88`)}
        {bar(116, 12, `${d}66`, "70%")}
        {bar(146, 26, `${x}`, "38%", "8%", 13)}
        {bar(146, 26, `${x}88`, "38%", "54%", 13)}
        {bar(196, 12, "#DCE3EA", "84%")}
        {bar(216, 12, "#DCE3EA", "60%")}
      </div>
    );
  return (
    <div style={box}>
      {bar(10, 80, `${a}CC`)}
      {bar(98, 16, `${i}AA`, "26%", "8%")}
      {bar(98, 16, `${i}AA`, "26%", "37%")}
      {bar(98, 16, `${i}AA`, "26%", "66%")}
      {bar(126, 50, `${d}55`)}
      {bar(186, 50, x, "84%", "8%", 12)}
    </div>
  );
};

// ───────────────────────── mode "finale" ─────────────────────────
const Finale: React.FC<SceneProps> = ({ scene, words, project, projectPath }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const f = scene.aida?.finale ?? { keyword: "AIDA", gift: "FREE AD AUDIT" };
  const head = pop(frame, 0, fps, 12);
  const recapAt = cueAfter(f.recapCue, words, fps, 0, 6);
  const commentAt = cueAfter(f.commentCue ?? "comment", words, fps, recapAt, 40);
  const giftAt = cueAfter(f.giftCue ?? "free", words, fps, commentAt, commentAt + 50);
  const followAt = cueAfter(f.followCue ?? "follow", words, fps, giftAt, Math.max(giftAt + 30, durationInFrames - 60));
  const ads = (project?.scenes ?? []).filter((x) => x.aida?.mode === "ad");

  // comment box types the keyword, then "sends"
  const typeStart = commentAt + 8;
  const typed = f.keyword.slice(0, Math.max(0, Math.min(f.keyword.length, Math.floor((frame - typeStart) / 4))));
  const sentAt = typeStart + f.keyword.length * 4 + 10;
  const sent = frame >= sentAt;
  const follow = frame >= followAt + 10;
  const tapPress = frame >= followAt && frame < followAt + 10;
  const gift = pop(frame, giftAt, fps, 9);
  const logoP = pop(frame, 2, fps, 10);

  return (
    <AbsoluteFill>
      {/* brand header */}
      <div style={{ position: "absolute", top: 120, left: 60, right: 260, display: "flex", alignItems: "center", gap: 22, opacity: Math.min(1, head * 2), transform: `translateY(${(1 - head) * -30}px)` }}>
        <div style={{ width: 120, height: 120, minWidth: 120, borderRadius: 60, backgroundColor: "#FFFFFF", boxShadow: `0 10px 26px ${TEAL}44`, border: `4px solid ${TEAL}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${logoP}) rotate(${(1 - Math.min(1, logoP)) * -90}deg)` }}>
          <Img src={staticFile(theme.logo)} style={{ width: 100, height: 100 }} />
        </div>
        <div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 52, lineHeight: 1, color: INK }}>{theme.channelName}</div>
          <div style={{ marginTop: 6, fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 30, color: TEAL }}>{theme.handle}</div>
        </div>
      </div>

      {/* AIDA recap: letters bounce one after another */}
      <div style={{ position: "absolute", top: 305, left: 60, right: 60, display: "flex", gap: 16 }}>
        {STAGES.map((s, i) => {
          const q = pop(frame, recapAt + i * 6, fps, 10);
          const bob = Math.sin((frame - i * 8) / 7) * 6;
          return (
            <div key={i} style={{ flex: 1, height: 180, borderRadius: 26, backgroundColor: s.color, boxShadow: `0 12px 26px ${s.color}55`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${q}) translateY(${bob}px)` }}>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 100, lineHeight: 1, color: "#FFFFFF" }}>{s.letter}</div>
              <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 22, color: "#FFFFFFE6", letterSpacing: 1 }}>{s.word.toUpperCase()}</div>
            </div>
          );
        })}
      </div>

      {/* the five ads, ticked off */}
      <div style={{ position: "absolute", top: 530, left: 60, right: 60 }}>
        <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 28, letterSpacing: 3, color: TEAL, marginBottom: 12 }}>{ads.length}/{ads.length} ADS BUILT WITH AIDA</div>
        <div style={{ display: "flex", gap: 12 }}>
          {ads.map((a, i) => {
            const q = pop(frame, recapAt + 20 + i * 5, fps, 11);
            const tick = pop(frame, recapAt + 34 + i * 5, fps, 8);
            const asset = a.visual?.type === "photo" ? a.visual.asset : null;
            return (
              <div key={i} style={{ flex: 1, position: "relative", height: 270, borderRadius: 18, overflow: "hidden", backgroundColor: SKEL, border: "4px solid #FFFFFF", boxShadow: "0 8px 20px #0B162222", transform: `scale(${q}) rotate(${(i - 2) * 2}deg)` }}>
                {asset && <Img src={staticFile(assetSrc(asset, projectPath))} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
                <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "18px 6px 6px", background: "linear-gradient(180deg, transparent, #000000BB)", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 17, color: "#FFFFFF", textAlign: "center" }}>
                  {(a.aida?.ad?.industry ?? "").replace("CONSUMER ", "").split(" & ")[0]}
                </div>
                <div style={{ position: "absolute", top: 8, right: 8, width: 44, height: 44, borderRadius: 22, backgroundColor: "#0FA88A", border: "3px solid #FFFFFF", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 26, transform: `scale(${tick})` }}>✓</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* comment box */}
      {frame >= commentAt - 4 && (() => {
        const q = pop(frame, commentAt, fps, 12);
        return (
          <div style={{ position: "absolute", top: 900, left: 60, right: 60, opacity: Math.min(1, q * 2), transform: `translateY(${(1 - q) * 40}px)` }}>
            <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 30, letterSpacing: 3, color: INK, marginBottom: 12 }}>💬 COMMENT KARO</div>
            <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "18px 22px", borderRadius: 999, backgroundColor: "#FFFFFF", border: `4px solid ${sent ? "#0FA88A" : TEAL}`, boxShadow: `0 12px 30px ${TEAL}33` }}>
              <div style={{ width: 66, height: 66, minWidth: 66, borderRadius: 33, background: "linear-gradient(135deg, #F58529, #DD2A7B, #8134AF)" }} />
              <div style={{ flex: 1, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 64, color: INK, letterSpacing: 4 }}>
                {typed}
                {!sent && <span style={{ opacity: Math.floor(frame / 8) % 2 ? 0 : 1, color: TEAL }}>|</span>}
              </div>
              <div style={{ padding: "12px 26px", borderRadius: 999, backgroundColor: sent ? "#0FA88A" : META, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 30, color: "#FFFFFF" }}>{sent ? "Sent ✓" : "Post"}</div>
            </div>
          </div>
        );
      })()}

      {/* floating reactions after the comment is sent */}
      {sent &&
        Array.from({ length: 14 }, (_, i) => {
          const t = frame - sentAt - i * 7;
          if (t < 0 || t > 80) return null;
          const x = 860 + Math.sin(i * 1.7) * 80 + Math.sin(t / 9 + i) * 24;
          const y = 1000 - t * 8;
          return (
            <div key={i} style={{ position: "absolute", left: x, top: y, fontSize: 54 + (i % 3) * 10, opacity: interpolate(t, [0, 10, 60, 80], [0, 1, 1, 0]), transform: `scale(${0.6 + Math.min(1, t / 15) * 0.5})` }}>
              {["❤️", "🔥", "👏", "💯", "😍"][i % 5]}
            </div>
          );
        })}

      {/* gift card: the free audit */}
      {frame >= giftAt && (
        <div style={{ position: "absolute", top: 1140, left: 60, right: 60, display: "flex", alignItems: "center", gap: 24, padding: "22px 28px", borderRadius: 28, background: "linear-gradient(135deg, #FFF6DD, #FFE7A3)", border: "4px solid #E0A100", boxShadow: "0 16px 36px #E0A10044", transform: `scale(${0.7 + 0.3 * gift}) rotate(${Math.sin(frame / 10) * 1.2}deg)`, opacity: Math.min(1, gift * 2) }}>
          <div style={{ fontSize: 96, transform: `rotate(${Math.sin(frame / 5) * 8}deg)` }}>🎁</div>
          <div>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, lineHeight: 1, color: "#7A5200" }}>{f.gift}</div>
            <div style={{ marginTop: 8, fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 30, color: INK }}>Comment “{f.keyword}” · we'll DM you</div>
          </div>
        </div>
      )}

      {/* follow button, tapped */}
      {frame >= followAt - 12 && (() => {
        const q = pop(frame, followAt - 12, fps, 11);
        return (
          <div style={{ position: "absolute", top: 1365, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, q * 2), transform: `scale(${(0.7 + 0.3 * q) * (tapPress ? 0.93 : 1)})` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "22px 60px", borderRadius: 999, backgroundColor: follow ? "#FFFFFF" : META, border: `5px solid ${follow ? "#0FA88A" : META}`, boxShadow: follow ? "0 12px 30px #0FA88A44" : `0 14px 34px ${META}66` }}>
              <Img src={staticFile(theme.logo)} style={{ width: 64, height: 64 }} />
              <span style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, color: follow ? "#0FA88A" : "#FFFFFF" }}>{follow ? "Following ✓" : "Follow"}</span>
            </div>
          </div>
        );
      })()}
      {frame >= followAt - 20 && frame < followAt + 40 && (
        <div style={{ position: "absolute", left: 640, top: 1415 - Math.max(0, followAt - frame) * 6, fontSize: 100, transform: `rotate(-15deg) scale(${tapPress ? 0.9 : 1})`, filter: "drop-shadow(0 6px 10px #00000055)" }}>👆</div>
      )}
      {follow && <Burst at={followAt + 10} x={540} y={1430} />}
    </AbsoluteFill>
  );
};

export const Burst: React.FC<{ at: number; x: number; y: number }> = ({ at, x, y }) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0 || t > 50) return null;
  const colors = STAGES.map((s) => s.color);
  return (
    <>
      {Array.from({ length: 28 }, (_, i) => {
        const a = (i / 28) * Math.PI * 2;
        const r = 40 + t * (9 + (i % 4) * 2);
        return (
          <div key={i} style={{ position: "absolute", left: x + Math.cos(a) * r * 1.6, top: y + Math.sin(a) * r * 0.9 + 0.12 * t * t, width: 18, height: 18, borderRadius: i % 2 ? 9 : 3, backgroundColor: colors[i % 4], opacity: interpolate(t, [30, 50], [1, 0], { extrapolateLeft: "clamp" }), transform: `rotate(${t * 12 + i * 20}deg)` }} />
        );
      })}
    </>
  );
};

// White page with teal ribbons and swooshes (Ads Easy Media's carousel look).
export const Backdrop: React.FC<{ badge: string }> = ({ badge }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 40) * 6;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 0% 100%, ${TEAL_LIGHT}66 0%, transparent 45%), radial-gradient(ellipse at 100% 0%, ${TEAL_LIGHT}55 0%, transparent 40%)` }} />
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d="M 0 40 L 330 40 L 300 62 L 0 62 Z" fill={TEAL} />
        <path d="M 0 74 L 210 74 L 190 88 L 0 88 Z" fill={TEAL_LIGHT} />
        {Array.from({ length: 7 }, (_, i) => (
          <path key={i} d={`M ${1080 - 60 - i * 34} 1920 C ${1080 - 40 - i * 30} ${1760 - i * 18 + drift}, ${1080 - i * 8} ${1640 - i * 22}, 1080 ${1560 - i * 26}`} fill="none" stroke={TEAL} strokeOpacity={0.28 - i * 0.025} strokeWidth={3} />
        ))}
        <path d="M 1080 1500 L 1080 1560 L 960 1680 L 960 1620 Z" fill={TEAL} opacity={0.85} />
        {Array.from({ length: 9 }, (_, i) => (
          <path key={`h${i}`} d={`M 0 ${1180 + i * 26} C 70 ${1150 + i * 26}, 120 ${1230 + i * 26}, 190 ${1200 + i * 26}`} fill="none" stroke={TEAL} strokeOpacity={0.12} strokeWidth={2.5} />
        ))}
      </svg>
      {/* teal corner circle with the scene's number, as on Ads Easy Media's carousels */}
      <div style={{ position: "absolute", left: 1080 - 175, top: -95, width: 270, height: 270, borderRadius: "50%", backgroundColor: TEAL, boxShadow: `0 10px 30px ${TEAL}55` }}>
        <div style={{ position: "absolute", left: 40, top: 122, width: 110, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 88, lineHeight: 1, color: "#FFFFFF" }}>{badge}</div>
      </div>
    </AbsoluteFill>
  );
};

