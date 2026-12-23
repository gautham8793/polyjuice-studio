// Road-map scene in a familiar phone-maps look (light land, blue sea, red pins, a blue route that
// draws itself with a scooter or car at its head, distance chips, a search bar and a bottom sheet).
// Data in library/maps/<map>/ (map.json with "style": "road"): region.json (detailed states around
// the trip), india.json (all states, coarse), routes.json (road legs per day), stops.json (lon/lat).
//   geo.mode "intro":    zoom (with a slight 3D tilt) from all of India to the region, a red pin
//                        drops on it, then every stop pops in as a small dot. Title = onScreenText.
//   geo.mode "day":      frames one day's route; pins drop on cue and the legs draw between them.
//   geo.mode "overview": every day's route in its own colour, drawn day by day on cue.
// Any region works: map.json may set "region" (bbox the intro lands on), "highlight" (id outlined in red),
// "pin", "cities" and "sea" (Goa's values are the defaults). Chain intros with geo.focus (bbox) + geo.outline
// + geo.from, e.g. India → Karnataka → Udupi district (library/maps/udupi). A leg's "ride" overrides the vehicle.
import { useEffect, useState } from "react";
import { AbsoluteFill, Easing, cancelRender, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { useTheme } from "../../theme";
import type { GeoMap, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";

const W = 1080;
const H = 1920;
const LON0 = 68;
const LAT0 = 37.5;
const K = 1000; // world px per degree of latitude
const CX = Math.cos((15.4 * Math.PI) / 180); // longitude squeeze at Goa's latitude

const SEA = "#AADAFF";
const LAND = "#F3F1EC";
const LAND_HL = "#FFFFFF";
const BORDER = "#9AA0A6";
const ROAD = "#FFFFFF";
const ROAD_EDGE = "#D5D8DC";
const BLUE = "#4285F4";
const BLUE_DARK = "#1A73E8";
const RED = "#EA4335";
const RED_DARK = "#B31412";
const INK = "#202124";
const GREY = "#5F6368";
const DAY_COLORS = [BLUE, RED, "#F9AB00", "#34A853"];

type Bbox = [number, number, number, number];
type Ring = number[][];
type StateShape = { id: string; name: string; rings: Ring[] };
type Leg = { from: string; to: string; km: number; coords: number[][]; ride?: string }; // ride: this leg's own vehicle (a "🚤" ferry hop)
// map.json extras (all optional, Goa's values are the defaults): the region box the intro lands on,
// the area outlined in red, where the intro pin drops, city labels, and the sea label.
type RoadMeta = { region?: Bbox; highlight?: string; pin?: [number, number]; cities?: { name: string; at: [number, number] }[]; sea?: { text: string; at: [number, number] } };
type RoadData = { region: StateShape[]; india: StateShape[]; routes: Record<string, Leg[]>; stops: Record<string, [number, number]>; meta: RoadMeta };

const P = (lon: number, lat: number) => ({ x: (lon - LON0) * K * CX, y: (LAT0 - lat) * K });
const ringsPath = (rings: Ring[]) => rings.map((r) => "M" + r.map(([lon, lat]) => { const p = P(lon, lat); return `${p.x.toFixed(1)},${p.y.toFixed(1)}`; }).join("L") + "Z").join("");
const linePath = (pts: number[][]) => "M" + pts.map(([lon, lat]) => { const p = P(lon, lat); return `${p.x.toFixed(1)},${p.y.toFixed(1)}`; }).join("L");

const cache = new Map<string, Promise<RoadData>>();
const loadRoad = (id: string): Promise<RoadData> => {
  if (!cache.has(id)) {
    const base = `library/maps/${id}`;
    const get = (f: string) => fetch(staticFile(`${base}/${f}`)).then((r) => r.json());
    cache.set(
      id,
      get("map.json").then(async (meta) => {
        const [region, india, routes, stops] = await Promise.all([get(meta.layers.region), get(meta.layers.india), get(meta.layers.routes), get(meta.layers.stops)]);
        return { region: region.states, india: india.states, routes, stops, meta };
      }),
    );
  }
  return cache.get(id)!;
};
const useRoad = (id: string) => {
  const [data, setData] = useState<RoadData | null>(null);
  const [handle] = useState(() => delayRender(`road map ${id}`));
  useEffect(() => {
    loadRoad(id)
      .then((d) => {
        setData(d);
        continueRender(handle);
      })
      .catch((e) => cancelRender(e));
  }, [id, handle]);
  return data;
};

type Camera = { scale: number; tx: number; ty: number };
const frameBox = (b: Bbox, top: number, bottom: number, pad = 70): Camera => {
  const a = P(b[0], b[3]);
  const c = P(b[2], b[1]);
  const scale = Math.min((W - 2 * pad) / (c.x - a.x), (bottom - top - 2 * pad) / (c.y - a.y));
  return { scale, tx: W / 2 - ((a.x + c.x) / 2) * scale, ty: (top + bottom) / 2 - ((a.y + c.y) / 2) * scale };
};
const mix = (a: Camera, b: Camera, t: number): Camera => {
  const scale = Math.exp(Math.log(a.scale) + (Math.log(b.scale) - Math.log(a.scale)) * t);
  const ca = { x: (W / 2 - a.tx) / a.scale, y: (H / 2 - a.ty) / a.scale };
  const cb = { x: (W / 2 - b.tx) / b.scale, y: (H / 2 - b.ty) / b.scale };
  const k = Math.abs(b.scale - a.scale) < 1e-9 ? t : (scale - a.scale) / (b.scale - a.scale);
  return { scale, tx: W / 2 - (ca.x + (cb.x - ca.x) * k) * scale, ty: H / 2 - (ca.y + (cb.y - ca.y) * k) * scale };
};

const cueAt = (word: string | undefined, words: Word[] | undefined, fps: number, fallback: number) => {
  const cue = word?.toLowerCase().replace(/[^a-z0-9]/g, "");
  const w = cue ? words?.find((x) => x.text.toLowerCase().replace(/[^a-z0-9]/g, "").startsWith(cue)) : undefined;
  return w ? Math.round(w.start * fps) - 2 : fallback;
};

const REGION: Bbox = [73.62, 14.86, 74.36, 15.84];
const INDIA: Bbox = [68.5, 7.5, 97, 36];
const CITIES: { name: string; at: [number, number] }[] = [
  { name: "Panaji", at: [73.8278, 15.4909] },
  { name: "Mapusa", at: [73.809, 15.5916] },
  { name: "Margao", at: [73.9862, 15.2832] },
  { name: "Vasco da Gama", at: [73.807, 15.386] },
];

const bboxOf = (pts: number[][], padFrac = 0.18): Bbox => {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const px = Math.max((x1 - x0) * padFrac, 0.012);
  const py = Math.max((y1 - y0) * padFrac, 0.012);
  return [x0 - px, y0 - py, x1 + px, y1 + py];
};

// where the map content sits on screen, between the search bar and the bottom sheet
const MAP_TOP = 360;
const MAP_BOTTOM = 1300;

const regionOf = (data: RoadData): Bbox => data.meta.region ?? REGION;
// intro scenes land on geo.focus (a bbox) or the map's region; geo.from chains intros (India → state → district)
const introBox = (geo: GeoMap, data: RoadData): Bbox => (geo.focus && typeof geo.focus[0] === "number" ? (geo.focus as Bbox) : regionOf(data));
const targetBox = (geo: GeoMap, data: RoadData): Bbox => {
  if (geo.focus && typeof geo.focus[0] === "number") return geo.focus as Bbox;
  if (geo.mode === "day" && geo.day) {
    const legs = data.routes[geo.day] ?? [];
    const pts = legs.flatMap((l) => l.coords).concat((geo.stops ?? []).map((s) => data.stops[s.id]).filter(Boolean));
    return pts.length ? bboxOf(pts, 0.3) : regionOf(data);
  }
  return regionOf(data);
};

const pointAt = (pts: { x: number; y: number }[], cum: number[], t: number) => {
  const total = cum[cum.length - 1];
  const d = Math.max(0, Math.min(1, t)) * total;
  let i = 1;
  while (i < cum.length - 1 && cum[i] < d) i++;
  const seg = cum[i] - cum[i - 1] || 1;
  const k = (d - cum[i - 1]) / seg;
  return { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * k, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * k };
};
const measure = (coords: number[][]) => {
  const pts = coords.map(([lon, lat]) => P(lon, lat));
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  return { pts, cum };
};

export const RoadMapScene: React.FC<SceneProps> = ({ scene, project, index, words }) => {
  const geo = scene.geo!;
  const data = useRoad(geo.map);
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  if (!data) return <AbsoluteFill style={{ backgroundColor: SEA }} />;

  const mode = geo.mode ?? "day";
  const intro = mode === "intro";
  const prev = index > 0 ? project?.scenes[index - 1] : undefined;
  const prevGeo = prev?.geo?.style === "road" && prev.geo.map === geo.map ? prev.geo : undefined;
  const target = intro ? frameBox(introBox(geo, data), 760, 1640, 40) : frameBox(targetBox(geo, data), MAP_TOP, MAP_BOTTOM, 150);
  const from = intro ? (geo.from ? frameBox(geo.from, 760, 1640, 40) : frameBox(INDIA, 300, 1800, 20)) : prevGeo ? (prevGeo.mode === "intro" ? frameBox(introBox(prevGeo, data), 760, 1640, 40) : frameBox(targetBox(prevGeo, data), MAP_TOP, MAP_BOTTOM, 150)) : frameBox(regionOf(data), MAP_TOP, MAP_BOTTOM);
  const outline = geo.outline ?? [data.meta.highlight ?? "goa"];
  const cities = data.meta.cities ?? CITIES;
  const sea = data.meta.sea ?? { text: "Arabian Sea", at: [73.42, 15.25] as [number, number] };
  const pinLL = geo.pin ?? data.meta.pin ?? [74.03, 15.38];
  const moveEnd = intro ? Math.round(Math.min(durationInFrames * 0.5, 4.2 * fps)) : Math.round(Math.min(durationInFrames * 0.35, 1.4 * fps));
  const t = interpolate(frame, [intro ? 6 : 0, moveEnd], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const cam = mix(from, target, t);
  const inv = 1 / cam.scale;
  const tilt = intro && !geo.from ? interpolate(t, [0, 0.7, 1], [32, 18, 0]) : 0;

  // ---- timeline of the drawing ----
  const stops = geo.stops ?? [];
  const startAt = moveEnd + 4;
  const span = Math.max(20, durationInFrames - startAt - 30);
  const dropAt = stops.map((s, i) => Math.max(startAt + i * 4, cueAt(s.cue, words, fps, startAt + Math.round((span * i) / Math.max(1, stops.length)))));
  const legs = mode === "day" && geo.day ? data.routes[geo.day] ?? [] : [];

  // overview: one colour per day, drawn on that day's cue
  const days = mode === "overview" ? Object.keys(data.routes) : [];
  const dayAt = days.map((d, i) => cueAt(geo.dayCues?.[i], words, fps, startAt + Math.round((span * i) / Math.max(1, days.length))));

  const pinIntro = intro ? Math.round(moveEnd * 0.9) : 0;
  const dotAt = (i: number) => pinIntro + 14 + i * 3;
  const allStopIds = geo.dots === false ? [] : Object.keys(data.stops);

  const showCities = cam.scale > 0.6 && cam.scale < 9;
  const regionOpacity = interpolate(cam.scale, [0.05, 0.12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const vehicle = geo.vehicle ?? "🛵";

  // the leg being drawn right now (for the vehicle)
  let head: { x: number; y: number } | null = null;
  const legDraw = legs.map((leg, i) => {
    const a = dropAt[i] ?? startAt;
    const b = Math.max(a + 12, (dropAt[i + 1] ?? a + 30) - 4);
    const p = interpolate(frame, [a + 6, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
    const m = measure(leg.coords);
    if (p > 0 && p < 1) head = pointAt(m.pts, m.cum, p);
    return { leg, p, m, a, b };
  });
  const lastReached = [...legDraw].reverse().find((l) => l.p >= 1);
  if (!head && legDraw.length && frame > (legDraw[0]?.a ?? 0) + 6) head = lastReached ? lastReached.m.pts[lastReached.m.pts.length - 1] : legDraw[0].m.pts[0];

  const title = intro && scene.onScreenText;
  const search = geo.search ?? "Goa, India";
  const typed = Math.round(interpolate(frame, [4, 4 + search.length * 1.6], [0, search.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

  return (
    <AbsoluteFill style={{ backgroundColor: SEA, overflow: "hidden" }}>
      <AbsoluteFill style={{ perspective: 1400, perspectiveOrigin: "50% 30%" }}>
        <AbsoluteFill style={{ transform: `rotateX(${tilt}deg)`, transformOrigin: "50% 70%" }}>
          <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `translate(${cam.tx}px, ${cam.ty}px) scale(${cam.scale})` }}>
            <svg width={1} height={1} style={{ position: "absolute", overflow: "visible" }}>
              {/* land: every state coarse, the trip's region in detail on top */}
              {data.india.map((s) => (
                <path key={s.id} d={ringsPath(s.rings)} fill={LAND} stroke={BORDER} strokeWidth={1.6 * inv} strokeDasharray={`${6 * inv} ${5 * inv}`} />
              ))}
              <g opacity={regionOpacity}>
                {data.region.map((s) => (
                  <path key={s.id} d={ringsPath(s.rings)} fill={outline.includes(s.id) ? LAND_HL : LAND} stroke={BORDER} strokeWidth={2 * inv} strokeDasharray={`${8 * inv} ${6 * inv}`} />
                ))}
              </g>
              {/* the searched place: red outline like a maps app */}
              {outline.map((id) => {
                const area = data.region.find((s) => s.id === id) ?? data.india.find((s) => s.id === id);
                if (!area) return null;
                const on = intro ? interpolate(frame, [pinIntro - 10, pinIntro + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0.55;
                return <path key={id} d={ringsPath(area.rings)} fill={RED} fillOpacity={0.05 * on} stroke={RED} strokeOpacity={on} strokeWidth={3 * inv} strokeDasharray={`${10 * inv} ${7 * inv}`} />;
              })}
              {/* roads: every leg of the trip as a white road */}
              {Object.values(data.routes).flat().map((l, i) => (
                <g key={i}>
                  <path d={linePath(l.coords)} fill="none" stroke={ROAD_EDGE} strokeWidth={11 * inv} strokeLinecap="round" strokeLinejoin="round" />
                  <path d={linePath(l.coords)} fill="none" stroke={ROAD} strokeWidth={7 * inv} strokeLinecap="round" strokeLinejoin="round" />
                </g>
              ))}
              {/* overview: each day in its own colour */}
              {days.map((d, i) => {
                const p = interpolate(frame, [dayAt[i], dayAt[i] + 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
                return data.routes[d].map((l, j) => (
                  <path key={`${d}-${j}`} d={linePath(l.coords)} fill="none" stroke={DAY_COLORS[i % 4]} strokeWidth={10 * inv} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
                ));
              })}
              {/* day: the route in blue, drawn leg by leg */}
              {legDraw.map(({ leg, p }, i) => (
                <g key={i}>
                  <path d={linePath(leg.coords)} fill="none" stroke={BLUE_DARK} strokeWidth={15 * inv} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
                  <path d={linePath(leg.coords)} fill="none" stroke={BLUE} strokeWidth={10 * inv} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
                </g>
              ))}
            </svg>

            {/* sea + city labels */}
            {cam.scale > 0.4 && (
              <Label at={P(...sea.at)} inv={inv} color="#4A7FB5" size={40} italic>
                {sea.text}
              </Label>
            )}
            {showCities &&
              cities.map((c) => (
                <Label key={c.name} at={P(...c.at)} inv={inv} color={GREY} size={30}>
                  {c.name}
                </Label>
              ))}

            {/* intro: every stop pops in as a small red dot */}
            {intro &&
              allStopIds.map((id, i) => {
                const pop = spring({ frame: frame - dotAt(i), fps, config: { damping: 10, mass: 0.5 } });
                const p = P(...data.stops[id]);
                return <div key={id} style={{ position: "absolute", left: p.x, top: p.y, width: 0, height: 0, transform: `scale(${inv * pop})` }}><div style={{ position: "absolute", left: -13, top: -13, width: 26, height: 26, borderRadius: 13, backgroundColor: RED, border: "4px solid #FFFFFF", boxShadow: "0 2px 6px rgba(0,0,0,0.35)" }} /></div>;
              })}

            {/* overview: numbered pins for every stop */}
            {mode === "overview" &&
              (geo.stops ?? []).map((s, i) => {
                const ll = data.stops[s.id];
                if (!ll) return null;
                const d = Math.max(0, days.findIndex((day) => data.routes[day].some((l) => l.from === s.id || l.to === s.id)));
                const pop = spring({ frame: frame - (dayAt[d] ?? startAt) - 6 - (i % 5) * 3, fps, config: { damping: 10, mass: 0.5 } });
                return <Pin key={s.id} at={P(...ll)} inv={inv} pop={pop} color={DAY_COLORS[d % 4]} small />;
              })}
          </div>
        </AbsoluteFill>
      </AbsoluteFill>

      {/* day pins, labels, distance chips and the vehicle live in screen space (no tilt) */}
      {mode === "day" &&
        legDraw.map(({ leg, p, m }, i) => {
          if (p < 1 || leg.km < 3) return null; // short hops: the chip would sit on the pin labels
          const mid = pointAt(m.pts, m.cum, 0.5);
          const s = { x: mid.x * cam.scale + cam.tx, y: mid.y * cam.scale + cam.ty };
          const done = interpolate(p, [0.98, 1], [0, 1]);
          return <Chip key={i} x={s.x} y={s.y} text={`${leg.ride ?? vehicle} ${leg.km} km`} pop={done} />;
        })}
      {mode === "day" &&
        stops.map((st, i) => {
          const ll = data.stops[st.id];
          if (!ll) return null;
          const w = P(...ll);
          const s = { x: w.x * cam.scale + cam.tx, y: w.y * cam.scale + cam.ty };
          const pop = spring({ frame: frame - dropAt[i], fps, config: { damping: 9, mass: 0.6 } });
          const drop = interpolate(pop, [0, 1], [-160, 0]);
          const right = s.x < 330 ? true : s.x > 760 ? false : st.side ? st.side === "right" : s.x < 540; // keep labels on screen
          return (
            <div key={st.id} style={{ position: "absolute", left: s.x, top: s.y, opacity: Math.min(1, pop * 3) }}>
              <div style={{ position: "absolute", left: -40, top: -104 + drop, width: 80, height: 104 }}>
                <PinSvg color={RED} dark={RED_DARK} n={i + 1} />
              </div>
              <div style={{ position: "absolute", top: -78 + ((st as { dy?: number }).dy ?? 0), [right ? "left" : "right"]: 48, whiteSpace: "nowrap", fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 40, color: INK, WebkitTextStroke: "0px", textShadow: "0 0 6px #fff, 0 0 6px #fff, 0 0 10px #fff, 0 0 10px #fff", transform: `scale(${pop})`, transformOrigin: right ? "left center" : "right center" }}>
                {st.label}
              </div>
            </div>
          );
        })}
      {mode === "day" && head && (
        <div style={{ position: "absolute", left: (head as { x: number }).x * cam.scale + cam.tx - 40, top: (head as { y: number }).y * cam.scale + cam.ty - 40, width: 80, height: 80, borderRadius: 40, backgroundColor: "#FFFFFF", border: `5px solid ${BLUE}`, boxShadow: "0 6px 16px rgba(0,0,0,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 48 }}>
          {vehicle}
        </div>
      )}
      {intro && (() => {
        const g = P(...pinLL);
        const s = { x: g.x * cam.scale + cam.tx, y: g.y * cam.scale + cam.ty };
        const pop = spring({ frame: frame - pinIntro, fps, config: { damping: 8, mass: 0.7 } });
        if (frame < pinIntro - 2) return null;
        return (
          <div style={{ position: "absolute", left: s.x, top: s.y }}>
            <div style={{ position: "absolute", left: -60, top: -156 + interpolate(pop, [0, 1], [-260, 0]), width: 120, height: 156 }}>
              <PinSvg color={RED} dark={RED_DARK} />
            </div>
            <div style={{ position: "absolute", left: -90, top: 6, width: 180, height: 36, borderRadius: "50%", background: "radial-gradient(rgba(0,0,0,0.25), transparent 70%)", opacity: pop }} />
          </div>
        );
      })()}

      {/* phone-maps chrome: search bar + category chips */}
      <div style={{ position: "absolute", left: 50, right: 50, top: 120, height: 112, borderRadius: 56, backgroundColor: "#FFFFFF", boxShadow: "0 6px 20px rgba(0,0,0,0.22)", display: "flex", alignItems: "center", padding: "0 34px", gap: 26 }}>
        <svg width={44} height={44} viewBox="0 0 24 24"><path d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7zm0 9.5c-1.4 0-2.5-1.1-2.5-2.5S10.6 6.5 12 6.5s2.5 1.1 2.5 2.5-1.1 2.5-2.5 2.5z" fill={RED} /></svg>
        <div style={{ flex: 1, fontFamily: theme.bodyFont, fontWeight: 600, fontSize: 42, color: INK, whiteSpace: "nowrap", overflow: "hidden" }}>
          {search.slice(0, typed)}
          <span style={{ opacity: typed < search.length && Math.floor(frame / 8) % 2 === 0 ? 1 : 0, color: BLUE }}>|</span>
        </div>
        <div style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: theme.accent, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontSize: 34 }}>{geo.badge ?? "4D"}</div>
      </div>
      <div style={{ position: "absolute", left: 50, top: 256, display: "flex", gap: 16 }}>
        {(geo.chips ?? ["🏖️ Beaches", "🏰 Forts", "🍛 Food", "🛍️ Markets"]).map((c, i) => {
          const pop = spring({ frame: frame - 10 - i * 4, fps, config: { damping: 13 } });
          return (
            <div key={c} style={{ padding: "12px 26px", borderRadius: 30, backgroundColor: "#FFFFFF", boxShadow: "0 3px 10px rgba(0,0,0,0.18)", fontFamily: theme.bodyFont, fontWeight: 700, fontSize: 30, color: INK, whiteSpace: "nowrap", transform: `translateY(${(1 - pop) * -30}px)`, opacity: pop }}>
              {c}
            </div>
          );
        })}
      </div>

      {/* intro title: kinetic lines on white plates */}
      {title && <IntroTitle text={scene.onScreenText} />}

      {/* bottom sheet */}
      {geo.panel && <Sheet geo={geo} frame={frame} fps={fps} dropAt={dropAt} dayAt={dayAt} />}
    </AbsoluteFill>
  );
};

const Label: React.FC<{ at: { x: number; y: number }; inv: number; color: string; size: number; italic?: boolean; children: React.ReactNode }> = ({ at, inv, color, size, italic, children }) => {
  const theme = useTheme();
  return (
    <div style={{ position: "absolute", left: at.x, top: at.y, transform: `scale(${inv}) translate(-50%, -50%)`, transformOrigin: "0 0", whiteSpace: "nowrap", fontFamily: theme.bodyFont, fontWeight: 700, fontStyle: italic ? "italic" : "normal", fontSize: size, color, textShadow: "0 0 4px #fff, 0 0 4px #fff" }}>
      {children}
    </div>
  );
};

const PinSvg: React.FC<{ color: string; dark: string; n?: number }> = ({ color, dark, n }) => (
  <svg width="100%" height="100%" viewBox="0 0 48 64" style={{ overflow: "visible", filter: "drop-shadow(0 4px 4px rgba(0,0,0,0.3))" }}>
    <path d="M24 1C11.3 1 1 11.3 1 24c0 16.9 23 39 23 39s23-22.1 23-39C47 11.3 36.7 1 24 1z" fill={color} stroke={dark} strokeWidth={1.5} />
    {n == null ? <circle cx={24} cy={24} r={8.5} fill={dark} /> : <><circle cx={24} cy={23} r={13} fill="#FFFFFF" /><text x={24} y={29.5} textAnchor="middle" fontSize={18} fontWeight={900} fontFamily="Montserrat, sans-serif" fill={dark}>{n}</text></>}
  </svg>
);

const Pin: React.FC<{ at: { x: number; y: number }; inv: number; pop: number; color: string; small?: boolean }> = ({ at, inv, pop, color }) => (
  <div style={{ position: "absolute", left: at.x, top: at.y, width: 0, height: 0, transform: `scale(${inv})` }}>
    <div style={{ position: "absolute", left: -20, top: -52, width: 40, height: 52, transform: `scale(${pop})`, transformOrigin: "50% 100%" }}>
      <PinSvg color={color} dark="#00000055" />
    </div>
  </div>
);

const Chip: React.FC<{ x: number; y: number; text: string; pop: number }> = ({ x, y, text, pop }) => {
  const theme = useTheme();
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${pop})` }}>
      <div style={{ padding: "8px 18px", borderRadius: 14, backgroundColor: "#FFFFFF", boxShadow: "0 3px 10px rgba(0,0,0,0.25)", fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 30, color: INK, whiteSpace: "nowrap" }}>{text}</div>
    </div>
  );
};

const IntroTitle: React.FC<{ text: string }> = ({ text }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lines = text.split(/(?<=\.)\s+/);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 360, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 16 }}>
      {lines.map((l, i) => {
        const pop = spring({ frame: frame - 8 - i * 9, fps, config: { damping: 11, mass: 0.6 } });
        return (
          <div key={i} style={{ backgroundColor: "#FFFFFF", borderRadius: 18, padding: "10px 28px 2px", boxShadow: "0 8px 24px rgba(0,0,0,0.25)", fontFamily: theme.headlineFont, fontSize: 112, lineHeight: 1, color: INK, textTransform: "uppercase", transform: `translateX(${(1 - pop) * -700}px) rotate(${(1 - pop) * -6}deg)` }}>
            <EmphasisText text={l} emphasisColor={RED} />
          </div>
        );
      })}
    </div>
  );
};

const Sheet: React.FC<{ geo: GeoMap; frame: number; fps: number; dropAt: number[]; dayAt: number[] }> = ({ geo, frame, fps, dropAt, dayAt }) => {
  const theme = useTheme();
  const up = spring({ frame: frame - 6, fps, config: { damping: 15 } });
  const items = geo.mode === "overview" ? (geo.legend ?? []) : (geo.stops ?? []).map((s) => s.label);
  const at = geo.mode === "overview" ? dayAt : dropAt;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1340, bottom: 0, transform: `translateY(${(1 - up) * 600}px)`, backgroundColor: "#FFFFFF", borderRadius: "44px 44px 0 0", boxShadow: "0 -8px 30px rgba(0,0,0,0.2)", padding: "22px 50px 0" }}>
      <div style={{ width: 90, height: 10, borderRadius: 5, backgroundColor: "#DADCE0", margin: "0 auto 22px" }} />
      <div style={{ fontFamily: theme.headlineFont, fontSize: 64, lineHeight: 1, color: INK, textTransform: "uppercase" }}>
        <EmphasisText text={geo.panel!.title} emphasisColor={BLUE_DARK} />
      </div>
      <div style={{ marginTop: 10, fontFamily: theme.bodyFont, fontWeight: 700, fontSize: 32, color: GREY }}>{geo.panel!.sub}</div>
      <div style={{ marginTop: 22, display: "flex", flexWrap: "wrap", gap: 12 }}>
        {items.map((label, i) => {
          const on = frame >= (at[i] ?? 1e9);
          const color = geo.mode === "overview" ? DAY_COLORS[i % 4] : BLUE;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 18px 8px 8px", borderRadius: 30, border: `3px solid ${on ? color : "#E0E0E0"}`, backgroundColor: on ? `${color}14` : "#FFFFFF", fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 28, color: on ? INK : "#9AA0A6" }}>
              <span style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: on ? color : "#E0E0E0", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>{i + 1}</span>
              {label}
            </div>
          );
        })}
      </div>
    </div>
  );
};
