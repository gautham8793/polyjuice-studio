// True-crime overlays for the cinematic (16:9) template, built for "Footpath Hunters":
//   Board   — a detective corkboard: evidence cards pin in, red strings draw from clue to clue,
//             sealed cards flip open later, the camera glides from one corner of the board to the next
//   Reveal  — a title disclosure: red rule, letters rise from behind it, a light sweep, typed kicker
//   Warning — the content-warning card at 0:00
//   Thumb   — thumbnail typography (big stacked words, red underline, badge)
//   Grain   — film grain + gate flicker over a shot
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";
import { loadFont as loadMono } from "@remotion/google-fonts/Oswald";
import { loadFont as loadBebas } from "@remotion/google-fonts/BebasNeue";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { AbsoluteFill, Easing, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { assetSrc } from "../../components/SceneVisual";
import type { BoardItem, BoardString, Shot, Word } from "../../types";
import { startFrame } from "./timing";

const HAND = loadCaveat("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;
const MONO = loadMono("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;
const BEBAS = loadBebas("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const INTER = loadInter("normal", { weights: ["800", "900"], subsets: ["latin"] }).fontFamily;

const RED = "#D7263D";
const INK = "#1d1a16";
const TONE: Record<string, string> = { red: RED, gold: "#F2B134", white: "#F4EFE4", blue: "#4FA8FF" };

export const BOARD_W = 4800;
export const BOARD_H = 3000;

type View = { x: number; y: number; zoom: number };

// ── the corkboard ─────────────────────────────────────────────────────────────

const pinPoint = (it: BoardItem, sub?: string): [number, number] => {
  if (sub && it.pins) {
    const p = it.pins.find((q) => q.id === sub);
    if (p) return [it.at[0] - it.w / 2 + p.at[0] * it.w, it.at[1] - it.h / 2 + p.at[1] * it.h];
  }
  return [it.at[0], it.at[1] - it.h / 2 + 22];
};

const Pin: React.FC<{ color?: string; size?: number; press?: number }> = ({ color = RED, size = 30, press = 1 }) => (
  <div style={{ position: "absolute", left: -size / 2, top: -size / 2, width: size, height: size, borderRadius: "50%", background: `radial-gradient(circle at 35% 30%, #fff8 0, ${color} 38%, #5a0d16 100%)`, boxShadow: `${4 * press}px ${8 * press}px ${8 * press}px rgba(0,0,0,0.55)`, transform: `scale(${1.6 - 0.6 * press})`, zIndex: 5 }} />
);

const CardFace: React.FC<{ it: BoardItem; projectPath: string }> = ({ it, projectPath }) => {
  const tone = TONE[it.tone ?? "red"];
  const img = it.img ? <Img src={staticFile(assetSrc(it.img, projectPath))} style={{ width: "100%", height: "100%", objectFit: it.kind === "map" || it.kind === "clip" ? "cover" : "contain" }} /> : null;
  switch (it.kind) {
    case "polaroid":
      return (
        <div style={{ width: "100%", height: "100%", background: "#f3efe6", padding: "22px 22px 0", boxSizing: "border-box", display: "flex", flexDirection: "column" }}>
          <div style={{ flex: 1, background: "radial-gradient(circle at 50% 40%, #39342e, #12100e)", overflow: "hidden", padding: 18, boxSizing: "border-box" }}>{img}</div>
          <div style={{ padding: "14px 6px 16px" }}>
            {it.title && <div style={{ fontFamily: MONO, fontSize: 30, color: tone, letterSpacing: 1, lineHeight: 1.1 }}>{it.title}</div>}
            {it.text && <div style={{ fontFamily: HAND, fontSize: 46, color: INK, lineHeight: 1.0, marginTop: 4 }}>{it.text}</div>}
          </div>
        </div>
      );
    case "note":
      return (
        <div style={{ width: "100%", height: "100%", background: "repeating-linear-gradient(180deg, #fbf6e8 0 47px, #b9cde0 47px 49px)", padding: "18px 30px", boxSizing: "border-box", borderTop: `10px solid ${tone}` }}>
          {it.title && <div style={{ fontFamily: MONO, fontSize: 34, color: tone, letterSpacing: 1, lineHeight: 1.15 }}>{it.title}</div>}
          {it.text && <div style={{ fontFamily: HAND, fontSize: 54, color: INK, lineHeight: 0.98, marginTop: 8 }}>{it.text}</div>}
        </div>
      );
    case "clip":
      return (
        <div style={{ width: "100%", height: "100%", clipPath: "polygon(0% 3%, 6% 0%, 14% 2%, 22% 0%, 31% 3%, 40% 1%, 52% 3%, 61% 0%, 72% 2%, 83% 0%, 92% 3%, 100% 1%, 98% 22%, 100% 47%, 97% 71%, 100% 97%, 90% 100%, 78% 97%, 66% 100%, 52% 97%, 40% 100%, 28% 97%, 15% 100%, 4% 97%, 0% 100%, 2% 74%, 0% 49%, 3% 25%)" }}>{img}</div>
      );
    case "stamp":
      return (
        <div style={{ width: "100%", height: "100%", background: "#efe6d0", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, boxSizing: "border-box" }}>
          <div style={{ border: `8px solid ${tone}`, padding: "10px 22px", textAlign: "center", color: tone, transform: "rotate(-4deg)" }}>
            <div style={{ fontFamily: BEBAS, fontSize: 92, lineHeight: 0.95, letterSpacing: 3 }}>{it.title}</div>
            {it.text && <div style={{ fontFamily: MONO, fontSize: 28, marginTop: 6 }}>{it.text}</div>}
          </div>
        </div>
      );
    case "tag":
      return (
        <div style={{ width: "100%", height: "100%", background: "#101014", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", borderBottom: `10px solid ${tone}` }}>
          <div style={{ fontFamily: BEBAS, fontSize: 120, color: "#fff", letterSpacing: 8, lineHeight: 1 }}>{it.title}</div>
          {it.text && <div style={{ fontFamily: MONO, fontSize: 34, color: tone, letterSpacing: 6 }}>{it.text}</div>}
        </div>
      );
    case "question":
      return (
        <div style={{ width: "100%", height: "100%", background: "#f6d34a", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 20, boxSizing: "border-box" }}>
          <div style={{ fontFamily: BEBAS, fontSize: it.h * 0.5, lineHeight: 0.9, color: RED }}>?</div>
          {it.text && <div style={{ fontFamily: HAND, fontSize: 52, color: INK, textAlign: "center", lineHeight: 1 }}>{it.text}</div>}
        </div>
      );
    case "verdict":
      return (
        <div style={{ width: "100%", height: "100%", background: "linear-gradient(160deg, #2a0b10, #120406)", border: `6px solid ${RED}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 40, boxSizing: "border-box", textAlign: "center" }}>
          {it.title && <div style={{ fontFamily: MONO, fontSize: 36, color: RED, letterSpacing: 6 }}>{it.title}</div>}
          {it.text && <div style={{ fontFamily: BEBAS, fontSize: 104, lineHeight: 1, color: "#fff", marginTop: 14, letterSpacing: 2 }}>{it.text}</div>}
        </div>
      );
    default: // map
      return <div style={{ width: "100%", height: "100%", background: "#e8dcc0" }}>{img}</div>;
  }
};

const SealedBack: React.FC<{ it: BoardItem }> = ({ it }) => (
  <div style={{ width: "100%", height: "100%", background: "repeating-linear-gradient(135deg, #b89a62 0 26px, #ad8f58 26px 52px)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", border: "6px solid #6b5432", boxSizing: "border-box" }}>
    <div style={{ fontFamily: BEBAS, fontSize: Math.min(it.w, it.h) * 0.45, color: RED, lineHeight: 0.9 }}>?</div>
    <div style={{ fontFamily: MONO, fontSize: 32, color: "#2b2114", letterSpacing: 4, border: `4px solid ${RED}`, padding: "4px 14px", transform: "rotate(-6deg)" }}>{it.sealedText ?? "SEALED"}</div>
  </div>
);

const ItemView: React.FC<{ it: BoardItem; words?: Word[]; projectPath: string; focus: boolean }> = ({ it, words, projectPath, focus }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s0 = it.new ? startFrame(it, words, fps, 10) : -1000;
  if (it.new && frame < s0) return null;
  const drop = it.new ? spring({ frame: frame - s0, fps, config: { damping: 13, mass: 0.9 } }) : 1;
  const press = it.new ? spring({ frame: frame - s0 - 10, fps, config: { damping: 9 } }) : 1;
  // flip: sealed back → face, on the flip cue
  let flipDeg = it.sealed ? 180 : 0;
  if (it.flip) {
    const f0 = startFrame({ cue: it.flipCue, start: it.flipStart }, words, fps, 20);
    flipDeg = interpolate(frame, [f0, f0 + 22], [180, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  }
  const showBack = flipDeg > 90;
  const pulse = focus ? 0.5 + 0.5 * Math.sin(frame / 7) : 0;
  const lift = (1 - drop) * 1;
  return (
    <div
      style={{
        position: "absolute",
        left: it.at[0] - it.w / 2,
        top: it.at[1] - it.h / 2,
        width: it.w,
        height: it.h,
        transform: `translateY(${-lift * 120}px) scale(${1 + lift * 0.25}) rotate(${(it.rot ?? 0) + lift * 8}deg)`,
        opacity: Math.min(1, drop * 2),
        filter: it.dim ? "brightness(0.55) saturate(0.6)" : undefined,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `perspective(1600px) rotateY(${flipDeg}deg)`,
          boxShadow: `${10 + lift * 30}px ${16 + lift * 50}px ${24 + lift * 40}px rgba(0,0,0,0.55)${focus ? `, 0 0 ${30 + 30 * pulse}px ${RED}` : ""}`,
          outline: focus ? `${4 + 3 * pulse}px solid ${RED}` : undefined,
          outlineOffset: 10,
        }}
      >
        <div style={{ position: "absolute", inset: 0, transform: showBack ? "scaleX(-1)" : undefined }}>
          {showBack ? <SealedBack it={it} /> : <CardFace it={it} projectPath={projectPath} />}
        </div>
      </div>
      {/* pins (a map carries its own city pins instead) */}
      {it.kind !== "map" && (
        <div style={{ position: "absolute", left: it.w / 2, top: 22 }}>
          <Pin press={press} color={it.kind === "question" ? "#1f6fd1" : RED} />
        </div>
      )}
      {it.pins?.map((p) => (
        <div key={p.id} style={{ position: "absolute", left: p.at[0] * it.w, top: p.at[1] * it.h }}>
          <Pin press={press} size={34} />
        </div>
      ))}
      {it.label && (
        <div style={{ position: "absolute", left: -20, top: it.h - 30, padding: "6px 18px", background: "#111", color: "#fff", fontFamily: MONO, fontSize: 28, letterSpacing: 2, transform: "rotate(-3deg)", boxShadow: "4px 6px 10px rgba(0,0,0,0.5)" }}>{it.label}</div>
      )}
    </div>
  );
};

const StringView: React.FC<{ s: BoardString; a: [number, number]; b: [number, number]; words?: Word[] }> = ({ s, a, b, words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s0 = s.new ? startFrame(s, words, fps, 24) : -1000;
  const p = s.new ? interpolate(frame, [s0, s0 + 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) }) : 1;
  if (p <= 0) return null;
  const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const sag = Math.min(160, dist * 0.1);
  const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag];
  const d = `M${a[0]},${a[1]} Q${c[0]},${c[1]} ${b[0]},${b[1]}`;
  const color = TONE[s.tone ?? "red"];
  const glow = s.new ? interpolate(frame, [s0 + 20, s0 + 60], [1, 0.25], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const dash = s.dashed ? "18 14" : undefined;
  return (
    <g>
      <path d={d} fill="none" stroke="#000" strokeOpacity={0.45} strokeWidth={9} transform="translate(8,14)" pathLength={1} strokeDasharray={`${p} 2`} />
      <path d={d} fill="none" stroke={color} strokeWidth={8} pathLength={1} strokeDasharray={dash ? undefined : `${p} 2`} style={{ filter: glow > 0 ? `drop-shadow(0 0 ${18 * glow}px ${color})` : undefined, strokeDasharray: dash }} opacity={dash ? p : 1} />
      <path d={d} fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={2} pathLength={1} strokeDasharray={`${p} 2`} />
      {s.label && p >= 1 && (
        <foreignObject x={c[0] - 220} y={c[1] - sag / 2 - 36} width={440} height={80}>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <span style={{ background: "#111", color: "#fff", fontFamily: MONO, fontSize: 30, padding: "6px 16px", border: `3px solid ${color}` }}>{s.label}</span>
          </div>
        </foreignObject>
      )}
    </g>
  );
};

export const Board: React.FC<{ data: NonNullable<Shot["board"]>; words?: Word[]; projectPath: string }> = ({ data, words, projectPath }) => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H, durationInFrames } = useVideoConfig();
  const from: View = data.view.from ?? data.view.to;
  const to: View = data.view.to;
  const moveDur = Math.min(Math.round(2.2 * fps), Math.round(durationInFrames * 0.5));
  const t = interpolate(frame, [0, moveDur], [0, 1], { extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const drift = interpolate(frame, [moveDur, durationInFrames], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const v: View = { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t, zoom: (from.zoom + (to.zoom - from.zoom) * t) * (1 + 0.035 * drift) };
  const byId = new Map(data.items.map((i) => [i.id, i]));
  const end = (ref: string) => {
    const [id, sub] = ref.split(":");
    const it = byId.get(id);
    return it ? pinPoint(it, sub) : undefined;
  };
  const focus = new Set(data.focus ?? []);
  // lamp light that follows the camera, darker corners
  return (
    <AbsoluteFill style={{ backgroundColor: "#140d08", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: BOARD_W, height: BOARD_H, transformOrigin: "0 0", transform: `translate(${W / 2}px, ${H / 2}px) scale(${v.zoom}) translate(${-v.x}px, ${-v.y}px)` }}>
        <div style={{ position: "absolute", inset: -400, backgroundImage: `url(${staticFile(assetSrc("library/assets/footpath-hunters/cork.svg", projectPath))})`, backgroundSize: "1200px 1200px" }} />
        {/* wooden frame */}
        <div style={{ position: "absolute", inset: -60, border: "60px solid #3a2414", boxShadow: "inset 0 0 80px rgba(0,0,0,0.8)" }} />
        {data.items.filter((i) => i.kind === "map" || i.kind === "tag").map((it) => (
          <ItemView key={it.id} it={it} words={words} projectPath={projectPath} focus={focus.has(it.id)} />
        ))}
        {data.items.filter((i) => i.kind !== "map" && i.kind !== "tag").map((it) => (
          <ItemView key={it.id} it={it} words={words} projectPath={projectPath} focus={focus.has(it.id)} />
        ))}
        <svg width={BOARD_W} height={BOARD_H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {data.strings.map((s, i) => {
            const a = end(s.from);
            const b = end(s.to);
            return a && b ? <StringView key={i} s={s} a={a} b={b} words={words} /> : null;
          })}
        </svg>
      </div>
      {/* desk-lamp pool of light */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(255,214,150,0.10) 0%, transparent 45%, rgba(0,0,0,0.72) 100%)" }} />
    </AbsoluteFill>
  );
};

// ── title disclosure ──────────────────────────────────────────────────────────

export const Reveal: React.FC<{ data: NonNullable<Shot["reveal"]>; words?: Word[] }> = ({ data, words }) => {
  const frame = useCurrentFrame();
  const { fps, width: W } = useVideoConfig();
  const s0 = startFrame(data, words, fps, 6);
  const f = frame - s0;
  const line = interpolate(f, [0, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const letters = data.title.split("");
  const kickChars = Math.floor(interpolate(f, [30, 30 + (data.kicker?.length ?? 0) * 1.5], [0, data.kicker?.length ?? 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const sweep = interpolate(f, [52, 86], [-0.3, 1.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const sub = spring({ frame: f - 62, fps, config: { damping: 16 } });
  const tag = interpolate(f, [84, 104], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const push = interpolate(frame, [0, 240], [1, 1.06], { extrapolateRight: "clamp" });
  const flicker = 0.92 + 0.08 * random(`fl-${Math.floor(frame / 2)}`);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: `scale(${push})`, opacity: flicker }}>
      <div style={{ position: "relative", textAlign: "center" }}>
        <div style={{ fontFamily: MONO, fontSize: 30, color: "#e9e1cf", letterSpacing: 12, marginBottom: 26, minHeight: 40 }}>
          {data.kicker?.slice(0, kickChars)}
          {kickChars < (data.kicker?.length ?? 0) && f > 28 && <span style={{ opacity: frame % 16 < 8 ? 1 : 0 }}>▌</span>}
        </div>
        <div style={{ position: "relative", overflow: "hidden", padding: "0 20px", display: "flex", justifyContent: "center" }}>
          {letters.map((ch, i) => {
            const k = spring({ frame: f - 8 - i * 2.2, fps, config: { damping: 15, mass: 0.7 } });
            return (
              <span key={i} style={{ display: "inline-block", fontFamily: BEBAS, fontSize: 240, lineHeight: 1, color: "#F4EFE4", letterSpacing: interpolate(k, [0, 1], [30, 10]), transform: `translateY(${(1 - k) * 110}%)`, filter: `blur(${(1 - k) * 10}px)`, whiteSpace: "pre", textShadow: "0 10px 40px rgba(0,0,0,0.8)" }}>
                {ch}
              </span>
            );
          })}
          {/* light sweep across the letters */}
          <div style={{ position: "absolute", top: 0, bottom: 0, left: `${sweep * 100}%`, width: 180, transform: "skewX(-20deg)", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)", mixBlendMode: "overlay" }} />
        </div>
        <div style={{ height: 6, width: W * 0.62 * line, background: RED, margin: "8px auto 0", boxShadow: `0 0 24px ${RED}` }} />
        {data.subtitle && (
          <div style={{ fontFamily: BEBAS, fontSize: 92, color: RED, letterSpacing: 14, marginTop: 22, opacity: sub, transform: `translateY(${(1 - sub) * 40}px)`, textShadow: "0 6px 26px rgba(0,0,0,0.9)" }}>{data.subtitle}</div>
        )}
        {data.tagline && <div style={{ fontFamily: MONO, fontSize: 30, color: "#cfc6b4", letterSpacing: 8, marginTop: 18, opacity: tag }}>{data.tagline}</div>}
      </div>
    </AbsoluteFill>
  );
};

export const Warning: React.FC<{ data: NonNullable<Shot["warning"]> }> = ({ data }) => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [0, 14], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: "#050505", justifyContent: "center", alignItems: "center", opacity: k }}>
      <div style={{ border: `4px solid ${RED}`, padding: "50px 80px", textAlign: "center", maxWidth: 1300 }}>
        <div style={{ fontFamily: MONO, fontSize: 34, color: RED, letterSpacing: 10 }}>⚠ CONTENT WARNING</div>
        <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 58, color: "#fff", marginTop: 24, lineHeight: 1.15 }}>{data.text}</div>
        {data.sub && <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 32, color: "#bdb5a6", marginTop: 20 }}>{data.sub}</div>}
      </div>
    </AbsoluteFill>
  );
};

// big high-contrast statement: black box, white Bebas, red keyword — readable over any picture
export const Stamp: React.FC<{ data: NonNullable<Shot["stamp"]>; words?: Word[] }> = ({ data, words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s0 = startFrame(data, words, fps, 6);
  const k = spring({ frame: frame - s0, fps, config: { damping: 12, mass: 0.7 } });
  if (frame < s0) return null;
  const pos: React.CSSProperties = data.pos === "top" ? { top: 120 } : data.pos === "center" ? { top: "50%", transform: "translateY(-50%)" } : { top: 600 };
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, right: 0, display: "flex", justifyContent: data.side === "right" ? "flex-end" : data.side === "left" ? "flex-start" : "center", padding: "0 120px", ...pos }}>
        <div style={{ transform: `scale(${0.8 + 0.2 * k}) rotate(${(1 - k) * -4}deg)`, opacity: Math.min(1, k * 2), background: "rgba(8,6,6,0.88)", borderLeft: `14px solid ${RED}`, padding: "18px 40px 14px", boxShadow: "0 20px 50px rgba(0,0,0,0.6)" }}>
          {data.kicker && <div style={{ fontFamily: MONO, fontSize: 30, color: RED, letterSpacing: 6 }}>{data.kicker}</div>}
          <div style={{ fontFamily: BEBAS, fontSize: data.size ?? 120, lineHeight: 1, color: "#F4EFE4", letterSpacing: 3 }}>
            {data.text.split("*").map((part, i) => (
              <span key={i} style={{ color: i % 2 ? RED : undefined }}>{part}</span>
            ))}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Grain: React.FC<{ strength?: number }> = ({ strength = 0.16 }) => {
  const frame = useCurrentFrame();
  const x = Math.floor(random(`gx${frame}`) * 400);
  const y = Math.floor(random(`gy${frame}`) * 400);
  const flick = 0.85 + 0.15 * random(`gf${Math.floor(frame / 2)}`);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: strength * flick, mixBlendMode: "overlay" }}>
      <div style={{ position: "absolute", inset: -400, backgroundImage: `url(${staticFile("library/assets/footpath-hunters/grain.svg")})`, backgroundSize: "512px 512px", transform: `translate(${x}px, ${y}px)` }} />
    </AbsoluteFill>
  );
};

export const Thumb: React.FC<{ data: NonNullable<Shot["thumb"]> }> = ({ data }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.55) 45%, transparent 70%)" }} />
    <div style={{ position: "absolute", left: 90, top: 110 }}>
      {data.badge && <div style={{ display: "inline-block", background: RED, color: "#fff", fontFamily: INTER, fontWeight: 900, fontSize: 46, padding: "8px 22px", letterSpacing: 3, transform: "rotate(-3deg)", marginBottom: 20 }}>{data.badge}</div>}
      {data.lines.map((l, i) => (
        <div key={i} style={{ fontFamily: BEBAS, fontSize: data.size ?? 230, lineHeight: 0.88, color: i === data.lines.length - 1 ? RED : "#F4EFE4", WebkitTextStroke: "4px #000", textShadow: "0 12px 40px rgba(0,0,0,0.9)" }}>{l}</div>
      ))}
      <div style={{ height: 14, width: 640, background: RED, marginTop: 18, boxShadow: `0 0 30px ${RED}` }} />
      {data.sub && <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 52, color: "#fff", marginTop: 22, textShadow: "0 4px 18px #000" }}>{data.sub}</div>}
    </div>
  </AbsoluteFill>
);
