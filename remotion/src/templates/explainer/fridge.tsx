// "fr" scenes: a cold-drink shop fridge. The frame is a glass fridge door (metal frame, brand-red header,
// frost at the edges, droplets sliding down). A thermometer on the door cools from fr.c0 to fr.c1 across
// the reel; at 4°C the founder trick is "ready" (the open loop, ties to "Thanda"). Photos always whole
// (FullImg). Modes:
//   hook    the line wiped into the fogged glass, "YE LINE YAAD HAI?", logo, the thermometer promise
//   shelf   a photo inside the fridge + sticky notes on the glass on cue
//   names   a shelf of drawn bottles whose labels flip from the logo word to names, one by one
//   wall    real photos stuck on the glass like polaroids, heart counters ticking
//   poll    two sticky-note options, comment bait
//   gift    a drawn bottle with a friend's name + ribbon, emotional lines
//   lesson  the door opens, the trick bottle comes forward: points + brand asset
// No emojis, no sound effects.
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { FullImg } from "../../components/FullImg";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { FrStep, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const MINT = "#32CEAD";
const BLUE = "#1A88D9";
const NAVY = "#0B1622";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const GX = 70;
const GY = 210;
const GW = 830; // glass content width (thermometer on the right)
const GB = 1520;

const useFr = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const fr = props.scene.fr as FrStep;
  const color = fr.color ?? "#F40009";
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const words = props.words as Word[] | undefined;
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  return { frame, fps, dur: durationInFrames, theme, fr, color, src, cue };
};

export const Bottle: React.FC<{ name: string; w?: number; color: string; flip?: number; logoWord?: string; ribbon?: boolean }> = ({ name, w = 150, color, flip = 1, logoWord = "COLA", ribbon }) => {
  const theme = useTheme();
  const h = w * 2.6;
  const showName = flip >= 0.5;
  const sy = Math.abs(1 - flip * 2);
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <svg width={w} height={h} viewBox="0 0 100 260" style={{ position: "absolute", inset: 0 }}>
        <rect x="36" y="0" width="28" height="16" rx="3" fill={color} />
        <path d="M38 16 H62 V40 Q86 60 86 96 V236 Q86 256 66 256 H34 Q14 256 14 236 V96 Q14 60 38 40 Z" fill="#2A120C" stroke="#00000066" strokeWidth="2" />
        <path d="M24 100 Q24 70 40 56" fill="none" stroke="#FFFFFF55" strokeWidth="5" strokeLinecap="round" />
        <rect x="14" y="120" width="72" height="62" fill={color} />
        <path d="M14 168 Q50 150 86 168" fill="none" stroke="#FFFFFF" strokeWidth="3" />
        {ribbon && (
          <g>
            <rect x="46" y="0" width="8" height="256" fill={MINT} opacity="0.9" />
            <path d="M50 30 Q30 14 32 34 Q34 44 50 36 Q66 44 68 34 Q70 14 50 30 Z" fill={MINT} />
          </g>
        )}
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: h * (120 / 260), height: h * (48 / 260), display: "flex", alignItems: "center", justifyContent: "center", transform: `scaleY(${sy})` }}>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: w * (showName ? Math.min(0.24, 1.5 / Math.max(5, name.length)) : 0.2), color: "#FFFFFF", fontStyle: showName ? "normal" : "italic", textTransform: showName ? "none" : "uppercase", whiteSpace: "nowrap" }}>{showName ? name : logoWord}</div>
      </div>
    </div>
  );
};

