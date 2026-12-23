// "cm" scenes: a comic-book format. Each scene is one comic PAGE on cream halftone paper; panels with
// thick black borders pop in on cue words; speech balloons type on, narrator caption boxes, big comic
// lettering on a starburst (visual words only, no sound effects). A header keeps the page count and the
// open loop ("LAST PAGE: FOUNDER TRICK"). New pages slide in like a page turn.
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { CmPanel, CmStep, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const NAVY = "#0B1622";
const MINT = "#32CEAD";
const BLUE = "#1A88D9";
const PAPER = "#FFF4D6";
const INK = "#111111";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const TOP = 200;
const H = 1340;
const L = 50;
const W = 980;
const G = 0.025;
const LAYOUTS: Record<string, number[][]> = {
  "1": [[0, 0, 1, 1]],
  "2v": [[0, 0, 1, 0.56], [0, 0.56 + G, 1, 0.44 - G]],
  "2v-": [[0, 0, 1, 0.42], [0, 0.42 + G, 1, 0.58 - G]],
  "3": [[0, 0, 1, 0.5], [0, 0.5 + G, 0.5 - G / 2, 0.5 - G], [0.5 + G / 2, 0.5 + G, 0.5 - G / 2, 0.5 - G]],
  "3t": [[0, 0, 0.5 - G / 2, 0.45], [0.5 + G / 2, 0, 0.5 - G / 2, 0.45], [0, 0.45 + G, 1, 0.55 - G]],
  "3v": [[0, 0, 1, 1 / 3 - G], [0, 1 / 3, 1, 1 / 3 - G], [0, 2 / 3, 1, 1 / 3]],
  "4": [[0, 0, 0.5 - G / 2, 0.5 - G / 2], [0.5 + G / 2, 0, 0.5 - G / 2, 0.5 - G / 2], [0, 0.5 + G / 2, 0.5 - G / 2, 0.5 - G / 2], [0.5 + G / 2, 0.5 + G / 2, 0.5 - G / 2, 0.5 - G / 2]],
};

const halftone = (c = "#00000018", s = 16) => ({ backgroundImage: `radial-gradient(${c} 2.2px, transparent 2.8px)`, backgroundSize: `${s}px ${s}px` });

const Burst: React.FC<{ size: number; fill: string }> = ({ size, fill }) => {
  const pts: string[] = [];
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const r = i % 2 ? 0.36 : 0.5;
    pts.push(`${50 + Math.cos(a) * r * 100},${50 + Math.sin(a) * r * 100}`);
  }
  return (
    <svg width={size} height={size * 0.7} viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute" }}>
      <polygon points={pts.join(" ")} fill={fill} stroke={INK} strokeWidth="1.6" />
    </svg>
  );
};

const Lettering: React.FC<{ text: string; size: number; color: string; tilt?: number; burst?: string }> = ({ text, size, color, tilt = -7, burst }) => {
  const theme = useTheme();
  return (
    <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", transform: `rotate(${tilt}deg)` }}>
      {burst && <Burst size={size * Math.max(4, text.length * 0.75)} fill={burst} />}
      <div style={{ position: "relative", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 0.95, color, textAlign: "center", textTransform: "uppercase", WebkitTextStroke: `${Math.max(4, size / 18)}px ${INK}`, paintOrder: "stroke fill", textShadow: `${size / 14}px ${size / 14}px 0 ${INK}` }}>{text}</div>
    </div>
  );
};

const Balloon: React.FC<{ text: string; at: number; side?: "l" | "r"; top?: boolean; color: string }> = ({ text, at, side = "l", top = true, color }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  const q = pop(frame, at, fps, 11);
  const n = Math.floor(interpolate(frame, [at + 2, at + 2 + text.length * 0.9], [0, text.length], clamp));
  return (
    <div style={{ position: "absolute", [top ? "top" : "bottom"]: 26, [side === "l" ? "left" : "right"]: 26, maxWidth: "78%", transform: `scale(${q})`, transformOrigin: side === "l" ? "left" : "right", opacity: Math.min(1, q * 2) }}>
      <div style={{ position: "relative", padding: "22px 30px", backgroundColor: "#FFFFFF", border: `6px solid ${INK}`, borderRadius: 48, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 46, lineHeight: 1.08, color: INK, textTransform: "uppercase" }}>
        <span>{text.slice(0, n)}</span>
        <span style={{ opacity: 0 }}>{text.slice(n)}</span>
        <svg width="70" height="56" viewBox="0 0 70 56" style={{ position: "absolute", [top ? "bottom" : "top"]: -50, [side === "l" ? "left" : "right"]: 60, transform: top ? undefined : "scaleY(-1)" }}>
          <path d="M6 0 L40 52 L50 0" fill="#FFFFFF" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <rect x="0" y="0" width="60" height="6" fill="#FFFFFF" />
        </svg>
      </div>
    </div>
  );
};

