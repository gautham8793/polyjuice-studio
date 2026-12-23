// "sb" scenes: the reel is a school/college SLAM BOOK. Each scene is one bright page (colour per page) on a doodled desk:
// a lined diary page with a stitched top and ribbon bookmark, "SLAM BOOK" heading, PAGE n/7 sticker, logo under washi
// tape, a taped polaroid (whole photo via FullImg) with a handwritten caption, then the body: handwritten Q&A that
// writes itself on, a circled big number, a tick-box list, a two-box poll, a quote, or the lesson. The countdown is a
// friendship band along the bottom: seven beads tie on one by one; the last bead is TRICK. Retention: page-flip entry,
// page-curl exit, word-slam hook, gel-pen doodles (stars, hearts, swirls) that draw on, "AGLA PAGE" sticky note teaser,
// camera punches, confetti. No emojis (doodles are drawn SVG), no sound effects.
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { FullImg } from "../../components/FullImg";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { SbStep, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const HAND = loadCaveat("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;
const RED = "#E40000";
const INK = "#22223B";
const PINK = "#FF4FA3";
const YEL = "#FFD23F";
const MINT = "#2EC4B6";
const PURP = "#8E5CF7";
const BLUE = "#2D7FF9";
const ORANGE = "#FF8C42";
const PAGES = ["#FFE3EF", "#FFF4C7", "#DDF7F2", "#ECE3FF", "#E2EEFF", "#FFE7D6", "#FFF0F0"];
const BEADS = [PINK, YEL, MINT, PURP, BLUE, ORANGE, RED];
const PARTY = [PINK, YEL, MINT, PURP, BLUE, ORANGE];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

// page geometry
const PX = 44;
const PW = 992;
const PT = 70;
const PB = 1420;
const PHOTO_T = 250;
const PHOTO_H = 520;
const BODY = 830;

const useSb = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const sb = props.scene.sb as SbStep;
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const words = props.words as Word[] | undefined;
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  return { frame, fps, dur: durationInFrames, theme, sb, src, cue, logo: props.scene.logo };
};

const seq = (items: { cue?: string }[] | undefined, cue: (c: string | undefined, a: number, f: number) => number, first = 6, gap = 30) => {
  const ats: number[] = [];
  (items ?? []).forEach((it, i) => ats.push(Math.max(i ? ats[i - 1] + 4 : first, cue(it.cue, i ? ats[i - 1] : 0, i ? ats[i - 1] + gap : first + 4))));
  return ats;
};

const Burst: React.FC<{ at: number; x?: number; y?: number; n?: number }> = ({ at, x = 540, y = 900, n = 34 }) => {
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < 0 || f > 28) return null;
  const k = interpolate(f, [0, 28], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 8 }}>
      {Array.from({ length: n }, (_, i) => {
        const ang = random(`sa${i}${at}`) * Math.PI * 2;
        const v = 300 + random(`sv${i}${at}`) * 600;
        return <div key={i} style={{ position: "absolute", left: x + Math.cos(ang) * v * k, top: y + Math.sin(ang) * v * k + 700 * k * k, width: 20, height: 20, borderRadius: i % 2 ? 10 : 3, backgroundColor: PARTY[i % PARTY.length], opacity: 1 - k * 0.7, transform: `rotate(${f * (12 + i) + i * 30}deg)` }} />;
      })}
    </div>
  );
};

