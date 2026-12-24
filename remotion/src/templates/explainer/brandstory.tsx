// "bs" scenes: motion-graphic layouts for the Ads Easy Media brand-story series
// (30 Din, 30 Brand Kahaniyan). Any hook / item / beat / outro with a `bs` step is drawn here.
//   dialogue  hook: old-TV frame + the ad's famous line typed in, "YE LINE YAAD HAI?" stamp, logo
//   timeline  rolling year counter, timeline bar, polaroid photo, place pin
//   reveal    iris reveal of the photo, brand-colour dot burst, title + typed tagline
//   board     flip-board of news cards, each stamped with a joke
//   counter   number counting up, social reactions floating, share-to-story card
//   emotion   warm graded photo, light leaks, lines fading in word by word
//   asset     gold "brand asset" card flipping in on rays, tips ticked off
//   finale    end slide: AEM logo, viewer question, comment box, Save / Share / Follow (AEM colours only)
// No sound effects: voice + the project's music only.
import { AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const W = 1080;
const NAVY = "#0B1622";
const MINT = "#32CEAD";
const BLUE = "#1A88D9";
// text colour that reads on a brand colour (navy on light brands like yellow, white otherwise)
const onColor = (c: string) => {
  const n = parseInt(c.replace("#", "").slice(0, 6), 16);
  const l = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return l > 0.6 ? NAVY : "#FFFFFF";
};
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const useBs = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const bs = props.scene.bs!;
  const color = bs.color ?? theme.accent;
  const photo = props.scene.visual?.asset ? staticFile(assetSrc(props.scene.visual.asset, props.projectPath)) : undefined;
  const cue = (c: string | undefined, after: number, fallback: number) => cueAfter(c, props.words as Word[] | undefined, fps, after, fallback);
  return { frame, fps, dur: durationInFrames, theme, bs, color, photo, cue };
};

// Slow Ken Burns photo with a dark grade.
const Photo: React.FC<{ src?: string; dark?: number; zoom?: [number, number]; warm?: boolean }> = ({ src, dark = 0.55, zoom = [1.08, 1.2], warm }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const s = interpolate(frame, [0, durationInFrames], zoom);
  const x = interpolate(frame, [0, durationInFrames], [0, -30]);
  return (
    <AbsoluteFill style={{ backgroundColor: NAVY }}>
      {src && <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${s}) translateX(${x}px)`, filter: warm ? "sepia(0.35) saturate(1.2)" : undefined }} />}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(11,22,34,${dark}) 0%, rgba(11,22,34,${dark * 0.5}) 45%, rgba(11,22,34,${Math.min(1, dark + 0.3)}) 100%)` }} />
    </AbsoluteFill>
  );
};

// Film grain + scanlines for the "old ad" feel.
const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.18 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "overlay", opacity }}>
      <svg width="100%" height="100%">
        <filter id={`g${frame % 6}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 6} />
        </filter>
        <rect width="100%" height="100%" filter={`url(#g${frame % 6})`} />
      </svg>
    </AbsoluteFill>
  );
};

// Drawn shapes (dots, rings, plus signs) drifting up: no emoji.
const Floaters: React.FC<{ items: string[]; from: number; count?: number; size?: number }> = ({ items, from, count = 18, size = 70 }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const t = frame - from - i * 6;
        if (t < 0) return null;
        const life = 90;
        const p = (t % life) / life;
        const x = 120 + random(`x${i}`) * 840 + Math.sin(t / 10 + i) * 30;
        const y = 1550 - p * 1100;
        return (
          <Shape key={i} kind={i % 3} color={items[i % items.length]} size={size * (0.4 + random(`s${i}`) * 0.4)} x={x} y={y} opacity={interpolate(p, [0, 0.1, 0.8, 1], [0, 1, 1, 0])} rot={t * 3 + i * 30} />
        );
      })}
    </>
  );
};