const CapBox: React.FC<{ text: string; top?: boolean; color: string }> = ({ text, top = true, color }) => {
  const theme = useTheme();
  return (
    <div style={{ position: "absolute", [top ? "top" : "bottom"]: -4, left: -4, maxWidth: "80%", padding: "12px 22px", backgroundColor: color, border: `6px solid ${INK}`, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 34, lineHeight: 1.1, color: INK, textTransform: "uppercase" }}>
      <EmphasisText text={text} emphasisColor={BLUE} />
    </div>
  );
};

const Egg: React.FC<{ frame: number; at: number }> = ({ frame, at }) => {
  const drop = interpolate(frame, [at, at + 14], [-260, 0], { ...clamp, easing: (t) => t * t });
  const squash = frame >= at + 14 && frame < at + 20 ? 0.9 : 1;
  return (
    <svg width="360" height="420" viewBox="0 0 360 420">
      <rect x="20" y="380" width="320" height="18" rx="6" fill="#8B5A2B" stroke={INK} strokeWidth="6" />
      <g transform={`translate(0 ${drop}) translate(180 370) scale(1 ${squash}) translate(-180 -370)`}>
        <ellipse cx="180" cy="250" rx="100" ry="128" fill="#FFFFFF" stroke={INK} strokeWidth="8" />
        <ellipse cx="146" cy="200" rx="22" ry="36" fill="#F2F2F2" />
      </g>
      {frame >= at + 14 && frame < at + 26 && (
        <g stroke={INK} strokeWidth="6" strokeLinecap="round">
          <line x1="60" y1="360" x2="20" y2="330" />
          <line x1="300" y1="360" x2="340" y2="330" />
        </g>
      )}
    </svg>
  );
};

