// "fw" scenes: a generic copy-framework builder for the Ads Easy Media framework series
// (4P, HVC, PASTOR, QUEST, ACCA, STAR, Open Loop). The stages (letters, words, colours) live on the hook's
// `fw.stages`; every other scene inherits them.
//   mode "example"   a mockup chrome (browser landing page · phone reel · LinkedIn post · YouTube player) that fills
//                    stage by stage on cue words, one motion widget per stage (hero photo, typed headline, counting
//                    stats, CTA tap, pain meter, quote, from→to compare, crowd filter, chat, bar chart, offer ticket,
//                    open loop / payoff). The page scrolls to keep the active stage in view. A rail ticks the stages
//                    off; a strip at the bottom says why the stage works, then the pro tip.
//   mode "teaser"    (hook) fanned example photos shuffling, stage letters orbiting in, industry strip, last locked.
//   mode "framework" the letters + one row per stage with a customer walking down the journey line.
//   mode "platforms" 3–4 platform cards.
//   mode "finale"    end slide on an outro: logo, letters recap, examples ticked, comment box, gift, Follow tap.
// White Ads Easy Media backdrop, same as aida / pas / bab. No sound effects.
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { FwExample, FwItem, FwPart, FwStage } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { Backdrop, Burst, cueAfter, pop, Skeleton, Tap } from "./aida";

const INK = "#0B1622";
const MUTED = "#5B6B7B";
const TEAL = "#1696A3";
const SKEL = "#E6ECF1";
const META = "#1877F2";
const GOLD = "#E0A100";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const photoOf = (scene: SceneProps["scene"], projectPath: string) =>
  (scene.visual?.type === "photo" || scene.visual?.type === "illustration") && scene.visual.asset ? assetSrc(scene.visual.asset, projectPath) : null;
const stagesOf = (p: SceneProps): FwStage[] => p.scene.fw?.stages ?? p.project?.scenes.find((s) => s.fw?.stages)?.fw?.stages ?? [];
const nameOf = (p: SceneProps): string => p.scene.fw?.name ?? p.project?.scenes.find((s) => s.fw?.name)?.fw?.name ?? stagesOf(p).map((s) => s.letter).join("");

export const FwScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.fw?.mode ?? "example";
  const n = stagesOf(props).length;
  const badge = mode === "example" ? String(props.scene.fw?.index ?? 1) : mode === "teaser" ? "?" : mode === "framework" ? String(n) : mode === "platforms" ? String(props.scene.fw?.platforms?.length ?? 3) : "✓";
  return (
    <AbsoluteFill style={{ backgroundColor: "#FFFFFF", overflow: "hidden" }}>
      <Backdrop badge={badge} />
      {mode === "finale" ? <Finale {...props} /> : mode === "teaser" ? <Teaser {...props} /> : mode === "framework" ? <Framework {...props} /> : mode === "platforms" ? <Platforms {...props} /> : <Example {...props} />}
    </AbsoluteFill>
  );
};

// ───────────────────────── stage rail ─────────────────────────
const Rail: React.FC<{ stages: FwStage[]; ats: number[]; top: number }> = ({ stages, ats, top }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const active = stages.reduce((a, _, i) => (frame >= ats[i] ? i : a), -1);
  const compact = stages.length > 4;
  return (
    <div style={{ position: "absolute", top, left: 46, right: 46, display: "flex", gap: compact ? 10 : 14 }}>
      {stages.map((s, i) => {
        const on = frame >= ats[i];
        const cur = active === i;
        const p = pop(frame, ats[i], fps);
        const sc = cur ? 1 + 0.06 * Math.min(1, p) : 1;
        const circle = compact ? 46 : 52;
        return (
          <div key={i} style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: compact ? "column" : "row", alignItems: "center", justifyContent: compact ? "center" : "flex-start", gap: compact ? 4 : 12, padding: compact ? "8px 4px" : "10px 14px", borderRadius: 18, backgroundColor: on ? (cur ? s.color : `${s.color}18`) : "#F2F5F8", border: `3px solid ${on ? s.color : "#DCE3EA"}`, transform: `scale(${sc})` }}>
            <div style={{ width: circle, height: circle, minWidth: circle, borderRadius: circle / 2, display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: cur ? "#FFFFFF" : on ? s.color : "#DCE3EA", color: cur ? s.color : "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: compact ? 28 : 32 }}>
              {on && !cur ? "✓" : s.letter}
            </div>
            <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: compact ? 19 : 27, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "100%", color: cur ? "#FFFFFF" : on ? s.color : "#9AA8B5" }}>{s.short ?? s.word}</div>
          </div>
        );
      })}
    </div>
  );
};

// ───────────────────────── widgets ─────────────────────────
const hasTitle = (p: FwPart) => (p.title ? 52 : 0);
const widgetHeight = (p: FwPart, w: number): number => {
  const nl = p.lines?.length ?? 0;
  const ni = p.items?.length ?? 0;
  switch (p.widget) {
    case "hero":
      return Math.round(w * 0.42);
    case "headline":
      return 40 + Math.ceil(((p.title ?? "").length * 27) / (w - 60)) * 58 + nl * 46 + 20;
    case "stats":
      return hasTitle(p) + 196;
    case "cta":
      return hasTitle(p) + 120 + (p.value ? 64 : 0);
    case "list":
      return hasTitle(p) + 30 + nl * 64;
    case "meter":
      return hasTitle(p) + 150 + (nl ? 44 : 0);
    case "quote":
      return Math.max(220, 60 + nl * 46 + (p.title ? 52 : 0));
    case "compare":
      return hasTitle(p) + 190;
    case "crowd":
      return hasTitle(p) + 226 + (nl ? 62 : 0);
    case "chat":
      return 26 + nl * 86;
    case "chart":
      return hasTitle(p) + 260;
    case "offer":
      return 92 + nl * 50 + (p.value ? 86 : 0);
    case "loop":
    case "payoff":
      return Math.max(200, 70 + nl * 42 + Math.ceil(((p.title ?? "").length * 22) / (w - 230)) * 44);
    default:
      return 160 + ni * 0;
  }
};

const countText = (it: FwItem, q: number) => {
  if (it.to === undefined) return it.value ?? "";
  const dec = Math.round(it.to) !== it.to ? 1 : 0;
  const v = it.to * q;
  const s = dec ? v.toFixed(1) : Math.round(v).toLocaleString("en-IN");
  return `${it.prefix ?? ""}${s}${it.suffix ?? ""}`;
};

