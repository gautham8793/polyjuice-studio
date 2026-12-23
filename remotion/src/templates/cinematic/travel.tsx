// Travel overlays for the cinematic (16:9) template, built for "7 Days in Himachal":
//   Route   — a road drawn on a map plate, a vehicle at its head, pins that pop in as it arrives
//   Points  — a glass side panel of 4–5 pointers ("📍 What to know") that tick in on cue words
//   Teaser  — a "coming up" re-hook: a framed photo slides in with a kicker and a line
//   Place   — the location chip in the top-left corner ("📍 JIBHI · DAY 1")
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { assetSrc } from "../../components/SceneVisual";
import { EmphasisText } from "../../components/EmphasisText";
import { useTheme } from "../../theme";
import type { Pt, Shot, Word } from "../../types";
import { startFrame } from "./timing";

type Cam = { zoom: number; x: number; y: number };

// plate point (fractions) → screen, matching Layer's fill plates (scaled 1.12 at depth 0)
const plateToScreen = (p: Pt, cam: Cam, W: number, H: number): Pt => {
  const q: Pt = [0.5 + (p[0] - 0.5) * 1.12, 0.5 + (p[1] - 0.5) * 1.12];
  const k = 0.3; // depth 0
  const c = { zoom: 1 + (cam.zoom - 1) * k, x: 0.5 + (cam.x - 0.5) * k, y: 0.5 + (cam.y - 0.5) * k };
  return [W / 2 + (q[0] - c.x) * W * c.zoom, H / 2 + (q[1] - c.y) * H * c.zoom];
};