// Fridge door chrome, frost, droplets, thermometer.
const Door: React.FC<{ fr: FrStep; color: string; children: React.ReactNode; open?: number }> = ({ fr, color, children, open = 0 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const temp = interpolate(frame, [0, durationInFrames], [fr.c0 ?? 25, fr.c1 ?? 25], clamp);
  const ready = temp <= 4.05;
  const T0 = 300;
  const T1 = 1400;
  const fill = interpolate(temp, [4, 25], [0.06, 1], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#11161C", overflow: "hidden" }}>
      {/* interior */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #EAF6FF 0%, #CFE6F7 55%, #B7D4EA 100%)" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 220, background: "linear-gradient(180deg, #FFFFFF 0%, transparent 100%)" }} />
      </AbsoluteFill>
      {children}
      {/* glass: frost edges + droplets + reflection */}
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at 50% 45%, transparent 55%, #FFFFFFAA 100%)", opacity: 1 - open }} />
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, opacity: 1 - open }}>
        {Array.from({ length: 34 }, (_, i) => {
          const x = 60 + random(`dx${i}`) * 960;
          const y0 = 200 + random(`dy${i}`) * 1300;
          const sp = random(`ds${i}`) < 0.3 ? 0.6 + random(`dv${i}`) * 1.2 : 0;
          const y = y0 + ((frame * sp) % 300);
          const r = 3 + random(`dr${i}`) * 7;
          return (
            <g key={i}>
              <ellipse cx={x} cy={y} rx={r} ry={r * 1.25} fill="#FFFFFF66" stroke="#FFFFFFAA" strokeWidth="1.5" />
              <circle cx={x - r * 0.35} cy={y - r * 0.4} r={r * 0.3} fill="#FFFFFF" />
            </g>
          );
        })}
        <path d="M120 200 L360 200 L120 760 Z" fill="#FFFFFF" opacity="0.07" />
      </svg>
      {/* door frame */}
      <div style={{ position: "absolute", inset: 0, border: "34px solid #2B3038", borderTopWidth: 190, borderBottomWidth: 380, pointerEvents: "none" }} />
      <div style={{ position: "absolute", top: 40, left: 34, right: 34, height: 140, borderRadius: 18, backgroundColor: color, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 36px", boxShadow: "inset 0 -8px 0 #00000033" }}>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, color: "#FFFFFF", letterSpacing: 2 }}>AEM COOLER</div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 26, color: "#FFFFFFCC", letterSpacing: 3 }}>FOUNDER TRICK</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: ready ? MINT : "#FFFFFF" }}>{ready ? "READY" : "4°C PE READY"}</div>
        </div>
      </div>
      {/* handle */}
      <div style={{ position: "absolute", left: 10, top: 600, width: 18, height: 520, borderRadius: 9, background: "linear-gradient(90deg, #9BA4AF, #E3E8EE, #8A939E)" }} />
      {/* thermometer */}
      <div style={{ position: "absolute", left: 930, top: T0 - 60, width: 110, height: T1 - T0 + 200 }}>
        <div style={{ position: "absolute", top: 0, left: 0, width: 110, textAlign: "center", fontFamily: "monospace", fontWeight: 900, fontSize: 34, color: ready ? "#0A7F66" : NAVY, backgroundColor: "#FFFFFFDD", borderRadius: 10, padding: "4px 0" }}>{Math.round(temp)}°C</div>
        <div style={{ position: "absolute", top: 60, left: 41, width: 28, height: T1 - T0, borderRadius: 14, backgroundColor: "#FFFFFFCC", border: `4px solid ${NAVY}` }}>
          <div style={{ position: "absolute", left: 4, right: 4, bottom: 4, height: `calc(${fill * 100}% - 8px)`, borderRadius: 10, background: ready ? MINT : `linear-gradient(0deg, ${BLUE}, ${color})` }} />
        </div>
        <div style={{ position: "absolute", top: 60 + T1 - T0 - 14, left: 27, width: 56, height: 56, borderRadius: 28, backgroundColor: ready ? MINT : BLUE, border: `4px solid ${NAVY}` }} />
        {[25, 15, 4].map((t) => (
          <div key={t} style={{ position: "absolute", left: -2, top: 60 + (T1 - T0) * (1 - interpolate(t, [4, 25], [0.06, 1])) - 12, fontFamily: "monospace", fontWeight: 900, fontSize: 22, color: NAVY }}>{t}</div>
        ))}
      </div>
      {/* kick plate under the door: captions sit here */}
      <div style={{ position: "absolute", left: 0, right: 0, top: GB + 20, bottom: 0, background: "linear-gradient(180deg, #2B3038, #15181D)" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 10, height: 6, background: `repeating-linear-gradient(90deg, #444B55 0 20px, transparent 20px 28px)` }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 14, display: "flex" }}>
        <div style={{ flex: 1, backgroundColor: color }} />
        <div style={{ flex: 1, background: `linear-gradient(90deg, ${BLUE}, ${MINT})` }} />
      </div>
    </AbsoluteFill>
  );
};

const Photo: React.FC<{ src: string; x: number; y: number; w: number; h: number; at?: number; tilt?: number; glow?: boolean }> = ({ src, x, y, w, h, at = 0, tilt = 0, glow }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const q = at > 0 ? pop(frame, at, fps, 11) : 1;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, border: "8px solid #FFFFFF", backgroundColor: "#FFFFFF", boxShadow: glow ? `0 0 0 8px ${MINT}, 0 0 40px ${MINT}` : "0 20px 40px #00000033", transform: `rotate(${tilt}deg) scale(${q})`, overflow: "hidden" }}>
      <FullImg src={src} from={at} />
    </div>
  );
};

