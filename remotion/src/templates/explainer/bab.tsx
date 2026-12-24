// "bab" scenes: the Before → After → Bridge copy framework, taught by building one transformation reel per industry.
//   mode "example"   a split card: BEFORE (dull, the pain) on the left, AFTER (the photo, the result) wipes in on the
//                    right, then the BRIDGE card lays its steps across a bridge and ends on a CTA. A rail ticks off
//                    the three stages; a strip at the bottom says why each part works, then the industry's pro tip.
//   mode "teaser"    (hook) a before/after slider sweeping across the example photos; industry strip, last one locked.
//   mode "framework" two cliffs (Before / After) and a bridge that builds between them, plus the three rows.
//   mode "platforms" where BAB lives: Instagram Reels, case studies, video ads.
//   mode "finale"    end slide on an outro: logo, B·A·B recap, examples ticked, comment box, gift card, Follow tap.
// Same white Ads Easy Media look as the AIDA reel. No sound effects: voice + the project's music only.
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { BabExample, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";

const W = 1080;
const INK = "#0B1622";
const MUTED = "#5B6B7B";
const TEAL = "#1696A3";
const TEAL_LIGHT = "#BFE8EC";
const SKEL = "#E6ECF1";
const META = "#1877F2";
const STAGES = [
  { key: "before", letter: "B", word: "Before", color: "#E5383B", hint: "Aaj ka dard" },
  { key: "after", letter: "A", word: "After", color: "#0FA88A", hint: "Naya result" },
  { key: "bridge", letter: "B", word: "Bridge", color: "#1A73E8", hint: "Aapka solution" },
] as const;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const cueAfter = (cue: string | undefined, words: Word[] | undefined, fps: number, after: number, fallback: number) => {
  const c = cue ? norm(cue) : "";
  const w = c ? words?.find((x) => x.start * fps - 3 >= after && norm(x.text).startsWith(c)) : undefined;
  return w ? Math.max(2, Math.round(w.start * fps) - 3) : fallback;
};
const pop = (frame: number, at: number, fps: number, damping = 13) => spring({ frame: frame - at, fps, config: { damping, mass: 0.6 } });
const photoOf = (scene: SceneProps["scene"], projectPath: string) =>
  (scene.visual?.type === "photo" || scene.visual?.type === "illustration") && scene.visual.asset ? assetSrc(scene.visual.asset, projectPath) : null;

export const BabScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.bab?.mode ?? "example";
  const badge = mode === "example" ? String(props.scene.bab?.index ?? 1) : mode === "teaser" ? "?" : mode === "framework" ? "3" : mode === "platforms" ? "3" : "✓";
  return (
    <AbsoluteFill style={{ backgroundColor: "#FFFFFF", overflow: "hidden" }}>
      <Backdrop badge={badge} />
      {mode === "finale" ? <Finale {...props} /> : mode === "teaser" ? <Teaser {...props} /> : mode === "framework" ? <Framework {...props} /> : mode === "platforms" ? <Platforms {...props} /> : <Example {...props} />}
    </AbsoluteFill>
  );
};

