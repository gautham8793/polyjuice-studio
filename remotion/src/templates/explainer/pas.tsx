// "pas" scenes: the PAS ad framework (Problem → Agitate → Solution) taught by BUILDING an ad.
//   mode "ad"        a phone shows a Meta lead ad or a Google search ad that assembles on cue words:
//                    Problem headline, Agitate lines, Solution card + CTA (and a lead-form sheet).
//                    A "customer pain" meter under the phone climbs on Agitate and drops on Solution.
//                    Callouts on the right explain each stage; a rail at the top ticks off P / A / S.
//   mode "teaser"    (hook) a feature-first ad gets SKIPPED, a problem-first ad STOPS the scroll;
//                    an industry strip with the last example padlocked.
//   mode "framework" the three stages + a pain curve that rises and falls.
//   mode "platforms" where each stage lives on Meta lead ads, Google Ads, landing pages, reels.
//   mode "finale"    end slide: logo, PAS recap, the ads ticked off, comment box, gift, Follow tap.
// White Ads Easy Media look (shared Backdrop from aida.tsx). No sound effects.
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { PasAd, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { Backdrop, Burst, cueAfter, pop, Skeleton, Tap } from "./aida";

const W = 1080;
const INK = "#0B1622";
const MUTED = "#5B6B7B";
const TEAL = "#1696A3";
const SKEL = "#E6ECF1";
const META = "#1877F2";
const GBLUE = "#1A0DAB";
const STAGES = [
  { key: "problem", letter: "P", word: "Problem", color: "#F08A24", tint: "#FFF1E3" },
  { key: "agitate", letter: "A", word: "Agitate", color: "#E5383B", tint: "#FDE8E8" },
  { key: "solution", letter: "S", word: "Solution", color: "#0FA88A", tint: "#E2F6F1" },
] as const;

const photoOf = (scene: SceneProps["scene"], projectPath: string) =>
  (scene.visual?.type === "photo" || scene.visual?.type === "illustration") && scene.visual.asset ? assetSrc(scene.visual.asset, projectPath) : null;

export const PasScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.pas?.mode ?? "ad";
  return (
    <AbsoluteFill style={{ backgroundColor: "#FFFFFF", overflow: "hidden" }}>
      <Backdrop badge={mode === "ad" ? String(props.scene.pas?.index ?? 1) : mode === "teaser" ? "?" : mode === "framework" ? "3" : mode === "platforms" ? "4" : "✓"} />
      {mode === "finale" ? <Finale {...props} /> : mode === "teaser" ? <Teaser {...props} /> : mode === "framework" ? <Framework {...props} /> : mode === "platforms" ? <Platforms {...props} /> : <AdBuild {...props} />}
    </AbsoluteFill>
  );
};

// ───────────────────────── mode "ad" ─────────────────────────
const PX = 46;
const PY = 400;
const PW = 560;
const PH = 1060;
const SX = PX + 14;
const SW = PW - 28;

const stageTimes = (cues: Record<string, string | undefined>, words: Word[] | undefined, fps: number) => {
  const ats: number[] = [];
  let after = 0;
  STAGES.forEach((s, i) => {
    const at = cueAfter(cues[s.key] ?? s.key, words, fps, after, after + (i === 0 ? 20 : 120));
    ats.push(at);
    after = at + 4;
  });
  const ctaAt = cueAfter(cues.cta, words, fps, ats[2] + 4, ats[2] + 45);
  return { ats, ctaAt };
};