const Shelf: React.FC<{ y: number }> = ({ y }) => (
  <div style={{ position: "absolute", left: 34, right: 34, top: y, height: 18, background: "repeating-linear-gradient(90deg, #8C96A2 0 6px, #C9D1DA 6px 14px)", borderTop: "4px solid #6E7782", boxShadow: "0 10px 20px #00000022" }} />
);

const Sticky: React.FC<{ text: string; at: number; x: number; y: number; w?: number; tilt?: number; color?: string; size?: number }> = ({ text, at, x, y, w = 420, tilt = -3, color = "#FFF27A", size = 52 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  const q = pop(frame, at, fps, 11);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, padding: "22px 26px", backgroundColor: color, boxShadow: "6px 10px 18px #00000040", transform: `rotate(${tilt}deg) scale(${q})`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1.05, color: NAVY, textTransform: "uppercase" }}>
      <div style={{ position: "absolute", top: -14, left: "40%", width: 90, height: 28, backgroundColor: "#FFFFFF99" }} />
      <EmphasisText text={text} emphasisColor="#D4000A" />
    </div>
  );
};

// ── modes ──
const Hook: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, fr, color, cue, dur, src } = useFr(props);
  const wipe = interpolate(frame, [0, 14], [35, 100], clamp);
  const yaadAt = cue("ye", 14, 50);
  const logoAt = cue(fr.cue ?? "coke", yaadAt + 10, yaadAt + 50);
  const promAt = cue(fr.endCue ?? "trick", logoAt + 10, dur - 40);
  const logo = props.scene.logo;
  return (
    <Door fr={fr} color={color}>
      <Photo src={src(fr.photo)!} x={GX + 30} y={790} w={360} h={620} />
      <Shelf y={1420} />
      {/* fog */}
      <AbsoluteFill style={{ backgroundColor: "#F3F8FC", opacity: interpolate(frame, [logoAt, logoAt + 20], [0.86, 0.35], clamp) }} />
      <div style={{ position: "absolute", left: GX, top: 300, width: GW, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 118, lineHeight: 1, color, textTransform: "uppercase", clipPath: `inset(0 ${100 - wipe}% 0 0)`, textShadow: "0 0 18px #FFFFFF" }}>
        <EmphasisText text={fr.line ?? ""} emphasisColor={NAVY} />
      </div>
      {frame >= yaadAt && (
        <div style={{ position: "absolute", left: GX, width: GW, top: 680, display: "flex", justifyContent: "center" }}>
          <div style={{ padding: "14px 32px", backgroundColor: NAVY, borderRadius: 999, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, color: "#FFFFFF", transform: `scale(${pop(frame, yaadAt, fps, 9)})` }}>YE LINE YAAD HAI?</div>
        </div>
      )}
      {logo && frame >= logoAt && <Img src={src(logo.asset)!} style={{ position: "absolute", left: GX + 420, top: 930, width: 400, transform: `scale(${pop(frame, logoAt, fps, 10)})` }} />}
      <div style={{ position: "absolute", left: GX + 410, width: 420, top: 1170, display: "flex", justifyContent: "center", opacity: interpolate(frame, [promAt, promAt + 8], [0, 1], clamp), transform: `translateY(${interpolate(frame, [promAt, promAt + 8], [30, 0], clamp)}px)` }}>
        <div style={{ padding: "16px 28px", backgroundColor: NAVY, border: `4px solid ${MINT}`, borderRadius: 16, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 36, color: "#FFFFFF", whiteSpace: "nowrap" }}>
          4°C PE: <span style={{ color: MINT }}>AAPKI TRICK</span>
        </div>
      </div>
    </Door>
  );
};