const Shape: React.FC<{ kind: number; color: string; size: number; x: number; y: number; opacity: number; rot: number }> = ({ kind, color, size, x, y, opacity, rot }) => {
  const base = { position: "absolute" as const, left: x, top: y, width: size, height: size, opacity, transform: `rotate(${rot}deg)` };
  if (kind === 0) return <div style={{ ...base, borderRadius: "50%", backgroundColor: color, boxShadow: `0 0 18px ${color}` }} />;
  if (kind === 1) return <div style={{ ...base, borderRadius: "50%", border: `${Math.max(4, size / 7)}px solid ${color}` }} />;
  const b = Math.max(5, size / 5);
  return (
    <div style={base}>
      <div style={{ position: "absolute", left: (size - b) / 2, top: 0, width: b, height: size, borderRadius: b, backgroundColor: color }} />
      <div style={{ position: "absolute", top: (size - b) / 2, left: 0, height: b, width: size, borderRadius: b, backgroundColor: color }} />
    </div>
  );
};

// Tap ripple on a button (no hand emoji).
const Ripple: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const t = (frame - at) % 36;
  const r = interpolate(t, [0, 24], [10, 90], clamp);
  return <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", border: "6px solid #FFFFFF", opacity: interpolate(t, [0, 24], [0.9, 0], clamp) }} />;
};

