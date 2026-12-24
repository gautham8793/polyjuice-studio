// "roadmap" scenes: a journey drawn as a winding road. The project lists the stops once
// (project.roadmap.stops); each roadmap scene drives a marker from the previous stop to its own,
// draws the travelled road in a glowing line, then pops in that stop's card (tag, title, a
// counting number, a line) and the scene's photo as a tilted print. Stops ahead show as "?"
// so viewers want to see the next one. Back-to-back roadmap scenes form one camera move.
import { AbsoluteFill, Audio, Easing, Img, interpolate, random, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { cueFrame } from "../../components/Portraits";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { RoadStop, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { TripStopScene } from "./trip";

const W = 1080;
const STEP_Y = 760; // vertical distance between stops
const FIRST_Y = 700;
const LEFT_X = 290;
const RIGHT_X = 790;
const PIN_SCREEN_Y = 700; // where the current stop sits on screen
const TRAVEL = 26; // frames the drive between two stops takes
const BEND = 380;

type Pt = { x: number; y: number };
const stopPoint = (i: number): Pt => ({ x: i % 2 === 0 ? LEFT_X : RIGHT_X, y: FIRST_Y + i * STEP_Y });
const startPoint = (): Pt => ({ x: W / 2, y: FIRST_Y - 900 });
const from = (i: number) => (i === 0 ? startPoint() : stopPoint(i - 1));

const segPath = (a: Pt, b: Pt) => `M ${a.x} ${a.y} C ${a.x} ${a.y + BEND}, ${b.x} ${b.y - BEND}, ${b.x} ${b.y}`;
const bezier = (a: Pt, b: Pt, t: number): Pt => {
  const c1 = { x: a.x, y: a.y + BEND };
  const c2 = { x: b.x, y: b.y - BEND };
  const u = 1 - t;
  return {
    x: u * u * u * a.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * b.x,
    y: u * u * u * a.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * b.y,
  };
};

const Sfx: React.FC<{ at: number; sound: string; volume: number }> = ({ at, sound, volume }) => (
  <Sequence from={Math.max(0, at)} layout="none">
    <Audio src={staticFile(`library/sfx/${sound}.wav`)} volume={volume} />
  </Sequence>
);

// "₹6,196" → counts 0 → 6,196 in Indian grouping; anything without digits is shown as is
const countUp = (value: string, k: number) => {
  const m = value.match(/^([^\d]*)([\d,]+)(.*)$/);
  if (!m) return value;
  const n = Number(m[2].replace(/,/g, ""));
  return `${m[1]}${Math.round(n * k).toLocaleString("en-IN")}${m[3]}`;
};

export const RoadmapScene: React.FC<SceneProps> = (props) => (props.project?.roadmap?.layout === "trip" ? <TripStopScene {...props} /> : <ClassicRoadmapScene {...props} />);

const ClassicRoadmapScene: React.FC<SceneProps> = ({ scene, projectPath, index, words, project }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stops = project?.roadmap?.stops ?? [];
  const k = Math.max(0, stops.findIndex((s) => s.id === scene.roadmap?.stop));
  const stop = stops[k];
  const finale = !!scene.roadmap?.finale;
  const prevIsRoad = index > 0 && project?.scenes[index - 1]?.kind === "roadmap";

  // the drive: camera and marker glide from the previous stop (or in from above for the first)
  const drive = interpolate(frame, [0, TRAVEL], [0, 1], { easing: Easing.inOut(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const a = from(k);
  const b = stopPoint(k);
  const marker = bezier(a, b, drive);
  const camFrom = prevIsRoad || k > 0 ? PIN_SCREEN_Y - a.y : PIN_SCREEN_Y - b.y + 260;
  const camY = interpolate(drive, [0, 1], [camFrom, PIN_SCREEN_Y - b.y]);

  const arrive = TRAVEL;
  // the card lands with the marker; the number counts up when the narration says it (cue)
  const cardAt = arrive + 2;
  const countAt = Math.max(cardAt + 4, scene.roadmap?.cue ? cueFrame({ cue: scene.roadmap.cue } as never, words, fps, cardAt + 4) : cardAt + 4);
  const card = spring({ frame: frame - cardAt, fps, config: { damping: 12, mass: 0.7 } });
  const photo = spring({ frame: frame - cardAt - 7, fps, config: { damping: 13, mass: 0.8 } });
  const count = interpolate(frame, [countAt, countAt + (finale ? 36 : 22)], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const numberPop = spring({ frame: frame - countAt, fps, config: { damping: 8, mass: 0.5 } });
  const pinPop = spring({ frame: frame - arrive, fps, config: { damping: 9, mass: 0.5 } });
  const pulse = 0.5 + 0.5 * Math.sin(frame / 5);

  const worldH = FIRST_Y + stops.length * STEP_Y + 600;
  const asset = scene.visual?.type === "photo" || scene.visual?.type === "illustration" ? scene.visual.asset : null;
  const cardRight = b.x < W / 2; // pin on the left → card on the right
  const cardLeft = cardRight ? b.x + 80 : 50;
  const cardWidth = cardRight ? W - 50 - (b.x + 80) : b.x - 80 - 50;

  return (
    <AbsoluteFill style={{ backgroundColor: theme.background, overflow: "hidden" }}>
      {/* dotted ground, moving at half speed for depth */}
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${theme.surface} 3px, transparent 3.5px)`,
          backgroundSize: "56px 56px",
          backgroundPosition: `0px ${camY * 0.5}px`,
          opacity: 0.9,
        }}
      />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, ${theme.accent}22 0%, transparent 60%)` }} />

      {/* the world: road, pins, marker */}
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: worldH, transform: `translateY(${camY}px)` }}>
        <svg width={W} height={worldH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {stops.map((_, i) => {
            const d = segPath(from(i), stopPoint(i));
            const ahead = i > k;
            return (
              <g key={i} opacity={ahead ? 0.45 : 1}>
                <path d={d} fill="none" stroke="#000" strokeOpacity={0.35} strokeWidth={118} strokeLinecap="round" />
                <path d={d} fill="none" stroke={theme.surface} strokeWidth={100} strokeLinecap="round" />
                <path d={d} fill="none" stroke="#FFFFFF" strokeOpacity={0.55} strokeWidth={7} strokeDasharray="34 30" strokeLinecap="round" />
              </g>
            );
          })}
          {/* travelled road: a glowing line up to the marker */}
          {stops.slice(0, k + 1).map((_, i) => (
            <path
              key={`lit-${i}`}
              d={segPath(from(i), stopPoint(i))}
              fill="none"
              stroke={theme.secondary}
              strokeWidth={16}
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1 1"
              strokeDashoffset={i < k ? 0 : 1 - drive}
              style={{ filter: `drop-shadow(0 0 14px ${theme.secondary})` }}
            />
          ))}
        </svg>

        {stops.map((s, i) => {
          const p = stopPoint(i);
          const reached = i < k || (i === k && frame >= arrive);
          const current = i === k;
          const scale = current ? (frame >= arrive ? 0.6 + 0.4 * pinPop : 0.75) : 1;
          return (
            <div key={s.id} style={{ position: "absolute", left: p.x - 46, top: p.y - 46, width: 92, height: 92 }}>
              {current && reached && (
                <div style={{ position: "absolute", inset: -18 - 14 * pulse, borderRadius: "50%", border: `5px solid ${theme.secondary}`, opacity: 0.7 - 0.5 * pulse }} />
              )}
              <div
                style={{
                  width: 92,
                  height: 92,
                  borderRadius: "50%",
                  transform: `scale(${scale})`,
                  backgroundColor: reached ? theme.accent : theme.background,
                  border: `6px solid ${reached ? "#FFFFFF" : `${theme.text}55`}`,
                  boxShadow: reached ? `0 10px 30px rgba(0,0,0,0.5), 0 0 30px ${theme.accent}` : "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: theme.headlineFont,
                  fontWeight: 900,
                  fontSize: 46,
                  color: reached ? "#FFFFFF" : `${theme.text}88`,
                }}
              >
                {reached ? i + 1 : "?"}
              </div>
              {/* past stops keep a small tag so the road reads as a timeline */}
              {i < k && (
                <div
                  style={{
                    position: "absolute",
                    top: 18,
                    [p.x < W / 2 ? "left" : "right"]: 110,
                    whiteSpace: "nowrap",
                    fontFamily: theme.headlineFont,
                    fontWeight: 900,
                    fontSize: 40,
                    color: `${theme.text}AA`,
                  }}
                >
                  {s.tag}
                </div>
              )}
            </div>
          );
        })}

        {/* the marker */}
        <div
          style={{
            position: "absolute",
            left: marker.x - 34,
            top: marker.y - 34,
            width: 68,
            height: 68,
            borderRadius: "50%",
            backgroundColor: "#FFFFFF",
            border: `10px solid ${theme.secondary}`,
            boxShadow: `0 0 0 8px ${theme.secondary}44, 0 12px 26px rgba(0,0,0,0.5)`,
            opacity: frame >= arrive + 6 ? interpolate(frame, [arrive + 6, arrive + 12], [1, 0], { extrapolateRight: "clamp" }) : 1,
          }}
        />
      </div>

      {/* header: title + progress dots */}
      <AbsoluteFill style={{ height: 380, background: `linear-gradient(${theme.background} 55%, ${theme.background}00)` }} />
      <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 64, color: theme.text, letterSpacing: 1, textTransform: "uppercase" }}>
          {project?.roadmap?.title ?? "The Roadmap"}
        </div>
        <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
          {stops.map((s, i) => (
            <div
              key={s.id}
              style={{
                width: i === k ? 54 : 22,
                height: 22,
                borderRadius: 11,
                backgroundColor: i <= k ? (i === k ? theme.secondary : theme.accent) : `${theme.text}33`,
              }}
            />
          ))}
          <div style={{ marginLeft: 12, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 34, color: theme.secondary }}>
            STOP {k + 1}/{stops.length}
          </div>
        </div>
      </div>

      {/* the stop's card */}
      {stop && (
        <div
          style={{
            position: "absolute",
            left: cardLeft,
            width: cardWidth,
            top: PIN_SCREEN_Y - 150,
            transformOrigin: cardRight ? "left center" : "right center",
            transform: `scale(${card}) translateX(${(1 - card) * (cardRight ? -60 : 60)}px)`,
            opacity: Math.min(1, card * 2),
          }}
        >
          <StopCard stop={stop} count={count} pop={numberPop} finale={finale} align={cardRight ? "left" : "right"} />
        </div>
      )}

      {/* the scene's photo as a tilted print under the card */}
      {asset && (
        <div
          style={{
            position: "absolute",
            left: cardRight ? cardLeft + 20 : cardLeft + cardWidth - 480,
            top: PIN_SCREEN_Y + 210,
            width: 460,
            height: 300,
            padding: 12,
            backgroundColor: "#FFFFFF",
            borderRadius: 10,
            boxShadow: "0 22px 50px rgba(0,0,0,0.55)",
            transform: `rotate(${(cardRight ? 3 : -3) * photo}deg) scale(${photo})`,
            opacity: Math.min(1, photo * 2),
          }}
        >
          <Img src={staticFile(assetSrc(asset, projectPath))} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 4 }} />
        </div>
      )}

      {finale && <Confetti at={countAt} />}

      {/* sound: a whoosh for the drive, a pop on arrival, a tick as the number lands */}
      <Sfx at={0} sound="whoosh" volume={0.45} />
      <Sfx at={arrive - 2} sound="pop" volume={0.7} />
      <Sfx at={countAt} sound="click" volume={0.45} />
      {finale && <Sfx at={countAt - 4} sound="hit" volume={0.6} />}
      {finale && <Sfx at={countAt} sound="shimmer" volume={0.5} />}
    </AbsoluteFill>
  );
};

