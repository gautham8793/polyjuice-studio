// "roadmap" scenes with project.roadmap.layout = "trip": a travel-guide stop on a white, beachy page.
// Left: a winding sand road with numbered pins; a scooter / car drives from the last stop to this one.
// Right: the stop's tag + name, a stack of 3–4 polaroid photos dropping in one after another, and
// 4–5 short points ticking in. Optional teaser sticker ("MOST PEOPLE MISS THIS") opens the scene and
// then shrinks into a badge — a mid-video re-hook. Palms, sun, gulls and waves decorate the page.
// No sound effects.
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { cueFrame } from "../../components/Portraits";
import { assetSrc } from "../../components/SceneVisual";
import { EmphasisText } from "../../components/EmphasisText";
import { useTheme } from "../../theme";
import type { SceneProps } from "../listicle/scenes";

const W = 1080;
const ROAD_X = 118;
const STEP_Y = 560;
const PIN_Y = 520; // where the current stop's pin sits on screen
const TRAVEL = 24;
const NAVY = "#0B1622";
const SAND = "#F3E5C8";
const SAND_DARK = "#E2CFA6";
const TEAL = "#0FA88A";
const SEA = "#1A88D9";
const HOT = "#E53935";

const roadX = (y: number) => ROAD_X + 34 * Math.sin(y / 170);
const stopY = (i: number) => 600 + i * STEP_Y;

const src = (asset: string, projectPath: string) => (asset.startsWith("projects/") || asset.startsWith("library/") ? asset : assetSrc(asset, projectPath));

