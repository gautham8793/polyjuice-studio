// FeatureReel: 10-second, no-voice "new tool unlocked" reel (1080x1920 @ 30fps, 300 frames).
// Kinetic hook → three beat-cut feature cards → name + CTA outro. Cuts land on a 120 BPM grid
// (every 15 frames is a beat) so they hit the music bed. Music only, no voice, no SFX.
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const ANTON = loadAnton("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const MONT = loadMontserrat("normal", { weights: ["700", "800", "900"], subsets: ["latin"] }).fontFamily;

export type FeatureReelProps = {
  accent: string; // main highlight colour
  accent2: string; // second colour (gradients, chips)
  kicker: string; // top pill, e.g. "NEW IN THE STUDIO"
  hook: string[]; // hook lines (2–3 short lines)
  highlight: string; // word in the hook that gets the marker box
  emoji: string;
  beats: { title: string; sub: string }[]; // exactly 3
  images: string[]; // 3 paths relative to the content root
  name: string; // tool name, outro
  tagline: string; // one line under the name
  licence: string; // small chip in the outro
  music: string;
  logo: string;
  handle: string;
};

export const FEATURE_REEL_FRAMES = 300;
const BG = "#0B1622";
// Segment starts (frames). 120 BPM → 15 frames per beat.
const CUTS = [0, 60, 120, 180, 232, 300];

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Full-bleed photo with a Ken Burns drift and a punch-in on the cut.
const Photo: React.FC<{ src: string; dur: number; from?: [number, number]; to?: [number, number]; dim?: number; blur?: number }> = ({
  src,
  dur,
  from = [50, 50],
  to = [50, 50],
  dim = 0.35,
  blur = 0,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const punch = spring({ frame: f, fps, config: { damping: 14, stiffness: 180 } });
  const scale = interpolate(punch, [0, 1], [1.32, 1.12]) + interpolate(f, [0, dur], [0, 0.08]);
  const x = interpolate(f, [0, dur], [from[0], to[0]]);
  const y = interpolate(f, [0, dur], [from[1], to[1]]);
  const mblur = interpolate(f, [0, 5], [14, 0], clamp) + blur;
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: BG }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: `${x}% ${y}%`,
          transform: `scale(${scale})`,
          filter: `blur(${mblur}px) saturate(1.15) contrast(1.05)`,
        }}
      />
      <AbsoluteFill style={{ backgroundColor: `rgba(11,22,34,${dim})` }} />
    </AbsoluteFill>
  );
};

// White flash on each cut (2 frames) — the "beat drop" look.
const Flash: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 1, 4], [0.55, 0.35, 0], clamp);
  return <AbsoluteFill style={{ backgroundColor: "white", opacity: o }} />;
};

// Word-by-word pop: each word springs up with a little rotation.
const PopWords: React.FC<{ text: string; delay: number; size: number; highlight?: string; accent: string; color?: string; stagger?: number }> = ({
  text,
  delay,
  size,
  highlight,
  accent,
  color = "white",
  stagger = 3,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(" ");
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `0 ${size * 0.22}px`, lineHeight: 1.02 }}>
      {words.map((w, i) => {
        const s = spring({ frame: f - delay - i * stagger, fps, config: { damping: 11, stiffness: 220, mass: 0.6 } });
        const hl = highlight && w.toUpperCase().replace(/[^A-Z0-9]/g, "").includes(highlight.toUpperCase());
        const swipe = interpolate(f - delay - i * stagger - 4, [0, 8], [0, 100], { ...clamp, easing: Easing.out(Easing.cubic) });
        return (
          <span
            key={i}
            style={{
              position: "relative",
              display: "inline-block",
              fontFamily: ANTON,
              fontSize: size,
              color: hl ? BG : color,
              textTransform: "uppercase",
              transform: `translateY(${(1 - s) * 60}px) scale(${0.6 + 0.4 * s}) rotate(${(1 - s) * (i % 2 ? 6 : -6)}deg)`,
              opacity: Math.min(1, s * 1.5),
              padding: hl ? "0 14px" : 0,
              textShadow: hl ? "none" : "0 6px 30px rgba(0,0,0,0.55)",
              zIndex: 1,
            }}
          >
            {hl && (
              <span
                style={{
                  position: "absolute",
                  inset: "6% 0 2% 0",
                  background: accent,
                  zIndex: -1,
                  transform: "skewX(-6deg)",
                  clipPath: `inset(0 ${100 - swipe}% 0 0)`,
                  borderRadius: 10,
                }}
              />
            )}
            {w}
          </span>
        );
      })}
    </div>
  );
};