const ShelfPhoto: React.FC<SceneProps> = (props) => {
  const { fr, color, src, cue } = useFr(props);
  const notes = fr.notes ?? [];
  const ats: number[] = [];
  notes.forEach((n, i) => ats.push(Math.max(i ? ats[i - 1] + 4 : 6, cue(n.cue, i ? ats[i - 1] : 0, i ? ats[i - 1] + 40 : 10))));
  const ph = fr.photoH ?? 900;
  return (
    <Door fr={fr} color={color}>
      <div style={{ position: "absolute", left: GX + 20, top: GY + 40, width: GW - 40, height: ph, border: "8px solid #FFFFFF", boxShadow: "0 20px 40px #00000033", overflow: "hidden" }}>
        <FullImg src={src(fr.photo ?? props.scene.visual?.asset)!} />
      </div>
      <Shelf y={GY + 40 + ph + 14} />
      {notes.map((n, i) => (
        <Sticky key={i} text={n.text} at={ats[i]} x={i % 2 ? GX + 330 : GX} y={GY + ph - 40 + i * 120 + (i ? 60 : 0)} w={500} tilt={i % 2 ? 3 : -3} />
      ))}
    </Door>
  );
};

const Names: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, fr, color, cue, src } = useFr(props);
  const photos = fr.photos ?? [];
  const ats: number[] = [];
  photos.forEach((p, i) => ats.push(Math.max(i ? ats[i - 1] + 5 : 4, cue(p.cue, i ? ats[i - 1] : 0, i ? ats[i - 1] + 14 : 6))));
  const findAt = cue(fr.endCue, (ats[ats.length - 1] ?? 20) + 4, 90);
  const notes = fr.notes ?? [];
  const box = [
    [GX + 20, GY + 110, GW - 40, 560, -1],
    [GX + 20, GY + 700, 360, 440, -2],
    [GX + 400, GY + 700, 410, 440, 2],
  ];
  return (
    <Door fr={fr} color={color}>
      <div style={{ position: "absolute", left: GX, top: GY + 10, width: GW, display: "flex", justifyContent: "center" }}>
        <div style={{ padding: "10px 26px", backgroundColor: NAVY, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 52, color: "#FFFFFF", transform: `scale(${pop(frame, 2, fps, 9)})` }}>
          APNA <span style={{ color: MINT }}>NAAM</span> DHOONDHO
        </div>
      </div>
      {photos.map((p, i) => {
        const [x, y, w, h, r] = box[i % 3];
        return <Photo key={i} src={src(p.asset)!} x={x} y={y} w={w} h={h} at={ats[i]} tilt={r} glow={fr.found === i && frame >= findAt} />;
      })}
      {notes.map((n, i) => (
        <Sticky key={i} text={n.text} at={cue(n.cue, findAt, findAt + 20)} x={GX + 30 + i * 330} y={GY + 1170} w={420} tilt={i % 2 ? 3 : -4} size={46} />
      ))}
    </Door>
  );
};