const Widget: React.FC<{ part: FwPart; stage: FwStage; at: number; w: number; h: number; photo: string | null; cta?: string; dark: boolean; cur: boolean }> = ({ part, stage, at, w, h, photo, cta, dark, cur }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const c = stage.color;
  const q = pop(frame, at, fps, 13);
  const t = frame - at;
  const lines = part.lines ?? [];
  const items = part.items ?? [];
  const card: React.CSSProperties = {
    position: "relative",
    width: w,
    height: h,
    borderRadius: 24,
    backgroundColor: dark ? "#FFFFFFEE" : "#FFFFFF",
    border: `3px solid ${cur ? c : `${c}55`}`,
    boxShadow: cur ? `0 14px 32px ${c}40` : "0 6px 14px #0B162214",
    overflow: "hidden",
    opacity: Math.min(1, q * 2),
    transform: `translateY(${(1 - q) * 40}px) scale(${0.94 + 0.06 * Math.min(1, q)})`,
  };
  const Title = () =>
    part.title ? (
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 20px 0", height: 52 }}>
        <span style={{ padding: "3px 12px", borderRadius: 8, backgroundColor: c, color: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 22 }}>{stage.letter}</span>
        <span style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 27, color: INK, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{part.title}</span>
      </div>
    ) : null;
  const popAt = (k: number, gap = 8, d = 12) => pop(frame, at + 10 + k * gap, fps, d);

  switch (part.widget) {
    case "hero": {
      return (
        <div style={{ ...card, border: `4px solid ${c}` }}>
          {photo ? <Img src={staticFile(photo)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.18 - 0.06 * Math.min(1, Math.max(0, t) / 120)})` }} /> : <Skeleton w={w} h={h} shimmer={frame} />}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #00000055 0%, transparent 35%, #000000CC 100%)" }} />
          {/* shine sweep */}
          <div style={{ position: "absolute", top: 0, bottom: 0, left: interpolate(t, [6, 40], [-200, w + 200], clamp), width: 120, background: "linear-gradient(100deg, transparent, #FFFFFF66, transparent)", transform: "skewX(-18deg)" }} />
          <div style={{ position: "absolute", left: 18, top: 16, display: "flex", gap: 10, flexWrap: "wrap", right: 18 }}>
            {lines.map((l, k) => {
              const r = popAt(k + 1, 9, 10);
              return <span key={k} style={{ padding: "6px 14px", borderRadius: 999, backgroundColor: "#FFFFFFE6", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 23, color: INK, transform: `scale(${r})` }}>{l}</span>;
            })}
          </div>
          {part.title && <div style={{ position: "absolute", left: 22, right: 22, bottom: 18, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 42, lineHeight: 1.05, color: "#FFFFFF", textShadow: "0 3px 10px #000000AA", opacity: Math.min(1, popAt(0) * 2) }}>{part.title}</div>}
        </div>
      );
    }
    case "headline": {
      const full = part.title ?? "";
      const n = Math.max(0, Math.min(full.length, Math.floor((t - 4) * 1.8)));
      const under = interpolate(t, [4 + full.length / 1.8, 14 + full.length / 1.8], [0, 1], clamp);
      return (
        <div style={{ ...card, padding: "18px 26px" }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 46, lineHeight: 1.18, color: INK }}>
            <span style={{ backgroundImage: `linear-gradient(${c}44, ${c}44)`, backgroundRepeat: "no-repeat", backgroundSize: `${under * 100}% 34%`, backgroundPosition: "0 88%" }}>{full.slice(0, n)}</span>
            {n < full.length && <span style={{ color: c, opacity: Math.floor(frame / 6) % 2 ? 0 : 1 }}>|</span>}
          </div>
          {lines.map((l, k) => {
            const r = pop(frame, at + 8 + full.length / 1.8 + k * 8, fps, 12);
            return (
              <div key={k} style={{ marginTop: 8, display: "flex", gap: 10, alignItems: "center", opacity: Math.min(1, r * 2), transform: `translateX(${(1 - r) * 30}px)` }}>
                <span style={{ width: 12, height: 12, minWidth: 12, borderRadius: 6, backgroundColor: c }} />
                <span style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 29, color: MUTED }}>{l}</span>
              </div>
            );
          })}
        </div>
      );
    }
    case "stats": {
      return (
        <div style={card}>
          <Title />
          <div style={{ display: "flex", gap: 14, padding: "16px 18px" }}>
            {items.map((it, k) => {
              const r = popAt(k, 8, 10);
              const cq = interpolate(t, [10 + k * 8, 46 + k * 8], [0, 1], clamp);
              return (
                <div key={k} style={{ flex: 1, height: 150, borderRadius: 18, backgroundColor: `${c}12`, border: `3px solid ${c}55`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${r})` }}>
                  {it.emoji && <div style={{ fontSize: 34, lineHeight: 1 }}>{it.emoji}</div>}
                  <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 48, lineHeight: 1.05, color: c }}>{countText(it, 1 - (1 - cq) ** 3)}</div>
                  <div style={{ marginTop: 4, fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 21, color: MUTED, textAlign: "center", padding: "0 6px", lineHeight: 1.1 }}>{it.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }
    case "cta": {
      const label = cta ?? lines[0] ?? "Book now";
      const btn = popAt(0, 8, 10);
      const pulse = t > 20 ? 1 + 0.03 * Math.sin(t / 4) : 1;
      const bw = Math.min(w - 60, Math.max(440, label.length * 21 + 120));
      const drain = interpolate(t, [20, 160], [1, 0.22], clamp);
      return (
        <div style={card}>
          <Title />
          <div style={{ position: "relative", height: 120 }}>
            <div style={{ position: "absolute", left: w / 2 - bw / 2, top: 22, width: bw, height: 76, borderRadius: 18, backgroundColor: c, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 28px", transform: `scale(${btn * pulse})`, boxShadow: `0 10px 26px ${c}66` }}>
              <span style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 34, color: "#FFFFFF", whiteSpace: "nowrap" }}>{label}</span>
              <span style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 44, color: "#FFFFFF" }}>›</span>
            </div>
            {t > 18 && <Tap x={w / 2 + bw / 2 - 50} y={46} at={at + 26} />}
          </div>
          {part.value && (
            <div style={{ padding: "0 26px", opacity: Math.min(1, popAt(2) * 2) }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 24, color: "#C0392B" }}>
                <span>⏳ {part.value}</span>
                {part.label && <span style={{ color: MUTED }}>{part.label}</span>}
              </div>
              <div style={{ marginTop: 8, height: 14, borderRadius: 7, backgroundColor: SKEL, overflow: "hidden" }}>
                <div style={{ width: `${drain * 100}%`, height: "100%", borderRadius: 7, background: "linear-gradient(90deg, #E5383B, #F4A261)" }} />
              </div>
            </div>
          )}
        </div>
      );
    }
    case "list": {
      return (
        <div style={card}>
          <Title />
          <div style={{ padding: "12px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
            {lines.map((l, k) => {
              const r = popAt(k, 10, 12);
              return (
                <div key={k} style={{ display: "flex", alignItems: "center", gap: 14, height: 52, opacity: Math.min(1, r * 2), transform: `translateX(${(1 - r) * 40}px)` }}>
                  <span style={{ width: 46, height: 46, minWidth: 46, borderRadius: 12, backgroundColor: c, color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 26 }}>{k + 1}</span>
                  <span style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 29, color: INK, lineHeight: 1.1 }}>{l}</span>
                </div>
              );
            })}
          </div>
        </div>
      );
    }
    case "meter": {
      const pct = part.pct ?? 0.85;
      const fill = interpolate(t, [10, 50], [0, pct], clamp);
      const shake = t > 50 && t < 70 ? Math.sin(t * 2.2) * 4 : 0;
      return (
        <div style={card}>
          <Title />
          <div style={{ padding: "14px 24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
              <span style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 24, letterSpacing: 1.5, color: MUTED }}>{(part.label ?? "NUKSAAN").toUpperCase()}</span>
              <span style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 44, color: c, transform: `translateX(${shake}px)` }}>{part.value}</span>
            </div>
            <div style={{ marginTop: 12, height: 40, borderRadius: 20, backgroundColor: SKEL, overflow: "hidden", position: "relative" }}>
              <div style={{ width: `${fill * 100}%`, height: "100%", borderRadius: 20, background: `linear-gradient(90deg, #F4A261, ${c})` }} />
              {Array.from({ length: 9 }, (_, k) => <div key={k} style={{ position: "absolute", top: 0, bottom: 0, left: `${(k + 1) * 10}%`, width: 3, backgroundColor: "#FFFFFF88" }} />)}
            </div>
            {lines.length > 0 && (
              <div style={{ marginTop: 12, display: "flex", gap: 10, flexWrap: "nowrap" }}>
                {lines.map((l, k) => {
                  const r = pop(frame, at + 34 + k * 8, fps, 11);
                  return <span key={k} style={{ padding: "5px 12px", borderRadius: 999, backgroundColor: "#FDECEC", border: "2px solid #F5B5B6", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 21, color: "#B42318", whiteSpace: "nowrap", transform: `scale(${r})` }}>⚠ {l}</span>;
                })}
              </div>
            )}
          </div>
        </div>
      );
    }
    case "quote": {
      const av = 130;
      return (
        <div style={{ ...card, display: "flex", gap: 20, padding: 20, alignItems: "flex-start" }}>
          <div style={{ width: av, height: av, minWidth: av, borderRadius: av / 2, overflow: "hidden", border: `5px solid ${c}`, backgroundColor: SKEL, transform: `scale(${popAt(0, 0, 10)})` }}>
            {photo && <Img src={staticFile(photo)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
          </div>
          <div style={{ flex: 1 }}>
            {part.title && <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 25, color: c, marginBottom: 8 }}>{part.title}</div>}
            <div style={{ position: "relative", padding: "14px 18px", borderRadius: 20, backgroundColor: `${c}12`, border: `2px solid ${c}44` }}>
              <div style={{ position: "absolute", left: -12, top: 22, width: 22, height: 22, transform: "rotate(45deg)", backgroundColor: "#EEF6FB", borderLeft: `2px solid ${c}44`, borderBottom: `2px solid ${c}44` }} />
              {lines.map((l, k) => {
                const r = popAt(k + 1, 14, 12);
                return <div key={k} style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontStyle: "italic", fontSize: 28, lineHeight: 1.25, color: INK, opacity: Math.min(1, r * 2) }}>{k === 0 ? "“" : ""}{l}{k === lines.length - 1 ? "”" : ""}</div>;
              })}
            </div>
            {part.label && <div style={{ marginTop: 8, fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 22, color: MUTED }}>— {part.label}</div>}
          </div>
        </div>
      );
    }
    case "compare": {
      const [from, to] = (part.value ?? "|").split("|");
      const arrow = interpolate(t, [18, 34], [0, 1], clamp);
      const r2 = pop(frame, at + 30, fps, 9);
      const bw = (w - 150) / 2;
      return (
        <div style={card}>
          <Title />
          <div style={{ display: "flex", alignItems: "center", gap: 0, padding: "18px 20px" }}>
            <div style={{ width: bw, height: 140, borderRadius: 18, backgroundColor: "#F3F4F6", border: "3px solid #D1D5DB", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${popAt(0)})` }}>
              <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 20, letterSpacing: 2, color: "#9AA8B5" }}>{(lines[0] ?? "PEHLE").toUpperCase()}</div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 46, color: "#6B7280", textDecoration: t > 40 ? "line-through" : "none" }}>{from}</div>
            </div>
            <svg width={110} height={60}>
              <path d="M 10 30 L 90 30" stroke={c} strokeWidth={8} strokeLinecap="round" strokeDasharray={80} strokeDashoffset={80 * (1 - arrow)} />
              {arrow > 0.9 && <path d="M 74 14 L 96 30 L 74 46" fill="none" stroke={c} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />}
            </svg>
            <div style={{ width: bw, height: 140, borderRadius: 18, backgroundColor: `${c}14`, border: `4px solid ${c}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${r2})`, boxShadow: `0 10px 24px ${c}44` }}>
              <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 20, letterSpacing: 2, color: c }}>{(lines[1] ?? "AB").toUpperCase()}</div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 50, color: c }}>{to}</div>
            </div>
          </div>
        </div>
      );
    }
    case "crowd": {
      const cols = 14;
      const rows = 4;
      const keep = part.pct ?? 0.2;
      const filt = interpolate(t, [24, 44], [0, 1], clamp);
      const gw = w - 60;
      const cell = gw / cols;
      return (
        <div style={card}>
          <Title />
          <div style={{ position: "relative", height: 210, margin: "8px 30px 0" }}>
            {Array.from({ length: cols * rows }, (_, k) => {
              const x = (k % cols) * cell;
              const y = Math.floor(k / cols) * 50;
              const hit = ((k * 37) % 100) / 100 < keep;
              const r = pop(frame, at + 4 + (k % 9), fps, 12);
              const col = hit ? c : "#9AA8B5";
              const op = hit ? 1 : 1 - 0.8 * filt;
              const lift = hit ? -6 * filt : 0;
              return (
                <svg key={k} width={cell} height={48} style={{ position: "absolute", left: x, top: y + lift, opacity: op * Math.min(1, r * 2), transform: `scale(${(hit ? 1 + 0.15 * filt : 1 - 0.2 * filt) * r})` }}>
                  <circle cx={cell / 2} cy={12} r={9} fill={col} />
                  <path d={`M ${cell / 2 - 14} 46 Q ${cell / 2} 14 ${cell / 2 + 14} 46 Z`} fill={col} />
                </svg>
              );
            })}
            {/* scanning filter beam */}
            {t > 14 && t < 50 && <div style={{ position: "absolute", top: -6, bottom: -6, left: interpolate(t, [14, 46], [-40, gw], clamp), width: 40, background: `linear-gradient(90deg, transparent, ${c}66, transparent)` }} />}
          </div>
          {lines.length > 0 && (
            <div style={{ display: "flex", gap: 10, padding: "8px 24px", flexWrap: "nowrap" }}>
              {lines.map((l, k) => {
                const r = pop(frame, at + 40 + k * 8, fps, 11);
                return <span key={k} style={{ padding: "6px 14px", borderRadius: 999, backgroundColor: `${c}18`, border: `2px solid ${c}`, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 22, color: c, whiteSpace: "nowrap", transform: `scale(${r})` }}>✓ {l}</span>;
              })}
            </div>
          )}
        </div>
      );
    }
    case "chat": {
      return (
        <div style={{ ...card, padding: "14px 18px", display: "flex", flexDirection: "column", gap: 14 }}>
          {lines.map((l, k) => {
            const me = l.startsWith(">");
            const text = me ? l.slice(1).trim() : l;
            const r = popAt(k, 16, 11);
            return (
              <div key={k} style={{ display: "flex", justifyContent: me ? "flex-end" : "flex-start", alignItems: "flex-end", gap: 10, opacity: Math.min(1, r * 2), transform: `translateY(${(1 - r) * 20}px)` }}>
                {!me && <div style={{ width: 46, height: 46, minWidth: 46, borderRadius: 23, backgroundColor: "#CBD5E1", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26 }}>🙂</div>}
                <div style={{ maxWidth: w * 0.72, padding: "12px 18px", borderRadius: 22, borderBottomLeftRadius: me ? 22 : 6, borderBottomRightRadius: me ? 6 : 22, backgroundColor: me ? c : "#EEF2F6", color: me ? "#FFFFFF" : INK, fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 27, lineHeight: 1.2 }}>{text}</div>
              </div>
            );
          })}
        </div>
      );
    }
    case "chart": {
      const max = Math.max(1, ...items.map((it) => it.to ?? 0));
      const bw = Math.min(140, (w - 80) / Math.max(1, items.length) - 24);
      return (
        <div style={card}>
          <Title />
          <div style={{ position: "relative", height: 200, margin: "10px 30px 0", display: "flex", alignItems: "flex-end", justifyContent: "space-around", borderBottom: "3px solid #DCE3EA" }}>
            {items.map((it, k) => {
              const g = interpolate(t, [10 + k * 10, 40 + k * 10], [0, 1], clamp);
              const e = 1 - (1 - g) ** 3;
              const hh = 150 * ((it.to ?? 0) / max) * e;
              const last = k === items.length - 1;
              return (
                <div key={k} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                  <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: last ? c : MUTED, opacity: g }}>{countText(it, e)}</div>
                  <div style={{ width: bw, height: hh, borderRadius: "12px 12px 0 0", backgroundColor: last ? c : `${c}55` }} />
                </div>
              );
            })}
          </div>
          <div style={{ display: "flex", justifyContent: "space-around", margin: "6px 30px 0" }}>
            {items.map((it, k) => <div key={k} style={{ width: bw + 20, textAlign: "center", fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 20, color: MUTED }}>{it.label}</div>)}
          </div>
        </div>
      );
    }
    case "offer": {
      const stamp = pop(frame, at + 14 + lines.length * 8, fps, 8);
      return (
        <div style={{ ...card, border: `4px dashed ${c}`, backgroundColor: dark ? "#FFFBEFEE" : "#FFFBEF" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 22px 8px" }}>
            <span style={{ fontSize: 40 }}>🎟️</span>
            <span style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 36, color: INK }}>{part.title}</span>
          </div>
          <div style={{ padding: "0 26px", display: "flex", flexDirection: "column", gap: 8 }}>
            {lines.map((l, k) => {
              const r = popAt(k, 8, 12);
              return (
                <div key={k} style={{ display: "flex", gap: 12, alignItems: "center", height: 42, opacity: Math.min(1, r * 2), transform: `translateX(${(1 - r) * 30}px)` }}>
                  <span style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 28, color: "#0FA88A" }}>✓</span>
                  <span style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 28, color: INK }}>{l}</span>
                </div>
              );
            })}
          </div>
          {part.value && (
            <div style={{ position: "absolute", right: 24, bottom: 18, display: "flex", alignItems: "baseline", gap: 14, transform: `scale(${stamp}) rotate(-3deg)`, transformOrigin: "right bottom" }}>
              {part.label && <span style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 28, color: "#9AA8B5", textDecoration: "line-through" }}>{part.label}</span>}
              <span style={{ padding: "6px 18px", borderRadius: 14, backgroundColor: c, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 42, color: "#FFFFFF" }}>{part.value}</span>
            </div>
          )}
        </div>
      );
    }
    case "loop":
    case "payoff": {
      const closed = part.widget === "payoff";
      const R = 70;
      const circ = 2 * Math.PI * R;
      const draw = interpolate(t, [4, 30], [0, closed ? 1 : 0.78], clamp);
      const spin = closed ? 0 : t * 1.4;
      const done = closed && t > 30;
      return (
        <div style={{ ...card, display: "flex", gap: 22, padding: "20px 22px", alignItems: "center", backgroundColor: closed ? (dark ? "#ECFDF5EE" : "#ECFDF5") : card.backgroundColor }}>
          <div style={{ position: "relative", width: 2 * R + 20, height: 2 * R + 20, minWidth: 2 * R + 20 }}>
            <svg width={2 * R + 20} height={2 * R + 20} style={{ transform: `rotate(${spin - 90}deg)` }}>
              <circle cx={R + 10} cy={R + 10} r={R} fill="none" stroke={`${c}22`} strokeWidth={14} />
              <circle cx={R + 10} cy={R + 10} r={R} fill="none" stroke={c} strokeWidth={14} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - draw)} />
            </svg>
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: done ? 80 : 90, color: c, transform: `scale(${done ? pop(frame, at + 30, fps, 8) : 1 + 0.06 * Math.sin(t / 5)})` }}>{done ? "✓" : closed ? "…" : "?"}</div>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: "inline-block", padding: "4px 12px", borderRadius: 8, backgroundColor: c, color: "#FFFFFF", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 20, letterSpacing: 1.5 }}>{part.label ?? (closed ? "LOOP CLOSED ✓" : "OPEN LOOP 🔓")}</div>
            {part.title && <div style={{ marginTop: 8, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 38, lineHeight: 1.12, color: INK }}>{part.title}</div>}
            {lines.map((l, k) => {
              const r = popAt(k + 1, 10, 12);
              return <div key={k} style={{ marginTop: 6, fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 26, color: MUTED, opacity: Math.min(1, r * 2) }}>{l}</div>;
            })}
          </div>
        </div>
      );
    }
  }
  return null;
};

// ───────────────────────── mode "example" ─────────────────────────
const CX = 46;
const CY = 398;
const CW = 988;
const CH = 1004;

const Example: React.FC<SceneProps> = (props) => {
  const { scene, projectPath, words } = props;
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step = scene.fw ?? {};
  const ex = step.example as FwExample;
  const stages = stagesOf(props);
  const photo = photoOf(scene, projectPath);
  // parts beyond the last stage (e.g. a CTA beat after PAS's Solution) take the last stage's colour
  const parts = ex.parts.slice(0, stages.length + 2);
  const stageOf = (i: number) => stages[Math.min(i, stages.length - 1)];

  const ats: number[] = [];
  let after = 0;
  parts.forEach((p, i) => {
    const at = cueAfter(p.cue ?? stageOf(i).word, words, fps, after, after + (i === 0 ? 20 : 90));
    ats.push(at);
    after = at + 4;
  });
  const lastAt = ats[ats.length - 1] ?? 0;
  const tipAt = ex.tip ? cueAfter(step.tipCue ?? "tip", words, fps, lastAt + 20, lastAt + 150) : Infinity;
  const active = parts.reduce((a, _, i) => (frame >= ats[i] ? i : a), -1);
  const enter = pop(frame, 0, fps, 15);

  // chrome geometry
  const chrome = ex.chrome;
  const head = chrome === "browser" ? 70 : chrome === "linkedin" ? 118 : chrome === "youtube" ? 470 : 70;
  const foot = chrome === "linkedin" ? 70 : 0;
  const railW = chrome === "phone" ? 112 : 0;
  const pad = 22;
  const vw = CW - pad * 2 - railW;
  const vh = CH - head - foot - pad;
  const dark = chrome === "phone";
  const heights = parts.map((p) => widgetHeight(p, vw));
  const tops: number[] = [];
  let y = 0;
  heights.forEach((h) => {
    tops.push(y);
    y += h + 18;
  });
  const target = (i: number) => (i < 0 ? 0 : Math.max(0, tops[i] + heights[i] - vh + 6));
  let scroll = 0;
  parts.forEach((_, i) => {
    scroll += (target(i) - target(i - 1)) * Math.min(1, pop(frame, ats[i] + 2, fps, 18));
  });
  const prog = active < 0 ? 0 : (active + Math.min(1, (frame - ats[active]) / Math.max(20, (ats[active + 1] ?? ats[active] + 200) - ats[active]))) / parts.length;

  return (
    <AbsoluteFill style={{ opacity: Math.min(1, enter * 2) }}>
      <div style={{ position: "absolute", top: 118, left: 60, right: 250 }}>
        <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 30, letterSpacing: 3, color: TEAL, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          EXAMPLE {step.index ?? 1}/{step.total ?? 5} · {ex.industry}
        </div>
        <div style={{ marginTop: 6, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 54, lineHeight: 1.05, color: INK, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{ex.emoji} {ex.campaign}</div>
      </div>
      <Rail stages={stages} ats={ats.slice(0, stages.length)} top={286} />

      <div style={{ position: "absolute", left: CX, top: CY, width: CW, height: CH, borderRadius: 34, overflow: "hidden", backgroundColor: dark ? "#0B1622" : "#F6F8FA", border: "3px solid #DCE3EA", boxShadow: "0 20px 50px #0B162226", transform: `translateY(${(1 - enter) * 60}px)` }}>
        {/* phone: the photo is the reel's background */}
        {dark && photo && (
          <>
            <Img src={staticFile(photo)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.1 + frame * 0.0003})` }} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #000000AA, #00000066 40%, #000000AA)" }} />
          </>
        )}
        <Chrome ex={ex} stages={stages} active={active} prog={prog} photo={photo} head={head} lastAt={lastAt} />
        <div style={{ position: "absolute", left: pad, top: head + 6, width: vw, height: vh + pad - 6, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, top: 10 - scroll, width: vw }}>
            {parts.map((p, i) =>
              frame >= ats[i] - 2 ? (
                <div key={i} style={{ position: "absolute", left: 0, top: tops[i] }}>
                  <Widget part={p} stage={stageOf(i)} at={ats[i]} w={vw} h={heights[i]} photo={photo} cta={ex.cta} dark={dark} cur={active === i} />
                </div>
              ) : (
                <div key={i} style={{ position: "absolute", left: 0, top: tops[i], opacity: dark ? 0.25 : 0.8 }}>
                  <Skeleton w={vw} h={heights[i]} shimmer={frame} />
                </div>
              ),
            )}
          </div>
        </div>
      </div>

      {active >= 0 && (() => {
        const isTip = frame >= tipAt;
        const s = stageOf(active);
        const keyAt = isTip ? tipAt : ats[active];
        const q = pop(frame, keyAt, fps, 12);
        const color = isTip ? GOLD : s.color;
        return (
          <div style={{ position: "absolute", left: CX, width: CW, top: 1420, opacity: Math.min(1, q * 2), transform: `translateY(${(1 - q) * 30}px)` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "12px 20px", borderRadius: 22, backgroundColor: isTip ? "#FFF6DD" : "#FFFFFF", border: `3px solid ${color}`, boxShadow: `0 10px 24px ${color}26` }}>
              <span style={{ padding: "6px 12px", borderRadius: 10, backgroundColor: color, color: "#FFFFFF", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 22, letterSpacing: 1.2, whiteSpace: "nowrap" }}>{isTip ? "💡 PRO TIP" : `WHY · ${(s.short ?? s.word).toUpperCase()}`}</span>
              <span style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 27, lineHeight: 1.16, color: isTip ? "#5C3D00" : INK }}>{isTip ? ex.tip : parts[active].why}</span>
            </div>
          </div>
        );
      })()}
    </AbsoluteFill>
  );
};