const Title: React.FC<{ text: string; top: number; at: number; size?: number; color?: string; emph?: string }> = ({ text, top, at, size = 92, color = "#FFFFFF", emph }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  // *emphasis* may span several words ("*year-end tohfa*"): track it across the split
  let open = false;
  const words = text.split(" ").map((raw) => {
    const starts = raw.startsWith("*");
    const ends = raw.replace(/[?!.,:]+$/, "").endsWith("*");
    const em = open || starts;
    if (starts) open = true;
    if (ends) open = false;
    return { w: raw.replace(/\*/g, ""), em };
  });
  return (
    <div style={{ position: "absolute", top, left: 60, right: 60, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1.04, color, textTransform: "uppercase", textShadow: "0 6px 24px #00000088" }}>
      {words.map(({ w, em }, i) => {
        const q = pop(frame, at + i * 3, fps, 11);
        return (
          <span key={i} style={{ display: "inline-block", margin: "0 11px", opacity: Math.min(1, q * 2), transform: `translateY(${(1 - q) * 60}px) scale(${0.6 + 0.4 * q})`, color: em ? emph ?? theme.accent : undefined }}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

const Sticker: React.FC<{ text: string; at: number; x: number; y: number; bg: string; fg?: string; rot?: number; size?: number }> = ({ text, at, x, y, bg, fg = "#FFFFFF", rot = -6, size = 46 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  const q = spring({ frame: frame - at, fps, config: { damping: 9, mass: 0.6 } });
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${interpolate(q, [0, 1], [2.2, 1])})`, opacity: Math.min(1, q * 3), padding: "14px 30px", borderRadius: 18, backgroundColor: bg, color: fg, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, whiteSpace: "nowrap", boxShadow: "0 14px 34px #00000066", border: "5px solid #FFFFFF" }}>
      {text}
    </div>
  );
};

// ───────────── dialogue ─────────────
const Dialogue: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, bs, color, photo, cue } = useBs(props);
  const line = bs.line ?? "";
  const typeEnd = Math.max(20, cue(bs.cue ?? "ye", 0, 50));
  const shown = line.slice(0, Math.round(interpolate(frame, [6, typeEnd], [0, line.length], clamp)));
  const tv = pop(frame, 0, fps, 12);
  const flicker = 0.85 + 0.15 * random(`f${Math.floor(frame / 2)}`);
  const logo = props.scene.logo;
  const yaad = cue("yaad", typeEnd, typeEnd + 10);
  const founder = cue("founder", yaad, yaad + 20);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Photo src={photo} dark={0.75} zoom={[1.3, 1.4]} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 35%, ${color}55 0%, transparent 60%)` }} />
      {logo && (
        <div style={{ position: "absolute", top: 120, left: "50%", transform: `translateX(-50%) scale(${pop(frame, 4, fps, 10)})`, backgroundColor: "#FFFFFF", borderRadius: 26, padding: "18px 34px", boxShadow: "0 12px 30px #00000066" }}>
          <Img src={staticFile(assetSrc(logo.asset, props.projectPath))} style={{ height: 96, display: "block" }} />
        </div>
      )}
      {/* old TV */}
      <div style={{ position: "absolute", top: 300, left: 110, width: 860, height: 620, borderRadius: 60, backgroundColor: "#2B2118", border: "16px solid #4A3626", boxShadow: "0 30px 60px #000000AA, inset 0 0 0 6px #1A120B", transform: `scale(${tv}) rotate(${(1 - tv) * -8}deg)` }}>
        <div style={{ position: "absolute", inset: 30, borderRadius: 46, overflow: "hidden", backgroundColor: "#000" }}>
          {photo && <Img src={photo} style={{ width: "100%", height: "100%", objectFit: "cover", filter: `sepia(0.5) contrast(1.15) brightness(${flicker})` }} />}
          <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, #00000044 0 3px, transparent 3px 6px)" }} />
          <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 50%, #000000BB 100%)" }} />
          <div style={{ position: "absolute", top: 18, left: 22, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 26, color: "#FF4D4D" }}>● {bs.badge ?? "AD"}</div>
        </div>
        <div style={{ position: "absolute", bottom: -70, left: 140, width: 40, height: 70, backgroundColor: "#4A3626", transform: "rotate(18deg)" }} />
        <div style={{ position: "absolute", bottom: -70, right: 140, width: 40, height: 70, backgroundColor: "#4A3626", transform: "rotate(-18deg)" }} />
      </div>
      {/* the famous line */}
      <div style={{ position: "absolute", top: 1010, left: 70, right: 70, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 96, lineHeight: 1.0, color: "#FFFFFF", textTransform: "uppercase", textShadow: `0 6px 0 ${color}, 0 12px 30px #000000AA` }}>
        “{shown}
        {shown.length < line.length ? <span style={{ opacity: Math.floor(frame / 6) % 2 ? 1 : 0, color: MINT }}>|</span> : "”"}
      </div>
      <Sticker text="YE LINE YAAD HAI?" at={yaad} x={540} y={1330} bg={MINT} fg={NAVY} rot={-5} />
      <Sticker text="FOR FOUNDERS" at={founder} x={820} y={1430} bg={BLUE} rot={7} size={38} />
      <Grain />
    </AbsoluteFill>
  );
};

// ───────────── timeline ─────────────
const Timeline: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, bs, color, photo } = useBs(props);
  const from = bs.from ?? 1900;
  const to = Number(bs.year ?? 2000);
  const p = interpolate(frame, [4, 40], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  const year = Math.round(from + (to - from) * p);
  const pol = pop(frame, 18, fps, 12);
  const pin = pop(frame, 46, fps, 9);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Photo src={photo} dark={0.82} />
      <div style={{ position: "absolute", top: 140, left: 0, right: 0, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 230, lineHeight: 1, color: "#FFFFFF", letterSpacing: 6, textShadow: `0 10px 0 ${color}` }}>{year}</div>
      {/* timeline bar */}
      <div style={{ position: "absolute", top: 420, left: 90, right: 90, height: 10, borderRadius: 5, backgroundColor: "#FFFFFF33" }}>
        <div style={{ width: `${p * 100}%`, height: "100%", borderRadius: 5, background: `linear-gradient(90deg, ${MINT}, ${BLUE})` }} />
        <div style={{ position: "absolute", left: `calc(${p * 100}% - 22px)`, top: -17, width: 44, height: 44, borderRadius: 22, backgroundColor: MINT, border: "6px solid #FFFFFF" }} />
        <div style={{ position: "absolute", left: 0, top: 30, fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 30, color: "#FFFFFFAA" }}>{from}</div>
        <div style={{ position: "absolute", right: 0, top: 30, fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 30, color: "#FFFFFFAA" }}>{to}</div>
      </div>
      {/* polaroid */}
      <div style={{ position: "absolute", top: 540, left: 150, width: 780, padding: "24px 24px 90px", backgroundColor: "#FDFBF5", boxShadow: "0 30px 60px #000000AA", transform: `translateY(${(1 - pol) * 700}px) rotate(${-4 + (1 - pol) * 14}deg)` }}>
        <div style={{ height: 560, overflow: "hidden", backgroundColor: "#ddd" }}>
          {photo && <Img src={photo} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "sepia(0.45)", transform: `scale(${1.05 + frame / 2000})` }} />}
        </div>
        <div style={{ position: "absolute", bottom: 22, left: 0, right: 0, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 800, fontSize: 52, color: NAVY }}>{bs.title}</div>
      </div>
      {bs.place && (
        <div style={{ position: "absolute", top: 520, right: 70, display: "flex", alignItems: "center", gap: 12, padding: "14px 26px", borderRadius: 40, backgroundColor: color, color: onColor(color), fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 34, transform: `translateY(${(1 - pin) * -120}px)`, opacity: Math.min(1, pin * 2), boxShadow: "0 12px 26px #00000066" }}>
          <div style={{ width: 22, height: 22, borderRadius: "50% 50% 50% 0", transform: "rotate(-45deg)", backgroundColor: "#FFFFFF" }} /> {bs.place}
        </div>
      )}
      <Grain opacity={0.1} />
    </AbsoluteFill>
  );
};

