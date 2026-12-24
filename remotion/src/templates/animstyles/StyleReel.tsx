// StyleReel: one 30-second 9:16 reel per animation style (1080x1920 @ 30 fps, 900 frames).
// Hook → the style walking full screen with captions → "how to make it" in 3 steps → next-style CTA.
// The walk is code-drawn (StyledWalk) until the owner's AI clip exists; pass `clip` to use the real
// clip instead. Voice segments + a music bed only, no sound effects.
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { type StyleId, StyledWalk } from "./StyledWalk";

const MONT = loadMontserrat("normal", { weights: ["600", "800", "900"], subsets: ["latin"] }).fontFamily;

export const STYLE_REEL_FRAMES = 900;

export type StyleReelProps = {
  style: StyleId;
  n: number;
  total: number;
  name: string;
  accent: string;
  hook: string[]; // on-screen hook lines
  body: string; // narration of the main section (captions)
  steps: string[]; // 3 how-to steps
  promptLead: string; // first words of the style's image prompt, shown on step 2
  cta: string;
  next: string | null;
  voice: { src: string; start: number; dur: number; part: "hook" | "body" | "how" | "cta" }[];
  music: string | null;
  clip: string | null; // owner's AI clip for this style, if made
  handle: string;
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const FPS = 30;

const seg = (p: StyleReelProps, part: StyleReelProps["voice"][number]["part"]) => p.voice.find((v) => v.part === part);

// Captions: the body split into short chunks, timed by character count across its audio.
const chunks = (text: string) => {
  const words = text.split(/\s+/);
  const out: string[] = [];
  let cur: string[] = [];
  for (const w of words) {
    cur.push(w);
    if (cur.join(" ").length > 26 || /[.,:!?]$/.test(w)) {
      out.push(cur.join(" "));
      cur = [];
    }
  }
  if (cur.length) out.push(cur.join(" "));
  return out;
};

const Captions: React.FC<{ text: string; dur: number; accent: string }> = ({ text, dur, accent }) => {
  const f = useCurrentFrame();
  const parts = chunks(text);
  const total = parts.reduce((a, c) => a + c.length + 4, 0);
  let acc = 0;
  const t = f / FPS;
  for (const c of parts) {
    const s = (acc / total) * dur;
    acc += c.length + 4;
    const e = (acc / total) * dur;
    if (t >= s && t < e) {
      const local = (t - s) * FPS;
      const pop = interpolate(local, [0, 5], [0.85, 1], clamp);
      return (
        <div style={{ position: "absolute", left: 60, right: 60, top: 1585, textAlign: "center" }}>
          <span
            style={{
              display: "inline-block",
              transform: `scale(${pop})`,
              fontFamily: MONT,
              fontWeight: 900,
              fontSize: 58,
              lineHeight: 1.12,
              color: "#fff",
              background: "rgba(0,0,0,0.62)",
              padding: "10px 22px",
              borderRadius: 18,
              boxDecorationBreak: "clone",
              WebkitBoxDecorationBreak: "clone",
              borderBottom: `6px solid ${accent}`,
            }}
          >
            {c.replace(/[,.]$/, "")}
          </span>
        </div>
      );
    }
  }
  return null;
};

export const StyleReel: React.FC<StyleReelProps> = (p) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const body = seg(p, "body");
  const how = seg(p, "how");
  const cta = seg(p, "cta");
  const hookEnd = Math.round((body?.start ?? 2.8) * fps) - 4;
  const howStart = Math.round((how?.start ?? 20) * fps) - 6;
  const ctaStart = Math.round((cta?.start ?? 27) * fps) - 6;
  const inHook = f < hookEnd;
  const inHow = f >= howStart && f < ctaStart;
  const inCta = f >= ctaStart;
  const dim = inHook ? 0.45 : inHow ? interpolate(f, [howStart, howStart + 10], [0, 0.62], clamp) : inCta ? 0.55 : 0;
  const num = `${String(p.n).padStart(2, "0")} / ${String(p.total).padStart(2, "0")}`;
  const titleIn = spring({ frame: f - hookEnd, fps, config: { damping: 16, stiffness: 150 } });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", fontFamily: MONT, color: "#fff" }}>
      {p.clip ? (
        <AbsoluteFill>
          <OffthreadVideo src={staticFile(p.clip)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${dim})` }} />
        </AbsoluteFill>
      ) : (
        <StyledWalk style={p.style} dim={dim} blur={inHow ? interpolate(f, [howStart, howStart + 10], [0, 6], clamp) : 0} />
      )}

      {p.music && (
        <Audio
          src={staticFile(p.music)}
          volume={(t) => interpolate(t, [0, 12, STYLE_REEL_FRAMES - 30, STYLE_REEL_FRAMES], [0, 0.13, 0.13, 0], clamp)}
        />
      )}
      {p.voice.map((v) => (
        <Sequence key={v.part} from={Math.round(v.start * fps)} layout="none">
          <Audio src={staticFile(v.src)} />
        </Sequence>
      ))}

      {/* Hook */}
      {inHook && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 70 }}>
          <div style={{ fontSize: 34, fontWeight: 800, letterSpacing: 6, color: p.accent, marginBottom: 26, opacity: interpolate(f, [0, 8], [0, 1], clamp) }}>
            ANIMATION STYLE {num}
          </div>
          {p.hook.map((line, i) => {
            const s = spring({ frame: f - 3 - i * 6, fps, config: { damping: 13, stiffness: 170 } });
            return (
              <div
                key={i}
                style={{
                  fontSize: i === p.hook.length - 1 ? 118 : 84,
                  fontWeight: 900,
                  lineHeight: 1.02,
                  textAlign: "center",
                  textTransform: "uppercase",
                  color: i === p.hook.length - 1 ? p.accent : "#fff",
                  transform: `translateY(${(1 - s) * 60}px) scale(${0.8 + 0.2 * s})`,
                  opacity: s,
                  textShadow: "0 6px 30px rgba(0,0,0,0.6)",
                }}
              >
                {line}
              </div>
            );
          })}
        </AbsoluteFill>
      )}

      {/* Style title in the headroom (above her head) */}
      {!inHook && !inHow && !inCta && (
        <div style={{ position: "absolute", top: 150, left: 0, right: 0, textAlign: "center", opacity: titleIn, transform: `translateY(${(1 - titleIn) * -30}px)` }}>
          <div style={{ display: "inline-block", fontSize: 28, fontWeight: 800, letterSpacing: 5, padding: "8px 18px", borderRadius: 999, background: p.accent, color: "#000" }}>STYLE {num}</div>
          <div style={{ fontSize: 86, fontWeight: 900, marginTop: 14, textShadow: "0 4px 24px rgba(0,0,0,0.55)" }}>{p.name}</div>
        </div>
      )}
      {body && !inHook && !inHow && !inCta && (
        <Sequence from={Math.round(body.start * fps)} layout="none">
          <Captions text={p.body} dur={body.dur} accent={p.accent} />
        </Sequence>
      )}

      {/* How to make it */}
      {inHow && (
        <AbsoluteFill style={{ padding: "300px 70px 0" }}>
          <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 5, color: p.accent, opacity: interpolate(f, [howStart, howStart + 8], [0, 1], clamp) }}>HOW TO MAKE IT</div>
          <div style={{ fontSize: 76, fontWeight: 900, marginBottom: 40 }}>{p.name}</div>
          {p.steps.map((st, i) => {
            const s = spring({ frame: f - howStart - 6 - i * 14, fps, config: { damping: 15, stiffness: 160 } });
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  gap: 26,
                  alignItems: "flex-start",
                  background: "rgba(255,255,255,0.1)",
                  border: "2px solid rgba(255,255,255,0.18)",
                  borderRadius: 26,
                  padding: "26px 30px",
                  marginBottom: 26,
                  opacity: s,
                  transform: `translateX(${(1 - s) * 120}px)`,
                }}
              >
                <div style={{ flex: "0 0 74px", height: 74, borderRadius: 37, background: p.accent, color: "#000", fontSize: 42, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>
                <div>
                  <div style={{ fontSize: 44, fontWeight: 800, lineHeight: 1.15 }}>{st}</div>
                  {i === 1 && <div style={{ fontSize: 30, fontWeight: 600, marginTop: 10, opacity: 0.8, fontStyle: "italic" }}>“{p.promptLead}…”</div>}
                </div>
              </div>
            );
          })}
        </AbsoluteFill>
      )}

      {/* CTA */}
      {inCta && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 70, textAlign: "center" }}>
          {(() => {
            const s = spring({ frame: f - ctaStart, fps, config: { damping: 14, stiffness: 160 } });
            return (
              <div style={{ transform: `scale(${0.85 + 0.15 * s})`, opacity: s }}>
                {p.next ? (
                  <>
                    <div style={{ fontSize: 36, fontWeight: 800, letterSpacing: 5, color: p.accent }}>NEXT · STYLE {String(p.n + 1).padStart(2, "0")}</div>
                    <div style={{ fontSize: 104, fontWeight: 900, lineHeight: 1.05, margin: "16px 0 30px" }}>{p.next}</div>
                  </>
                ) : (
                  <div style={{ fontSize: 96, fontWeight: 900, lineHeight: 1.05, marginBottom: 30 }}>All 10 styles ✓</div>
                )}
                <div style={{ display: "inline-block", fontSize: 44, fontWeight: 800, padding: "16px 34px", borderRadius: 999, border: `4px solid ${p.accent}` }}>{p.cta}</div>
                {p.handle && <div style={{ fontSize: 32, fontWeight: 600, marginTop: 26, opacity: 0.8 }}>{p.handle}</div>}
              </div>
            );
          })()}
        </AbsoluteFill>
      )}

      {/* progress bar */}
      <div style={{ position: "absolute", left: 0, bottom: 0, height: 8, width: `${(f / STYLE_REEL_FRAMES) * 100}%`, background: p.accent, opacity: 0.85 }} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: interpolate(f, [0, 6, STYLE_REEL_FRAMES - 8, STYLE_REEL_FRAMES], [1, 0, 0, 1], { ...clamp, easing: Easing.linear }) }} />
    </AbsoluteFill>
  );
};

export const STYLE_REEL_SAMPLE: StyleReelProps = {
  style: "claymation",
  n: 1,
  total: 10,
  name: "Claymation",
  accent: "#ffb347",
  hook: ["This whole office", "is made of clay"],
  body: "Claymation is the base for all ten styles. Hand-sculpted plasticine, fingerprint ridges, a tabletop miniature set, and crisp twelve frames a second stop-motion.",
  steps: ["Paste the Claymation prompt into any image model", "Restyle: upload it with one prompt", "Image-to-video: start frame, 9:16, 8 s"],
  promptLead: "Stop-motion miniature film still photographed on a physical tabletop stage",
  cta: "Follow for all 10",
  next: "Pixar-Style 3D",
  voice: [],
  music: null,
  clip: null,
  handle: "",
};