// the frame around the page: browser bar · LinkedIn header/footer · phone reel rail · YouTube player
const Chrome: React.FC<{ ex: FwExample; stages: FwStage[]; active: number; prog: number; photo: string | null; head: number; lastAt: number }> = ({ ex, stages, active, prog, photo, head, lastAt }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const done = frame >= lastAt + 30;
  if (ex.chrome === "browser") {
    return (
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: head - 6, backgroundColor: "#FFFFFF", borderBottom: "2px solid #E5E9EE", display: "flex", alignItems: "center", gap: 12, padding: "0 20px", zIndex: 2 }}>
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <span key={c} style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: c }} />)}
        <div style={{ flex: 1, marginLeft: 10, height: 40, borderRadius: 20, backgroundColor: "#F1F4F7", display: "flex", alignItems: "center", padding: "0 18px", fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 23, color: MUTED }}>🔒 {ex.url ?? "yourbrand.in"}</div>
        <div style={{ position: "absolute", left: 0, bottom: -4, height: 5, width: `${prog * 100}%`, backgroundColor: stages[Math.max(0, active)]?.color ?? TEAL }} />
      </div>
    );
  }
  if (ex.chrome === "linkedin") {
    const likes = Math.round(interpolate(frame, [lastAt + 10, lastAt + 90], [0, 1], clamp) * 486);
    return (
      <>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: head - 6, backgroundColor: "#FFFFFF", borderBottom: "2px solid #E5E9EE", display: "flex", alignItems: "center", gap: 16, padding: "0 22px", zIndex: 2 }}>
          <div style={{ width: 76, height: 76, borderRadius: 12, backgroundColor: "#0A66C2", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 38, color: "#FFFFFF" }}>{(ex.url ?? "B").replace(/^@/, "").slice(0, 1).toUpperCase()}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 28, color: INK }}>{ex.url ?? "Your Company"}</div>
            <div style={{ fontFamily: theme.bodyFont, fontWeight: 700, fontSize: 21, color: MUTED }}>Promoted · 🌐</div>
          </div>
          <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 26, color: "#0A66C2" }}>+ Follow</div>
          <div style={{ position: "absolute", left: 0, bottom: -4, height: 5, width: `${prog * 100}%`, backgroundColor: "#0A66C2" }} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 70, backgroundColor: "#FFFFFF", borderTop: "2px solid #E5E9EE", display: "flex", alignItems: "center", justifyContent: "space-around", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 24, color: MUTED, zIndex: 2 }}>
          <span style={{ color: done ? "#0A66C2" : MUTED }}>👍 {likes > 0 ? likes : "Like"}</span>
          <span>💬 {done ? Math.round(likes / 9) : "Comment"}</span>
          <span>🔁 Repost</span>
          <span>📨 Send</span>
        </div>
      </>
    );
  }
  if (ex.chrome === "youtube") {
    const PH = head - 70;
    const playing = active >= 0;
    const chapters = stages.length;
    const views = Math.round(interpolate(prog, [0, 1], [1200, 48600], clamp));
    return (
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: head, backgroundColor: "#FFFFFF", zIndex: 2 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: PH, backgroundColor: "#000000", overflow: "hidden" }}>
          {photo && <Img src={staticFile(photo)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.08 + frame * 0.0004})` }} />}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent 60%, #000000BB)" }} />
          {!playing && <div style={{ position: "absolute", left: CW / 2 - 60, top: PH / 2 - 42, width: 120, height: 84, borderRadius: 22, backgroundColor: "#FF0000", display: "flex", alignItems: "center", justifyContent: "center" }}><div style={{ width: 0, height: 0, borderLeft: "34px solid #FFFFFF", borderTop: "21px solid transparent", borderBottom: "21px solid transparent", marginLeft: 8 }} /></div>}
          <div style={{ position: "absolute", left: 20, top: 16, padding: "6px 14px", borderRadius: 10, backgroundColor: "#000000AA", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 22, color: "#FFFFFF" }}>👁 {views.toLocaleString("en-IN")} watching</div>
          {/* progress bar with one chapter per stage */}
          <div style={{ position: "absolute", left: 20, right: 20, bottom: 18, height: 10, display: "flex", gap: 6 }}>
            {stages.map((s, i) => {
              const segFill = Math.max(0, Math.min(1, prog * chapters - i));
              return (
                <div key={i} style={{ flex: 1, height: 10, borderRadius: 5, backgroundColor: "#FFFFFF55", overflow: "hidden" }}>
                  <div style={{ width: `${segFill * 100}%`, height: "100%", backgroundColor: "#FF0000" }} />
                </div>
              );
            })}
          </div>
          {active >= 0 && <div style={{ position: "absolute", left: 20 + (CW - 40) * prog - 12, bottom: 11, width: 24, height: 24, borderRadius: 12, backgroundColor: "#FF0000", border: "3px solid #FFFFFF" }} />}
          {active >= 0 && <div style={{ position: "absolute", left: 20, bottom: 40, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 24, color: "#FFFFFF", textShadow: "0 2px 6px #000000" }}>Chapter {Math.min(active, stages.length - 1) + 1} · {stages[Math.min(active, stages.length - 1)].word}</div>}
        </div>
        <div style={{ position: "absolute", left: 22, right: 22, top: PH + 10, display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: "#FF0000", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 24 }}>▶</div>
          <div style={{ flex: 1, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 26, color: INK, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{ex.url ?? "Your Channel"}</div>
          <div style={{ padding: "8px 18px", borderRadius: 999, backgroundColor: done ? "#E5E9EE" : INK, color: done ? INK : "#FFFFFF", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 22 }}>{done ? "Subscribed ✓" : "Subscribe"}</div>
        </div>
      </div>
    );
  }
  // phone reel: story bar, handle, right-hand action rail with counters
  const counters = [
    { icon: "❤️", n: 12400 },
    { icon: "💬", n: 860 },
    { icon: "↗️", n: 3100 },
    { icon: "🔖", n: 5200 },
  ];
  const grow = (k: number) => {
    const base = interpolate(prog, [0, 1], [0.05, 0.7], clamp);
    const extra = k >= 2 ? interpolate(frame, [lastAt + 10, lastAt + 70], [0, 0.3], clamp) : interpolate(frame, [lastAt + 10, lastAt + 70], [0, 0.3], clamp);
    return base + extra;
  };
  const fmt = (v: number) => (v >= 1000 ? `${(v / 1000).toFixed(1)}K` : String(Math.round(v)));
  return (
    <>
      <div style={{ position: "absolute", left: 22, right: 22, top: 18, height: 8, display: "flex", gap: 6, zIndex: 2 }}>
        {stages.map((s, i) => (
          <div key={i} style={{ flex: 1, borderRadius: 4, backgroundColor: "#FFFFFF44", overflow: "hidden" }}>
            <div style={{ width: `${Math.max(0, Math.min(1, prog * stages.length - i)) * 100}%`, height: "100%", backgroundColor: "#FFFFFF" }} />
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 22, top: 34, display: "flex", alignItems: "center", gap: 10, zIndex: 2 }}>
        <div style={{ width: 34, height: 34, borderRadius: 17, background: "linear-gradient(135deg, #F58529, #DD2A7B, #8134AF)", border: "2px solid #FFFFFF" }} />
        <span style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 22, color: "#FFFFFF" }}>{ex.url ?? "your.brand"}</span>
        <span style={{ fontFamily: theme.bodyFont, fontWeight: 700, fontSize: 20, color: "#FFFFFFCC" }}>· Reels</span>
      </div>
      <div style={{ position: "absolute", right: 14, bottom: 30, width: 90, display: "flex", flexDirection: "column", alignItems: "center", gap: 26, zIndex: 2 }}>
        {counters.map((c, k) => {
          const hot = k >= 2 && frame >= lastAt + 10;
          const bump = hot ? 1 + 0.12 * Math.max(0, Math.sin((frame - lastAt) / 4)) : 1;
          return (
            <div key={k} style={{ display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${bump})` }}>
              <div style={{ fontSize: 52, filter: "drop-shadow(0 2px 6px #00000088)" }}>{c.icon}</div>
              <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 22, color: "#FFFFFF", textShadow: "0 2px 6px #000000" }}>{fmt(c.n * grow(k))}</div>
            </div>
          );
        })}
      </div>
      {frame >= lastAt + 10 && frame < lastAt + 60 && (() => {
        const q = pop(frame, lastAt + 10, fps, 10);
        return <div style={{ position: "absolute", right: 110, bottom: 140, padding: "8px 16px", borderRadius: 12, backgroundColor: "#FFFFFF", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 24, color: INK, transform: `scale(${q})`, zIndex: 3 }}>Saved 🔖</div>;
      })()}
    </>
  );
};

