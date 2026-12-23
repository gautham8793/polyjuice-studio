// "postcard" scenes — a fast travel-reel look (9:16). Each scene is one day (or the hook / budget):
// full-bleed photos that cut to the next place on its cue with a diagonal wipe and a slow push-in,
// story-style progress bars along the top, a perforated postage-stamp badge ("DAY 2"), the place
// name in big kinetic letters on a coloured slab, one short line under it, and a mini map of the
// region in the top-right corner whose pin hops from stop to stop. No sound effects.
//   scene.postcard = { stamp, area, day, days, places: [{ name, line?, photo, stop?, cue? }],
//                      map?: "goa", title?, counter? }
import { useEffect, useState } from "react";
import { AbsoluteFill, Easing, Img, cancelRender, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";

const W = 1080;
const H = 1920;
const SLAB = ["#FF5A36", "#1A88D9", "#0FA88A", "#F9A825"]; // one colour per day
const src = (a: string, projectPath: string) => (a.startsWith("projects/") || a.startsWith("library/") ? a : assetSrc(a, projectPath));

const cueAt = (word: string | undefined, words: Word[] | undefined, fps: number, fallback: number) => {
  const c = word?.toLowerCase().replace(/[^a-z0-9]/g, "");
  const w = c ? words?.find((x) => x.text.toLowerCase().replace(/[^a-z0-9]/g, "").startsWith(c)) : undefined;
  return w ? Math.max(0, Math.round(w.start * fps) - 4) : fallback;
};

// ---- mini map data (region outline + stop coordinates from library/maps/<id>) ----
type MiniMap = { ring: number[][]; stops: Record<string, [number, number]> };
const mapCache = new Map<string, Promise<MiniMap>>();
const loadMini = (id: string, state: string) => {
  const key = `${id}:${state}`;
  if (!mapCache.has(key)) {
    const base = `library/maps/${id}`;
    const get = (f: string) => fetch(staticFile(`${base}/${f}`)).then((r) => r.json());
    mapCache.set(
      key,
      get("map.json").then(async (meta) => {
        const [region, stops] = await Promise.all([get(meta.layers.region), get(meta.layers.stops)]);
        const s = region.states.find((x: { id: string }) => x.id === state) ?? region.states[0];
        const ring = s.rings.reduce((a: number[][], b: number[][]) => (b.length > a.length ? b : a));
        return { ring, stops };
      }),
    );
  }
  return mapCache.get(key)!;
};
const useMini = (id?: string, state = "goa") => {
  const [data, setData] = useState<MiniMap | null>(null);
  const [handle] = useState(() => (id ? delayRender(`mini map ${id}`) : null));
  useEffect(() => {
    if (!id || handle == null) return;
    loadMini(id, state)
      .then((d) => {
        setData(d);
        continueRender(handle);
      })
      .catch((e) => cancelRender(e));
  }, [id, state, handle]);
  return data;
};

export const PostcardScene: React.FC<SceneProps> = ({ scene, projectPath, words }) => {
  const pc = scene.postcard!;
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const mini = useMini(pc.map, pc.mapState);
  const places = pc.places ?? [];
  const n = Math.max(1, places.length);
  const color = SLAB[(pc.day ?? 0) % SLAB.length];
  const hook = pc.mode === "hook";
  // a re-hook teaser opens the scene; the place appears when it ends
  const teaserEnd = pc.teaser ? Math.max(30, cueAt(pc.teaser.end, words, fps, Math.round(2.2 * fps))) : 0;
  const body = teaserEnd;
  // when each place takes over: its cue, else evenly through the scene
  const at = places.map((p, i) => (i === 0 ? body : Math.max(body, cueAt(p.cue, words, fps, body + Math.round(((durationInFrames - body) * i) / n)))));
  for (let i = 1; i < at.length; i++) at[i] = Math.max(at[i], at[i - 1] + 10);
  let cur = 0;
  for (let i = 0; i < at.length; i++) if (frame >= at[i]) cur = i;
  // every photo is a shot: a new place wipes in diagonally, extra photos of the same place cross-zoom
  const shots = places.flatMap((p, i) => {
    const all = [p.photo, ...(p.photos ?? [])];
    const end = i + 1 < at.length ? at[i + 1] : durationInFrames;
    return all.map((ph, k) => ({ ph, place: i, first: k === 0, start: at[i] + Math.round(((end - at[i]) * k) / all.length), end: k + 1 < all.length ? at[i] + Math.round(((end - at[i]) * (k + 1)) / all.length) : end }));
  });
  let curShot = 0;
  shots.forEach((sh, j) => {
    if (frame >= sh.start) curShot = j;
  });
  // map exit: the mini map grows to fill the screen in the last frames (leads into a route-map scene)
  const exitT = pc.exitToMap ? interpolate(frame, [durationInFrames - 16, durationInFrames], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) }) : 0;
  const dayFill = pc.dayProgress ? (pc.dayProgress[0] + interpolate(frame, [0, durationInFrames], [0, 1], { extrapolateRight: "clamp" })) / pc.dayProgress[1] : interpolate(frame, [0, durationInFrames], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B1622", overflow: "hidden" }}>
      {shots.map((sh, j) => {
        if (frame < sh.start - 1 || j < curShot - 1 || j > curShot) return null;
        const t = frame - sh.start;
        const isWipe = !sh.first || sh.place === 0 ? false : true;
        const wipe = j === 0 ? 1 : interpolate(t, [0, 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
        const zoom = interpolate(frame, [sh.start, sh.end + 10], [sh.first ? 1.2 : 1.32, 1.04], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const punch = j === 0 ? interpolate(t, [0, 10], [1.25, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }) : 1;
        const drift = interpolate(frame, [sh.start, sh.end], [j % 2 ? -30 : 30, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const x = wipe * 140;
        const clip = j === 0 ? undefined : isWipe ? `polygon(0 0, ${x}% 0, ${x - 40}% 100%, 0 100%)` : undefined;
        const fade = j === 0 || isWipe ? 1 : wipe; // same place: quick cross-zoom
        return (
          <AbsoluteFill key={j} style={{ clipPath: clip, opacity: fade }}>
            <Img src={staticFile(src(sh.ph, projectPath))} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom * punch}) translateX(${drift}px)` }} />
          </AbsoluteFill>
        );
      })}
      {/* a bright edge on place-change wipes */}
      {shots.map((sh, j) => {
        if (j === 0 || !sh.first || sh.place === 0) return null;
        const t = interpolate(frame, [sh.start, sh.start + 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
        if (t <= 0 || t >= 1) return null;
        const edge = t * 140 - 20;
        return <AbsoluteFill key={`e${j}`} style={{ background: `linear-gradient(100deg, transparent ${edge - 5}%, ${color} ${edge - 2}%, #FFFFFF ${edge}%, transparent ${edge + 2}%)`, opacity: 0.9 }} />;
      })}
      {/* a white flash on the very first frame of a scene (whip-in) */}
      <AbsoluteFill style={{ backgroundColor: "#FFFFFF", opacity: interpolate(frame, [0, 5], [0.55, 0], { extrapolateRight: "clamp" }) }} />
      {/* readability: dark top + bottom */}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(5,12,22,0.75) 0%, rgba(5,12,22,0) 24%, rgba(5,12,22,0) ${pc.points?.length ? 30 : 46}%, rgba(5,12,22,0.85) ${pc.points?.length ? 58 : 78}%, rgba(5,12,22,0.94) 100%)` }} />

      {/* story bars: one per day */}
      <div style={{ position: "absolute", top: 54, left: 40, right: 40, display: "flex", gap: 10 }}>
        {Array.from({ length: pc.days ?? 4 }, (_, d) => {
          const fill = d < (pc.day ?? -1) ? 1 : d === pc.day ? dayFill : 0;
          return (
            <div key={d} style={{ flex: 1, height: 9, borderRadius: 5, backgroundColor: "rgba(255,255,255,0.35)", overflow: "hidden" }}>
              <div style={{ width: `${(hook ? 0 : fill) * 100}%`, height: "100%", backgroundColor: "#FFFFFF" }} />
            </div>
          );
        })}
      </div>

      {pc.stamp && <Stamp text={pc.stamp} sub={pc.area} color={color} />}
      {pc.ride && <Ride text={pc.ride} at={body + 6} color={color} />}

      {pc.title && <BigTitle text={pc.title} color={color} start={body} />}
      {pc.counter && <Counter {...pc.counter} at={Math.max(body + 6, cueAt(pc.counter.cue, words, fps, body + 12))} color={color} />}

      {!hook && places[cur] && frame >= at[cur] && (
        <PlaceName key={cur} start={at[cur]} name={places[cur].name} line={places[cur].line} color={color} index={pc.stopIndex ?? cur} total={pc.stopTotal ?? places.length} top={pc.points?.length ? 700 : 1080} />
      )}
      {pc.points?.length ? <Points points={pc.points} words={words} start={body + 14} color={color} /> : null}

      {/* mini map (above everything but the teaser); with exitToMap it grows to full screen */}
      {mini && pc.map && (
        <Mini data={mini} stops={pc.mapStops ?? places.map((p) => p.stop)} cur={pc.mapStops ? pc.mapCur ?? 0 : cur} hopAt={pc.mapStops ? body + 6 : at[cur]} color={color} exit={exitT} label={pc.mapLabel ?? "GOA"} />
      )}

      {pc.teaser && <Teaser text={pc.teaser.text} end={teaserEnd} color={color} />}

      <AbsoluteFill style={{ opacity: 0.06, backgroundImage: "radial-gradient(#fff 1px, transparent 1.2px)", backgroundSize: "5px 5px", backgroundPosition: `${(frame * 7) % 5}px ${(frame * 3) % 5}px`, mixBlendMode: "overlay" }} />
      {exitT > 0 && <AbsoluteFill style={{ backgroundColor: "#AADAFF", opacity: interpolate(exitT, [0.6, 1], [0, 1], { extrapolateLeft: "clamp" }) }} />}
    </AbsoluteFill>
  );
};

// "🛵 5.4 km from Candolim" chip under the stamp
const Ride: React.FC<{ text: string; at: number; color: string }> = ({ text, at, color }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - at, fps, config: { damping: 12 } });
  return (
    <div style={{ position: "absolute", left: 50, top: 330, transform: `translateX(${(1 - s) * -500}px)`, padding: "12px 24px", borderRadius: 40, backgroundColor: "rgba(255,255,255,0.94)", boxShadow: "0 8px 24px rgba(0,0,0,0.3)", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 34, color: "#0B1622", borderLeft: `10px solid ${color}` }}>
      {text}
    </div>
  );
};

// glass chips that slide in one by one (on their cue words)
const Points: React.FC<{ points: { icon: string; text: string; cue?: string }[]; words?: Word[]; start: number; color: string }> = ({ points, words, start, color }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const span = Math.max(20, durationInFrames * 0.8 - start);
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 1050, display: "flex", flexDirection: "column", gap: 14 }}>
      {(() => {
        // each point after the one above it, even when it has no cue word
        const ats: number[] = [];
        points.forEach((p, i) => ats.push(Math.max(start + i * 4, i ? ats[i - 1] + 8 : 0, cueAt(p.cue, words, fps, Math.max(start + Math.round((span * i) / points.length), i ? ats[i - 1] + 20 : 0)))));
        return ats;
      })().map((at, i) => {
        const p = points[i];
        const s = spring({ frame: frame - at, fps, config: { damping: 13, mass: 0.6 } });
        const lit = interpolate(frame - at, [0, 10, 30], [1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, padding: "12px 22px 12px 14px", borderRadius: 22, backgroundColor: `rgba(255,255,255,${0.14 + 0.1 * lit})`, border: `2px solid rgba(255,255,255,${0.25 + 0.5 * lit})`, backdropFilter: "blur(8px)", transform: `translateX(${(1 - s) * 900}px)`, opacity: Math.min(1, s * 2) }}>
            <div style={{ flex: "0 0 64px", height: 64, borderRadius: 18, backgroundColor: color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36 }}>{p.icon}</div>
            <div style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 38, lineHeight: 1.15, color: "#FFFFFF" }}>
              <EmphasisText text={p.text} emphasisColor="#FFE082" />
            </div>
          </div>
        );
      })}
    </div>
  );
};

// re-hook: dark screen, shaking sticker with the hook line, then it flies off
const Teaser: React.FC<{ text: string; end: number; color: string }> = ({ text, end, color }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - 1, fps, config: { damping: 8, mass: 0.6 } });
  const out = interpolate(frame, [end - 6, end + 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  if (out >= 1) return null;
  const shake = Math.sin(frame * 1.9) * 3 * (1 - out);
  return (
    <>
      <AbsoluteFill style={{ backgroundColor: `rgba(5,12,22,${0.72 * (1 - out)})`, backdropFilter: `blur(${10 * (1 - out)}px)` }} />
      <div style={{ position: "absolute", left: W / 2, top: H * 0.42, transform: `translate(-50%, -50%) translateY(${out * -1400}px) scale(${pop}) rotate(${-5 + shake}deg)` }}>
        <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 44, letterSpacing: 6, color: "#FFE082", textAlign: "center", marginBottom: 14 }}>RUKO! ✋</div>
        <div style={{ width: 900, padding: "34px 40px 22px", borderRadius: 26, backgroundColor: color, border: "8px solid #FFFFFF", boxShadow: "0 24px 60px rgba(0,0,0,0.5)", fontFamily: theme.headlineFont, fontSize: 96, lineHeight: 0.98, color: "#FFFFFF", textAlign: "center", textTransform: "uppercase" }}>
          <EmphasisText text={text} emphasisColor="#FFE082" />
        </div>
      </div>
    </>
  );
};

const Stamp: React.FC<{ text: string; sub?: string; color: string }> = ({ text, sub, color }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - 3, fps, config: { damping: 9, mass: 0.7 } });
  return (
    <div style={{ position: "absolute", left: 50, top: 110, transform: `rotate(${-8 + (1 - pop) * -40}deg) scale(${pop})`, transformOrigin: "30% 30%" }}>
      <div style={{ position: "relative", padding: 14, background: "#FFFFFF", borderRadius: 4, boxShadow: "0 10px 30px rgba(0,0,0,0.35)" }}>
        {/* perforated edge: a ring of dark "holes" just outside the paper */}
        <div style={{ position: "absolute", inset: -7, borderRadius: 4, border: "9px dotted rgba(11,22,34,0.0)", backgroundImage: "radial-gradient(circle, #FFFFFF 5px, transparent 5.5px)", backgroundSize: "18px 18px", backgroundPosition: "0 0", WebkitMaskImage: "linear-gradient(#000, #000), linear-gradient(#000, #000)", WebkitMaskClip: "border-box, padding-box", WebkitMaskComposite: "xor", maskComposite: "exclude", zIndex: -1 }} />
        <div style={{ border: `5px dashed ${color}`, padding: "14px 30px 8px", textAlign: "center" }}>
          <div style={{ fontFamily: theme.headlineFont, fontSize: 84, lineHeight: 0.9, color }}>{text}</div>
          {sub && <div style={{ marginTop: 4, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 28, letterSpacing: 3, color: "#0B1622", textTransform: "uppercase" }}>{sub}</div>}
        </div>
      </div>
    </div>
  );
};

const PlaceName: React.FC<{ start: number; name: string; line?: string; color: string; index: number; total: number; top: number }> = ({ start, name, line, color, index, total, top }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - start; // frames since this place took over
  const slab = spring({ frame: t - 2, fps, config: { damping: 14, mass: 0.6 } });
  const letters = name.toUpperCase().split("");
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top }}>
      <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 30, letterSpacing: 4, color: "#FFFFFF", opacity: 0.85, marginBottom: 10 }}>
        STOP {index + 1}/{total}
      </div>
      <div style={{ position: "relative", display: "inline-block" }}>
        <div style={{ position: "absolute", left: -18, right: -18, top: 10, bottom: 0, backgroundColor: color, transform: `scaleX(${slab}) skewX(-8deg)`, transformOrigin: "left center", borderRadius: 8 }} />
        <div style={{ position: "relative", fontFamily: theme.headlineFont, fontSize: Math.min(136, Math.floor(940 / (name.length * 0.66))) /* long names shrink to fit */, lineHeight: 1.02, color: "#FFFFFF", whiteSpace: "nowrap", padding: "8px 4px 0" }}>
          {letters.map((ch, i) => {
            const s = spring({ frame: t - 4 - i * 1.2, fps, config: { damping: 12, mass: 0.5 } });
            return (
              <span key={i} style={{ display: "inline-block", transform: `translateY(${(1 - s) * 70}px) rotate(${(1 - s) * 10}deg)`, opacity: Math.min(1, s * 2) }}>
                {ch === " " ? " " : ch}
              </span>
            );
          })}
        </div>
      </div>
      {line && (
        <div style={{ marginTop: 20, fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 44, lineHeight: 1.15, color: "#FFFFFF", textShadow: "0 3px 12px rgba(0,0,0,0.6)", opacity: interpolate(t, [10, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), transform: `translateX(${interpolate(t, [10, 20], [-40, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) })}px)` }}>
          <EmphasisText text={line} emphasisColor="#FFE082" />
        </div>
      )}
    </div>
  );
};

const BigTitle: React.FC<{ text: string; color: string; start?: number }> = ({ text, color, start = 0 }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lines = text.split("|");
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 820, display: "flex", flexDirection: "column", gap: 14, alignItems: "flex-start" }}>
      {lines.map((l, i) => {
        const s = spring({ frame: frame - start - 6 - i * 7, fps, config: { damping: 11, mass: 0.6 } });
        return (
          <div key={i} style={{ fontFamily: theme.headlineFont, fontSize: 150, lineHeight: 0.95, color: "#FFFFFF", textTransform: "uppercase", padding: "10px 22px 0", backgroundColor: i % 2 ? "transparent" : color, transform: `translateX(${(1 - s) * (i % 2 ? 900 : -900)}px) skewX(${(1 - s) * -12}deg)`, textShadow: i % 2 ? "0 6px 24px rgba(0,0,0,0.7)" : "none" }}>
            <EmphasisText text={l} emphasisColor="#FFE082" />
          </div>
        );
      })}
    </div>
  );
};

const Counter: React.FC<{ from?: number; to: number; prefix?: string; suffix?: string; label: string; at: number; color: string; range?: number }> = ({ to, prefix = "", suffix = "", label, at, color, range }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = interpolate(frame, [at, at + 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const pop = spring({ frame: frame - at, fps, config: { damping: 10 } });
  const fmt = (v: number) => Math.round(v).toLocaleString("en-IN");
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 1180, opacity: pop, transform: `scale(${0.8 + 0.2 * pop})`, transformOrigin: "left center" }}>
      <div style={{ fontFamily: theme.headlineFont, fontSize: 150, lineHeight: 1, color: "#FFFFFF" }}>
        {prefix}
        {fmt(to * k)}
        {range != null && (
          <span style={{ color: "#FFE082" }}>
            {"–"}
            {prefix}
            {fmt(range * k)}
          </span>
        )}
        {suffix}
      </div>
      <div style={{ marginTop: 10, display: "inline-block", padding: "8px 20px", backgroundColor: color, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 38, color: "#FFFFFF", borderRadius: 8 }}>{label}</div>
    </div>
  );
};

const Mini: React.FC<{ data: MiniMap; stops: (string | undefined)[]; cur: number; hopAt: number; color: string; exit: number; label: string }> = ({ data, stops, cur, hopAt, color, exit, label }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const xs = data.ring.map((p) => p[0]);
  const ys = data.ring.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const BW = 230;
  const BH = 330;
  const k = Math.min((BW - 30) / ((x1 - x0) * 0.964), (BH - 30) / (y1 - y0));
  const P = (lon: number, lat: number) => ({ x: 15 + (lon - x0) * 0.964 * k + (BW - 30 - (x1 - x0) * 0.964 * k) / 2, y: 15 + (y1 - lat) * k });
  const d = "M" + data.ring.map(([lon, lat]) => { const p = P(lon, lat); return `${p.x.toFixed(1)},${p.y.toFixed(1)}`; }).join("L") + "Z";
  const pts = stops.map((s) => (s && data.stops[s] ? P(...data.stops[s]) : null));
  const enter = spring({ frame: frame - 6, fps, config: { damping: 14 } });
  const hop = Math.min(1, spring({ frame: frame - hopAt, fps, config: { damping: 9, mass: 0.5 } }));
  const prev = cur > 0 ? pts[cur - 1] : null;
  const here = pts[cur];
  const pin = here && prev ? { x: prev.x + (here.x - prev.x) * hop, y: prev.y + (here.y - prev.y) * hop - Math.sin(hop * Math.PI) * 26 } : here;
  // exit: grow from the corner card to the whole screen
  const scale = 1 + exit * 6.5;
  return (
    <div style={{ position: "absolute", right: 40, top: 100, width: BW, height: BH, borderRadius: 26 * (1 - exit), backgroundColor: `rgba(11,22,34,${0.55 * (1 - exit)})`, border: `2px solid rgba(255,255,255,${0.35 * (1 - exit)})`, backdropFilter: "blur(6px)", transform: `translateX(${(1 - enter) * 300}px) translate(${-exit * 380}px, ${exit * 700}px) scale(${scale})`, transformOrigin: "50% 50%" }}>
      <svg width={BW} height={BH} style={{ position: "absolute", inset: 0 }}>
        <path d={d} fill="rgba(255,255,255,0.14)" stroke="#FFFFFF" strokeWidth={2} strokeLinejoin="round" />
        {pts.map((p, i) => (p && i <= cur && i > 0 && pts[i - 1] ? <line key={`l${i}`} x1={pts[i - 1]!.x} y1={pts[i - 1]!.y} x2={p.x} y2={p.y} stroke={color} strokeWidth={4} strokeDasharray="6 6" strokeLinecap="round" /> : null))}
        {pts.map((p, i) => (p ? <circle key={i} cx={p.x} cy={p.y} r={i <= cur ? 7 : 5} fill={i <= cur ? color : "rgba(255,255,255,0.6)"} stroke="#FFFFFF" strokeWidth={2} /> : null))}
        {pin && (
          <g transform={`translate(${pin.x}, ${pin.y})`}>
            <circle r={18 + 6 * Math.sin(frame / 5)} fill={color} opacity={0.25} />
            <path d="M0 0 C-10 -14 -12 -20 -12 -26 A12 12 0 1 1 12 -26 C12 -20 10 -14 0 0Z" fill="#FFFFFF" stroke={color} strokeWidth={3} />
            <circle cy={-26} r={4.5} fill={color} />
          </g>
        )}
      </svg>
      <div style={{ position: "absolute", bottom: 10, width: "100%", textAlign: "center", fontFamily: "Montserrat, sans-serif", fontWeight: 900, fontSize: 22, letterSpacing: 3, color: "#FFFFFF", opacity: 0.8 * (1 - exit) }}>{label}</div>
    </div>
  );
};