// ───────────────────────── mode "example" ─────────────────────────
const Example: React.FC<SceneProps> = ({ scene, projectPath, words }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step = scene.bab ?? {};
  const ex = step.example as BabExample;
  const cues = step.cues ?? {};
  const photo = photoOf(scene, projectPath);

  const ats: number[] = [];
  let after = 0;
  STAGES.forEach((s, i) => {
    const at = cueAfter(cues[s.key] ?? s.key, words, fps, after, after + (i === 0 ? 20 : 90));
    ats.push(at);
    after = at + 4;
  });
  const tipAt = ex.tip ? cueAfter(cues.tip ?? "tip", words, fps, ats[2] + 20, ats[2] + 150) : Infinity;
  const shown = (i: number) => frame >= ats[i];
  const active = STAGES.reduce((a, _, i) => (shown(i) ? i : a), -1);
  const p = ats.map((at) => pop(frame, at, fps));
  const enter = pop(frame, 0, fps, 15);

  // split card geometry
  const CX = 46;
  const CY = 400;
  const CW = 988;
  const CH = 640;
  const HALF = CW / 2;
  // After wipes in from the right edge to the middle
  const wipe = interpolate(frame, [ats[1], ats[1] + 16], [CW, HALF], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ring = (i: number) => (active === i ? `0 0 0 6px ${STAGES[i].color}, 0 0 ${22 + 10 * Math.sin(frame / 5)}px ${STAGES[i].color}88` : "0 14px 34px #0B162222");

  const Side: React.FC<{ s: 0 | 1 }> = ({ s }) => {
    const d = s === 0 ? ex.before : ex.after;
    const st = STAGES[s];
    return (
      <div style={{ position: "absolute", inset: 0, padding: "22px 24px", display: "flex", flexDirection: "column" }}>
        <div style={{ alignSelf: "flex-start", padding: "6px 18px", borderRadius: 10, backgroundColor: st.color, color: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, letterSpacing: 3 }}>{st.word.toUpperCase()}</div>
        <div style={{ marginTop: 16, fontSize: 78, lineHeight: 1 }}>{d.emoji ?? (s === 0 ? "😩" : "😍")}</div>
        <div style={{ marginTop: 10, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, lineHeight: 1.05, color: "#FFFFFF", textShadow: "0 3px 10px #00000088" }}>{d.title}</div>
        <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 10 }}>
          {d.points.map((t, j) => {
            const q = pop(frame, ats[s] + 10 + j * 8, fps);
            return (
              <div key={j} style={{ display: "flex", gap: 10, alignItems: "flex-start", opacity: Math.min(1, q * 2), transform: `translateX(${(1 - q) * 24}px)` }}>
                <span style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 26, color: s === 0 ? "#FFB3B5" : "#9DF2DC" }}>{s === 0 ? "✕" : "✓"}</span>
                <span style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 26, lineHeight: 1.18, color: "#FFFFFF", textShadow: "0 2px 8px #00000099" }}>{t}</span>
              </div>
            );
          })}
        </div>
        {d.metric && (() => {
          const q = pop(frame, ats[s] + 30, fps, 10);
          return (
            <div style={{ marginTop: "auto", alignSelf: "stretch", padding: "10px 16px", borderRadius: 16, backgroundColor: "#FFFFFFEE", borderLeft: `8px solid ${st.color}`, transform: `scale(${q})`, transformOrigin: "left bottom" }}>
              <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 20, letterSpacing: 2, color: MUTED }}>{d.metric.label.toUpperCase()}</div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 46, lineHeight: 1.05, color: st.color }}>{d.metric.value}</div>
            </div>
          );
        })()}
      </div>
    );
  };

  const whyIdx = active;
  return (
    <AbsoluteFill style={{ opacity: Math.min(1, enter * 2) }}>
      {/* title */}
      <div style={{ position: "absolute", top: 118, left: 60, right: 250 }}>
        <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 32, letterSpacing: 3, color: TEAL }}>
          EXAMPLE {step.index ?? 1}/{step.total ?? 5} · {ex.industry}
        </div>
        <div style={{ marginTop: 6, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 58, lineHeight: 1.05, color: INK }}>{ex.emoji} {ex.campaign}</div>
      </div>
      {/* B-A-B rail */}
      <div style={{ position: "absolute", top: 292, left: 46, right: 46, display: "flex", gap: 14 }}>
        {STAGES.map((s, i) => {
          const on = shown(i);
          const cur = active === i;
          return (
            <div key={i} style={{ flex: 1, display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", borderRadius: 18, backgroundColor: on ? (cur ? s.color : `${s.color}18`) : "#F2F5F8", border: `3px solid ${on ? s.color : "#DCE3EA"}`, transform: `scale(${cur ? 1 + 0.06 * p[i] - 0.06 * Math.max(0, p[i] - 1) : 1})` }}>
              <div style={{ width: 52, height: 52, minWidth: 52, borderRadius: 26, display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: cur ? "#FFFFFF" : on ? s.color : "#DCE3EA", color: cur ? s.color : "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32 }}>
                {on && !cur ? "✓" : s.letter}
              </div>
              <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 28, color: cur ? "#FFFFFF" : on ? s.color : "#9AA8B5" }}>{s.word}</div>
            </div>
          );
        })}
      </div>

      {/* split card */}
      <div style={{ position: "absolute", left: CX, top: CY, width: CW, height: CH, borderRadius: 34, overflow: "hidden", backgroundColor: SKEL, boxShadow: active < 2 ? ring(Math.max(0, active)) : "0 14px 34px #0B162222", transform: `translateY(${(1 - enter) * 60}px)` }}>
        {/* BEFORE side (full width until After wipes in) */}
        {shown(0) && (
          <div style={{ position: "absolute", left: 0, top: 0, width: CW, height: CH, opacity: Math.min(1, p[0] * 2) }}>
            {photo && <Img src={staticFile(photo)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(1) brightness(0.42) blur(5px)", transform: "scale(1.1)" }} />}
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg, #37415199, #111827DD)" }} />
            <div style={{ position: "absolute", left: 0, top: 0, width: HALF, height: CH }}>
              <Side s={0} />
            </div>
          </div>
        )}
        {!shown(0) && <Skeleton w={CW} h={CH} shimmer={frame} />}
        {/* AFTER side */}
        {shown(1) && (
          <div style={{ position: "absolute", left: wipe, top: 0, width: CW - HALF, height: CH, overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 0, top: 0, width: CW - HALF, height: CH }}>
              {photo && <Img src={staticFile(photo)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.12 + (frame - ats[1]) * 0.0005})` }} />}
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #000000B3 0%, #00000080 45%, #00000033 65%, #000000BB 100%)" }} />
              <Side s={1} />
            </div>
          </div>
        )}
        {/* slider handle */}
        {shown(1) && (
          <>
            <div style={{ position: "absolute", left: wipe - 4, top: 0, width: 8, height: CH, backgroundColor: "#FFFFFF", boxShadow: "0 0 14px #00000066" }} />
            <div style={{ position: "absolute", left: wipe - 38, top: CH / 2 - 38, width: 76, height: 76, borderRadius: 38, backgroundColor: "#FFFFFF", boxShadow: "0 6px 18px #00000055", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 30, color: INK }}>◀▶</div>
          </>
        )}
      </div>

      {/* BRIDGE card */}
      {(() => {
        const on = shown(2);
        const q = p[2];
        const BY = 1072;
        const BH = 330;
        const n = ex.bridge.steps.length;
        const colW = (CW - 60) / n;
        return (
          <div style={{ position: "absolute", left: CX, top: BY, width: CW, height: BH, borderRadius: 30, backgroundColor: "#FFFFFF", border: `4px solid ${on ? STAGES[2].color : "#DCE3EA"}`, boxShadow: on && active === 2 ? `0 16px 40px ${STAGES[2].color}44` : "0 6px 16px #0B162210", overflow: "hidden" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 22px", backgroundColor: on ? `${STAGES[2].color}14` : "#F5F7F9" }}>
              <span style={{ width: 42, height: 42, borderRadius: 10, backgroundColor: on ? STAGES[2].color : "#C9D3DC", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 28 }}>B</span>
              <span style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 28, letterSpacing: 2, color: on ? STAGES[2].color : "#9AA8B5" }}>BRIDGE · {ex.bridge.label ?? "AAPKA SOLUTION"}</span>
            </div>
            {!on ? (
              <div style={{ display: "flex", gap: 20, padding: "30px 30px" }}>
                {Array.from({ length: n }, (_, i) => <Skeleton key={i} w={colW - 20} h={120} shimmer={frame} />)}
              </div>
            ) : (
              <>
                <svg width={CW} height={120} style={{ position: "absolute", left: 0, top: 62 }}>
                  <path d={`M 30 96 Q ${CW / 2} 10 ${CW - 30} 96`} fill="none" stroke={STAGES[2].color} strokeWidth={6} strokeDasharray={1200} strokeDashoffset={1200 * (1 - Math.min(1, q))} strokeLinecap="round" />
                </svg>
                {ex.bridge.steps.map((t, i) => {
                  const r = pop(frame, ats[2] + 10 + i * 10, fps, 11);
                  const cx = 30 + colW * (i + 0.5);
                  const yArc = 96 - 86 * 4 * ((cx - 30) / (CW - 60)) * (1 - (cx - 30) / (CW - 60)) * 0.5;
                  return (
                    <div key={i} style={{ position: "absolute", left: cx - colW / 2, width: colW, top: 62 + yArc - 26, display: "flex", flexDirection: "column", alignItems: "center", opacity: Math.min(1, r * 2), transform: `scale(${0.6 + 0.4 * r})` }}>
                      <div style={{ width: 54, height: 54, borderRadius: 27, backgroundColor: STAGES[2].color, border: "4px solid #FFFFFF", boxShadow: `0 4px 12px ${STAGES[2].color}66`, color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 28 }}>{i + 1}</div>
                      <div style={{ marginTop: 8, padding: "0 8px", textAlign: "center", fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 25, lineHeight: 1.15, color: INK }}>{t}</div>
                    </div>
                  );
                })}
                {(() => {
                  const ctaAt = ats[2] + 10 + n * 10 + 6;
                  const c = pop(frame, ctaAt, fps, 11);
                  const pulse = frame > ctaAt ? 1 + 0.035 * Math.sin((frame - ctaAt) / 4) : 1;
                  const bw = Math.min(CW - 80, Math.max(480, ex.bridge.cta.length * 19 + 110));
                  return (
                    <>
                      <div style={{ position: "absolute", left: CW / 2 - bw / 2, width: bw, whiteSpace: "nowrap", top: BH - 84, height: 66, borderRadius: 16, backgroundColor: META, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 26px", opacity: Math.min(1, c * 2), transform: `scale(${c * pulse})` }}>
                        <span style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 31, color: "#FFFFFF" }}>{ex.bridge.cta}</span>
                        <span style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 40, color: "#FFFFFF" }}>›</span>
                      </div>
                      {frame > ctaAt + 6 && <Tap x={CW / 2 + bw / 2 - 40} y={BH - 40} at={ctaAt + 14} />}
                    </>
                  );
                })()}
              </>
            )}
          </div>
        );
      })()}

      {/* why strip → tip */}
      {whyIdx >= 0 && (() => {
        const isTip = frame >= tipAt;
        const s = STAGES[whyIdx];
        const keyAt = isTip ? tipAt : ats[whyIdx];
        const q = pop(frame, keyAt, fps, 12);
        const color = isTip ? "#E0A100" : s.color;
        return (
          <div style={{ position: "absolute", left: CX, width: CW, top: 1424, opacity: Math.min(1, q * 2), transform: `translateY(${(1 - q) * 30}px)` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 22px", borderRadius: 22, backgroundColor: isTip ? "#FFF6DD" : "#FFFFFF", border: `3px solid ${color}`, boxShadow: `0 10px 24px ${color}26` }}>
              <span style={{ padding: "6px 14px", borderRadius: 10, backgroundColor: color, color: "#FFFFFF", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 24, letterSpacing: 1.5, whiteSpace: "nowrap" }}>{isTip ? "💡 PRO TIP" : `WHY · ${s.word.toUpperCase()}`}</span>
              <span style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 28, lineHeight: 1.18, color: isTip ? "#5C3D00" : INK }}>{isTip ? ex.tip : ex.why[s.key]}</span>
            </div>
          </div>
        );
      })()}
    </AbsoluteFill>
  );
};

const Skeleton: React.FC<{ w: number; h: number; shimmer: number; round?: boolean }> = ({ w, h, shimmer, round }) => {
  const x = ((shimmer * 12) % (w + 300)) - 150;
  return (
    <div style={{ position: "relative", width: w, height: h, borderRadius: round ? 999 : 10, backgroundColor: SKEL, overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 0, bottom: 0, left: x, width: 150, background: "linear-gradient(90deg, transparent, #FFFFFFAA, transparent)" }} />
    </div>
  );
};

const Tap: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const frame = useCurrentFrame();
  const t = (frame - at) % 36;
  if (frame < at) return null;
  const r = interpolate(t, [0, 24], [10, 70], { extrapolateRight: "clamp" });
  const o = interpolate(t, [0, 24], [0.8, 0], { extrapolateRight: "clamp" });
  const press = t < 6 ? 0.9 : 1;
  return (
    <>
      <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", border: "5px solid #FFFFFF", opacity: o }} />
      <div style={{ position: "absolute", left: x - 10, top: y - 6, fontSize: 66, transform: `scale(${press}) rotate(-15deg)`, filter: "drop-shadow(0 4px 6px #00000055)" }}>👆</div>
    </>
  );
};

// ───────────────────────── mode "teaser" (hook) ─────────────────────────
const Teaser: React.FC<SceneProps> = ({ scene, words, project, projectPath }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step = scene.bab ?? {};
  const list = step.industries ?? [];
  const head = pop(frame, 0, fps, 12);
  const stripAt = cueAfter(step.stripCue, words, fps, 0, 40);
  const badgeAt = cueAfter(step.badgeCue, words, fps, stripAt, stripAt + 60);
  const badge = pop(frame, badgeAt, fps, 10);
  const blink = frame > badgeAt + 10 ? 0.82 + 0.18 * Math.sin(frame / 4) : 1;
  const photos = (project?.scenes ?? []).filter((x) => x.bab?.mode === "example").map((x) => photoOf(x, projectPath)).filter(Boolean) as string[];

  const PX = 120;
  const PY = 420;
  const PW = 840;
  const PH = 720;
  // the slider sweeps back and forth; the photo changes on each sweep
  const period = 44;
  const cyc = Math.floor(frame / period);
  const t = (frame % period) / period;
  const ease = 0.5 - 0.5 * Math.cos(t * Math.PI * 2);
  const split = PW * (0.12 + 0.76 * ease);
  const src = photos.length ? photos[cyc % photos.length] : null;
  const cardIn = pop(frame, 4, fps, 12);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 150, left: 50, right: 50, textAlign: "center", transform: `scale(${0.75 + 0.25 * head})`, opacity: Math.min(1, head * 2) }}>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 96, lineHeight: 1.02, color: INK, textTransform: "uppercase" }}>
          <EmphasisText text={scene.onScreenText} emphasisColor="#0FA88A" />
        </div>
      </div>
      <div style={{ position: "absolute", left: PX, top: PY, width: PW, height: PH, borderRadius: 36, overflow: "hidden", boxShadow: "0 24px 60px #0B162233", transform: `scale(${0.85 + 0.15 * cardIn})`, opacity: Math.min(1, cardIn * 2) }}>
        {src && <Img src={staticFile(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />}
        {/* before layer, clipped to the left of the slider */}
        <div style={{ position: "absolute", left: 0, top: 0, width: split, height: PH, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: PW, height: PH }}>
            {src && <Img src={staticFile(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(1) brightness(0.4) blur(5px)" }} />}
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg, #37415199, #111827CC)" }} />
            <div style={{ position: "absolute", left: 40, top: PH / 2 - 60, fontSize: 120 }}>😩</div>
          </div>
        </div>
        <div style={{ position: "absolute", left: 24, top: 24, padding: "6px 18px", borderRadius: 10, backgroundColor: STAGES[0].color, color: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 34, letterSpacing: 3 }}>BEFORE</div>
        <div style={{ position: "absolute", right: 24, top: 24, padding: "6px 18px", borderRadius: 10, backgroundColor: STAGES[1].color, color: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 34, letterSpacing: 3 }}>AFTER</div>
        <div style={{ position: "absolute", left: split - 4, top: 0, width: 8, height: PH, backgroundColor: "#FFFFFF", boxShadow: "0 0 16px #00000077" }} />
        <div style={{ position: "absolute", left: split - 44, top: PH / 2 - 44, width: 88, height: 88, borderRadius: 44, backgroundColor: "#FFFFFF", boxShadow: "0 6px 18px #00000055", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 34, color: INK }}>◀▶</div>
      </div>
      <div style={{ position: "absolute", left: PX + split + 10, top: PY + PH / 2 + 10, fontSize: 96, transform: "rotate(-15deg)", filter: "drop-shadow(0 6px 10px #00000044)", opacity: Math.min(1, cardIn * 2) }}>👆</div>

      {/* industry strip */}
      <div style={{ position: "absolute", left: 40, right: 40, top: 1268, display: "flex", gap: 12 }}>
        {list.map((it, i) => {
          const q = pop(frame, stripAt + i * 5, fps, 12);
          const locked = step.lockLast !== false && i === list.length - 1;
          return (
            <div key={i} style={{ flex: 1, height: 150, borderRadius: 20, backgroundColor: locked ? "#FFF1F1" : "#FFFFFF", border: `3px solid ${locked ? "#E5383B" : TEAL}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, transform: `scale(${q}) translateY(${locked ? Math.sin(frame / 5) * 3 : 0}px)` }}>
              <div style={{ fontSize: 54, filter: locked ? "blur(6px)" : "none" }}>{it.emoji}</div>
              <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 21, color: locked ? "#E5383B" : INK, textAlign: "center", lineHeight: 1.05 }}>{locked ? `🔒 #${list.length}` : it.label}</div>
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
  const step = scene.bab ?? {};
  const rows = step.rows ?? STAGES.map((s) => ({ word: s.word, hint: s.hint, cue: s.key }));
  const head = pop(frame, 0, fps, 12);
  let after = 0;
  const ats = rows.map((r, i) => {
    const at = cueAfter(r.cue ?? STAGES[i].key, words, fps, after, after + 30 + i * 70);
    after = at + 4;
    return at;
  });
  const footAt = cueAfter(step.footnote?.cue, words, fps, ats[ats.length - 1] ?? 0, (ats[ats.length - 1] ?? 0) + 80);
  const foot = pop(frame, footAt, fps);

  // scene: two cliffs, a bridge that builds plank by plank, a walker crossing
  const IY = 380; // illustration top
  const build = interpolate(frame, [ats[2], ats[2] + 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const walk = interpolate(frame, [ats[2] + 34, ats[2] + 110], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const planks = 12;
  const bx0 = 330;
  const bx1 = 750;
  const by = IY + 220;
  const sag = (x: number) => by + 34 * Math.sin(((x - bx0) / (bx1 - bx0)) * Math.PI);
  const wx = bx0 - 40 + (bx1 - bx0 + 80) * walk;
  const qa = pop(frame, ats[0], fps, 12);
  const qb = pop(frame, ats[1], fps, 12);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 120, left: 60, right: 260, opacity: Math.min(1, head * 2), transform: `scale(${0.85 + 0.15 * head})`, transformOrigin: "left top" }}>
        <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 34, letterSpacing: 4, color: TEAL }}>THE FORMULA</div>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 140, lineHeight: 1, letterSpacing: 10, color: INK }}>
          {STAGES.map((s, i) => (
            <span key={i} style={{ color: frame >= ats[i] ? s.color : "#C9D3DC" }}>{s.letter}{i < 2 ? "·" : ""}</span>
          ))}
        </div>
      </div>
      {/* illustration */}
      <svg width={W} height={560} style={{ position: "absolute", left: 0, top: IY }}>
        <path d={`M 0 560 L 0 ${by - IY - 10} Q 160 ${by - IY - 30} ${bx0} ${by - IY} L ${bx0 - 30} 560 Z`} fill={STAGES[0].color} opacity={0.18 + 0.7 * Math.min(1, qa)} />
        <path d={`M 1080 560 L 1080 ${by - IY - 10} Q 920 ${by - IY - 30} ${bx1} ${by - IY} L ${bx1 + 30} 560 Z`} fill={STAGES[1].color} opacity={0.18 + 0.7 * Math.min(1, qb)} />
        <path d={`M ${bx0} 560 Q ${(bx0 + bx1) / 2} ${by - IY + 140} ${bx1} 560 Z`} fill="#BFE8EC" opacity={0.5} />
        {build > 0 && (
          <>
            <path d={`M ${bx0} ${by - IY - 70} Q ${(bx0 + bx1) / 2} ${by - IY - 150} ${bx1} ${by - IY - 70}`} fill="none" stroke={STAGES[2].color} strokeWidth={7} strokeDasharray={700} strokeDashoffset={700 * (1 - build)} strokeLinecap="round" />
            {Array.from({ length: planks }, (_, i) => {
              const x = bx0 + ((bx1 - bx0) / planks) * (i + 0.5);
              if (i / planks > build) return null;
              return <rect key={i} x={x - 14} y={sag(x) - IY - 6} width={28} height={14} rx={3} fill={STAGES[2].color} />;
            })}
          </>
        )}
      </svg>
      <div style={{ position: "absolute", left: 60, top: by - 190, textAlign: "center", width: 220, opacity: Math.min(1, qa * 2), transform: `scale(${0.6 + 0.4 * qa})` }}>
        <div style={{ fontSize: 96 }}>😩</div>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: STAGES[0].color }}>BEFORE</div>
      </div>
      <div style={{ position: "absolute", right: 60, top: by - 190, textAlign: "center", width: 220, opacity: Math.min(1, qb * 2), transform: `scale(${0.6 + 0.4 * qb})` }}>
        <div style={{ fontSize: 96 }}>😍</div>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: STAGES[1].color }}>AFTER</div>
      </div>
      {frame >= ats[2] && (
        <div style={{ position: "absolute", left: (bx0 + bx1) / 2 - 120, width: 240, top: by - 150, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 38, color: STAGES[2].color, opacity: build }}>BRIDGE</div>
      )}
      {walk > 0 && walk < 1 && <div style={{ position: "absolute", left: wx - 30, top: sag(Math.min(bx1, Math.max(bx0, wx))) - 80, fontSize: 64, transform: `translateY(${Math.abs(Math.sin(frame / 3)) * -6}px)` }}>🚶</div>}
      {walk >= 1 && <div style={{ position: "absolute", right: 110, top: by - 270, fontSize: 60 }}>🎉</div>}

      {/* rows */}
      {rows.map((r, i) => {
        const q = pop(frame, ats[i], fps, 12);
        const s = STAGES[i];
        const cur = frame >= ats[i] && (i === rows.length - 1 || frame < ats[i + 1]);
        return (
          <div key={i} style={{ position: "absolute", top: 920 + i * 178, left: 60, right: 60, height: 158, opacity: Math.min(1, q * 2), transform: `translateX(${(1 - q) * 60}px) scale(${cur ? 1.03 : 1})` }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 28, backgroundColor: s.color, boxShadow: cur ? `0 18px 40px ${s.color}66` : `0 8px 18px ${s.color}33`, display: "flex", alignItems: "center", gap: 24, padding: "0 26px" }}>
              <div style={{ width: 110, height: 110, minWidth: 110, borderRadius: 24, backgroundColor: "#FFFFFF", color: s.color, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 84 }}>{s.letter}</div>
              <div>
                <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 54, color: "#FFFFFF", lineHeight: 1 }}>{r.word}</div>
                <div style={{ marginTop: 6, fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 31, color: "#FFFFFFE6", lineHeight: 1.1 }}>{r.hint}</div>
              </div>
            </div>
          </div>
        );
      })}
      {step.footnote && frame >= footAt && (
        <div style={{ position: "absolute", top: 1458, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, foot * 2), transform: `scale(${0.8 + 0.2 * foot})` }}>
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
  const step = scene.bab ?? {};
  const list = step.platforms ?? [];
  const head = pop(frame, 0, fps, 12);
  let after = 0;
  const ats = list.map((pl, i) => {
    const at = cueAfter(pl.cue, words, fps, after, after + 20 + i * 150);
    after = at + 4;
    return at;
  });
  const brand = { reels: "#DD2A7B", case: "#8134AF", video: META } as const;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 125, left: 60, right: 260, opacity: Math.min(1, head * 2) }}>
        <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 32, letterSpacing: 3, color: TEAL }}>ONE FORMULA · 3 FORMATS</div>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 64, lineHeight: 1.05, color: INK }}>Where BAB works best</div>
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
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14 }}>
                  {pl.parts.map((t, j) => {
                    const r = pop(frame, ats[i] + 8 + j * 7, fps, 13);
                    const s = STAGES[j % 3];
                    return (
                      <div key={j} style={{ display: "flex", alignItems: "center", gap: 12, opacity: Math.min(1, r * 2), transform: `translateX(${(1 - r) * 30}px)` }}>
                        <span style={{ width: 44, height: 44, minWidth: 44, borderRadius: 11, backgroundColor: s.color, color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 28 }}>{s.letter}</span>
                        <span style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 30, color: INK, lineHeight: 1.12 }}>{t}</span>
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

// wireframes of a reel, a case-study page and a video ad, banded in B / A / B colours
const MiniMock: React.FC<{ kind: "reels" | "case" | "video" }> = ({ kind }) => {
  const frame = useCurrentFrame();
  const [b, a, x] = STAGES.map((s) => s.color);
  const box = { width: 230, height: 250, borderRadius: 18, border: "3px solid #DCE3EA", backgroundColor: "#F8FAFC", position: "relative" as const, overflow: "hidden" as const };
  const bar = (top: number, h: number, color: string, w = "84%", left = "8%", r = 6) => (
    <div style={{ position: "absolute", top, left, width: w, height: h, borderRadius: r, backgroundColor: color }} />
  );
  if (kind === "reels") {
    const split = 115 + 70 * Math.sin(frame / 14);
    return (
      <div style={{ ...box, width: 150, left: 40 }}>
        <div style={{ position: "absolute", inset: 0, backgroundColor: `${a}CC` }} />
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: (split / 230) * 150, backgroundColor: `${b}CC` }} />
        <div style={{ position: "absolute", left: (split / 230) * 150 - 2, top: 0, bottom: 0, width: 4, backgroundColor: "#FFFFFF" }} />
        {bar(206, 12, "#FFFFFFCC", "70%", "10%")}
        {bar(224, 12, `${x}`, "50%", "10%")}
      </div>
    );
  }
  if (kind === "case")
    return (
      <div style={box}>
        {bar(14, 18, "#DCE3EA", "60%")}
        {bar(44, 54, `${b}88`, "40%", "8%", 10)}
        {bar(44, 54, `${a}CC`, "40%", "52%", 10)}
        {bar(112, 12, `${x}99`)}
        {bar(132, 12, `${x}66`, "70%")}
        {bar(160, 34, `${a}55`, "38%", "8%", 10)}
        {bar(160, 34, `${a}55`, "38%", "54%", 10)}
        {bar(208, 26, x, "50%", "25%", 13)}
      </div>
    );
  return (
    <div style={box}>
      {bar(14, 120, "#0B1622", "84%", "8%", 12)}
      {bar(30, 30, `${b}CC`, "30%", "14%")}
      {bar(80, 40, `${a}CC`, "40%", "46%", 8)}
      <div style={{ position: "absolute", left: 100, top: 54, width: 0, height: 0, borderLeft: "26px solid #FFFFFF", borderTop: "16px solid transparent", borderBottom: "16px solid transparent" }} />
      {bar(150, 14, "#DCE3EA")}
      {bar(172, 14, "#DCE3EA", "60%")}
      {bar(204, 30, x, "84%", "8%", 10)}
    </div>
  );
};