// ───────────── reveal ─────────────
const Reveal: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, bs, color, photo, cue } = useBs(props);
  const iris = interpolate(frame, [2, 26], [0, 140], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  const tagAt = cue(bs.cue ?? "tagline", 30, 60);
  const tag = bs.line ?? "";
  const shown = tag.slice(0, Math.round(interpolate(frame, [tagAt, tagAt + 36], [0, tag.length], clamp)));
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: color }}>
      {/* polka-dot burst */}
      {Array.from({ length: 40 }, (_, i) => {
        const a = random(`a${i}`) * Math.PI * 2;
        const r = interpolate(frame, [0, 40], [0, 300 + random(`r${i}`) * 700], clamp);
        const s = 20 + random(`z${i}`) * 50;
        return <div key={i} style={{ position: "absolute", left: 540 + Math.cos(a) * r - s / 2, top: 760 + Math.sin(a) * r - s / 2, width: s, height: s, borderRadius: "50%", backgroundColor: "#FFFFFF", opacity: 0.85 }} />;
      })}
      <AbsoluteFill style={{ clipPath: `circle(${iris}% at 50% 42%)` }}>
        <Photo src={photo} dark={0.35} zoom={[1.15, 1.05]} />
      </AbsoluteFill>
      {bs.badge && <Sticker text={bs.badge} at={10} x={210} y={230} bg={color} fg={onColor(color)} rot={-8} size={64} />}
      <Title text={bs.title ?? ""} top={1040} at={16} size={130} emph={MINT} />
      <div style={{ position: "absolute", top: 1200, left: 60, right: 60, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 800, fontStyle: "italic", fontSize: 64, color: "#FFFFFF", textShadow: "0 6px 20px #000000AA" }}>
        {shown && `“${shown}${shown.length === tag.length ? "”" : ""}`}
      </div>
    </AbsoluteFill>
  );
};