// ───────────────────────── mode "teaser" (hook) ─────────────────────────
const Teaser: React.FC<SceneProps> = (props) => {
  const { scene, words, project, projectPath } = props;
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step = scene.fw ?? {};
  const stages = stagesOf(props);
  const list = step.industries ?? [];
  const head = pop(frame, 0, fps, 12);
  const stripAt = cueAfter(step.stripCue, words, fps, 0, 40);
  const badgeAt = cueAfter(step.badgeCue, words, fps, stripAt, stripAt + 60);
  const badge = pop(frame, badgeAt, fps, 10);
  const blink = frame > badgeAt + 10 ? 0.82 + 0.18 * Math.sin(frame / 4) : 1;
  const exs = (project?.scenes ?? []).filter((x) => x.fw?.mode === "example");
  const photos = exs.map((x) => photoOf(x, projectPath));

  // a fanned stack of example cards; the top card flicks away every `period` frames
  const period = 30;
  const cyc = Math.floor(frame / period);
  const tt = (frame % period) / period;
  const CXc = 540;
  const CYc = 800;
  const cardW = 520;
  const cardH = 640;
  const nCards = Math.max(1, exs.length);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 140, left: 50, right: 50, textAlign: "center", transform: `scale(${0.75 + 0.25 * head})`, opacity: Math.min(1, head * 2) }}>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 92, lineHeight: 1.02, color: INK, textTransform: "uppercase" }}>
          <EmphasisText text={scene.onScreenText} emphasisColor={stages[0]?.color ?? TEAL} />
        </div>
      </div>
      {[2, 1, 0].map((d) => {
        const k = (cyc + d) % nCards;
        const e = exs[k];
        const src = photos[k];
        const fly = d === 0 ? interpolate(tt, [0.72, 1], [0, 1], clamp) : 0;
        const settle = d > 0 ? interpolate(tt, [0.72, 1], [0, 1], clamp) : 0;
        const dd = d - settle;
        const rot = dd * 6 - fly * 30;
        const q = pop(frame, 4 + d * 4, fps, 12);
        return (
          <div key={`${cyc}-${d}`} style={{ position: "absolute", left: CXc - cardW / 2 + dd * 26 + fly * 700, top: CYc - cardH / 2 + dd * 18 - fly * 120, width: cardW, height: cardH, borderRadius: 32, overflow: "hidden", backgroundColor: SKEL, border: "6px solid #FFFFFF", boxShadow: "0 24px 50px #0B162233", transform: `rotate(${rot}deg) scale(${q * (1 - dd * 0.04)})`, opacity: 1 - fly }}>
            {src && <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "40px 22px 20px", background: "linear-gradient(180deg, transparent, #000000CC)" }}>
              <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 22, letterSpacing: 2, color: "#FFFFFFCC" }}>{e?.fw?.example?.industry}</div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 38, color: "#FFFFFF", lineHeight: 1.05 }}>{e?.fw?.example?.campaign}</div>
            </div>
          </div>
        );
      })}
      {/* stage letters orbiting the stack */}
      {stages.map((s, i) => {
        const q = pop(frame, 10 + i * 6, fps, 10);
        const a = (i / stages.length) * Math.PI * 2 + frame / 70;
        const rx = 410;
        const ry = 360;
        const x = CXc + Math.cos(a) * rx * q;
        const y = CYc + Math.sin(a) * ry * q;
        const sz = 104;
        return (
          <div key={i} style={{ position: "absolute", left: x - sz / 2, top: y - sz / 2, width: sz, height: sz, borderRadius: sz / 2, backgroundColor: s.color, border: "5px solid #FFFFFF", boxShadow: `0 10px 22px ${s.color}66`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, color: "#FFFFFF", transform: `scale(${q})` }}>{s.letter}</div>
        );
      })}

      <div style={{ position: "absolute", left: 40, right: 40, top: 1268, display: "flex", gap: 12 }}>
        {list.map((it, i) => {
          const q = pop(frame, stripAt + i * 5, fps, 12);
          const locked = step.lockLast !== false && i === list.length - 1;
          return (
            <div key={i} style={{ flex: 1, height: 150, borderRadius: 20, backgroundColor: locked ? "#FFF1F1" : "#FFFFFF", border: `3px solid ${locked ? "#E5383B" : TEAL}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, transform: `scale(${q}) translateY(${locked ? Math.sin(frame / 5) * 3 : 0}px)` }}>
              <div style={{ fontSize: 54, filter: locked ? "blur(6px)" : "none" }}>{it.emoji}</div>
              <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 20, color: locked ? "#E5383B" : INK, textAlign: "center", lineHeight: 1.05 }}>{locked ? `🔒 #${list.length}` : it.label}</div>
            </div>
          );
        })}
      </div>
      {step.badge && frame >= badgeAt && (
        <div style={{ position: "absolute", top: 1180, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, badge * 2) * blink, transform: `scale(${0.6 + 0.4 * badge}) rotate(-2deg)` }}>
          <div style={{ padding: "10px 26px", borderRadius: 14, backgroundColor: "#E5383B", color: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 38, boxShadow: "0 12px 28px #E5383B55" }}>{step.badge}</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ───────────────────────── mode "framework" ─────────────────────────
const Framework: React.FC<SceneProps> = (props) => {
  const { scene, words } = props;
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step = scene.fw ?? {};
  const stages = stagesOf(props);
  const rows = stages.map((s, i) => ({ ...s, hint: step.rows?.[i]?.hint ?? s.hint ?? "", cue: step.rows?.[i]?.cue ?? s.word }));
  const head = pop(frame, 0, fps, 12);
  let after = 0;
  const ats = rows.map((r, i) => {
    const at = cueAfter(r.cue, words, fps, after, after + 30 + i * 70);
    after = at + 4;
    return at;
  });
  const footAt = cueAfter(step.footnote?.cue, words, fps, ats[ats.length - 1] ?? 0, (ats[ats.length - 1] ?? 0) + 80);
  const foot = pop(frame, footAt, fps);
  const n = rows.length;
  const top0 = 360;
  const avail = 1400 - top0;
  const gap = 14;
  const rh = Math.min(170, (avail - gap * (n - 1)) / n);
  const big = nameOf(props);
  const letterSize = Math.min(150, 760 / Math.max(2, big.length));
  // the customer walking down the journey line
  const active = rows.reduce((a, _, i) => (frame >= ats[i] ? i : a), -1);
  const walkY = (() => {
    if (active < 0) return top0 - 40;
    const from = active === 0 ? top0 - 40 : top0 + (active - 1) * (rh + gap) + rh / 2;
    const to = top0 + active * (rh + gap) + rh / 2;
    return from + (to - from) * Math.min(1, pop(frame, ats[active], fps, 16));
  })();
  const lineFill = active < 0 ? 0 : (walkY - top0) / (avail - rh / 2);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 110, left: 60, right: 260, opacity: Math.min(1, head * 2), transform: `scale(${0.85 + 0.15 * head})`, transformOrigin: "left top" }}>
        <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 32, letterSpacing: 4, color: TEAL }}>THE FORMULA</div>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: letterSize, lineHeight: 1.05, letterSpacing: 4, color: INK, whiteSpace: "nowrap" }}>{big}</div>
      </div>
      {/* journey line */}
      <div style={{ position: "absolute", left: 84, top: top0, width: 8, height: avail - rh / 2, borderRadius: 4, backgroundColor: "#E5E9EE" }}>
        <div style={{ width: "100%", height: `${Math.max(0, Math.min(1, lineFill)) * 100}%`, borderRadius: 4, background: `linear-gradient(180deg, ${stages.map((s) => s.color).join(", ")})` }} />
      </div>
      {rows.map((r, i) => {
        const q = pop(frame, ats[i], fps, 12);
        const cur = active === i;
        const on = frame >= ats[i];
        return (
          <div key={i} style={{ position: "absolute", top: top0 + i * (rh + gap), left: 130, right: 60, height: rh, opacity: on ? Math.min(1, q * 2) : 0.35, transform: `translateX(${on ? (1 - q) * 60 : 0}px) scale(${cur ? 1.03 : 1})` }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 26, backgroundColor: on ? r.color : "#EEF2F6", boxShadow: cur ? `0 18px 40px ${r.color}66` : "none", display: "flex", alignItems: "center", gap: 22, padding: "0 24px" }}>
              <div style={{ width: rh - 40, height: rh - 40, minWidth: rh - 40, borderRadius: 20, backgroundColor: "#FFFFFF", color: on ? r.color : "#C9D3DC", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: (rh - 40) * 0.7 }}>{r.letter}</div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: Math.min(52, rh * 0.36), color: on ? "#FFFFFF" : "#9AA8B5", lineHeight: 1 }}>{r.word}</div>
                <div style={{ marginTop: 6, fontFamily: theme.bodyFont, fontWeight: 800, fontSize: Math.min(30, rh * 0.21), color: on ? "#FFFFFFE6" : "#B8C3CE", lineHeight: 1.1 }}>{r.hint}</div>
              </div>
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 88 - 34, top: walkY - 36, fontSize: 60, transform: `translateY(${Math.abs(Math.sin(frame / 4)) * -5}px)` }}>🧑</div>
      {step.footnote && frame >= footAt && (
        <div style={{ position: "absolute", top: 1440, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, foot * 2), transform: `scale(${0.8 + 0.2 * foot})` }}>
          <div style={{ padding: "12px 28px", borderRadius: 999, backgroundColor: "#FFF6DD", border: `3px solid ${GOLD}`, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 31, color: "#7A5200" }}>{step.footnote.text}</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ───────────────────────── mode "platforms" ─────────────────────────
const Platforms: React.FC<SceneProps> = (props) => {
  const { scene, words } = props;
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step = scene.fw ?? {};
  const list = step.platforms ?? [];
  const head = pop(frame, 0, fps, 12);
  let after = 0;
  const ats = list.map((pl, i) => {
    const at = cueAfter(pl.cue, words, fps, after, after + 20 + i * 150);
    after = at + 4;
    return at;
  });
  const n = Math.max(1, list.length);
  const gap = 22;
  const ch = Math.min(370, (1400 - 300 - gap * (n - 1)) / n);
  const palette = [META, "#DD2A7B", "#0A66C2", "#FF0000"];
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 125, left: 60, right: 260, opacity: Math.min(1, head * 2) }}>
        <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 32, letterSpacing: 3, color: TEAL }}>ONE FORMULA · {n} PLATFORMS</div>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 62, lineHeight: 1.05, color: INK }}>Where {nameOf(props)} works best</div>
      </div>
      {list.map((pl, i) => {
        const q = pop(frame, ats[i], fps, 13);
        const cur = frame >= ats[i] && (i === list.length - 1 || frame < ats[i + 1]);
        const c = pl.color ?? palette[i % palette.length];
        const compact = ch < 300;
        return (
          <div key={i} style={{ position: "absolute", left: 46, right: 46, top: 300 + i * (ch + gap), height: ch, opacity: Math.min(1, q * 2), transform: `translateX(${(1 - q) * 80}px) scale(${cur ? 1 : 0.97})` }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 26, backgroundColor: "#FFFFFF", border: `4px solid ${cur ? c : "#DCE3EA"}`, boxShadow: cur ? `0 16px 36px ${c}33` : "0 6px 16px #0B162210", overflow: "hidden", display: "flex" }}>
              <div style={{ width: compact ? 170 : 220, minWidth: compact ? 170 : 220, backgroundColor: `${c}14`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, borderRight: `2px solid ${c}33` }}>
                <div style={{ fontSize: compact ? 72 : 96, transform: `rotate(${cur ? Math.sin(frame / 8) * 6 : 0}deg) scale(${cur ? 1.06 : 1})` }}>{pl.icon}</div>
                {pl.note && <span style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 20, color: "#FFFFFF", backgroundColor: c, padding: "5px 12px", borderRadius: 999, textAlign: "center" }}>{pl.note}</span>}
              </div>
              <div style={{ flex: 1, padding: compact ? "14px 22px" : "20px 24px", display: "flex", flexDirection: "column", gap: compact ? 8 : 14 }}>
                <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: compact ? 38 : 44, color: c, lineHeight: 1 }}>{pl.name}</div>
                {pl.parts.map((t, j) => {
                  const r = pop(frame, ats[i] + 8 + j * 7, fps, 13);
                  return (
                    <div key={j} style={{ display: "flex", alignItems: "center", gap: 12, opacity: Math.min(1, r * 2), transform: `translateX(${(1 - r) * 30}px)` }}>
                      <span style={{ width: 38, height: 38, minWidth: 38, borderRadius: 10, backgroundColor: c, color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 22 }}>{j + 1}</span>
                      <span style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: compact ? 26 : 29, color: INK, lineHeight: 1.1 }}>{t}</span>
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
const Finale: React.FC<SceneProps> = (props) => {
  const { scene, words, project, projectPath } = props;
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const stages = stagesOf(props);
  const f = scene.fw?.finale ?? { keyword: nameOf(props), gift: "FREE AD AUDIT" };
  const head = pop(frame, 0, fps, 12);
  const recapAt = cueAfter(f.recapCue, words, fps, 0, 6);
  const commentAt = cueAfter(f.commentCue ?? "comment", words, fps, recapAt, 40);
  const giftAt = cueAfter(f.giftCue ?? "free", words, fps, commentAt, commentAt + 50);
  const followAt = cueAfter(f.followCue ?? "follow", words, fps, giftAt, Math.max(giftAt + 30, durationInFrames - 60));
  const exs = (project?.scenes ?? []).filter((x) => x.fw?.mode === "example");

  const typeStart = commentAt + 8;
  const typed = f.keyword.slice(0, Math.max(0, Math.min(f.keyword.length, Math.floor((frame - typeStart) / 4))));
  const sentAt = typeStart + f.keyword.length * 4 + 10;
  const sent = frame >= sentAt;
  const follow = frame >= followAt + 10;
  const tapPress = frame >= followAt && frame < followAt + 10;
  const gift = pop(frame, giftAt, fps, 9);
  const logoP = pop(frame, 2, fps, 10);
  const n = Math.max(1, stages.length);
  const tileFont = n > 4 ? 72 : 100;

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

      <div style={{ position: "absolute", top: 305, left: 60, right: 60, display: "flex", gap: n > 4 ? 10 : 16 }}>
        {stages.map((s, i) => {
          const q = pop(frame, recapAt + i * 5, fps, 10);
          const bob = Math.sin((frame - i * 8) / 7) * 6;
          return (
            <div key={i} style={{ flex: 1, minWidth: 0, height: 180, borderRadius: 24, backgroundColor: s.color, boxShadow: `0 12px 26px ${s.color}55`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${q}) translateY(${bob}px)` }}>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: tileFont, lineHeight: 1, color: "#FFFFFF" }}>{s.letter}</div>
              <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: n > 4 ? 16 : 22, color: "#FFFFFFE6", letterSpacing: 0.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "94%" }}>{(s.short ?? s.word).toUpperCase()}</div>
            </div>
          );
        })}
      </div>

      <div style={{ position: "absolute", top: 530, left: 60, right: 60 }}>
        <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 28, letterSpacing: 3, color: TEAL, marginBottom: 12 }}>{exs.length}/{exs.length} EXAMPLES BUILT WITH {nameOf(props)}</div>
        <div style={{ display: "flex", gap: 12 }}>
          {exs.map((a, i) => {
            const q = pop(frame, recapAt + 20 + i * 5, fps, 11);
            const tick = pop(frame, recapAt + 34 + i * 5, fps, 8);
            const src = photoOf(a, projectPath);
            return (
              <div key={i} style={{ flex: 1, position: "relative", height: 270, borderRadius: 18, overflow: "hidden", backgroundColor: SKEL, border: "4px solid #FFFFFF", boxShadow: "0 8px 20px #0B162222", transform: `scale(${q}) rotate(${(i - 2) * 2}deg)` }}>
                {src && <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
                <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "18px 6px 6px", background: "linear-gradient(180deg, transparent, #000000BB)", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 17, color: "#FFFFFF", textAlign: "center" }}>
                  {a.fw?.example?.short ?? (a.fw?.example?.industry ?? "").split(" & ")[0]}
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
              <div style={{ flex: 1, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 60, color: INK, letterSpacing: 3, whiteSpace: "nowrap" }}>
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
        <div style={{ position: "absolute", top: 1140, left: 60, right: 60, display: "flex", alignItems: "center", gap: 24, padding: "22px 28px", borderRadius: 28, background: "linear-gradient(135deg, #FFF6DD, #FFE7A3)", border: `4px solid ${GOLD}`, boxShadow: `0 16px 36px ${GOLD}44`, transform: `scale(${0.7 + 0.3 * gift}) rotate(${Math.sin(frame / 10) * 1.2}deg)`, opacity: Math.min(1, gift * 2) }}>
          <div style={{ fontSize: 96, transform: `rotate(${Math.sin(frame / 5) * 8}deg)` }}>🎁</div>
          <div>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 52, lineHeight: 1, color: "#7A5200" }}>{f.gift}</div>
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