// ───────────────────────── mode "finale" ─────────────────────────
const Finale: React.FC<SceneProps> = ({ scene, words, project, projectPath }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const f = scene.bab?.finale ?? { keyword: "BAB", gift: "FREE AD AUDIT" };
  const head = pop(frame, 0, fps, 12);
  const recapAt = cueAfter(f.recapCue, words, fps, 0, 6);
  const commentAt = cueAfter(f.commentCue ?? "comment", words, fps, recapAt, 40);
  const giftAt = cueAfter(f.giftCue ?? "free", words, fps, commentAt, commentAt + 50);
  const followAt = cueAfter(f.followCue ?? "follow", words, fps, giftAt, Math.max(giftAt + 30, durationInFrames - 60));
  const exs = (project?.scenes ?? []).filter((x) => x.bab?.mode === "example");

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
      <div style={{ position: "absolute", top: 120, left: 60, right: 260, display: "flex", alignItems: "center", gap: 22, opacity: Math.min(1, head * 2), transform: `translateY(${(1 - head) * -30}px)` }}>
        <div style={{ width: 120, height: 120, minWidth: 120, borderRadius: 60, backgroundColor: "#FFFFFF", boxShadow: `0 10px 26px ${TEAL}44`, border: `4px solid ${TEAL}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${logoP}) rotate(${(1 - Math.min(1, logoP)) * -90}deg)` }}>
          <Img src={staticFile(theme.logo)} style={{ width: 100, height: 100 }} />
        </div>
        <div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 52, lineHeight: 1, color: INK }}>{theme.channelName}</div>
          <div style={{ marginTop: 6, fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 30, color: TEAL }}>{theme.handle}</div>
        </div>
      </div>

      <div style={{ position: "absolute", top: 305, left: 60, right: 60, display: "flex", gap: 16 }}>
        {STAGES.map((s, i) => {
          const q = pop(frame, recapAt + i * 6, fps, 10);
          const bob = Math.sin((frame - i * 8) / 7) * 6;
          return (
            <div key={i} style={{ flex: 1, height: 180, borderRadius: 26, backgroundColor: s.color, boxShadow: `0 12px 26px ${s.color}55`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${q}) translateY(${bob}px)` }}>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 100, lineHeight: 1, color: "#FFFFFF" }}>{s.letter}</div>
              <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 24, color: "#FFFFFFE6", letterSpacing: 1 }}>{s.word.toUpperCase()}</div>
            </div>
          );
        })}
      </div>

      <div style={{ position: "absolute", top: 530, left: 60, right: 60 }}>
        <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 28, letterSpacing: 3, color: TEAL, marginBottom: 12 }}>{exs.length}/{exs.length} TRANSFORMATIONS BUILT WITH BAB</div>
        <div style={{ display: "flex", gap: 12 }}>
          {exs.map((a, i) => {
            const q = pop(frame, recapAt + 20 + i * 5, fps, 11);
            const tick = pop(frame, recapAt + 34 + i * 5, fps, 8);
            const src = photoOf(a, projectPath);
            return (
              <div key={i} style={{ flex: 1, position: "relative", height: 270, borderRadius: 18, overflow: "hidden", backgroundColor: SKEL, border: "4px solid #FFFFFF", boxShadow: "0 8px 20px #0B162222", transform: `scale(${q}) rotate(${(i - 2) * 2}deg)` }}>
                {src && <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
                <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "18px 6px 6px", background: "linear-gradient(180deg, transparent, #000000BB)", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 17, color: "#FFFFFF", textAlign: "center" }}>
                  {a.bab?.example?.short ?? (a.bab?.example?.industry ?? "").split(" & ")[0]}
                </div>
                <div style={{ position: "absolute", top: 8, right: 8, width: 44, height: 44, borderRadius: 22, backgroundColor: "#0FA88A", border: "3px solid #FFFFFF", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 26, transform: `scale(${tick})` }}>✓</div>
              </div>
            );
          })}
        </div>
      </div>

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

      {frame >= giftAt && (
        <div style={{ position: "absolute", top: 1140, left: 60, right: 60, display: "flex", alignItems: "center", gap: 24, padding: "22px 28px", borderRadius: 28, background: "linear-gradient(135deg, #FFF6DD, #FFE7A3)", border: "4px solid #E0A100", boxShadow: "0 16px 36px #E0A10044", transform: `scale(${0.7 + 0.3 * gift}) rotate(${Math.sin(frame / 10) * 1.2}deg)`, opacity: Math.min(1, gift * 2) }}>
          <div style={{ fontSize: 96, transform: `rotate(${Math.sin(frame / 5) * 8}deg)` }}>🎁</div>
          <div>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 54, lineHeight: 1, color: "#7A5200" }}>{f.gift}</div>
            <div style={{ marginTop: 8, fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 30, color: INK }}>Comment “{f.keyword}” · we'll DM you</div>
          </div>
        </div>
      )}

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

const Burst: React.FC<{ at: number; x: number; y: number }> = ({ at, x, y }) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0 || t > 50) return null;
  const colors = [...STAGES.map((s) => s.color), TEAL];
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

// White page with teal ribbons and swooshes (Ads Easy Media's carousel look), same as the AIDA reel.
const Backdrop: React.FC<{ badge: string }> = ({ badge }) => {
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
      <div style={{ position: "absolute", left: 1080 - 175, top: -95, width: 270, height: 270, borderRadius: "50%", backgroundColor: TEAL, boxShadow: `0 10px 30px ${TEAL}55` }}>
        <div style={{ position: "absolute", left: 40, top: 122, width: 110, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 88, lineHeight: 1, color: "#FFFFFF" }}>{badge}</div>
      </div>
    </AbsoluteFill>
  );
};