// ───────────── board ─────────────
const Board: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, bs, color, photo } = useBs(props);
  const cards = bs.cards ?? [];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Photo src={photo} dark={0.85} />
      <Title text={bs.title ?? ""} top={150} at={2} size={96} emph={MINT} />
      <div style={{ position: "absolute", top: 420, left: 60, right: 60, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 26, perspective: 1400 }}>
        {cards.map((c, i) => {
          const at = 10 + i * 9;
          const q = spring({ frame: frame - at, fps, config: { damping: 12, mass: 0.7 } });
          const stamp = pop(frame, at + 12, fps, 8);
          const [label] = c.split("|");
          return (
            <div key={i} style={{ position: "relative", height: 260, borderRadius: 26, backgroundColor: "#FFFFFF", transformOrigin: "50% 0%", transform: `rotateX(${(1 - q) * -100}deg)`, opacity: frame < at ? 0 : 1, boxShadow: "0 18px 36px #00000066", overflow: "hidden" }}>
              <div style={{ height: 70, backgroundColor: color, display: "flex", alignItems: "center", paddingLeft: 24, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 26, color: onColor(color), letterSpacing: 2 }}>{bs.header ?? "BREAKING NEWS"}</div>
              <div style={{ padding: "22px 24px", display: "flex", alignItems: "center", gap: 18 }}>
                <div style={{ width: 16, minWidth: 16, height: 90, borderRadius: 8, backgroundColor: color }} />
                <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 52, color: NAVY, lineHeight: 1 }}>{label}</div>
              </div>
              <div style={{ position: "absolute", right: 16, bottom: 14, padding: "8px 16px", borderRadius: 12, backgroundColor: MINT, color: NAVY, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 26, transform: `scale(${stamp}) rotate(-8deg)` }}>{bs.stamp ?? "+1 JOKE"}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ───────────── counter ─────────────
const Counter: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, bs, color, photo } = useBs(props);
  const v = bs.value ?? 1000000;
  const n = Math.round(v * interpolate(frame, [6, 70], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) }));
  const card = pop(frame, 30, fps, 12);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Photo src={photo} dark={0.7} />
      <Floaters items={[MINT, "#FFFFFF", BLUE, "#FF5A6E"]} from={10} count={22} />
      <Title text={bs.title ?? ""} top={170} at={2} size={110} emph={MINT} />
      <div style={{ position: "absolute", top: 400, left: 0, right: 0, textAlign: "center" }}>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 200, lineHeight: 1, color: "#FFFFFF", textShadow: `0 10px 0 ${color}` }}>{n.toLocaleString("en-IN")}{bs.suffix ?? ""}</div>
        <div style={{ marginTop: 16, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 40, letterSpacing: 4, color: MINT }}>{bs.label}</div>
      </div>
      {/* share-to-story card */}
      <div style={{ position: "absolute", top: 760, left: 230, width: 620, height: 540, borderRadius: 40, backgroundColor: "#FFFFFF", overflow: "hidden", boxShadow: "0 26px 60px #000000AA", transform: `translateY(${(1 - card) * 500}px) rotate(${3 - card * 3}deg)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "20px 24px" }}>
          <div style={{ width: 60, height: 60, borderRadius: 30, background: "linear-gradient(135deg,#F58529,#DD2A7B,#8134AF)" }} />
          <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 28, color: NAVY }}>Shared to story</div>
        </div>
        <div style={{ height: 380, overflow: "hidden" }}>{photo && <Img src={photo} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}</div>
      </div>
    </AbsoluteFill>
  );
};

// ───────────── emotion ─────────────
const Emotion: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, bs, photo, cue } = useBs(props);
  const lines = bs.lines ?? [];
  let at = 4;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Photo src={photo} dark={0.45} zoom={[1.05, 1.28]} warm />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #FF8A0022 0%, transparent 40%, #0B1622EE 100%)", mixBlendMode: "normal" }} />
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: "absolute", left: 200 + Math.sin(frame / 40 + i * 2) * 300, top: 300 + i * 380 + Math.cos(frame / 50 + i) * 80, width: 520, height: 520, borderRadius: "50%", background: "radial-gradient(circle, #FFC46B55 0%, transparent 70%)", mixBlendMode: "screen" }} />
      ))}
      <div style={{ position: "absolute", top: 900, left: 70, right: 70, display: "flex", flexDirection: "column", gap: 22 }}>
        {lines.map((l, li) => {
          const start = li === 0 ? at : cue(l.cue, at, at + 40);
          at = start + 10;
          const words = l.text.split(" ");
          return (
            <div key={li} style={{ textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 800, fontSize: li === lines.length - 1 ? 80 : 60, lineHeight: 1.1, color: li === lines.length - 1 ? MINT : "#FFFFFF", textShadow: "0 6px 24px #000000CC" }}>
              {words.map((w, i) => {
                const o = interpolate(frame, [start + i * 3, start + i * 3 + 10], [0, 1], clamp);
                return <span key={i} style={{ display: "inline-block", marginRight: 16, opacity: o, filter: `blur(${(1 - o) * 8}px)`, transform: `translateY(${(1 - o) * 20}px)` }}>{w}</span>;
              })}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ───────────── asset ─────────────
const Asset: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, bs, color, photo, cue } = useBs(props);
  const card = spring({ frame: frame - 4, fps, config: { damping: 12, mass: 0.8 } });
  const points = bs.points ?? [];
  const tipAt = cue(bs.cue ?? "naya", 20, 60);
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: NAVY }}>
      <AbsoluteFill style={{ background: `conic-gradient(from ${frame * 1.2}deg at 50% 36%, ${color}33 0deg, transparent 20deg, ${color}22 40deg, transparent 60deg, ${color}33 80deg, transparent 100deg, ${color}22 120deg, transparent 140deg, ${color}33 160deg, transparent 180deg, ${color}22 200deg, transparent 220deg, ${color}33 240deg, transparent 260deg, ${color}22 280deg, transparent 300deg, ${color}33 320deg, transparent 340deg)` }} />
      <div style={{ position: "absolute", top: 120, left: 0, right: 0, textAlign: "center", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 40, letterSpacing: 8, color: "#FFFFFF", opacity: interpolate(frame, [0, 10], [0, 1], clamp) }}>BRAND ASSET</div>
      <div style={{ position: "absolute", top: 210, left: 140, width: 800, height: 700, borderRadius: 48, backgroundColor: "#FFFFFF", border: `8px solid ${color}`, boxShadow: `0 0 70px ${color}77, 0 30px 60px #000000AA`, transform: `perspective(1600px) rotateY(${(1 - card) * 180}deg) scale(${0.6 + 0.4 * card})`, overflow: "hidden" }}>
        <div style={{ height: 470, overflow: "hidden", borderBottom: `8px solid ${color}` }}>{photo && <Img src={photo} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 25%" }} />}</div>
        <div style={{ padding: "24px 34px" }}>
          <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 32, letterSpacing: 4, color: color }}>{(bs.assetType ?? "").toUpperCase()}</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 92, lineHeight: 1, color: NAVY }}>{bs.assetName}</div>
        </div>
        <div style={{ position: "absolute", top: 0, left: interpolate((frame * 12) % 1600, [0, 1600], [-400, 1200]), width: 140, height: "100%", background: "linear-gradient(90deg, transparent, #FFFFFF88, transparent)", transform: "skewX(-20deg)" }} />
      </div>
      <Sticker text="NAYA BRAND?" at={tipAt} x={540} y={985} bg={color} fg={onColor(color)} rot={-4} size={50} />
      <div style={{ position: "absolute", top: 1070, left: 120, right: 120, display: "flex", flexDirection: "column", gap: 18 }}>
        {points.map((pt, i) => {
          const q = pop(frame, tipAt + 14 + i * 12, fps, 11);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, padding: "16px 24px", borderRadius: 22, backgroundColor: "#FFFFFF", transform: `translateX(${(1 - q) * -900}px)`, boxShadow: "0 10px 24px #00000055" }}>
              <div style={{ width: 54, height: 54, minWidth: 54, borderRadius: 27, backgroundColor: MINT, color: NAVY, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 34, transform: `scale(${pop(frame, tipAt + 22 + i * 12, fps, 8)})` }}>✓</div>
              <div style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 38, color: NAVY }}>{pt}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ───────────── finale ─────────────