export const Route: React.FC<{ data: NonNullable<Shot["route"]>; cam: Cam; words?: Word[] }> = ({ data, cam, words }) => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const color = data.color ?? theme.accent;
  const pts = data.points.map((p) => plateToScreen(p, cam, W, H));
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = cum[cum.length - 1] || 1;

  const s0 = startFrame(data, words, fps, Math.round(0.6 * fps));
  const dur = data.duration !== undefined ? Math.round(data.duration * fps) : Math.max(20, durationInFrames - s0 - Math.round(1.2 * fps));
  const p = interpolate(frame, [s0, s0 + dur], [data.from ?? 0, data.to ?? 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });

  const at = (t: number): Pt => {
    const d = Math.max(0, Math.min(1, t)) * total;
    let i = 1;
    while (i < cum.length - 1 && cum[i] < d) i++;
    const seg = cum[i] - cum[i - 1] || 1;
    const k = (d - cum[i - 1]) / seg;
    return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k];
  };
  // where along the line each stop sits (nearest vertex)
  const stopT = data.stops.map((s) => {
    if (s.t !== undefined) return s.t;
    const sp = plateToScreen(s.at, cam, W, H);
    let best = 0;
    let bd = Infinity;
    pts.forEach((q, i) => {
      const d = Math.hypot(q[0] - sp[0], q[1] - sp[1]);
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    return cum[best] / total;
  });
  const d = "M" + pts.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join("L");
  const head = at(p);
  const moving = frame > s0 && p < (data.to ?? 1) - 0.001;
  const fade = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {/* the whole trip, faint and dashed: where we're going */}
        <path d={d} fill="none" stroke="#ffffff" strokeOpacity={0.35} strokeWidth={5} strokeDasharray="4 12" strokeLinecap="round" strokeLinejoin="round" />
        {/* travelled so far: a glowing line */}
        <path d={d} fill="none" stroke="#000" strokeOpacity={0.45} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${p} 2`} />
        <path d={d} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${p} 2`} style={{ filter: `drop-shadow(0 0 10px ${color})` }} />
      </svg>
      {data.stops.map((s, i) => {
        const reachedAt = stopT[i];
        const on = p + 0.002 >= reachedAt;
        // pop when the head arrives: estimate the frame from the progress curve
        const local = on ? Math.min(1, (p - reachedAt) * 40 + 0.0001) : 0;
        const pop = on ? spring({ frame: Math.round(local * 24), fps, config: { damping: 9, mass: 0.6 } }) : 0;
        const sp = plateToScreen(s.at, cam, W, H);
        const side = s.side ?? "right";
        const dim = s.dim && !on;
        const labelPos: React.CSSProperties =
          side === "left" ? { right: 34, top: -26 } : side === "above" ? { left: "50%", bottom: 34, transform: "translateX(-50%)" } : side === "below" ? { left: "50%", top: 30, transform: "translateX(-50%)" } : { left: 34, top: -26 };
        return (
          <div key={i} style={{ position: "absolute", left: sp[0], top: sp[1], opacity: dim ? 0.4 : on ? 1 : 0.55 }}>
            <div style={{ position: "absolute", left: -15, top: -15, width: 30, height: 30, borderRadius: 15, backgroundColor: on ? color : "rgba(10,14,24,0.8)", border: "4px solid #fff", boxShadow: on ? `0 0 ${18 * pop}px ${color}` : "none", transform: `scale(${on ? 0.7 + 0.5 * pop : 0.7})` }} />
            {on && <div style={{ position: "absolute", left: -15 - 22 * pop, top: -15 - 22 * pop, width: 30 + 44 * pop, height: 30 + 44 * pop, borderRadius: "50%", border: `3px solid ${color}`, opacity: 1 - pop }} />}
            <div style={{ position: "absolute", ...labelPos, whiteSpace: "nowrap", padding: "6px 16px", borderRadius: 12, backgroundColor: on ? "rgba(8,10,18,0.82)" : "rgba(8,10,18,0.5)", border: `2px solid ${on ? color : "#ffffff30"}`, fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 28, color: "#fff", opacity: on ? Math.min(1, pop * 1.5) : 0.8 }}>
              {s.label}
              {s.sub && <span style={{ fontWeight: 700, fontSize: 22, color: color, marginLeft: 10 }}>{s.sub}</span>}
            </div>
          </div>
        );
      })}
      {frame > s0 - 4 && (
        <div style={{ position: "absolute", left: head[0] - 34, top: head[1] - 34, width: 68, height: 68, borderRadius: 34, backgroundColor: "#fff", border: `5px solid ${color}`, boxShadow: `0 6px 18px rgba(0,0,0,0.5), 0 0 ${moving ? 24 : 0}px ${color}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 38, transform: `rotate(${moving ? Math.sin(frame / 3) * 6 : 0}deg)` }}>
          {data.vehicle ?? "🚗"}
        </div>
      )}
    </AbsoluteFill>
  );
};

export type PointsData = { title: string; sub?: string; items: ({ icon?: string; text: string } & { cue?: string; start?: number })[]; side?: "left" | "right" };

export const Points: React.FC<{ data: PointsData; words?: Word[] }> = ({ data, words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  const right = data.side === "right";
  const enter = spring({ frame: frame - 2, fps, config: { damping: 16, mass: 0.8 } });
  const starts = data.items.map((it, i) => startFrame(it, words, fps, Math.round((0.6 + i * 1.2) * fps)));
  const current = starts.filter((s) => frame >= s).length - 1;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* a soft dark wash on the panel's side keeps the photo visible on the other */}
      <AbsoluteFill style={{ background: `linear-gradient(${right ? "270deg" : "90deg"}, rgba(4,8,16,0.78) 0%, rgba(4,8,16,0.45) 38%, transparent 60%)`, opacity: enter }} />
      <div
        style={{
          position: "absolute",
          top: 150,
          [right ? "right" : "left"]: 90,
          width: 760,
          transform: `translateX(${(1 - enter) * (right ? 120 : -120)}px)`,
          opacity: enter,
        }}
      >
        <div style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 26, letterSpacing: 8, color: theme.accent, textTransform: "uppercase" }}>{data.sub ?? "What to know"}</div>
        <div style={{ fontFamily: theme.headlineFont, fontSize: 76, lineHeight: 1.02, color: "#fff", textTransform: "uppercase", margin: "8px 0 26px", textShadow: "0 6px 24px rgba(0,0,0,0.6)" }}>
          <EmphasisText text={data.title} emphasisColor={theme.accent} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {data.items.map((it, i) => {
            const k = spring({ frame: frame - starts[i], fps, config: { damping: 14, mass: 0.6 } });
            const shown = frame >= starts[i];
            const active = i === current;
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 20,
                  padding: "14px 22px",
                  borderRadius: 18,
                  backgroundColor: active ? "rgba(255,255,255,0.16)" : "rgba(10,14,26,0.62)",
                  border: `2px solid ${active ? theme.accent : "rgba(255,255,255,0.14)"}`,
                  boxShadow: active ? `0 0 26px ${theme.accent}55` : "0 8px 24px rgba(0,0,0,0.35)",
                  backdropFilter: "blur(6px)",
                  opacity: shown ? 0.55 + 0.45 * k * (active ? 1 : 0.75) : 0,
                  transform: `translateX(${(1 - k) * (right ? 60 : -60)}px) scale(${active ? 1 + 0.03 * k : 1})`,
                  transformOrigin: right ? "right center" : "left center",
                }}
              >
                <div style={{ width: 58, height: 58, flexShrink: 0, borderRadius: 14, backgroundColor: active ? theme.accent : "rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32 }}>
                  {it.icon ?? `${i + 1}`}
                </div>
                <div style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 36, lineHeight: 1.15, color: "#fff" }}>
                  <EmphasisText text={it.text} emphasisColor={theme.accent} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Teaser: React.FC<{ data: NonNullable<Shot["teaser"]>; projectPath: string; words?: Word[] }> = ({ data, projectPath, words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  const s0 = startFrame(data, words, fps, 6);
  const k = spring({ frame: frame - s0, fps, config: { damping: 13, mass: 0.8 } });
  const t = spring({ frame: frame - s0 - 8, fps, config: { damping: 14 } });
  const right = data.side !== "left";
  const blink = 0.5 + 0.5 * Math.sin(frame / 4);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: 170, [right ? "right" : "left"]: 110, width: 700, transform: `translateY(${(1 - k) * 80}px) rotate(${(right ? 3 : -3) * k}deg) scale(${0.85 + 0.15 * k})`, opacity: Math.min(1, k * 2) }}>
        <div style={{ padding: 14, backgroundColor: "#fff", borderRadius: 10, boxShadow: "0 30px 70px rgba(0,0,0,0.6)" }}>
          <div style={{ position: "relative", width: "100%", height: 400, overflow: "hidden", borderRadius: 4 }}>
            <Img src={staticFile(assetSrc(data.src, projectPath))} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.15 - 0.1 * k})`, filter: `blur(${Math.max(0, 6 - frame / 6)}px)` }} />
            <div style={{ position: "absolute", left: 16, top: 16, display: "flex", alignItems: "center", gap: 10, padding: "6px 14px", borderRadius: 8, backgroundColor: "rgba(0,0,0,0.65)", fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 24, color: "#fff", letterSpacing: 3 }}>
              <span style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: "#FF4D6A", opacity: blink }} />
              {data.kicker ?? "COMING UP"}
            </div>
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", top: 640, [right ? "right" : "left"]: 110, width: 760, textAlign: right ? "right" : "left", transform: `translateY(${(1 - t) * 30}px)`, opacity: t }}>
        <div style={{ display: "inline-block", padding: "12px 26px", backgroundColor: theme.accent, borderRadius: 12, fontFamily: theme.headlineFont, fontSize: 52, lineHeight: 1.05, color: theme.textOnAccent, textTransform: "uppercase", boxShadow: "0 12px 30px rgba(0,0,0,0.45)" }}>
          {data.text}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Place: React.FC<{ data: NonNullable<Shot["place"]> }> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  const k = spring({ frame: frame - 4, fps, config: { damping: 15 } });
  return (
    <div style={{ position: "absolute", left: 70, top: 64, display: "flex", alignItems: "center", gap: 14, padding: "10px 22px 10px 14px", borderRadius: 999, backgroundColor: "rgba(8,10,18,0.72)", border: "2px solid rgba(255,255,255,0.18)", transform: `translateX(${(1 - k) * -40}px)`, opacity: k }}>
      <span style={{ fontSize: 30 }}>📍</span>
      <span style={{ fontFamily: theme.headlineFont, fontSize: 32, color: "#fff", letterSpacing: 2, textTransform: "uppercase" }}>{data.text}</span>
      {data.sub && <span style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 22, color: theme.accent, letterSpacing: 3, textTransform: "uppercase" }}>{data.sub}</span>}
    </div>
  );
};