const Kicker: React.FC<{ text: string; accent: string }> = ({ text, accent }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - 2, fps, config: { damping: 14 } });
  const pulse = 0.5 + 0.5 * Math.sin(f / 4);
  return (
    <div
      style={{
        position: "absolute",
        top: 190,
        left: "50%",
        transform: `translateX(-50%) translateY(${(1 - s) * -40}px)`,
        opacity: s,
        display: "flex",
        alignItems: "center",
        gap: 16,
        padding: "16px 30px",
        borderRadius: 999,
        background: "rgba(11,22,34,0.72)",
        border: `3px solid ${accent}`,
        fontFamily: MONT,
        fontWeight: 900,
        fontSize: 34,
        letterSpacing: 3,
        color: "white",
        whiteSpace: "nowrap",
      }}
    >
      <span style={{ width: 18, height: 18, borderRadius: 9, background: accent, boxShadow: `0 0 ${10 + pulse * 18}px ${accent}` }} />
      {text}
    </div>
  );
};

const Progress: React.FC<{ accent: string; accent2: string }> = ({ accent, accent2 }) => {
  const f = useCurrentFrame();
  const w = interpolate(f, [0, FEATURE_REEL_FRAMES], [0, 100], clamp);
  return (
    <div style={{ position: "absolute", top: 90, left: 60, right: 60, height: 10, borderRadius: 5, background: "rgba(255,255,255,0.18)" }}>
      <div style={{ width: `${w}%`, height: "100%", borderRadius: 5, background: `linear-gradient(90deg, ${accent}, ${accent2})` }} />
    </div>
  );
};

const Hook: React.FC<{ p: FeatureReelProps }> = ({ p }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const e = spring({ frame: f - 22, fps, config: { damping: 8, stiffness: 160 } });
  const out = interpolate(f, [52, 60], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 70px", opacity: out }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: -60 }}>
        {p.hook.map((line, i) => (
          <PopWords key={i} text={line} delay={i * 7} size={p.hook.length > 2 ? 150 : 170} highlight={p.highlight} accent={p.accent} />
        ))}
      </div>
      <div style={{ fontSize: 150, marginTop: 30, transform: `scale(${e}) rotate(${Math.sin(f / 5) * 8}deg)` }}>{p.emoji}</div>
    </AbsoluteFill>
  );
};

const Beat: React.FC<{ p: FeatureReelProps; i: number; dur: number }> = ({ p, i, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = p.beats[i];
  const s = spring({ frame: f, fps, config: { damping: 15, stiffness: 170 } });
  const subIn = spring({ frame: f - 10, fps, config: { damping: 16 } });
  const out = interpolate(f, [dur - 6, dur], [1, 0], clamp);
  const slideX = (1 - s) * 500;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 560, opacity: out }}>
      <div
        style={{
          transform: `translateX(${slideX}px)`,
          filter: `blur(${(1 - s) * 18}px)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 26,
          width: 940,
        }}
      >
        <div
          style={{
            fontFamily: MONT,
            fontWeight: 900,
            fontSize: 40,
            letterSpacing: 4,
            color: BG,
            background: p.accent2,
            padding: "10px 26px",
            borderRadius: 12,
          }}
        >
          {String(i + 1).padStart(2, "0")} / 03
        </div>
        <PopWords text={b.title} delay={2} size={126} accent={p.accent} highlight={undefined} stagger={2} />
        <div
          style={{
            opacity: subIn,
            transform: `translateY(${(1 - subIn) * 30}px)`,
            fontFamily: MONT,
            fontWeight: 800,
            fontSize: 44,
            color: "white",
            textAlign: "center",
            background: "rgba(11,22,34,0.78)",
            padding: "16px 30px",
            borderRadius: 18,
            borderLeft: `8px solid ${p.accent}`,
            maxWidth: 900,
          }}
        >
          {b.sub}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Outro: React.FC<{ p: FeatureReelProps }> = ({ p }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 12, stiffness: 150 } });
  const t = spring({ frame: f - 10, fps, config: { damping: 16 } });
  const c = spring({ frame: f - 22, fps, config: { damping: 12 } });
  const nameSize = Math.min(190, Math.floor(1700 / p.name.length));
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 60px" }}>
      <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 36, letterSpacing: 8, color: p.accent2, opacity: s, marginBottom: 10 }}>
        NOW IN OUR STUDIO
      </div>
      <div
        style={{
          fontFamily: ANTON,
          fontSize: nameSize,
          lineHeight: 1,
          textAlign: "center",
          textTransform: "uppercase",
          letterSpacing: interpolate(s, [0, 1], [40, 2]),
          transform: `scale(${0.7 + 0.3 * s})`,
          opacity: s,
          backgroundImage: `linear-gradient(90deg, #fff, ${p.accent2} 60%, ${p.accent})`,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          filter: "drop-shadow(0 8px 30px rgba(0,0,0,0.6))",
        }}
      >
        {p.name}
      </div>
      <div
        style={{
          fontFamily: MONT,
          fontWeight: 800,
          fontSize: 46,
          color: "white",
          textAlign: "center",
          marginTop: 28,
          opacity: t,
          transform: `translateY(${(1 - t) * 30}px)`,
          maxWidth: 920,
        }}
      >
        {p.tagline}
      </div>
      <div
        style={{
          marginTop: 30,
          opacity: t,
          fontFamily: MONT,
          fontWeight: 800,
          fontSize: 30,
          color: BG,
          background: "white",
          padding: "10px 24px",
          borderRadius: 999,
        }}
      >
        {p.licence}
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 430,
          display: "flex",
          alignItems: "center",
          gap: 22,
          transform: `scale(${c})`,
          background: p.accent,
          padding: "18px 34px 18px 18px",
          borderRadius: 999,
          boxShadow: `0 10px 40px ${p.accent}88`,
        }}
      >
        <Img src={staticFile(p.logo)} style={{ width: 84, height: 84, borderRadius: 42, background: "white" }} />
        <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 40, color: "white" }}>Follow {p.handle}</div>
      </div>
    </AbsoluteFill>
  );
};