// gel-pen doodles that draw on
const Doodle: React.FC<{ kind: "star" | "heart" | "swirl"; x: number; y: number; at: number; size?: number; color?: string; rot?: number }> = ({ kind, x, y, at, size = 90, color = PINK, rot = 0 }) => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [at, at + 14], [0, 1], { ...clamp, easing: ease });
  if (k <= 0) return null;
  const d = {
    star: "M50 6 L61 38 L95 38 L67 58 L78 92 L50 71 L22 92 L33 58 L5 38 L39 38 Z",
    heart: "M50 88 C20 66 6 48 10 30 C14 12 38 8 50 28 C62 8 86 12 90 30 C94 48 80 66 50 88 Z",
    swirl: "M50 50 m-4 0 a4 4 0 1 1 8 0 a12 12 0 1 1 -24 0 a20 20 0 1 1 40 0 a28 28 0 1 1 -56 0 a36 36 0 1 1 72 0",
  }[kind];
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot + Math.sin(frame / 12) * 4}deg)`, overflow: "visible" }}>
      <path d={d} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - k} />
    </svg>
  );
};

const Tape: React.FC<{ x: number; y: number; w?: number; rot?: number; color?: string }> = ({ x, y, w = 160, rot = -8, color = "#FFFFFF" }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: 44, backgroundColor: `${color}AA`, backgroundImage: "repeating-linear-gradient(45deg, #FFFFFF55 0 8px, transparent 8px 16px)", transform: `rotate(${rot}deg)`, boxShadow: "0 2px 4px #0002" }} />
);

const Sticker: React.FC<{ text: string; at: number; x: number; y: number; bg?: string; fg?: string; size?: number; tilt?: number }> = ({ text, at, x, y, bg = YEL, fg = INK, size = 52, tilt = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, padding: "10px 26px", borderRadius: 40, backgroundColor: bg, border: "5px solid #FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, color: fg, textTransform: "uppercase", whiteSpace: "nowrap", boxShadow: "0 8px 18px #0003", transform: `rotate(${tilt}deg) scale(${pop(frame, at, fps, 10)})`, transformOrigin: "left" }}>
      <EmphasisText text={text} emphasisColor={bg === RED || bg === PURP || bg === BLUE ? YEL : RED} />
    </div>
  );
};

// handwriting that writes on left to right
const Write: React.FC<{ text: string; at: number; size?: number; color?: string; dur?: number }> = ({ text, at, size = 64, color = BLUE, dur = 16 }) => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [at, at + dur], [0, 1], clamp);
  return (
    <span style={{ display: "inline-block", padding: "0 0.25em 0 0.05em", fontFamily: HAND, fontWeight: 700, fontSize: size, color, lineHeight: 1.1, clipPath: `inset(-20% ${(1 - k) * 100}% -20% 0)` }}>
      <EmphasisText text={text} emphasisColor={RED} />
    </span>
  );
};

const Polaroid: React.FC<{ photos: { asset: string; label?: string }[]; ats: number[]; src: (a?: string | null) => string | undefined; h?: number }> = ({ photos, ats, src, h = PHOTO_H }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!photos.length) return null;
  const idx = Math.max(0, ats.filter((a) => frame >= a).length - 1);
  const a = ats[idx] ?? 0;
  const p = photos[idx];
  const drop = idx > 0 ? pop(frame, a, fps, 12) : 1;
  const tilt = idx % 2 ? 2 : -2;
  return (
    <div style={{ position: "absolute", left: PX + 70, width: PW - 140, top: PHOTO_T, height: h, padding: "22px 22px 74px", backgroundColor: "#FFFFFF", boxShadow: "0 18px 34px #0004", transform: `rotate(${tilt}deg) translateY(${(1 - drop) * -900}px)` }}>
      <div key={idx} style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", backgroundColor: "#222" }}>
        <FullImg src={src(p.asset)!} from={a} />
      </div>
      {p.label && <div style={{ position: "absolute", left: 0, right: 0, bottom: 10, textAlign: "center", fontFamily: HAND, fontWeight: 700, fontSize: 52, color: INK }}>{p.label}</div>}
      <Tape x={-30} y={-20} rot={-24} color={YEL} />
      <Tape x={PW - 140 - 130} y={-20} rot={22} color={MINT} />
    </div>
  );
};

const Book: React.FC<{ sb: SbStep; children?: React.ReactNode; photo?: React.ReactNode; punches?: number[]; finale?: boolean; logoSrc?: string }> = ({ sb, children, photo, punches = [], finale, logoSrc }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const theme = useTheme();
  const n = sb.n ?? 1;
  const total = sb.total ?? 7;
  const page = PAGES[(n - 1) % PAGES.length];
  const punch = Math.max(0, ...punches.map((p) => (frame >= p && frame < p + 10 ? 1 - (frame - p) / 10 : 0)));
  const nextAt = durationInFrames - 50;
  const flip = interpolate(frame, [0, 14], [-95, 0], { ...clamp, easing: ease });
  const curl = interpolate(frame, [durationInFrames - 10, durationInFrames], [0, 100], clamp);
  const tied = finale ? total : n - 1; // beads done before this page
  const tieK = finale ? interpolate(frame, [10, 50], [0, 1], clamp) : interpolate(frame, [durationInFrames * 0.4, durationInFrames * 0.9], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(160deg, ${PINK}, ${ORANGE} 55%, ${YEL})`, overflow: "hidden" }}>
      {/* desk doodle dots */}
      {Array.from({ length: 26 }, (_, i) => <div key={i} style={{ position: "absolute", left: random(`dx${i}`) * 1080, top: ((random(`dy${i}`) * 1920 + frame * (0.4 + random(`ds${i}`))) % 1920), width: 14 + (i % 3) * 8, height: 14 + (i % 3) * 8, borderRadius: "50%", backgroundColor: "#FFFFFF", opacity: 0.25 }} />)}
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + punch * 0.03})`, transformOrigin: "540px 760px" }}>
        <div style={{ position: "absolute", inset: 0, perspective: 2400 }}>
          <div style={{ position: "absolute", left: PX, top: PT, width: PW, height: PB - PT, transformOrigin: "0% 50%", transform: `rotateY(${flip - curl * 0.9}deg)`, backgroundColor: page, borderRadius: "10px 26px 26px 10px", boxShadow: "0 30px 60px #0005", overflow: "hidden" }}>
            {/* lines + margin */}
            <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, transparent 0 62px, #7FA7D955 62px 64px)", backgroundPosition: "0 26px" }} />
            <div style={{ position: "absolute", top: 0, bottom: 0, left: 90, width: 4, backgroundColor: "#FF6B6B88" }} />
            {/* stitched top */}
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 34, backgroundColor: "#FFFFFF66", borderBottom: "4px dashed #FFFFFF" }} />
            {/* ribbon */}
            <div style={{ position: "absolute", right: 120, top: 0, width: 40, height: 150, backgroundColor: RED, clipPath: "polygon(0 0,100% 0,100% 100%,50% 82%,0 100%)" }} />
            {/* heading */}
            <div style={{ position: "absolute", left: 110, top: 54, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 76, color: PINK, letterSpacing: 2, textShadow: `4px 4px 0 ${YEL}` }}>SLAM BOOK</div>
            <svg width={460} height={30} style={{ position: "absolute", left: 110, top: 138 }}><path d="M4 18 Q60 2 120 16 T240 16 T360 16 T456 14" fill="none" stroke={PURP} strokeWidth="7" strokeLinecap="round" /></svg>
            <div style={{ position: "absolute", left: 600, top: 70, padding: "8px 18px", borderRadius: 30, backgroundColor: PURP, color: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32, transform: "rotate(5deg)" }}>PAGE {n}/{total}</div>
            {logoSrc && (
              <div style={{ position: "absolute", left: PW - 130, top: 40, width: 100, height: 100, backgroundColor: "#FFFFFF", borderRadius: 14, padding: 10, transform: "rotate(6deg)", boxShadow: "0 6px 12px #0003" }}>
                <Img src={logoSrc} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
              </div>
            )}
            {curl > 0 && <div style={{ position: "absolute", inset: 0, background: `linear-gradient(90deg, transparent ${100 - curl}%, #0004)` }} />}
          </div>
        </div>
        {frame >= 10 && (
          <div style={{ position: "absolute", inset: 0, opacity: 1 - curl / 100, transform: `translateX(${-curl * 6}px)` }}>
            {photo}
            {children}
            {sb.next && frame >= nextAt && (
              <div style={{ position: "absolute", right: 70, top: PB - 140, width: 330, padding: "18px 20px", backgroundColor: YEL, boxShadow: "0 10px 20px #0004", fontFamily: HAND, fontWeight: 700, fontSize: 44, color: INK, lineHeight: 1, transform: `rotate(4deg) scale(${pop(frame, nextAt, fps, 9)})` }}>
                <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 26, color: RED, letterSpacing: 2 }}>AGLA PAGE:</div>
                <EmphasisText text={sb.next} emphasisColor={RED} />
              </div>
            )}
          </div>
        )}
      </div>
      {/* friendship band countdown */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1434, height: 120 }}>
        <svg width={1080} height={120} style={{ position: "absolute", left: 0, top: 0 }}>
          <path d={`M0 62 ${Array.from({ length: 28 }, (_, i) => `Q${i * 40 + 20} ${i % 2 ? 50 : 74} ${i * 40 + 40} 62`).join(" ")}`} fill="none" stroke="#FFFFFF" strokeWidth="12" strokeLinecap="round" />
          <path d={`M0 62 ${Array.from({ length: 28 }, (_, i) => `Q${i * 40 + 20} ${i % 2 ? 74 : 50} ${i * 40 + 40} 62`).join(" ")}`} fill="none" stroke={PINK} strokeWidth="8" strokeLinecap="round" />
        </svg>
        {BEADS.map((c, i) => {
          const done = i < tied || (i === tied && tieK >= 1);
          const now = i === tied && !finale;
          const k = done ? 1 : now ? tieK : 0;
          const x = 120 + i * 130;
          const last = i === BEADS.length - 1;
          return (
            <div key={i} style={{ position: "absolute", left: x - 40, top: 22, width: 80, height: 80, borderRadius: 40, backgroundColor: k > 0 ? c : "#FFFFFF55", border: "5px solid #FFFFFF", transform: `scale(${0.7 + 0.3 * k + (now ? Math.sin(frame / 5) * 0.04 : 0)})`, boxShadow: k >= 1 ? `0 0 ${last ? 40 : 14}px ${c}` : "none", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: last ? 20 : 30, color: "#FFFFFF" }}>
              {last ? (finale && k >= 1 ? "TRICK" : "TRICK") : i + 1}
            </div>
          );
        })}
        <div style={{ position: "absolute", right: 24, top: -14, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 24, color: "#FFFFFF", textShadow: "0 2px 6px #0006" }}>{finale ? "DOSTI BAND: POORA!" : n >= total - 1 ? "BAS AUR 1 GAANTH" : `DOSTI BAND ${n}/${total}`}</div>
      </div>
      {/* caption strip */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, bottom: 0, background: `linear-gradient(180deg, #3A0D2E, #1A0614)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, height: 10, display: "flex" }}>{PARTY.map((c, i) => <div key={i} style={{ flex: 1, backgroundColor: PARTY[(i + Math.floor(frame / 10)) % PARTY.length] }} />)}</div>
    </AbsoluteFill>
  );
};

const WordSlam: React.FC<{ text: string; from: number; size: number }> = ({ text, from, size }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  const cols = [PINK, PURP, BLUE, ORANGE, MINT, RED];
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 22px", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1.04, textTransform: "uppercase", padding: "0 30px" }}>
      {text.split(" ").map((w, i) => {
        const a = from + i * 6;
        if (frame < a) return <span key={i} style={{ opacity: 0 }}>{w}</span>;
        const k = interpolate(frame, [a, a + 6], [0, 1], { ...clamp, easing: ease });
        return <span key={i} style={{ display: "inline-block", color: cols[i % cols.length], transform: `scale(${2.2 - 1.2 * k}) rotate(${(1 - k) * (i % 2 ? 8 : -8) + (i % 2 ? 2 : -2)}deg)`, textShadow: "4px 4px 0 #FFFFFF" }}>{w}</span>;
      })}
    </div>
  );
};

const Hook: React.FC<SceneProps> = (props) => {
  const { frame, sb, src, cue, logo } = useSb(props);
  const yaadAt = cue("ye", 14, 50);
  const promAt = cue(sb.endCue ?? "trick", yaadAt + 6, yaadAt + 40);
  const photoAt = cue(sb.cue, promAt + 6, promAt + 40);
  const chips = sb.chips ?? [];
  const ats = seq(chips, cue, photoAt + 10, 30);
  return (
    <Book sb={sb} punches={[yaadAt, promAt, photoAt, ...ats]} logoSrc={src(logo?.asset)}
      photo={frame >= photoAt ? <Polaroid photos={sb.photos ?? []} ats={[photoAt]} src={src} /> : (
        <div style={{ position: "absolute", left: PX + 40, right: 1080 - PX - PW + 40, top: PHOTO_T + 60, height: PHOTO_H - 60, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <WordSlam text={sb.line ?? ""} from={10} size={118} />
        </div>
      )}>
      <Doodle kind="star" x={80} y={PHOTO_T - 40} at={8} color={PURP} />
      <Doodle kind="heart" x={900} y={PHOTO_T + PHOTO_H - 60} at={20} color={RED} size={100} />
      <Sticker text="Ye line yaad hai?" at={yaadAt} x={90} y={BODY + 40} bg={YEL} size={62} tilt={-3} />
      <Sticker text="Founder? *trick end mein*" at={promAt} x={110} y={BODY + 170} bg="#FFFFFF" size={50} tilt={2} />
      {chips.map((c, i) => <Sticker key={i} text={c.text} at={ats[i]} x={140} y={BODY + 300 + i * 120} bg={[PINK, MINT, PURP][i % 3]} fg="#FFFFFF" size={52} tilt={-2} />)}
      <Doodle kind="swirl" x={820} y={BODY + 300} at={photoAt + 6} color={BLUE} size={110} />
    </Book>
  );
};

const QA: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, sb, src, cue } = useSb(props);
  const photos = sb.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const rows = sb.rows ?? [];
  const ats = seq(rows, cue, 16, 30);
  return (
    <Book sb={sb} punches={[...ats, ...pAts.slice(1)]} logoSrc={src(props.scene.logo?.asset)} photo={<Polaroid photos={photos} ats={pAts} src={src} />}>
      <div style={{ position: "absolute", left: PX + 60, right: 1080 - PX - PW + 40, top: BODY + 40, display: "flex", flexDirection: "column", gap: 26 }}>
        {rows.map((r, i) => (
          <div key={i} style={{ display: "flex", alignItems: "baseline", gap: 18, opacity: frame >= ats[i] - 4 ? 1 : 0.25, transform: `scale(${frame >= ats[i] ? 1 + 0.06 * Math.max(0, 1 - (frame - ats[i]) / 10) : 1})`, transformOrigin: "left" }}>
            <span style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 44, color: INK, textTransform: "uppercase", whiteSpace: "nowrap" }}>{r.q}:</span>
            <span style={{ flex: 1, borderBottom: `4px dotted ${INK}55` }}>{frame >= ats[i] && <Write text={r.a} at={ats[i]} size={74} color={[BLUE, RED, PURP, MINT][i % 4]} />}</span>
          </div>
        ))}
      </div>
      {ats.map((a, i) => <Doodle key={i} kind={i % 2 ? "heart" : "star"} x={930} y={BODY + 20 + i * 110} at={a + 10} size={70} color={BEADS[i]} />)}
    </Book>
  );
};

const Stats: React.FC<SceneProps> = (props) => {
  const { frame, theme, sb, src, cue } = useSb(props);
  const photos = sb.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const st = sb.stat ?? { value: 0, label: "" };
  const at = cue(st.cue, 10, 40);
  const k = interpolate(frame, [at, at + 26], [0, 1], { ...clamp, easing: ease });
  const circ = interpolate(frame, [at + 26, at + 44], [0, 1], clamp);
  const chips = sb.chips ?? [];
  const cAts = seq(chips, cue, at + 30, 26);
  return (
    <Book sb={sb} punches={[at, at + 26, ...cAts, ...pAts.slice(1)]} logoSrc={src(props.scene.logo?.asset)} photo={<Polaroid photos={photos} ats={pAts} src={src} h={440} />}>
      <div style={{ position: "absolute", left: 0, right: 0, top: BODY - 40, textAlign: "center" }}>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 190, lineHeight: 1, color: RED, textShadow: `6px 6px 0 ${YEL}` }}>{Math.round(st.value * k)}<span style={{ fontSize: 96, color: PURP }}>{st.suffix}</span></div>
        <div style={{ marginTop: 6 }}><Write text={st.label} at={at + 10} size={70} color={BLUE} /></div>
      </div>
      <svg width={900} height={330} style={{ position: "absolute", left: 90, top: BODY - 70 }}>
        <ellipse cx={450} cy={150} rx={420} ry={140} fill="none" stroke={PINK} strokeWidth="9" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - circ} transform="rotate(-3 450 150)" />
      </svg>
      {chips.map((c, i) => <Sticker key={i} text={c.text} at={cAts[i]} x={110 + i * 330} y={BODY + 300} bg={[MINT, PURP, BLUE][i % 3]} fg="#FFFFFF" size={46} tilt={i % 2 ? 3 : -3} />)}
      <Burst at={at + 26} x={540} y={BODY + 60} n={30} />
    </Book>
  );
};

const List: React.FC<SceneProps> = (props) => {
  const { frame, theme, sb, src, cue } = useSb(props);
  const photos = sb.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const items = sb.items ?? [];
  const ats = seq(items, cue, 20, 30);
  const tAt = cue(sb.cue, 4, 10);
  return (
    <Book sb={sb} punches={[tAt, ...ats, ...pAts.slice(1)]} logoSrc={src(props.scene.logo?.asset)} photo={<Polaroid photos={photos} ats={pAts} src={src} h={440} />}>
      <div style={{ position: "absolute", left: PX + 50, right: 1080 - PX - PW + 30, top: BODY - 60, textAlign: "center" }}>{frame >= tAt && <Write text={sb.title ?? ""} at={tAt} size={68} color={RED} dur={22} />}</div>
      <div style={{ position: "absolute", left: PX + 80, top: BODY + 50, display: "flex", flexDirection: "column", gap: 22 }}>
        {items.map((it, i) => {
          const on = frame >= ats[i];
          const tick = interpolate(frame, [ats[i], ats[i] + 8], [0, 1], clamp);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 22, opacity: on ? 1 : 0.3 }}>
              <svg width={70} height={70} viewBox="0 0 70 70">
                <rect x="5" y="5" width="60" height="60" rx="10" fill="#FFFFFF" stroke={INK} strokeWidth="5" />
                <path d="M16 36 L30 50 L56 18" fill="none" stroke={BEADS[i % BEADS.length]} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - tick} />
              </svg>
              <span style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 52, color: INK, textTransform: "uppercase" }}><EmphasisText text={it.text} emphasisColor={BEADS[i % BEADS.length]} /></span>
            </div>
          );
        })}
      </div>
    </Book>
  );
};

const Poll: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, sb, src, cue, dur } = useSb(props);
  const opts = sb.options ?? [];
  const ats = seq(opts, cue, 30, 40);
  const cAt = cue(sb.endCue, (ats[ats.length - 1] ?? 30) + 10, dur - 50);
  return (
    <Book sb={sb} punches={[...ats, cAt]} logoSrc={src(props.scene.logo?.asset)} photo={<Polaroid photos={sb.photos ?? []} ats={[0]} src={src} h={420} />}>
      <div style={{ position: "absolute", left: PX + 40, right: 1080 - PX - PW + 40, top: BODY - 120, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 74, color: PURP, textTransform: "uppercase", lineHeight: 1, transform: `scale(${pop(frame, 4, fps, 10)})` }}><EmphasisText text={sb.question ?? ""} emphasisColor={RED} /></div>
      <div style={{ position: "absolute", left: PX + 50, right: 1080 - PX - PW + 50, top: BODY + 10, display: "flex", gap: 26 }}>
        {opts.map((o, i) => {
          const on = frame >= ats[i];
          const c = i ? PINK : BLUE;
          return (
            <div key={i} style={{ flex: 1, height: 360, borderRadius: 30, backgroundColor: c, border: "6px solid #FFFFFF", boxShadow: "0 14px 28px #0004", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: 20, opacity: on ? 1 : 0, transform: `rotate(${i ? 3 : -3}deg) scale(${on ? pop(frame, ats[i], fps, 10) : 0.5})` }}>
              <div style={{ width: 110, height: 110, borderRadius: 55, backgroundColor: "#FFFFFF", color: c, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 70, display: "flex", alignItems: "center", justifyContent: "center" }}>{"AB"[i]}</div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 46, color: "#FFFFFF", textTransform: "uppercase", textAlign: "center", lineHeight: 1.05 }}><EmphasisText text={o.text} emphasisColor={YEL} /></div>
            </div>
          );
        })}
      </div>
      <Sticker text="Comment: *A ya B?*" at={cAt} x={250} y={BODY + 400} bg={YEL} size={58} tilt={-3} />
    </Book>
  );
};

const Heart: React.FC<SceneProps> = (props) => {
  const { frame, theme, sb, src, cue, dur } = useSb(props);
  const photos = sb.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const qAt = cue(sb.quoteCue, 10, 40);
  const stampAt = cue(sb.stampCue, qAt + 10, dur - 60);
  return (
    <Book sb={sb} punches={[qAt, stampAt, ...pAts.slice(1)]} logoSrc={src(props.scene.logo?.asset)} photo={<Polaroid photos={photos} ats={pAts} src={src} />}>
      <div style={{ position: "absolute", left: PX + 60, right: 1080 - PX - PW + 60, top: BODY + 60, textAlign: "center" }}>{sb.quote && frame >= qAt && <Write text={`"${sb.quote}"`} at={qAt} size={116} color={INK} dur={28} />}</div>
      {sb.stamp && frame >= stampAt && (
        <div style={{ position: "absolute", left: 0, right: 0, top: BODY + 300, display: "flex", justifyContent: "center" }}>
          <div style={{ padding: "12px 34px", borderRadius: 50, backgroundColor: RED, border: "6px solid #FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 64, color: "#FFFFFF", boxShadow: "0 12px 24px #0004", transform: `rotate(-5deg) scale(${interpolate(frame - stampAt, [0, 6], [2, 1], clamp)})` }}>{sb.stamp}</div>
        </div>
      )}
      <Doodle kind="heart" x={110} y={BODY + 250} at={stampAt + 4} color={PINK} size={110} rot={-10} />
      <Doodle kind="heart" x={850} y={BODY + 250} at={stampAt + 8} color={RED} size={110} rot={10} />
      <Burst at={stampAt} x={540} y={BODY + 300} n={26} />
    </Book>
  );
};

const Lesson: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, sb, src, cue, dur } = useSb(props);
  const pts = sb.points ?? [];
  const ats = seq(pts, cue, 24, 34);
  const assetAt = cue(sb.assetCue, (ats[ats.length - 1] ?? 30) + 8, dur - 50);
  return (
    <Book sb={sb} finale punches={[...ats, assetAt]} logoSrc={src(props.scene.logo?.asset)}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 230, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 96, color: RED, transform: `scale(${pop(frame, 12, fps, 10)})`, textShadow: `5px 5px 0 ${YEL}` }}>FOUNDER TRICK</div>
      <div style={{ position: "absolute", left: PX + 60, right: 1080 - PX - PW + 50, top: 400, display: "flex", flexDirection: "column", gap: 40 }}>
        {pts.map((p, i) => frame >= ats[i] && (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 22, transform: `translateX(${(1 - pop(frame, ats[i], fps, 10)) * -900}px)` }}>
            <div style={{ width: 90, height: 90, borderRadius: 45, backgroundColor: BEADS[i], border: "5px solid #FFFFFF", color: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 50, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{i + 1}</div>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 72, color: INK, textTransform: "uppercase", lineHeight: 1.02 }}><EmphasisText text={p.text} emphasisColor={BEADS[i]} /></div>
          </div>
        ))}
      </div>
      {frame >= assetAt && (
        <div style={{ position: "absolute", left: PX + 60, right: 1080 - PX - PW + 60, top: 720, padding: "40px 30px", borderRadius: 30, background: `linear-gradient(135deg, ${PURP}, ${PINK})`, border: "6px solid #FFFFFF", boxShadow: "0 16px 30px #0004", transform: `rotate(-1.5deg) scale(${pop(frame, assetAt, fps, 9)})`, textAlign: "center" }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: YEL, letterSpacing: 3 }}>BRAND ASSET: {sb.assetType?.toUpperCase()}</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 110, color: "#FFFFFF", textTransform: "uppercase", lineHeight: 1.05 }}>{sb.assetName}</div>
          {/* five generic dots on a staff: a sound mark, not the real melody */}
          <svg width={760} height={150} viewBox="0 0 600 120" style={{ marginTop: 16 }}>
            {[20, 40, 60, 80, 100].map((y) => <line key={y} x1="10" x2="590" y1={y} y2={y} stroke="#FFFFFF88" strokeWidth="3" />)}
            {[0, 1, 2, 3, 4].map((i) => {
              const a = assetAt + 8 + i * 5;
              const s = frame >= a ? pop(frame, a, fps, 9) : 0;
              return <circle key={i} cx={90 + i * 105} cy={60} r={18 * s} fill={BEADS[i]} stroke="#FFFFFF" strokeWidth="4" />;
            })}
          </svg>
        </div>
      )}
      <Doodle kind="star" x={110} y={1250} at={assetAt + 10} color={PURP} size={120} />
      <Doodle kind="swirl" x={480} y={1250} at={assetAt + 12} color={BLUE} size={120} />
      <Doodle kind="heart" x={850} y={1250} at={assetAt + 14} color={RED} size={120} />
      <Burst at={assetAt} x={540} y={1000} n={40} />
    </Book>
  );
};

export const SlamScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.sb?.mode ?? "hook";
  const M = { hook: Hook, qa: QA, stats: Stats, list: List, poll: Poll, tag: Poll, heart: Heart, lesson: Lesson }[mode];
  return <M {...props} />;
};