const AdBuild: React.FC<SceneProps> = ({ scene, projectPath, words }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step = scene.pas ?? {};
  const ad = step.ad as PasAd;
  const { ats, ctaAt } = stageTimes(step.cues ?? {}, words, fps);
  const shown = (i: number) => frame >= ats[i];
  const active = STAGES.reduce((a, _, i) => (shown(i) ? i : a), -1);
  const p = ats.map((at) => pop(frame, at, fps));
  const enter = pop(frame, 0, fps, 15);
  const photo = photoOf(scene, projectPath);
  const google = ad.format === "google";

  // block layout per format: [problem, agitate, solution, cta]
  const L = google
    ? { problem: { y: PY + 210, h: 128 }, agitate: { y: PY + 348, h: 196 }, solution: { y: PY + 556, h: 168 }, cta: { y: PY + 738, h: 84 } }
    : { problem: { y: PY + 92, h: 430 }, agitate: { y: PY + 534, h: 172 }, solution: { y: PY + 716, h: 140 }, cta: { y: PY + 868, h: 84 } };
  const blockOf = [L.problem, L.agitate, L.solution];
  const callY = google ? [PY + 175, PY + 370, PY + 575] : [PY + 200, PY + 520, PY + 715];
  const ring = (i: number) => (active === i ? `0 0 0 5px ${STAGES[i].color}, 0 0 ${20 + 10 * Math.sin(frame / 5)}px ${STAGES[i].color}88` : "none");
  const ctaOn = frame >= ctaAt;
  const ctaP = pop(frame, ctaAt, fps);
  const pulse = 1 + (ctaOn ? 0.035 * Math.sin((frame - ctaAt) / 4) : 0);

  // lead form sheet slides up a little after the CTA is tapped
  const formAt = ctaAt + 34;
  const formP = ad.form ? pop(frame, formAt, fps, 15) : 0;
  const filled = ad.form ? Math.max(0, Math.min(ad.form.fields.length, Math.floor((frame - formAt - 10) / 9))) : 0;
  const submitted = ad.form && frame >= formAt + 10 + ad.form.fields.length * 9 + 12;

  // pain meter: idle → problem 45% → agitate ramps to 96% → solution drops to 12%
  const agitateLines = ad.agitate.length;
  const pain = frame < ats[0] ? 0.08 : frame < ats[1] ? interpolate(frame, [ats[0], ats[0] + 14], [0.08, 0.45], { extrapolateRight: "clamp" }) : frame < ats[2] ? interpolate(frame, [ats[1], ats[1] + 20 + agitateLines * 30], [0.45, 0.96], { extrapolateRight: "clamp" }) : interpolate(frame, [ats[2], ats[2] + 18], [0.96, 0.12], { extrapolateRight: "clamp" });
  const relief = frame >= ats[2] + 8;
  const hot = !relief && frame >= ats[1];
  const shake = hot ? Math.sin(frame * 1.7) * 3 * pain : 0;
  const meterColor = relief ? STAGES[2].color : pain > 0.6 ? STAGES[1].color : STAGES[0].color;
  const face = relief ? "😌" : pain > 0.8 ? "😫" : pain > 0.4 ? "😟" : "😐";

  // google: the query types itself on the problem cue
  const qStart = Math.max(4, ats[0] - 24);
  const qTyped = (ad.query ?? "").slice(0, Math.max(0, Math.floor((frame - qStart) / 1.4)));

  return (
    <AbsoluteFill style={{ opacity: Math.min(1, enter * 2) }}>
      {/* title */}
      <div style={{ position: "absolute", top: 118, left: 60, right: 230 }}>
        <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 30, letterSpacing: 3, color: TEAL }}>
          EXAMPLE {step.index ?? 1}/{step.total ?? 5} · {ad.industry}
        </div>
        <div style={{ marginTop: 6, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, lineHeight: 1.05, color: INK }}>{ad.campaign}</div>
      </div>
      {/* PAS rail */}
      <div style={{ position: "absolute", top: 292, left: 46, right: 46, display: "flex", gap: 14 }}>
        {STAGES.map((s, i) => {
          const on = shown(i);
          const cur = active === i;
          return (
            <div key={i} style={{ flex: 1, display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", borderRadius: 18, backgroundColor: on ? (cur ? s.color : `${s.color}18`) : "#F2F5F8", border: `3px solid ${on ? s.color : "#DCE3EA"}`, transform: `scale(${cur ? 1 + 0.06 * Math.min(1, p[i]) - 0.06 * Math.max(0, p[i] - 1) : 1})` }}>
              <div style={{ width: 54, height: 54, minWidth: 54, borderRadius: 27, display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: cur ? "#FFFFFF" : on ? s.color : "#DCE3EA", color: cur ? s.color : "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32 }}>
                {on && !cur ? "✓" : s.letter}
              </div>
              <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 30, color: cur ? "#FFFFFF" : on ? s.color : "#9AA8B5" }}>{s.word}</div>
            </div>
          );
        })}
      </div>

      {/* phone */}
      <div style={{ position: "absolute", left: PX, top: PY, width: PW, height: PH, borderRadius: 60, backgroundColor: "#101820", boxShadow: "0 24px 60px #0B162233", transform: `translateY(${(1 - enter) * 60}px)` }} />
      <div style={{ position: "absolute", left: SX, top: PY + 14, width: SW, height: PH - 28, borderRadius: 48, backgroundColor: "#FFFFFF", overflow: "hidden" }}>
        {google ? (
          <>
            {/* search bar */}
            <div style={{ position: "absolute", left: 20, right: 20, top: 30, height: 76, borderRadius: 38, border: "2px solid #DFE1E5", boxShadow: "0 2px 8px #0B162214", display: "flex", alignItems: "center", gap: 14, padding: "0 22px" }}>
              <span style={{ fontFamily: "Arial, sans-serif", fontWeight: 700, fontSize: 36 }}>
                <span style={{ color: "#4285F4" }}>G</span>
              </span>
              <span style={{ flex: 1, fontFamily: theme.bodyFont, fontWeight: 600, fontSize: 25, color: INK, whiteSpace: "nowrap", overflow: "hidden" }}>
                {qTyped}
                {qTyped.length < (ad.query ?? "").length && <span style={{ color: META }}>|</span>}
              </span>
              <span style={{ fontSize: 28 }}>🔍</span>
            </div>
            {/* sponsored line */}
            <div style={{ position: "absolute", left: 26, top: 138, display: "flex", alignItems: "center", gap: 12, opacity: shown(0) ? 1 : 0.35 }}>
              <div style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: "#F1F3F4", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 20, color: INK }}>{ad.handle.slice(0, 1).toUpperCase()}</div>
              <div>
                <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 21, color: INK }}>Sponsored</div>
                <div style={{ fontFamily: theme.bodyFont, fontWeight: 600, fontSize: 19, color: MUTED }}>{ad.url ?? `www.${ad.handle}.in`}</div>
              </div>
            </div>
            {/* organic results below the ad */}
            {[0, 1].map((k) => (
              <div key={k} style={{ position: "absolute", left: 26, right: 26, top: 860 + k * 90, display: "flex", flexDirection: "column", gap: 10 }}>
                <Skeleton w={SW - 120} h={22} shimmer={frame} />
                <Skeleton w={(SW - 52) * 0.8} h={16} shimmer={frame} />
              </div>
            ))}
          </>
        ) : (
          <div style={{ position: "absolute", left: 22, top: 8, display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 56, height: 56, borderRadius: 28, background: "linear-gradient(135deg, #F58529, #DD2A7B, #8134AF)", padding: 3 }}>
              <div style={{ width: "100%", height: "100%", borderRadius: 26, backgroundColor: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 24, color: INK }}>
                {ad.handle.replace(/^your\.?/, "").slice(0, 1).toUpperCase()}
              </div>
            </div>
            <div>
              <div style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 26, color: INK }}>{ad.handle}</div>
              <div style={{ fontFamily: theme.bodyFont, fontWeight: 600, fontSize: 20, color: MUTED }}>Sponsored · {ad.platform ?? "Meta lead ad"}</div>
            </div>
          </div>
        )}
      </div>

      {/* PROBLEM */}
      {google ? (
        <Block x={SX + 14} y={L.problem.y} w={SW - 28} h={L.problem.h} ring={ring(0)} radius={12}>
          {!shown(0) ? (
            <div style={{ padding: "18px 10px", display: "flex", flexDirection: "column", gap: 14 }}>
              <Skeleton w={SW - 70} h={30} shimmer={frame} />
              <Skeleton w={(SW - 70) * 0.6} h={30} shimmer={frame} />
            </div>
          ) : (
            <div style={{ padding: "8px 10px", fontFamily: "Arial, sans-serif", fontWeight: 400, fontSize: 38, lineHeight: 1.18, color: GBLUE, opacity: Math.min(1, p[0] * 2), transform: `translateY(${(1 - Math.min(1, p[0])) * 16}px)` }}>{ad.problem}</div>
          )}
        </Block>
      ) : (
        <Block x={SX} y={L.problem.y} w={SW} h={L.problem.h} ring={ring(0)} radius={0}>
          {!shown(0) ? (
            <Skeleton w={SW} h={L.problem.h} shimmer={frame} />
          ) : (
            <>
              {photo && <Img src={staticFile(photo)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: Math.min(1, p[0] * 1.5), transform: `scale(${1.25 - 0.15 * Math.min(1, p[0]) + (frame - ats[0]) * 0.0006})`, filter: hot ? `saturate(${1 - 0.5 * pain}) contrast(1.1)` : "none" }} />}
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 280, background: "linear-gradient(180deg, transparent, #000000D0)" }} />
              <div style={{ position: "absolute", left: 24, right: 24, bottom: 24, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 46, lineHeight: 1.06, color: "#FFFFFF", textShadow: "0 3px 12px #00000099", opacity: Math.min(1, Math.max(0, p[0] * 2 - 0.6)), transform: `scale(${1.4 - 0.4 * Math.min(1, p[0])})`, transformOrigin: "left bottom" }}>
                {ad.problem}
              </div>
              <div style={{ position: "absolute", left: 24, top: 18, padding: "6px 16px", borderRadius: 999, backgroundColor: STAGES[0].color, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 22, color: "#FFFFFF", opacity: Math.min(1, p[0]) }}>❓ PROBLEM</div>
            </>
          )}
        </Block>
      )}

      {/* AGITATE */}
      <Block x={SX + 14} y={L.agitate.y} w={SW - 28} h={L.agitate.h} ring={ring(1)} radius={14}>
        {!shown(1) ? (
          <div style={{ padding: "16px 10px", display: "flex", flexDirection: "column", gap: 14 }}>
            <Skeleton w={SW - 60} h={24} shimmer={frame} />
            <Skeleton w={(SW - 60) * 0.8} h={24} shimmer={frame} />
            <Skeleton w={(SW - 60) * 0.6} h={24} shimmer={frame} />
          </div>
        ) : (
          <div style={{ position: "absolute", inset: 0, backgroundColor: STAGES[1].tint, padding: "10px 14px", display: "flex", flexDirection: "column", gap: 8 }}>
            {ad.agitate.map((t, i) => {
              const q = pop(frame, ats[1] + 6 + i * 22, fps, 10);
              const jolt = frame - (ats[1] + 6 + i * 22) < 10 ? Math.sin(frame * 2.5) * 4 : 0;
              return (
                <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", opacity: Math.min(1, q * 2), transform: `translateX(${(1 - Math.min(1, q)) * 40 + jolt}px)` }}>
                  <span style={{ fontSize: 24, lineHeight: 1.25 }}>⚠️</span>
                  <span style={{ fontFamily: theme.bodyFont, fontWeight: i === agitateLines - 1 ? 900 : 700, fontSize: google ? 25 : 26, lineHeight: 1.2, color: i === agitateLines - 1 ? "#9B1C1F" : INK }}>{t}</span>
                </div>
              );
            })}
          </div>
        )}
      </Block>

      {/* SOLUTION */}
      <Block x={SX + 14} y={L.solution.y} w={SW - 28} h={L.solution.h} ring={ring(2)} radius={16}>
        {!shown(2) ? (
          <div style={{ padding: "12px 8px", display: "flex", flexWrap: "wrap", gap: 10 }}>
            <Skeleton w={SW - 70} h={30} shimmer={frame} />
            {[140, 170, 120].map((w, i) => <Skeleton key={i} w={w} h={42} shimmer={frame} round />)}
          </div>
        ) : (
          <div style={{ position: "absolute", inset: 0, backgroundColor: STAGES[2].tint, border: `3px solid ${STAGES[2].color}55`, borderRadius: 16, padding: "10px 14px" }}>
            <div style={{ display: "flex", gap: 12, alignItems: "center", opacity: Math.min(1, p[2] * 2) }}>
              {google && photo && <Img src={staticFile(photo)} style={{ width: 64, height: 64, minWidth: 64, borderRadius: 10, objectFit: "cover" }} />}
              <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 27, lineHeight: 1.15, color: "#08594A" }}>✅ {ad.solution.title}</div>
            </div>
            <div style={{ marginTop: 10, display: "flex", flexWrap: "wrap", gap: 8 }}>
              {ad.solution.chips.map((t, i) => {
                const q = pop(frame, ats[2] + 10 + i * 7, fps, 11);
                return (
                  <div key={i} style={{ padding: "6px 14px", borderRadius: 999, backgroundColor: "#FFFFFF", border: `2px solid ${STAGES[2].color}`, fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 21, color: "#08594A", transform: `scale(${q})` }}>
                    {t}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Block>

      {/* CTA */}
      <Block x={SX + 14} y={L.cta.y} w={SW - 28} h={L.cta.h} ring={ctaOn && !ad.form ? `0 0 0 4px ${STAGES[2].color}` : "none"} radius={16}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 16, backgroundColor: ctaOn ? (google ? STAGES[2].color : META) : SKEL, display: "flex", alignItems: "center", justifyContent: google ? "center" : "space-between", gap: 14, padding: "0 26px", transform: `scale(${pulse})` }}>
          {ctaOn && (
            <>
              <span style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 32, color: "#FFFFFF", opacity: Math.min(1, ctaP * 2) }}>
                {ad.ctaIcon ? `${ad.ctaIcon} ` : ""}
                {ad.cta}
              </span>
              {!google && <span style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 40, color: "#FFFFFF" }}>›</span>}
            </>
          )}
        </div>
      </Block>
      {ctaOn && frame < formAt + 6 && <Tap x={SX + SW - 120} y={L.cta.y + 42} at={ctaAt + 10} />}
      {!google && (
        <div style={{ position: "absolute", left: SX + 26, top: PY + 968, display: "flex", gap: 28, fontSize: 36, opacity: 0.55 }}>
          <span>♡</span>
          <span>💬</span>
          <span>➤</span>
        </div>
      )}

      {/* lead form sheet */}
      {ad.form && frame >= formAt && (
        <div style={{ position: "absolute", left: SX, width: SW, top: PY + 14 + (PH - 28) - 470 * formP, height: 470, borderTopLeftRadius: 30, borderTopRightRadius: 30, borderBottomLeftRadius: 48, borderBottomRightRadius: 48, backgroundColor: "#FFFFFF", boxShadow: "0 -12px 40px #0B162244", padding: "18px 26px", overflow: "hidden" }}>
          <div style={{ width: 70, height: 7, borderRadius: 4, backgroundColor: "#DCE3EA", margin: "0 auto 14px" }} />
          <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 28, color: INK }}>📝 {ad.form.title}</div>
          <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 10 }}>
            {ad.form.fields.map((f, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 16px", borderRadius: 12, border: `2px solid ${i < filled ? STAGES[2].color : "#DCE3EA"}`, backgroundColor: i < filled ? STAGES[2].tint : "#F8FAFC" }}>
                <span style={{ fontFamily: theme.bodyFont, fontWeight: 700, fontSize: 22, color: MUTED }}>{f}</span>
                <span style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 22, color: STAGES[2].color }}>{i < filled ? "✓" : ""}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 14, height: 66, borderRadius: 14, backgroundColor: submitted ? STAGES[2].color : META, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 28, color: "#FFFFFF" }}>{submitted ? "✓ Request sent" : "Submit"}</div>
        </div>
      )}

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
            <div style={{ position: "absolute", left: 636, width: 404, top, opacity: Math.min(1, q * 2), transform: `translateX(${(1 - Math.min(1, q)) * 60}px) scale(${active === i ? 1 : 0.94})`, transformOrigin: "left center" }}>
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

      {/* customer pain meter */}
      <div style={{ position: "absolute", left: 46, right: 46, top: 1478, display: "flex", alignItems: "center", gap: 16, opacity: Math.min(1, enter * 2), transform: `translateX(${shake}px)` }}>
        <div style={{ fontSize: 58, transform: `scale(${1 + (hot ? 0.06 * Math.sin(frame / 3) : 0)})` }}>{face}</div>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 22, letterSpacing: 2, color: meterColor }}>
            <span>{relief ? "RAHAT MIL GAYI" : "CUSTOMER KA DARD"}</span>
            <span>{Math.round(pain * 100)}%</span>
          </div>
          <div style={{ marginTop: 6, height: 26, borderRadius: 13, backgroundColor: "#EEF2F6", overflow: "hidden", border: "2px solid #DCE3EA" }}>
            <div style={{ width: `${pain * 100}%`, height: "100%", borderRadius: 13, background: relief ? STAGES[2].color : `linear-gradient(90deg, ${STAGES[0].color}, ${STAGES[1].color})`, boxShadow: hot ? `0 0 ${10 + 6 * Math.sin(frame / 3)}px ${STAGES[1].color}` : "none" }} />
          </div>
        </div>
        {hot && <div style={{ fontSize: 44, transform: `translateY(${Math.sin(frame / 4) * 4}px)` }}>🔥</div>}
      </div>
    </AbsoluteFill>
  );
};

