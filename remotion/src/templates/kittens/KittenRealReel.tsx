// KittenRealReel: the Snowy & Ginger reel cut from realistic AI clips (workspace/kitten-reel/real/clips/<id>.mp4)
// on the same voice track as KittenReel. Shot timing and which clips exist come from realShots.ts
// (workspace/kitten-reel/real/build.py). A missing clip shows a placeholder card naming the shot.
// Voice only: no music, no sound effects.
import { loadFont } from "@remotion/google-fonts/Fredoka";
import React from "react";
import { AbsoluteFill, Audio, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Bubble, FishTreat, OutsideBadge, YarnBall } from "./KittenReel";
import { REAL_SHOTS, RealShot } from "./realShots";
import { KITTEN_LINES, KITTEN_TOTAL } from "./voiceData";

const FONT = loadFont("normal", { weights: ["500", "600", "700"], subsets: ["latin"] }).fontFamily;
export const KITTEN_REAL_FRAMES = KITTEN_TOTAL;
const clampX = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Shot: React.FC<{ s: RealShot }> = ({ s }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = s.end - s.start;
  // slow, steady push-in on every shot; a snap zoom on Snowy's shock line
  const snap = s.line === "s3" ? spring({ frame: f, fps, config: { damping: 14, stiffness: 260 } }) * 0.14 : 0;
  const zoom = 1.0 + (f / n) * 0.05 + snap;
  if (!s.clip) {
    return (
      <AbsoluteFill style={{ background: "radial-gradient(circle at 25% 15%, #f3b56b 0%, #8a5a3a 45%, #3a2a22 100%)", alignItems: "center", justifyContent: "flex-end", padding: "90px 90px 380px" }}>
        <div style={{ fontFamily: FONT, color: "#fff", textAlign: "center" }}>
          <div style={{ fontSize: 120, fontWeight: 700, opacity: 0.9 }}>SHOT {s.id}</div>
          <div style={{ fontSize: 40, fontWeight: 600, opacity: 0.85, marginTop: 10 }}>waiting for clips/{s.id}.mp4</div>
          <div style={{ fontSize: 38, fontWeight: 500, opacity: 0.75, marginTop: 40, lineHeight: 1.3 }}>{s.desc}</div>
        </div>
      </AbsoluteFill>
    );
  }
  const slotSec = n / fps;
  const rate = s.clipSec > 0 && s.clipSec < slotSec ? Math.max(0.5, s.clipSec / slotSec) : 1;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <OffthreadVideo src={staticFile(s.clip)} muted playbackRate={rate} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }} />
    </AbsoluteFill>
  );
};

export const KittenRealReel: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const badges: Record<string, React.ReactNode> = {
    g3: <FishTreat bite />,
    g4: (
      <g transform="translate(-30 -6) scale(0.85)">
        <YarnBall />
      </g>
    ),
    g5: <OutsideBadge />,
  };
  const headFor = (lineStart: number) => {
    const s = REAL_SHOTS.find((x) => lineStart >= x.start && lineStart < x.end) ?? REAL_SHOTS[0];
    return { x: s.head[0], y: s.head[1] };
  };
  const hug = REAL_SHOTS[REAL_SHOTS.length - 1].start;
  const endT = f - (hug + 18);
  const endIn = spring({ frame: endT, fps, config: { damping: 12 } });
  const povOut = interpolate(endT, [0, 8], [1, 0], clampX);

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("kitten-reel/audio/dialogue.wav")} />
      {REAL_SHOTS.map((s) => (
        <Sequence key={s.id} from={s.start} durationInFrames={s.end - s.start}>
          <Shot s={s} />
        </Sequence>
      ))}
      {/* warm vignette so the clips feel like one film */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(40,20,5,0.45) 100%)" }} />

      {KITTEN_LINES.map((line, i) => {
        const next = KITTEN_LINES[i + 1];
        const until = next ? Math.min(next.start, line.start + line.frames + 40) : line.start + line.frames + 24;
        if (f < line.start - 4 || f > until) return null;
        return <Bubble key={line.id} line={line} f={f} fps={fps} head={headFor(line.start)} badge={badges[line.id]} until={until} />;
      })}

      {povOut > 0 && (
        <div style={{ position: "absolute", top: 200, left: 70, right: 70, display: "flex", justifyContent: "center", opacity: povOut, transform: `translateY(${(1 - spring({ frame: f, fps, config: { damping: 12 } })) * -60}px)` }}>
          <div style={{ background: "#3b2730", color: "#fff", fontFamily: FONT, fontWeight: 600, fontSize: 50, lineHeight: 1.15, padding: "20px 38px", borderRadius: 36, textAlign: "center" }}>
            POV: you think your <span style={{ color: "#ffb36b" }}>big sister</span> is mad at you
          </div>
        </div>
      )}

      {endT >= 0 && (
        <div style={{ position: "absolute", top: 250, left: 60, right: 60, display: "flex", justifyContent: "center" }}>
          <div style={{ transform: `scale(${endIn}) rotate(${(1 - endIn) * -6}deg)`, background: "#fff", border: "7px solid #3b2730", borderRadius: 48, padding: "34px 44px", textAlign: "center", fontFamily: FONT, color: "#3b2730", boxShadow: "0 14px 0 rgba(59,39,48,0.18)" }}>
            <div style={{ fontSize: 70, fontWeight: 700, lineHeight: 1.08 }}>
              Tag your sibling who
              <br />
              <span style={{ color: "#f08a2c" }}>confesses everything</span>
            </div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