export const TripStopScene: React.FC<SceneProps> = ({ scene, projectPath, index, words, project }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const stops = project?.roadmap?.stops ?? [];
  const k = Math.max(0, stops.findIndex((s) => s.id === scene.roadmap?.stop));
  const stop = stops[k];
  const step = scene.roadmap ?? { stop: "" };
  const prevIsRoad = index > 0 && project?.scenes[index - 1]?.kind === "roadmap";

  // the drive
  const drive = interpolate(frame, [0, TRAVEL], [0, 1], { easing: Easing.inOut(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const yFrom = k > 0 ? stopY(k - 1) : stopY(0) - 500;
  const yTo = stopY(k);
  const markerY = yFrom + (yTo - yFrom) * drive;
  const camY = PIN_Y - (prevIsRoad || k > 0 ? markerY : yTo);

  // teaser sticker, then the card
  const teaserEnd = step.teaser ? Math.max(TRAVEL + 10, cueFrame({ cue: step.teaserEnd ?? "" } as never, words, fps, Math.round(2.2 * fps))) : 0;
  const cardAt = Math.max(TRAVEL + 2, teaserEnd);
  const card = spring({ frame: frame - cardAt, fps, config: { damping: 13, mass: 0.7 } });

  const photos = [scene.visual?.asset, ...(scene.strip ?? []).map((p) => p.asset)].filter((a): a is string => !!a);
  const gStart = cardAt + 4;
  const gEnd = Math.max(gStart + 20, durationInFrames - 40);
  const photoAt = (i: number) => gStart + Math.round(((gEnd - gStart) * i) / Math.max(1, photos.length));

  const points = step.points ?? [];
  const pEnd = Math.max(cardAt + 20, Math.round(durationInFrames * 0.8));
  const pointAt = (i: number) => {
    const fallback = cardAt + 14 + Math.round(((pEnd - cardAt - 14) * i) / Math.max(1, points.length));
    return points[i].cue ? Math.max(cardAt + 8, cueFrame({ cue: points[i].cue } as never, words, fps, fallback)) : fallback;
  };

  const day = stop?.tag ?? "";
  const dayNames = Array.from(new Set(stops.map((s) => s.tag)));
  const worldH = stopY(stops.length) + 800;
  const pulse = 0.5 + 0.5 * Math.sin(frame / 5);
  const ride = stop?.ride ?? "🛵";

  // road path (sampled)
  const roadPts: string[] = [];
  for (let y = -600; y <= worldH; y += 20) roadPts.push(`${roadX(y).toFixed(1)},${y}`);
  const road = "M" + roadPts.join("L");
  const travelled: string[] = [];
  for (let y = -600; y <= markerY; y += 20) travelled.push(`${roadX(y).toFixed(1)},${y}`);
  travelled.push(`${roadX(markerY).toFixed(1)},${markerY}`);

  return (
    <AbsoluteFill style={{ backgroundColor: "#FFFFFF", overflow: "hidden" }}>
      {project?.roadmap?.decor === "city" ? <City frame={frame} /> : project?.roadmap?.decor === "cliffs" ? <Cliffs frame={frame} /> : <Beach frame={frame} />}

      {/* the road world */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 260, height: worldH, transform: `translateY(${camY}px)` }}>
        <svg width={260} height={worldH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <path d={road} fill="none" stroke={SAND_DARK} strokeWidth={86} strokeLinecap="round" />
          <path d={road} fill="none" stroke={SAND} strokeWidth={74} strokeLinecap="round" />
          <path d={road} fill="none" stroke="#FFFFFF" strokeWidth={6} strokeDasharray="26 24" strokeLinecap="round" />
          <path d={"M" + travelled.join("L")} fill="none" stroke={TEAL} strokeWidth={14} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${TEAL}88)` }} />
        </svg>
        {stops.map((s, i) => {
          const y = stopY(i);
          const reached = i < k || (i === k && frame >= TRAVEL);
          const current = i === k;
          const pop = current ? spring({ frame: frame - TRAVEL, fps, config: { damping: 9, mass: 0.5 } }) : 1;
          return (
            <div key={s.id} style={{ position: "absolute", left: roadX(y) - 40, top: y - 40, width: 80, height: 80 }}>
              {current && reached && <div style={{ position: "absolute", inset: -14 - 10 * pulse, borderRadius: "50%", border: `5px solid ${TEAL}`, opacity: 0.7 - 0.5 * pulse }} />}
              <div
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: "50%",
                  transform: `scale(${current ? 0.7 + 0.3 * pop : 0.85})`,
                  backgroundColor: reached ? theme.accent : "#FFFFFF",
                  border: `6px solid ${reached ? "#FFFFFF" : "#C9CED6"}`,
                  boxShadow: reached ? `0 6px 18px rgba(11,22,34,0.3)` : "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: theme.headlineFont,
                  fontSize: 40,
                  color: reached ? "#FFFFFF" : "#9AA3AF",
                }}
              >
                {reached ? i + 1 : "?"}
              </div>
            </div>
          );
        })}
        {/* the vehicle */}
        <div style={{ position: "absolute", left: roadX(markerY) - 44, top: markerY - 44, width: 88, height: 88, fontSize: 70, lineHeight: "88px", textAlign: "center", opacity: interpolate(frame, [TRAVEL + 2, TRAVEL + 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), transform: `rotate(${Math.sin(frame / 2) * 4}deg)` }}>
          {ride}
        </div>
      </div>
      {/* fade the road under the header */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 260, height: 300, background: "linear-gradient(#FFFFFF 50%, #FFFFFF00)" }} />

      {/* header: title, day pills, stop counter */}
      <div style={{ position: "absolute", top: 110, left: 50, right: 50, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ fontFamily: theme.headlineFont, fontSize: 56, color: NAVY, textTransform: "uppercase", letterSpacing: 1 }}>
          {project?.roadmap?.title ?? "The Roadmap"}
        </div>
        <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 32, color: TEAL }}>
          STOP {k + 1}/{stops.length}
        </div>
      </div>
      <div style={{ position: "absolute", top: 186, left: 50, right: 50, display: "flex", gap: 12 }}>
        {dayNames.map((d) => {
          const on = d === day;
          const past = dayNames.indexOf(d) < dayNames.indexOf(day);
          return (
            <div key={d} style={{ flex: 1, padding: "8px 0 4px", textAlign: "center", borderRadius: 12, fontFamily: theme.headlineFont, fontSize: 30, backgroundColor: on ? theme.accent : past ? `${theme.accent}22` : "#EEF3F8", color: on ? "#FFFFFF" : past ? theme.accent : "#9AA3AF" }}>
              {d}
            </div>
          );
        })}
      </div>

      {/* the stop: tag, name */}
      {stop && (
        <div style={{ position: "absolute", left: 250, right: 46, top: 280, transform: `translateX(${(1 - card) * 120}px)`, opacity: Math.min(1, card * 2) }}>
          <div style={{ display: "inline-block", backgroundColor: TEAL, color: "#FFFFFF", fontFamily: theme.headlineFont, fontSize: 36, padding: "6px 20px 2px", borderRadius: 10 }}>
            📍 {stop.label ?? stop.tag}
          </div>
          <div style={{ marginTop: 10, fontFamily: theme.headlineFont, fontSize: stop.title.length > 12 ? 82 : 96, lineHeight: 0.95, color: NAVY, textTransform: "uppercase" }}>{stop.title}</div>
        </div>
      )}

      {/* polaroid stack */}
      <div style={{ position: "absolute", left: 262, top: 500, width: 770, height: 520 }}>
        {photos.map((p, i) => {
          const at = photoAt(i);
          const pop = spring({ frame: frame - at, fps, config: { damping: 14, mass: 0.8 } });
          if (frame < at - 1) return null;
          const rot = [-3, 2.5, -1.5, 3, -2][i % 5];
          const top = i === photos.length - 1 || frame < photoAt(i + 1);
          const zoom = interpolate(frame, [at, at + 150], [1.12, 1], { extrapolateRight: "clamp" });
          return (
            <div
              key={p}
              style={{
                position: "absolute",
                inset: 0,
                padding: "14px 14px 54px",
                backgroundColor: "#FFFFFF",
                borderRadius: 8,
                boxShadow: "0 18px 40px rgba(11,22,34,0.28)",
                transform: `translate(${(1 - pop) * 700}px, ${(1 - pop) * -80}px) rotate(${rot + (1 - pop) * 14}deg)`,
              }}
            >
              <div style={{ width: "100%", height: "100%", overflow: "hidden", borderRadius: 3 }}>
                <Img src={staticFile(src(p, projectPath))} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${top ? zoom : 1})` }} />
              </div>
              <div style={{ position: "absolute", left: 18, right: 18, bottom: 8, display: "flex", justifyContent: "space-between", fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 26, color: "#6B7380" }}>
                <span>{(scene.strip?.[i - 1]?.label ?? stop?.title ?? "").toString()}</span>
                <span>{i + 1}/{photos.length}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* points */}
      <div style={{ position: "absolute", left: 250, right: 40, top: 1056, display: "flex", flexDirection: "column", gap: 16 }}>
        {points.map((pt, i) => {
          const at = pointAt(i);
          const pop = spring({ frame: frame - at, fps, config: { damping: 13, mass: 0.6 } });
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, transform: `translateX(${(1 - pop) * 260}px)`, opacity: Math.min(1, pop * 2) }}>
              <div style={{ flex: "0 0 74px", height: 74, borderRadius: 20, backgroundColor: "#EEF6FD", border: `3px solid ${theme.accent}33`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40 }}>{pt.icon}</div>
              <div style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 36, lineHeight: 1.12, color: NAVY }}>
                <EmphasisText text={pt.text} emphasisColor={theme.accent} />
              </div>
            </div>
          );
        })}
      </div>

      {/* teaser sticker: big first, then a badge on the photo */}
      {step.teaser && <Teaser text={step.teaser} end={teaserEnd} />}
    </AbsoluteFill>
  );
};