export const FeatureReel: React.FC<FeatureReelProps> = (p) => {
  const [a, b, c] = p.images;
  const seg = (i: number) => CUTS[i + 1] - CUTS[i];
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      {/* Photos */}
      <Sequence from={CUTS[0]} durationInFrames={seg(0)}>
        <Photo src={a} dur={seg(0)} from={[50, 45]} to={[50, 55]} dim={0.5} />
      </Sequence>
      <Sequence from={CUTS[1]} durationInFrames={seg(1)}>
        <Photo src={b} dur={seg(1)} from={[30, 50]} to={[60, 50]} dim={0.3} />
      </Sequence>
      <Sequence from={CUTS[2]} durationInFrames={seg(2)}>
        <Photo src={c} dur={seg(2)} from={[60, 40]} to={[40, 60]} dim={0.3} />
      </Sequence>
      <Sequence from={CUTS[3]} durationInFrames={seg(3)}>
        <Photo src={a} dur={seg(3)} from={[25, 60]} to={[75, 40]} dim={0.3} />
      </Sequence>
      <Sequence from={CUTS[4]} durationInFrames={seg(4)}>
        <Photo src={b} dur={seg(4)} dim={0.62} blur={10} />
      </Sequence>

      {/* Readability gradients */}
      <AbsoluteFill
        style={{
          background: "linear-gradient(180deg, rgba(11,22,34,0.75) 0%, rgba(11,22,34,0) 22%, rgba(11,22,34,0) 45%, rgba(11,22,34,0.85) 100%)",
        }}
      />

      {/* Text */}
      <Sequence from={0} durationInFrames={seg(0)}>
        <Hook p={p} />
        <Kicker text={p.kicker} accent={p.accent} />
      </Sequence>
      {[0, 1, 2].map((i) => (
        <Sequence key={i} from={CUTS[i + 1]} durationInFrames={seg(i + 1)}>
          <Beat p={p} i={i} dur={seg(i + 1)} />
        </Sequence>
      ))}
      <Sequence from={CUTS[4]} durationInFrames={seg(4)}>
        <Outro p={p} />
      </Sequence>

      {/* Cut flashes */}
      {CUTS.slice(1, 5).map((c) => (
        <Sequence key={c} from={c} durationInFrames={5}>
          <Flash />
        </Sequence>
      ))}

      <Progress accent={p.accent} accent2={p.accent2} />

      <Audio
        src={staticFile(p.music)}
        volume={(f) => interpolate(f, [0, 6, FEATURE_REEL_FRAMES - 18, FEATURE_REEL_FRAMES], [0, 0.9, 0.9, 0], clamp)}
      />
    </AbsoluteFill>
  );
};