const Wall: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, fr, color, src, cue } = useFr(props);
  const photos = fr.photos ?? [];
  const ats: number[] = [];
  photos.forEach((p, i) => ats.push(Math.max(i ? ats[i - 1] + 5 : 4, cue(p.cue, i ? ats[i - 1] : 0, i ? ats[i - 1] + 14 : 4))));
  const stampAt = cue(fr.stampCue, (ats[ats.length - 1] ?? 20) + 6, 90);
  const pos = [
    [GX + 10, GY + 40, -4],
    [GX + 430, GY + 80, 3],
    [GX + 20, GY + 600, 2],
    [GX + 430, GY + 640, -3],
  ];
  return (
    <Door fr={fr} color={color}>
      {photos.map((p, i) => {
        const [x, y, r] = pos[i % 4];
        const q = pop(frame, ats[i], fps, 11);
        const likes = Math.round(interpolate(frame, [ats[i], ats[i] + 90], [0, p.likes ?? 1200], clamp));
        return frame >= ats[i] ? (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: 400, padding: "16px 16px 64px", backgroundColor: "#FFFFFF", boxShadow: "8px 12px 24px #00000040", transform: `rotate(${r}deg) scale(${q})` }}>
            <div style={{ position: "relative", width: 368, height: 420 }}>
              <FullImg src={src(p.asset)!} from={ats[i]} />
            </div>
            <div style={{ position: "absolute", left: 20, bottom: 14, display: "flex", alignItems: "center", gap: 10, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 30, color: NAVY }}>
              <svg width="34" height="30" viewBox="0 0 34 30"><path d="M17 29 C2 18 0 12 0 8 A8 8 0 0 1 17 5 A8 8 0 0 1 34 8 C34 12 32 18 17 29 Z" fill={color} /></svg>
              {likes.toLocaleString("en-IN")}
            </div>
          </div>
        ) : null;
      })}
      {frame >= stampAt && (
        <div style={{ position: "absolute", left: GX, width: GW, top: GY + 1150, display: "flex", justifyContent: "center" }}>
          <div style={{ padding: "16px 36px", border: `8px solid ${color}`, backgroundColor: "#FFFFFFEE", color, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 76, transform: `rotate(-5deg) scale(${interpolate(pop(frame, stampAt, fps, 8), [0, 1], [2, 1])})` }}>{fr.stamp}</div>
        </div>
      )}
    </Door>
  );
};

const Poll: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, fr, color, cue } = useFr(props);
  const opts = fr.options ?? [];
  const ats = opts.map((o, i) => cue(o.cue, 10, 30 + i * 20));
  const cAt = cue(fr.endCue, (ats[ats.length - 1] ?? 30) + 6, 100);
  return (
    <Door fr={fr} color={color}>
      <Sticky text={fr.question ?? ""} at={2} x={GX + 20} y={GY + 60} w={GW - 40} tilt={-2} color="#FFFFFF" size={80} />
      {opts.map((o, i) => (
        <Sticky key={i} text={`${String.fromCharCode(65 + i)}. ${o.text}`} at={ats[i]} x={GX + 40 + i * 20} y={GY + 520 + i * 260} w={GW - 120} tilt={i ? 3 : -3} color={i ? "#BFE3FF" : "#FFF27A"} size={70} />
      ))}
      {frame >= cAt && (
        <div style={{ position: "absolute", left: GX, width: GW, top: GY + 1090, display: "flex", justifyContent: "center" }}>
          <div style={{ padding: "16px 40px", backgroundColor: MINT, borderRadius: 999, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, color: NAVY, transform: `scale(${pop(frame, cAt, fps, 9)})` }}>COMMENT: A YA B?</div>
        </div>
      )}
    </Door>
  );
};

const Gift: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, fr, color, cue, src } = useFr(props);
  const lines = fr.lines ?? [];
  const ats: number[] = [];
  lines.forEach((l, i) => ats.push(Math.max(i ? ats[i - 1] + 4 : 4, cue(l.cue, i ? ats[i - 1] : 0, i ? ats[i - 1] + 40 : 6))));
  const giftAt = cue(fr.cue, 10, 40);
  return (
    <Door fr={fr} color={color}>
      <Shelf y={GY + 700} />
      <div style={{ position: "absolute", left: GX + GW / 2 - 200, top: GY + 30, width: 400, height: 650, transform: `scale(${frame >= giftAt ? 1.03 + Math.sin(frame / 10) * 0.015 : pop(frame, 2, fps, 10)})` }}>
        <Photo src={src(fr.photo)!} x={0} y={0} w={400} h={650} />
        {frame >= giftAt && (
          <svg width="400" height="650" viewBox="0 0 400 650" style={{ position: "absolute", inset: 0, transform: `scale(${pop(frame, giftAt, fps, 9)})` }}>
            <rect x="184" y="0" width="32" height="650" fill={MINT} opacity="0.92" />
            <rect x="0" y="300" width="400" height="32" fill={MINT} opacity="0.92" />
            <path d="M200 316 Q120 230 130 300 Q140 350 200 322 Q260 350 270 300 Q280 230 200 316 Z" fill={MINT} stroke="#0A7F66" strokeWidth="4" />
          </svg>
        )}
      </div>
      <div style={{ position: "absolute", left: GX, top: GY + 760, width: GW, display: "flex", flexDirection: "column", gap: 14 }}>
        {lines.map((l, i) => {
          const q = pop(frame, ats[i], fps, 14);
          const last = i === lines.length - 1;
          return frame >= ats[i] ? (
            <div key={i} style={{ textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: last ? 84 : 60, lineHeight: 1.03, color: NAVY, textTransform: "uppercase", opacity: Math.min(1, q * 2), transform: `translateY(${(1 - q) * 30}px)` }}>
              <EmphasisText text={l.text} emphasisColor={color} />
            </div>
          ) : null;
        })}
      </div>
    </Door>
  );
};