// Clean end slide: channel logo, the viewer question (comment box), then Save / Share / Follow
// tapped one by one on their cue words. Ads Easy Media colours only, no day count or next brand.
const ICONS: Record<string, React.ReactNode> = {
  save: <path d="M14 6h28a3 3 0 0 1 3 3v37l-17-10-17 10V9a3 3 0 0 1 3-3z" fill="none" stroke="currentColor" strokeWidth="5" strokeLinejoin="round" />,
  share: <path d="M6 26 48 8 34 48 26 30z M26 30 48 8" fill="none" stroke="currentColor" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />,
  follow: <path d="M28 10v36M10 28h36" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />,
};

const Finale: React.FC<SceneProps> = (props) => {
  const { frame, fps, dur, theme, bs, cue } = useBs(props);
  const logo = pop(frame, 2, fps, 10);
  const box = pop(frame, cue("comment", 6, 40), fps, 12);
  const saveAt = cue("save", 20, 70);
  const shareAt = cue("share", saveAt, saveAt + 30);
  const followAt = cue("follow", shareAt, shareAt + 30);
  const acts = [
    { id: "save", label: "SAVE", at: saveAt, c: BLUE },
    { id: "share", label: "SHARE", at: shareAt, c: MINT },
    { id: "follow", label: "FOLLOW", at: followAt, c: BLUE },
  ];
  const dm = ((props.words as Word[] | undefined) ?? []).some((w) => w.text.replace(/[^a-z]/gi, "").toLowerCase() === "dm");
  const connectAt = Math.min(cue(dm ? "dm" : "connect", followAt + 10, followAt + 60), dur - 30);
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: NAVY }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 0% 0%, ${BLUE}40 0%, transparent 45%), radial-gradient(circle at 100% 100%, ${MINT}33 0%, transparent 45%)` }} />
      {/* channel */}
      <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 24, opacity: Math.min(1, logo * 2) }}>
        <div style={{ width: 120, height: 120, borderRadius: 60, backgroundColor: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", border: `5px solid ${MINT}`, transform: `scale(${logo})` }}>
          <Img src={staticFile(theme.logo)} style={{ width: 100, height: 100 }} />
        </div>
        <div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 54, color: "#FFFFFF", lineHeight: 1 }}>{theme.channelName}</div>
          <div style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 32, color: MINT }}>{theme.handle}</div>
        </div>
      </div>
      {/* question */}
      <Title text={bs.title ?? ""} top={390} at={4} size={90} emph={MINT} />
      <div style={{ position: "absolute", top: 730, left: 90, right: 90, display: "flex", alignItems: "center", gap: 18, padding: "22px 30px", borderRadius: 999, backgroundColor: "#FFFFFF", opacity: Math.min(1, box * 2), transform: `translateY(${(1 - box) * 40}px)` }}>
        <div style={{ flex: 1, fontFamily: theme.bodyFont, fontWeight: 700, fontSize: 40, color: "#8A97A6" }}>
          {bs.keyword ?? "Comment karo..."}
          <span style={{ opacity: Math.floor(frame / 10) % 2 ? 0 : 1, color: BLUE, fontWeight: 900 }}>|</span>
        </div>
        <div style={{ padding: "12px 28px", borderRadius: 999, backgroundColor: BLUE, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 30, color: "#FFFFFF" }}>Post</div>
      </div>
      {/* save / share / follow */}
      <div style={{ position: "absolute", top: 940, left: 70, right: 70, display: "flex", justifyContent: "space-between" }}>
        {acts.map((a) => {
          const q = pop(frame, a.at - 6, fps, 11);
          const on = frame >= a.at + 6;
          return (
            <div key={a.id} style={{ width: 280, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, transform: `scale(${q})`, opacity: Math.min(1, q * 2) }}>
              <div style={{ position: "relative", width: 190, height: 190, borderRadius: 95, backgroundColor: on ? a.c : "transparent", border: `8px solid ${a.c}`, color: on ? "#FFFFFF" : a.c, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${frame >= a.at && frame < a.at + 6 ? 0.9 : 1})`, boxShadow: on ? `0 0 50px ${a.c}88` : "none" }}>
                <svg width="96" height="96" viewBox="0 0 56 56">{ICONS[a.id]}</svg>
                <Ripple x={95} y={95} at={a.at} />
              </div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 46, letterSpacing: 3, color: "#FFFFFF" }}>{a.label}</div>
            </div>
          );
        })}
      </div>
      {/* consultation CTA */}
      {(() => {
        const q = pop(frame, connectAt - 14, fps, 12);
        const tap = frame >= connectAt;
        const shine = ((frame - connectAt) % 50) / 50;
        const glow = tap ? 0.5 + 0.5 * Math.sin((frame - connectAt) / 6) : 0;
        return (
          <div style={{ position: "absolute", top: 1290, left: 60, right: 60, padding: "30px 34px 34px", borderRadius: 36, background: `linear-gradient(135deg, ${BLUE}33, ${MINT}22)`, border: `4px solid ${MINT}`, opacity: Math.min(1, q * 2), transform: `translateY(${(1 - q) * 80}px)` }}>
            <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 34, letterSpacing: 4, color: MINT, textAlign: "center" }}>{dm ? "APNE BRAND KE LIYE" : "BRAND GROW KARNA HAI?"}</div>
            <div style={{ marginTop: 6, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 62, lineHeight: 1.02, color: "#FFFFFF", textAlign: "center" }}>
              MARKETING <span style={{ color: MINT }}>CONSULTATION</span> {dm ? "CHAHIYE?" : "KE LIYE"}
            </div>
            <div style={{ position: "relative", overflow: "hidden", marginTop: 24, display: "flex", alignItems: "center", justifyContent: "center", gap: 16, padding: "22px 24px", borderRadius: 999, backgroundColor: tap ? "#FFFFFF" : MINT, boxShadow: `0 0 ${30 + glow * 40}px ${MINT}${tap ? "AA" : "00"}`, transform: `scale(${frame >= connectAt && frame < connectAt + 6 ? 0.94 : 1 + glow * 0.025})` }}>
              <Img src={staticFile(theme.logo)} style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: "#FFFFFF" }} />
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 44, color: NAVY, letterSpacing: 1, whiteSpace: "nowrap" }}>{dm ? "DM KARO: ADS EASY MEDIA" : "CONNECT: ADS EASY MEDIA"}</div>
              {dm ? (
                <svg width="50" height="46" viewBox="0 0 50 46" style={{ transform: `translateY(${tap ? Math.sin(frame / 4) * 4 : 0}px)` }}>
                  <path d="M6 6 H44 a4 4 0 0 1 4 4 V30 a4 4 0 0 1 -4 4 H20 L10 42 V34 H6 a4 4 0 0 1 -4 -4 V10 a4 4 0 0 1 4 -4 Z" fill="none" stroke={NAVY} strokeWidth="5" strokeLinejoin="round" />
                  <circle cx="16" cy="20" r="3.4" fill={NAVY} /><circle cx="25" cy="20" r="3.4" fill={NAVY} /><circle cx="34" cy="20" r="3.4" fill={NAVY} />
                </svg>
              ) : (
                <svg width="46" height="46" viewBox="0 0 46 46" style={{ transform: `translateX(${tap ? Math.sin(frame / 4) * 6 : 0}px)` }}>
                  <path d="M6 23 H36 M24 10 L37 23 L24 36" fill="none" stroke={NAVY} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
              {tap && <div style={{ position: "absolute", top: 0, bottom: 0, width: 120, left: `${-20 + shine * 140}%`, background: "linear-gradient(90deg, transparent, #FFFFFFCC, transparent)", transform: "skewX(-20deg)" }} />}
              <Ripple x={480} y={54} at={connectAt} />
            </div>
          </div>
        );
      })()}
    </AbsoluteFill>
  );
};

// Both brands on every scene: the featured brand's colour and Ads Easy Media's blue → mint,
// as soft corner glows and a thin split strip along the bottom edge.
const BrandFrame: React.FC<{ color: string }> = ({ color }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ background: `radial-gradient(circle at 0% 0%, ${color}38 0%, transparent 32%), radial-gradient(circle at 100% 100%, ${MINT}30 0%, transparent 32%)` }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 14, display: "flex" }}>
      <div style={{ flex: 1, backgroundColor: color }} />
      <div style={{ flex: 1, background: `linear-gradient(90deg, ${BLUE}, ${MINT})` }} />
    </div>
  </AbsoluteFill>
);

export const BrandStoryScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.bs?.mode ?? "timeline";
  const M = { dialogue: Dialogue, timeline: Timeline, reveal: Reveal, board: Board, counter: Counter, emotion: Emotion, asset: Asset, finale: Finale }[mode];
  return (
    <AbsoluteFill>
      <M {...props} />
      <BrandFrame color={mode === "finale" ? BLUE : props.scene.bs?.color ?? "#E2231A"} />
    </AbsoluteFill>
  );
};