const Block: React.FC<{ x: number; y: number; w: number; h: number; ring: string; radius: number; children: React.ReactNode }> = ({ x, y, w, h, ring, radius, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: radius, overflow: "hidden", boxShadow: ring }}>{children}</div>
);

// ───────────────────────── mode "teaser" (hook) ─────────────────────────
const MiniAd: React.FC<{ x: number; label: string; good: boolean; title: string; lines: string[]; photo: string | null; at: number }> = ({ x, label, good, title, lines, photo, at }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const q = pop(frame, at, fps, 12);
  const color = good ? STAGES[2].color : STAGES[1].color;
  return (
    <div style={{ position: "absolute", left: x, top: 430, width: 480, opacity: Math.min(1, q * 2), transform: `translateY(${(1 - Math.min(1, q)) * 60}px)` }}>
      <div style={{ textAlign: "center", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 30, letterSpacing: 2, color, marginBottom: 12 }}>{label}</div>
      <div style={{ height: 640, borderRadius: 34, backgroundColor: "#101820", padding: 12, boxShadow: "0 20px 50px #0B162233" }}>
        <div style={{ height: "100%", borderRadius: 24, backgroundColor: "#FFFFFF", overflow: "hidden", position: "relative" }}>
          <div style={{ display: "flex", gap: 10, alignItems: "center", padding: "14px 16px" }}>
            <div style={{ width: 40, height: 40, borderRadius: 20, background: "linear-gradient(135deg, #F58529, #DD2A7B, #8134AF)" }} />
            <div style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 20, color: INK }}>Sponsored</div>
          </div>
          <div style={{ height: 300, position: "relative", backgroundColor: good ? "#E2F6F1" : "#EEF2F6", display: "flex", alignItems: "center", justifyContent: "center" }}>
            {photo ? <Img src={staticFile(photo)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <div style={{ fontSize: 150 }}>🏆</div>}
          </div>
          <div style={{ padding: "14px 18px", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 38, lineHeight: 1.08, color: INK }}>{title}</div>
          <div style={{ padding: "0 18px", display: "flex", flexDirection: "column", gap: 6 }}>
            {lines.map((l, i) => (
              <div key={i} style={{ fontFamily: theme.bodyFont, fontWeight: 700, fontSize: 23, color: MUTED }}>{l}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const Teaser: React.FC<SceneProps> = ({ scene, words, project, projectPath }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step = scene.pas ?? {};
  const head = pop(frame, 0, fps, 12);
  const featAt = cueAfter(step.feature?.cue, words, fps, 0, 8);
  const painAt = cueAfter(step.pain?.cue, words, fps, featAt + 10, featAt + 70);
  const stripAt = cueAfter(step.stripCue, words, fps, painAt, painAt + 60);
  const badgeAt = cueAfter(step.badgeCue, words, fps, stripAt, stripAt + 60);
  const badge = pop(frame, badgeAt, fps, 10);
  const blink = frame > badgeAt + 10 ? 0.82 + 0.18 * Math.sin(frame / 4) : 1;
  const ads = (project?.scenes ?? []).filter((x) => x.pas?.mode === "ad");
  const painPhoto = ads[1] ? photoOf(ads[1], projectPath) : null;
  const list = step.industries ?? [];

  const stamp = (at: number, text: string, color: string, x: number, rot: number) => {
    if (frame < at) return null;
    const q = pop(frame, at, fps, 9);
    return (
      <div style={{ position: "absolute", left: x, top: 760, width: 480, display: "flex", justifyContent: "center", opacity: Math.min(1, q * 3), transform: `scale(${2 - Math.min(1, q)}) rotate(${rot}deg)` }}>
        <div style={{ padding: "10px 26px", border: `9px solid ${color}`, borderRadius: 16, color, backgroundColor: "#FFFFFFE8", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, letterSpacing: 2, boxShadow: `0 14px 34px ${color}55`, whiteSpace: "nowrap" }}>{text}</div>
      </div>
    );
  };

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 150, left: 50, right: 50, textAlign: "center", transform: `scale(${0.75 + 0.25 * Math.min(1, head)})`, opacity: Math.min(1, head * 2) }}>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 96, lineHeight: 1.02, color: INK, textTransform: "uppercase" }}>
          <EmphasisText text={scene.onScreenText} emphasisColor="#E5383B" />
        </div>
      </div>
      {step.feature && <MiniAd x={46} label={step.feature.label} good={false} title={step.feature.title} lines={step.feature.lines} photo={null} at={featAt} />}
      {step.pain && <MiniAd x={554} label={step.pain.label} good title={step.pain.title} lines={step.pain.lines} photo={painPhoto} at={painAt} />}
      {/* feature ad scrolls away and gets SKIPPED; the problem ad stops the thumb */}
      {stamp(featAt + 22, "SKIPPED", STAGES[1].color, 46, -12)}
      {stamp(painAt + 22, "STOPPED ✋", STAGES[2].color, 554, 8)}

      {/* industry strip */}
      <div style={{ position: "absolute", left: 40, right: 40, top: 1210, display: "flex", gap: 12 }}>
        {list.map((it, i) => {
          const q = pop(frame, stripAt + i * 5, fps, 12);
          const locked = i === list.length - 1;
          return (
            <div key={i} style={{ flex: 1, height: 150, borderRadius: 20, backgroundColor: locked ? "#FFF1F1" : "#FFFFFF", border: `3px solid ${locked ? "#E5383B" : TEAL}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, transform: `scale(${q}) translateY(${locked ? Math.sin(frame / 5) * 3 : 0}px)` }}>
              <div style={{ fontSize: 54, filter: locked ? "blur(6px)" : "none" }}>{it.emoji}</div>
              <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 20, color: locked ? "#E5383B" : INK, textAlign: "center", lineHeight: 1.05 }}>{locked ? `🔒 #${list.length}` : it.label}</div>
            </div>
          );
        })}
      </div>
      {step.badge && frame >= badgeAt && (
        <div style={{ position: "absolute", top: 1385, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, badge * 2) * blink, transform: `scale(${0.6 + 0.4 * Math.min(1, badge)}) rotate(-2deg)` }}>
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
  const step = scene.pas ?? {};
  const rows = step.rows ?? STAGES.map((s) => ({ word: s.word, hint: "", cue: s.key }));
  const head = pop(frame, 0, fps, 12);
  let after = 0;
  const ats = rows.map((r, i) => {
    const at = cueAfter(r.cue ?? STAGES[i].key, words, fps, after, after + 30 + i * 90);
    after = at + 4;
    return at;
  });
  const footAt = cueAfter(step.footnote?.cue, words, fps, ats[ats.length - 1] ?? 0, (ats[ats.length - 1] ?? 0) + 90);
  const foot = pop(frame, footAt, fps);

  // pain curve: calm → rises (problem) → peaks (agitate) → falls below the start (solution)
  const CX = 90;
  const CY = 1060;
  const CW = 900;
  const CH = 300;
  const pts = [
    [0, 0.78],
    [0.2, 0.78],
    [0.36, 0.5],
    [0.56, 0.08],
    [0.72, 0.12],
    [0.9, 0.9],
    [1, 0.92],
  ].map(([x, y]) => [CX + x * CW, CY + y * CH]);
  const d = pts.reduce((acc, [x, y], i) => {
    if (i === 0) return `M ${x} ${y}`;
    const [px, py] = pts[i - 1];
    const mx = (px + x) / 2;
    return `${acc} C ${mx} ${py}, ${mx} ${y}, ${x} ${y}`;
  }, "");
  const progress = frame < ats[0] ? 0 : frame < ats[1] ? interpolate(frame, [ats[0], ats[1]], [0.05, 0.36], { extrapolateRight: "clamp" }) : frame < ats[2] ? interpolate(frame, [ats[1], ats[2]], [0.36, 0.72], { extrapolateRight: "clamp" }) : interpolate(frame, [ats[2], ats[2] + 40], [0.72, 1], { extrapolateRight: "clamp" });
  const LEN = 1400;
  const marks = [
    { at: ats[0], x: CX + 0.3 * CW, y: CY + 0.6 * CH, s: STAGES[0], t: "Dard dikhao" },
    { at: ats[1], x: CX + 0.6 * CW, y: CY + 0.05 * CH, s: STAGES[1], t: "Dard badhao" },
    { at: ats[2], x: CX + 0.93 * CW, y: CY + 0.9 * CH, s: STAGES[2], t: "Rahat do" },
  ];
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 130, left: 60, right: 60, textAlign: "center", opacity: Math.min(1, head * 2), transform: `scale(${0.8 + 0.2 * Math.min(1, head)})` }}>
        <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 34, letterSpacing: 4, color: TEAL }}>THE FORMULA</div>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 150, lineHeight: 1, letterSpacing: 24, color: INK }}>
          {STAGES.map((s, i) => (
            <span key={i} style={{ color: frame >= ats[i] ? s.color : "#C9D3DC" }}>{s.letter}</span>
          ))}
        </div>
      </div>
      {rows.map((r, i) => {
        const q = pop(frame, ats[i], fps, 12);
        const s = STAGES[i];
        const cur = frame >= ats[i] && (i === rows.length - 1 || frame < ats[i + 1]);
        return (
          <div key={i} style={{ position: "absolute", top: 370 + i * 205, left: 50, right: 50, height: 185, opacity: Math.min(1, q * 2), transform: `translateX(${(1 - Math.min(1, q)) * (i % 2 ? 80 : -80)}px) scale(${cur ? 1.03 : 1})` }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 30, backgroundColor: s.color, boxShadow: cur ? `0 18px 40px ${s.color}66` : `0 8px 18px ${s.color}33`, display: "flex", alignItems: "center", gap: 26, padding: "0 28px" }}>
              <div style={{ width: 125, height: 125, minWidth: 125, borderRadius: 26, backgroundColor: "#FFFFFF", color: s.color, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 96 }}>{s.letter}</div>
              <div>
                <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, color: "#FFFFFF", lineHeight: 1 }}>{r.word}</div>
                <div style={{ marginTop: 8, fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 33, color: "#FFFFFFEE", lineHeight: 1.12 }}>{r.hint}</div>
              </div>
            </div>
          </div>
        );
      })}
      {/* pain curve */}
      <div style={{ position: "absolute", left: CX, top: CY - 50, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 24, letterSpacing: 2, color: MUTED, opacity: frame >= ats[0] ? 1 : 0 }}>CUSTOMER KA DARD ↑</div>
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <line x1={CX} y1={CY + CH + 10} x2={CX + CW} y2={CY + CH + 10} stroke="#DCE3EA" strokeWidth={4} />
        <defs>
          <linearGradient id="pasCurve" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor={STAGES[0].color} />
            <stop offset="0.55" stopColor={STAGES[1].color} />
            <stop offset="0.8" stopColor={STAGES[2].color} />
          </linearGradient>
        </defs>
        <path d={d} fill="none" stroke="url(#pasCurve)" strokeWidth={12} strokeLinecap="round" strokeDasharray={LEN} strokeDashoffset={LEN * (1 - progress)} />
      </svg>
      {marks.map((m, i) => {
        if (frame < m.at) return null;
        const q = pop(frame, m.at + 8, fps, 10);
        return (
          <div key={i} style={{ position: "absolute", left: m.x - 110, top: m.y - (i === 1 ? -14 : 70), width: 220, textAlign: "center", transform: `scale(${Math.min(1.1, q)})` }}>
            <span style={{ padding: "6px 16px", borderRadius: 999, backgroundColor: m.s.color, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 24, color: "#FFFFFF", whiteSpace: "nowrap" }}>
              {m.s.letter} · {m.t}
            </span>
          </div>
        );
      })}
      {step.footnote && frame >= footAt && (
        <div style={{ position: "absolute", top: 1440, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, foot * 2), transform: `scale(${0.8 + 0.2 * Math.min(1, foot)})` }}>
          <div style={{ padding: "12px 28px", borderRadius: 999, backgroundColor: "#FFF6DD", border: "3px solid #E0A100", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 30, color: "#7A5200" }}>{step.footnote.text}</div>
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
  const step = scene.pas ?? {};
  const list = step.platforms ?? [];
  const head = pop(frame, 0, fps, 12);
  let after = 0;
  const ats = list.map((pl, i) => {
    const at = cueAfter(pl.cue, words, fps, after, after + 20 + i * 150);
    after = at + 4;
    return at;
  });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 125, left: 60, right: 260, opacity: Math.min(1, head * 2) }}>
        <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 30, letterSpacing: 3, color: TEAL }}>ONE FORMULA · 4 PLACES</div>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 64, lineHeight: 1.05, color: INK }}>PAS kahan lagao?</div>
      </div>
      {list.map((pl, i) => {
        const q = pop(frame, ats[i], fps, 13);
        const cur = frame >= ats[i] && (i === list.length - 1 || frame < ats[i + 1]);
        const c = pl.color;
        return (
          <div key={i} style={{ position: "absolute", left: 46, right: 46, top: 290 + i * 300, height: 282, opacity: Math.min(1, q * 2), transform: `translateX(${(1 - Math.min(1, q)) * 80}px) scale(${cur ? 1 : 0.97})` }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 26, backgroundColor: "#FFFFFF", border: `4px solid ${cur ? c : "#DCE3EA"}`, boxShadow: cur ? `0 16px 36px ${c}33` : "0 6px 16px #0B162210", overflow: "hidden" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 22px", backgroundColor: `${c}12`, borderBottom: `2px solid ${c}33` }}>
                <span style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 38, color: c }}>
                  {pl.icon} {pl.name}
                </span>
                {pl.note && <span style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 21, color: "#FFFFFF", backgroundColor: c, padding: "6px 14px", borderRadius: 999 }}>{pl.note}</span>}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: "12px 22px" }}>
                {pl.parts.map((t, j) => {
                  const r = pop(frame, ats[i] + 8 + j * 7, fps, 13);
                  const s = STAGES[j];
                  return (
                    <div key={j} style={{ display: "flex", alignItems: "center", gap: 14, opacity: Math.min(1, r * 2), transform: `translateX(${(1 - Math.min(1, r)) * 30}px)` }}>
                      <span style={{ width: 44, height: 44, minWidth: 44, borderRadius: 11, backgroundColor: s.color, color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 28 }}>{s.letter}</span>
                      <span style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 29, color: INK }}>{t}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ───────────────────────── mode "finale" ─────────────────────────
const Finale: React.FC<SceneProps> = ({ scene, words, project, projectPath }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const f = scene.pas?.finale ?? { keyword: "PAS", gift: "FREE AD AUDIT" };
  const head = pop(frame, 0, fps, 12);
  const recapAt = cueAfter(f.recapCue, words, fps, 0, 6);
  const commentAt = cueAfter(f.commentCue ?? "comment", words, fps, recapAt, 40);
  const giftAt = cueAfter(f.giftCue ?? "free", words, fps, commentAt, commentAt + 50);
  const followAt = cueAfter(f.followCue ?? "follow", words, fps, giftAt, Math.max(giftAt + 30, durationInFrames - 60));
  const ads = (project?.scenes ?? []).filter((x) => x.pas?.mode === "ad");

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
      <div style={{ position: "absolute", top: 120, left: 60, right: 260, display: "flex", alignItems: "center", gap: 22, opacity: Math.min(1, head * 2), transform: `translateY(${(1 - Math.min(1, head)) * -30}px)` }}>
        <div style={{ width: 120, height: 120, minWidth: 120, borderRadius: 60, backgroundColor: "#FFFFFF", boxShadow: `0 10px 26px ${TEAL}44`, border: `4px solid ${TEAL}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${logoP}) rotate(${(1 - Math.min(1, logoP)) * -90}deg)` }}>
          <Img src={staticFile(theme.logo)} style={{ width: 100, height: 100 }} />
        </div>
        <div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 52, lineHeight: 1, color: INK }}>{theme.channelName}</div>
          <div style={{ marginTop: 6, fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 30, color: TEAL }}>{theme.handle}</div>
        </div>
      </div>

      {/* PAS recap */}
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

      {/* the five ads, ticked off */}
      <div style={{ position: "absolute", top: 530, left: 60, right: 60 }}>
        <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 28, letterSpacing: 3, color: TEAL, marginBottom: 12 }}>
          {ads.length}/{ads.length} ADS BUILT WITH PAS
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          {ads.map((a, i) => {
            const q = pop(frame, recapAt + 20 + i * 5, fps, 11);
            const tick = pop(frame, recapAt + 34 + i * 5, fps, 8);
            const ph = photoOf(a, projectPath);
            return (
              <div key={i} style={{ flex: 1, position: "relative", height: 270, borderRadius: 18, overflow: "hidden", backgroundColor: SKEL, border: "4px solid #FFFFFF", boxShadow: "0 8px 20px #0B162222", transform: `scale(${q}) rotate(${(i - 2) * 2}deg)` }}>
                {ph && <Img src={staticFile(ph)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
                <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "18px 6px 6px", background: "linear-gradient(180deg, transparent, #000000BB)", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 17, color: "#FFFFFF", textAlign: "center" }}>
                  {(a.pas?.ad?.industry ?? "").split(" & ")[0]}
                </div>
                <div style={{ position: "absolute", top: 8, right: 8, width: 44, height: 44, borderRadius: 22, backgroundColor: "#0FA88A", border: "3px solid #FFFFFF", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 26, transform: `scale(${tick})` }}>✓</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* comment box */}
      {frame >= commentAt - 4 &&
        (() => {
          const q = pop(frame, commentAt, fps, 12);
          return (
            <div style={{ position: "absolute", top: 900, left: 60, right: 60, opacity: Math.min(1, q * 2), transform: `translateY(${(1 - Math.min(1, q)) * 40}px)` }}>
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
        <div style={{ position: "absolute", top: 1140, left: 60, right: 60, display: "flex", alignItems: "center", gap: 24, padding: "22px 28px", borderRadius: 28, background: "linear-gradient(135deg, #FFF6DD, #FFE7A3)", border: "4px solid #E0A100", boxShadow: "0 16px 36px #E0A10044", transform: `scale(${0.7 + 0.3 * Math.min(1, gift)}) rotate(${Math.sin(frame / 10) * 1.2}deg)`, opacity: Math.min(1, gift * 2) }}>
          <div style={{ fontSize: 96, transform: `rotate(${Math.sin(frame / 5) * 8}deg)` }}>🎁</div>
          <div>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, lineHeight: 1, color: "#7A5200" }}>{f.gift}</div>
            <div style={{ marginTop: 8, fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 30, color: INK }}>Comment “{f.keyword}” · we'll DM you</div>
          </div>
        </div>
      )}

      {frame >= followAt - 12 &&
        (() => {
          const q = pop(frame, followAt - 12, fps, 11);
          return (
            <div style={{ position: "absolute", top: 1365, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, q * 2), transform: `scale(${(0.7 + 0.3 * Math.min(1, q)) * (tapPress ? 0.93 : 1)})` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "22px 60px", borderRadius: 999, backgroundColor: follow ? "#FFFFFF" : META, border: `5px solid ${follow ? "#0FA88A" : META}`, boxShadow: follow ? "0 12px 30px #0FA88A44" : `0 14px 34px ${META}66` }}>
                <Img src={staticFile(theme.logo)} style={{ width: 64, height: 64 }} />
                <span style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, color: follow ? "#0FA88A" : "#FFFFFF" }}>{follow ? "Following ✓" : "Follow"}</span>
              </div>
            </div>
          );
        })()}
      {frame >= followAt - 20 && frame < followAt + 40 && <div style={{ position: "absolute", left: 640, top: 1415 - Math.max(0, followAt - frame) * 6, fontSize: 100, transform: `rotate(-15deg) scale(${tapPress ? 0.9 : 1})`, filter: "drop-shadow(0 6px 10px #00000055)" }}>👆</div>}
      {follow && <Burst at={followAt + 10} x={540} y={1430} />}
    </AbsoluteFill>
  );
};