const Lesson: React.FC<SceneProps> = (props) => {
  const { frame, fps, dur, theme, fr, color, cue, src } = useFr(props);
  const pts = fr.points ?? [];
  const ats: number[] = [];
  pts.forEach((p, i) => ats.push(Math.max(i ? ats[i - 1] + 4 : 16, cue(p.cue, i ? ats[i - 1] : 0, i ? ats[i - 1] + 30 : 22))));
  const assetAt = cue(fr.assetCue, ats[ats.length - 1] ?? 20, dur - 40);
  const open = interpolate(frame, [0, 14], [0, 1], { ...clamp, easing: (k) => 1 - Math.pow(1 - k, 3) });
  return (
    <Door fr={fr} color={color} open={open * 0.9}>
      <AbsoluteFill style={{ backgroundColor: "#FFFFFF", opacity: interpolate(frame, [0, 6, 16], [0, 0.6, 0], clamp) }} />
      <div style={{ position: "absolute", left: GX, top: GY + 30, width: GW, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 100, lineHeight: 0.98, color: NAVY, textTransform: "uppercase", transform: `scale(${interpolate(pop(frame, 4, fps, 9), [0, 1], [1.4, 1])})`, transformOrigin: "left" }}>
        4°C. <span style={{ color }}>TRICK READY</span>
      </div>
      <div style={{ position: "absolute", left: GX, top: GY + 200, display: "flex", gap: 30, alignItems: "flex-start" }}>
        <div style={{ position: "relative", width: 240, height: 560, transform: `scale(${pop(frame, 8, fps, 10)})`, transformOrigin: "bottom" }}>
          <Photo src={src(fr.photo)!} x={0} y={0} w={240} h={560} />
        </div>
        <div style={{ width: GW - 260, display: "flex", flexDirection: "column", gap: 20, paddingTop: 20 }}>
          {pts.map((p, i) => {
            const q = pop(frame, ats[i], fps, 12);
            return (
              <div key={i} style={{ padding: "16px 20px", borderRadius: 18, backgroundColor: "#FFFFFF", boxShadow: "0 10px 24px #0B162222", borderLeft: `10px solid ${color}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 46, lineHeight: 1.05, color: NAVY, textTransform: "uppercase", opacity: Math.min(1, q * 2), transform: `translateX(${(1 - q) * 200}px)` }}>
                <EmphasisText text={p.text} emphasisColor={color} />
              </div>
            );
          })}
        </div>
      </div>
      {fr.assetName && (
        <div style={{ position: "absolute", left: GX, top: GY + 860, width: GW, padding: "24px 30px", borderRadius: 24, backgroundColor: NAVY, border: `5px solid ${MINT}`, transform: `scale(${pop(frame, assetAt, fps, 10)})` }}>
          <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 28, letterSpacing: 4, color: MINT }}>BRAND ASSET: {(fr.assetType ?? "").toUpperCase()}</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 60, color: "#FFFFFF", textTransform: "uppercase" }}>{fr.assetName}</div>
        </div>
      )}
    </Door>
  );
};

export const FridgeScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.fr?.mode ?? "shelf";
  const M = { hook: Hook, shelf: ShelfPhoto, names: Names, wall: Wall, poll: Poll, gift: Gift, lesson: Lesson }[mode];
  return <M {...props} />;
};