const Teaser: React.FC<{ text: string; end: number }> = ({ text, end }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - 2, fps, config: { damping: 8, mass: 0.6 } });
  const shrink = interpolate(frame, [end - 4, end + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const shake = frame < end ? Math.sin(frame * 1.7) * 2 * (1 - shrink) : 0;
  const x = interpolate(shrink, [0, 1], [W / 2, 870]);
  const y = interpolate(shrink, [0, 1], [760, 520]);
  const s = interpolate(shrink, [0, 1], [1, 0.42]) * pop;
  return (
    <>
      <AbsoluteFill style={{ backgroundColor: `rgba(11,22,34,${0.55 * (1 - shrink) * pop})` }} />
      <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${s}) rotate(${-5 + shake}deg)` }}>
        <div style={{ width: 880, padding: "34px 40px 24px", borderRadius: 28, backgroundColor: HOT, boxShadow: "0 20px 50px rgba(0,0,0,0.4)", border: "8px solid #FFFFFF", fontFamily: theme.headlineFont, fontSize: 92, lineHeight: 0.98, color: "#FFFFFF", textAlign: "center", textTransform: "uppercase" }}>
          <EmphasisText text={text} emphasisColor="#FFE082" />
        </div>
      </div>
    </>
  );
};

// City page decoration: sun, birds, a soft skyline and round trees (no sea), for city guides (Bengaluru).
const City: React.FC<{ frame: number }> = ({ frame }) => {
  // building blocks: x, width, height (from the bottom); a few have a dome or a spire
  const blocks: [number, number, number, ("dome" | "spire" | null)][] = [
    [-10, 120, 210, null], [100, 90, 300, null], [180, 140, 240, "dome"], [310, 70, 360, "spire"], [370, 130, 260, null],
    [490, 100, 330, null], [580, 160, 220, "dome"], [730, 90, 380, null], [810, 120, 280, null], [920, 80, 340, "spire"], [990, 110, 230, null],
  ];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 60%, #EEF5EC 84%, #E2EEDD 100%)" }} />
      <div style={{ position: "absolute", right: -70, top: -70, width: 260, height: 260, borderRadius: "50%", background: "radial-gradient(circle, #FFE082 0%, #FFD54F 45%, #FFD54F00 72%)", opacity: 0.55 }} />
      <svg width={W} height={400} style={{ position: "absolute", left: 0, top: 230 }}>
        {[0, 1, 2].map((i) => {
          const x = ((frame * (1.2 + i * 0.3) + i * 260) % (W + 200)) - 100;
          const y = 40 + i * 34 + Math.sin(frame / 12 + i) * 8;
          const flap = 7 + Math.sin(frame / 4 + i) * 4;
          return <path key={i} d={`M ${x - 15} ${y} Q ${x - 7} ${y - flap} ${x} ${y} Q ${x + 7} ${y - flap} ${x + 15} ${y}`} fill="none" stroke="#8FA3B8" strokeWidth={3.5} strokeLinecap="round" opacity={0.5} />;
        })}
      </svg>
      <svg width={W} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <g opacity={0.13} fill={SEA}>
          {blocks.map(([x, w, h, top], i) => (
            <g key={i}>
              <rect x={x} y={1920 - h} width={w} height={h} />
              {top === "dome" && <ellipse cx={x + w / 2} cy={1920 - h} rx={w * 0.32} ry={w * 0.3} />}
              {top === "spire" && <path d={`M ${x + w / 2 - 10} ${1920 - h} L ${x + w / 2} ${1920 - h - 70} L ${x + w / 2 + 10} ${1920 - h} Z`} />}
            </g>
          ))}
        </g>
        {[[930, 1840, 1.2], [1035, 1870, 0.85], [70, 1880, 0.8]].map(([x, y, k], i) => {
          const sway = Math.sin(frame / 20 + i) * 2;
          return (
            <g key={i} opacity={0.22} transform={`translate(${x} ${y}) scale(${k}) rotate(${sway})`}>
              <rect x={-9} y={-120} width={18} height={120} fill="#6D4C41" />
              <circle cx={0} cy={-170} r={78} fill={TEAL} />
              <circle cx={-55} cy={-130} r={52} fill={TEAL} />
              <circle cx={55} cy={-130} r={52} fill={TEAL} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// Cliffs page decoration: sun, kites, red sandstone escarpments, a small temple tower and a lake strip,
// for rocky inland guides (Badami). Quiet, behind the content.
const Cliffs: React.FC<{ frame: number }> = ({ frame }) => {
  const ridge = (pts: [number, number][]) => "M -20 1920 " + pts.map(([x, y]) => `L ${x} ${y}`).join(" ") + ` L ${W + 20} 1920 Z`;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 58%, #FBEFE6 82%, #F6E2D3 100%)" }} />
      <div style={{ position: "absolute", right: -70, top: -70, width: 260, height: 260, borderRadius: "50%", background: "radial-gradient(circle, #FFE082 0%, #FFB74D 45%, #FFB74D00 72%)", opacity: 0.55 }} />
      <svg width={W} height={400} style={{ position: "absolute", left: 0, top: 230 }}>
        {[0, 1].map((i) => {
          const x = ((frame * (1.0 + i * 0.4) + i * 380) % (W + 200)) - 100;
          const y = 50 + i * 40 + Math.sin(frame / 14 + i) * 10;
          const flap = 6 + Math.sin(frame / 5 + i) * 3;
          return <path key={i} d={`M ${x - 18} ${y} Q ${x - 8} ${y - flap} ${x} ${y} Q ${x + 8} ${y - flap} ${x + 18} ${y}`} fill="none" stroke="#A1887F" strokeWidth={3.5} strokeLinecap="round" opacity={0.5} />;
        })}
      </svg>
      <svg width={W} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d={ridge([[0, 1650], [120, 1640], [150, 1600], [330, 1595], [360, 1660], [520, 1665], [560, 1610], [760, 1600], [790, 1650], [940, 1655], [980, 1590], [W, 1585]])} fill="#C1694F" opacity={0.12} />
        <path d={ridge([[0, 1760], [200, 1755], [230, 1710], [420, 1700], [450, 1745], [700, 1750], [730, 1705], [900, 1700], [930, 1750], [W, 1760]])} fill="#A0522D" opacity={0.16} />
        {/* horizontal sandstone bands */}
        {[1725, 1738].map((y, i) => <line key={i} x1={230} x2={420} y1={y} y2={y} stroke="#8D4A2B" strokeWidth={3} opacity={0.12} />)}
        {/* a small stepped temple tower on the ridge */}
        <g transform="translate(820 1600)" opacity={0.2} fill="#8D4A2B">
          <rect x={-40} y={-30} width={80} height={30} />
          <rect x={-30} y={-58} width={60} height={28} />
          <rect x={-20} y={-82} width={40} height={24} />
          <rect x={-11} y={-100} width={22} height={18} />
          <circle cx={0} cy={-108} r={9} />
        </g>
        {/* lake strip */}
        <rect x={0} y={1855} width={W} height={65} fill="#4FA3B5" opacity={0.12} />
        {[0, 1, 2].map((i) => {
          const x = ((frame * 0.6 + i * 360) % (W + 120)) - 60;
          return <line key={i} x1={x} x2={x + 60} y1={1880 + i * 12} y2={1880 + i * 12} stroke="#FFFFFF" strokeWidth={3} opacity={0.5} strokeLinecap="round" />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// Goa page decoration: sun, gulls, palms, sand and waves (all quiet, behind the content).
const Beach: React.FC<{ frame: number }> = ({ frame }) => {
  const wave = (amp: number, len: number, phase: number, y: number) => {
    let d = `M -20 ${y}`;
    for (let x = -20; x <= W + 20; x += 20) d += ` L ${x} ${(y + amp * Math.sin((x + phase) / len)).toFixed(1)}`;
    return d + ` L ${W + 20} 1940 L -20 1940 Z`;
  };
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 62%, #FFF6E3 82%, #FCEBC7 100%)" }} />
      {/* sun */}
      <div style={{ position: "absolute", right: -70, top: -70, width: 260, height: 260, borderRadius: "50%", background: "radial-gradient(circle, #FFE082 0%, #FFD54F 45%, #FFD54F00 72%)", opacity: 0.55 }} />
      {/* gulls */}
      <svg width={W} height={400} style={{ position: "absolute", left: 0, top: 230 }}>
        {[0, 1, 2].map((i) => {
          const x = ((frame * (1.2 + i * 0.3) + i * 260) % (W + 200)) - 100;
          const y = 40 + i * 34 + Math.sin(frame / 12 + i) * 8;
          const flap = 8 + Math.sin(frame / 4 + i) * 5;
          return <path key={i} d={`M ${x - 18} ${y} Q ${x - 9} ${y - flap} ${x} ${y} Q ${x + 9} ${y - flap} ${x + 18} ${y}`} fill="none" stroke="#8FA3B8" strokeWidth={3.5} strokeLinecap="round" opacity={0.5} />;
        })}
      </svg>
      {/* palms */}
      <Palm x={960} y={1830} scale={1.25} sway={Math.sin(frame / 22) * 2.5} />
      <Palm x={1050} y={1860} scale={0.85} sway={Math.sin(frame / 18 + 1) * 3} flip />
      {/* waves */}
      <svg width={W} height={1940} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d={wave(12, 60, frame * 2, 1842)} fill={SEA} opacity={0.12} />
        <path d={wave(10, 48, -frame * 2.6 + 80, 1866)} fill={SEA} opacity={0.18} />
        <path d={wave(8, 40, frame * 3.2 + 30, 1890)} fill="#FFFFFF" opacity={0.6} />
      </svg>
    </AbsoluteFill>
  );
};

const Palm: React.FC<{ x: number; y: number; scale: number; sway: number; flip?: boolean }> = ({ x, y, scale, sway, flip }) => (
  <svg width={360} height={460} viewBox="0 0 360 460" style={{ position: "absolute", left: x - 180, top: y - 460, transform: `scale(${flip ? -scale : scale}, ${scale}) rotate(${sway}deg)`, transformOrigin: "50% 100%", opacity: 0.2 }}>
    <path d="M182 460 C178 380 172 280 196 170" fill="none" stroke={TEAL} strokeWidth={18} strokeLinecap="round" />
    {[
      "M196 170 C150 120 90 120 40 160 C100 140 150 150 196 170Z",
      "M196 170 C170 100 120 70 70 70 C130 90 170 120 196 170Z",
      "M196 170 C210 100 250 60 310 60 C260 90 220 120 196 170Z",
      "M196 170 C250 130 300 140 340 190 C290 160 240 160 196 170Z",
      "M196 170 C220 200 230 250 220 300 C210 250 200 210 196 170Z",
      "M196 170 C160 200 140 240 140 290 C160 240 180 200 196 170Z",
    ].map((d, i) => (
      <path key={i} d={d} fill={TEAL} />
    ))}
    <circle cx={190} cy={178} r={9} fill="#8D6E63" />
    <circle cx={203} cy={182} r={8} fill="#8D6E63" />
  </svg>
);