const StopCard: React.FC<{ stop: RoadStop; count: number; pop: number; finale: boolean; align: "left" | "right" }> = ({ stop, count, pop, finale, align }) => {
  const theme = useTheme();
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: align === "left" ? "flex-start" : "flex-end", textAlign: align }}>
      <div
        style={{
          backgroundColor: theme.accent,
          color: theme.textOnAccent,
          fontFamily: theme.headlineFont,
          fontWeight: 900,
          fontSize: 50,
          padding: "6px 24px 2px",
          borderRadius: 12,
          boxShadow: "0 8px 20px rgba(0,0,0,0.4)",
        }}
      >
        {stop.tag}
      </div>
      <div style={{ marginTop: 14, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 86, lineHeight: 1, color: theme.text, textTransform: "uppercase", textShadow: "0 6px 24px rgba(0,0,0,0.6)" }}>
        {stop.title}
      </div>
      {stop.value && (
        <div
          style={{
            marginTop: 10,
            fontFamily: theme.headlineFont,
            fontWeight: 900,
            fontSize: finale ? 118 : 116,
            lineHeight: 1,
            whiteSpace: "nowrap",
            transformOrigin: align === "left" ? "left center" : "right center",
            transform: `scale(${0.6 + 0.4 * pop})`,
            opacity: Math.min(1, pop * 3),
            color: theme.secondary,
            textShadow: `0 0 30px ${theme.secondary}66, 0 6px 0 rgba(0,0,0,0.35)`,
          }}
        >
          {countUp(stop.value, count)}
        </div>
      )}
      {stop.label && (
        <div style={{ marginTop: 10, fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 40, color: `${theme.text}DD`, textTransform: "uppercase" }}>{stop.label}</div>
      )}
    </div>
  );
};

const Confetti: React.FC<{ at: number }> = ({ at }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0 || t > 90) return null;
  const colors = [theme.accent, theme.secondary, "#FFFFFF"];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 70 }, (_, i) => {
        const angle = random(`a${i}`) * Math.PI * 2;
        const speed = 14 + random(`s${i}`) * 22;
        const x = W / 2 + Math.cos(angle) * speed * t;
        const y = PIN_SCREEN_Y + Math.sin(angle) * speed * t + 0.9 * t * t;
        const spin = random(`r${i}`) * 720 * (t / 30);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: 18,
              height: 30,
              borderRadius: 3,
              backgroundColor: colors[i % 3],
              transform: `rotate(${spin}deg)`,
              opacity: interpolate(t, [60, 90], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

export type { Word };