const PanelBox: React.FC<{ p: CmPanel; rect: number[]; at: number; bAtIn?: number; color: string; src: (a?: string) => string | undefined; idx: number }> = ({ p, rect, at, bAtIn, color, src, idx }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  const q = pop(frame, at, fps, 12);
  if (frame < at) return null;
  const [x, y, w, h] = rect;
  const t = frame - at;
  const tilt = p.tilt ?? (idx % 2 ? 1 : -1) * 0.6;
  const bAt = bAtIn ?? at + (p.balloonDelay ?? 8);
  return (
    <div style={{ position: "absolute", left: L + x * W, top: TOP + y * H, width: w * W, height: h * H, transform: `scale(${interpolate(q, [0, 1], [0.86, 1])}) rotate(${tilt * (2 - q)}deg)`, opacity: Math.min(1, q * 2.5) }}>
      <div style={{ position: "absolute", inset: 0, backgroundColor: p.bg ?? "#FFFFFF", border: `8px solid ${INK}`, boxShadow: `14px 14px 0 ${INK}`, overflow: "hidden" }}>
        {p.asset && <Img src={src(p.asset)!} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: p.pos ?? "50% 50%", filter: "contrast(1.35) saturate(1.35) brightness(1.05)", transform: `scale(${interpolate(t, [0, 150], [1.12, 1.0], clamp)})` }} />}
        {p.asset && <AbsoluteFill style={{ ...halftone("#00000030", 10), mixBlendMode: "multiply" }} />}
        {!p.asset && <AbsoluteFill style={halftone(p.dots ?? "#00000014", 18)} />}
        {p.draw === "egg" && (
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 30 }}>
            <Egg frame={frame} at={at + 6} />
          </AbsoluteFill>
        )}
        {p.logo && (
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
            <Img src={src(p.logo)!} style={{ width: "62%", transform: `scale(${pop(frame, at + 4, fps, 9)})` }} />
          </AbsoluteFill>
        )}
        {p.num !== undefined && (
          <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", padding: "0 44px", gap: 34 }}>
            <div style={{ flexShrink: 0, width: 130, height: 130, borderRadius: 65, backgroundColor: color, border: `7px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 80, color: INK }}>{p.num}</div>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 64, lineHeight: 1, color: INK, textTransform: "uppercase" }}>
              <EmphasisText text={p.text ?? ""} emphasisColor={BLUE} />
            </div>
          </AbsoluteFill>
        )}
        {p.counter !== undefined && (
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
            <Lettering text={`${Math.round(interpolate(t, [4, 34], [0, p.counter], { ...clamp, easing: (k) => 1 - Math.pow(1 - k, 3) }))}+`} size={260} color={color} tilt={-4} />
            <div style={{ marginTop: 20, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 60, color: INK }}>{p.text}</div>
          </AbsoluteFill>
        )}
        {p.word && (
          <AbsoluteFill style={{ alignItems: "center", justifyContent: p.wordPos === "bottom" ? "flex-end" : p.wordPos === "top" ? "flex-start" : "center", padding: 50 }}>
            <div style={{ transform: `scale(${interpolate(pop(frame, at + (p.wordDelay ?? 3), fps, 8), [0, 1], [2.2, 1])})`, opacity: frame >= at + (p.wordDelay ?? 3) ? 1 : 0 }}>
              <Lettering text={p.word} size={p.wordSize ?? 150} color={p.wordColor ?? color} burst={p.burst} />
            </div>
          </AbsoluteFill>
        )}
        {p.cap && <CapBox text={p.cap} top={!p.capBottom} color={p.capColor ?? color} />}
      </div>
      {p.balloon && frame >= bAt && <Balloon text={p.balloon} at={bAt} side={p.balloonSide} top={!p.balloonBottom} color={color} />}
    </div>
  );
};

export const ComicScene: React.FC<SceneProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  const cm = props.scene.cm as CmStep;
  const color = cm.color ?? "#FFB81C";
  const words = props.words as Word[] | undefined;
  const src = (a?: string) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const panels = cm.panels ?? [];
  const rects = panels.map((p, i) => p.rect ?? LAYOUTS[cm.layout ?? String(panels.length)]?.[i] ?? [0, 0, 1, 1]);
  const ats: number[] = [];
  panels.forEach((p, i) => ats.push(i === 0 && !p.cue ? 2 : Math.max(i ? ats[i - 1] + 4 : 2, cueAfter(p.cue, words, fps, i ? ats[i - 1] : 0, i ? ats[i - 1] + 40 : 2))));
  const turn = cm.page > 1 ? interpolate(frame, [0, 12], [1, 0], { ...clamp, easing: (k) => 1 - Math.pow(1 - k, 3) }) : 0;
  const last = cm.page === cm.pages;
  return (
    <AbsoluteFill style={{ backgroundColor: NAVY, overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundColor: PAPER, ...halftone("#C9A24A33", 18), transformOrigin: "left center", transform: `perspective(2400px) rotateY(${-turn * 70}deg) translateX(${turn * 200}px)` }}>
        {/* header */}
        <div style={{ position: "absolute", top: 70, left: 50, right: 50, height: 96, display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ padding: "10px 24px", backgroundColor: color, border: `6px solid ${INK}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: INK, transform: "rotate(-2deg)", textTransform: "uppercase", whiteSpace: "nowrap" }}>{cm.title ?? ""}</div>
          <div style={{ flex: 1 }} />
          <div style={{ padding: "10px 20px", backgroundColor: last ? MINT : NAVY, border: `6px solid ${INK}`, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 26, color: last ? INK : "#FFFFFF", letterSpacing: 1, whiteSpace: "nowrap" }}>
            {last ? "LAST PAGE: FOUNDER TRICK" : <>PAGE {cm.page}/{cm.pages} <span style={{ color: MINT }}>· LAST PAGE: TRICK</span></>}
          </div>
        </div>
        {panels.map((p, i) => (
          <PanelBox key={i} p={p} rect={rects[i]} at={ats[i]} bAtIn={p.balloonCue ? cueAfter(p.balloonCue, words, fps, ats[i], ats[i] + 8) : undefined} color={color} src={src} idx={i + cm.page} />
        ))}
        {/* page progress dots */}
        <div style={{ position: "absolute", top: TOP + H + 34, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 16 }}>
          {Array.from({ length: cm.pages }, (_, i) => (
            <div key={i} style={{ width: i + 1 === cm.page ? 54 : 20, height: 20, borderRadius: 10, backgroundColor: i + 1 === cm.pages ? MINT : i + 1 <= cm.page ? INK : "#00000030", border: `3px solid ${INK}` }} />
          ))}
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1610, bottom: 0, backgroundColor: NAVY, borderTop: `8px solid ${INK}` }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 14, display: "flex" }}>
        <div style={{ flex: 1, backgroundColor: color }} />
        <div style={{ flex: 1, background: `linear-gradient(90deg, ${BLUE}, ${MINT})` }} />
      </div>
    </AbsoluteFill>
  );
};
