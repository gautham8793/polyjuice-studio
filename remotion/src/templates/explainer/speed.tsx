// "sp" scenes: the reel is a phone speed-test app, "AEM SPEED TEST". Each scene is one test: a phone status bar
// (signal bars, 4G, battery), a photo panel (whole photos via FullImg, slide swaps), a big speedometer gauge whose
// needle swings to the scene's reading, chips, and a "TRICK.MP4" download bar at the bottom that fills across the
// whole reel (the countdown; "BAS AUR n%", DOWNLOAD COMPLETE on the lesson). Data packets stream from a tower to a
// phone in the background. Retention: buffering-spinner entry, signal-glitch exit, word-slam hook, "NEXT TEST" teaser
// in the last 50 frames, confetti, camera punches. Modes:
//   hook     word-slam line on the panel, swaps to a photo, gauge sweeps to FREE, chips + logo
//   photos   title + photos + chips (+ gauge)
//   counter  a big count-up (crore customers) with a day clock
//   price    the gauge needle falls from an old price to a new one, struck-through old value
//   poll     A/B network buttons + comment prompt
//   heart    photo + quote + stamp
//   lesson   points + brand asset; download completes
// No emojis, no sound effects.
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { FullImg } from "../../components/FullImg";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { SpStep, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const JIO = "#0A2885";
const BG = "#050B24";
const RED = "#E30513";
const MINT = "#32CEAD";
const YEL = "#FFD400";
const PINK = "#FF2E88";
const PURP = "#7C4DFF";
const SKY = "#2E9BFF";
const PARTY = [SKY, YEL, PINK, MINT, PURP, "#FFFFFF"];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

const useSp = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const sp = props.scene.sp as SpStep;
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const words = props.words as Word[] | undefined;
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  return { frame, fps, dur: durationInFrames, theme, sp, src, cue, logo: props.scene.logo };
};

const seq = (items: { cue?: string }[] | undefined, cue: (c: string | undefined, a: number, f: number) => number, first = 6, gap = 30) => {
  const ats: number[] = [];
  (items ?? []).forEach((it, i) => ats.push(Math.max(i ? ats[i - 1] + 4 : first, cue(it.cue, i ? ats[i - 1] : 0, i ? ats[i - 1] + gap : first + 4))));
  return ats;
};

const Burst: React.FC<{ at?: number; x?: number; y?: number; n?: number }> = ({ at = 0, x = 540, y = 500, n = 40 }) => {
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < 0 || f > 28) return null;
  const k = interpolate(f, [0, 28], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 8 }}>
      {Array.from({ length: n }, (_, i) => {
        const ang = random(`pa${i}${at}`) * Math.PI * 2;
        const v = 350 + random(`pv${i}${at}`) * 650;
        return <div key={i} style={{ position: "absolute", left: x + Math.cos(ang) * v * k, top: y + Math.sin(ang) * v * k + 800 * k * k, width: 24, height: 12, borderRadius: 3, backgroundColor: PARTY[i % PARTY.length], opacity: 1 - k * 0.7, transform: `rotate(${f * (12 + i) + i * 30}deg)` }} />;
      })}
    </div>
  );
};

const Chip: React.FC<{ text: string; at: number; x: number; y: number; bg?: string; fg?: string; size?: number; tilt?: number }> = ({ text, at, x, y, bg = "#FFFFFF", fg = BG, size = 44, tilt = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, padding: "12px 26px", borderRadius: 18, backgroundColor: bg, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, color: fg, textTransform: "uppercase", whiteSpace: "nowrap", boxShadow: "0 12px 26px #00000088", transform: `rotate(${tilt}deg) scale(${pop(frame, at, fps, 10)})`, transformOrigin: "left" }}>
      <EmphasisText text={text} emphasisColor={fg === BG ? RED : YEL} />
    </div>
  );
};

const Title: React.FC<{ text: string; at: number; top?: number; size?: number }> = ({ text, at, top = 690, size = 74 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  let open = false;
  const words = text.split(" ").map((raw) => {
    const st = raw.startsWith("*");
    const en = raw.replace(/[?!.,:]+$/, "").endsWith("*");
    const em = open || st;
    if (st) open = true;
    if (en) open = false;
    return { w: raw.replace(/\*/g, ""), em };
  });
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1.02, color: "#FFFFFF", textTransform: "uppercase", textShadow: "0 6px 20px #00000088" }}>
      {words.map(({ w, em }, i) => {
        const q = frame >= at + i * 3 ? pop(frame, at + i * 3, fps, 12) : 0;
        return <span key={i} style={{ display: "inline-block", marginRight: 20, color: em ? YEL : "#FFFFFF", opacity: Math.min(1, q * 2), transform: `translateY(${(1 - q) * 40}px)` }}>{w}</span>;
      })}
    </div>
  );
};

const WordSlam: React.FC<{ text: string; from: number; gap?: number; size: number }> = ({ text, from, gap = 6, size }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 24px", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1.02, textTransform: "uppercase", color: "#FFFFFF", padding: "0 30px" }}>
      {text.split(" ").map((w, i) => {
        const a = from + i * gap;
        if (frame < a) return <span key={i} style={{ opacity: 0 }}>{w}</span>;
        const k = interpolate(frame, [a, a + 6], [0, 1], { ...clamp, easing: ease });
        return <span key={i} style={{ display: "inline-block", color: i % 2 ? YEL : "#FFFFFF", transform: `scale(${2.4 - 1.4 * k}) rotate(${(1 - k) * (i % 2 ? 8 : -8)}deg)`, textShadow: `0 8px 0 ${RED}` }}>{w}</span>;
      })}
    </div>
  );
};

// photo panel content: whole photos, slide swap with a scan line
const Photos: React.FC<{ photos: { asset: string; label?: string }[]; ats: number[]; src: (a?: string | null) => string | undefined }> = ({ photos, ats, src }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  if (!photos.length) return null;
  const idx = Math.max(0, ats.filter((a) => frame >= a).length - 1);
  const a = ats[idx] ?? 0;
  const p = photos[idx];
  const k = idx > 0 ? interpolate(frame - a, [0, 10], [0, 1], { ...clamp, easing: ease }) : 1;
  const prev = idx > 0 && k < 1 ? photos[idx - 1] : undefined;
  return (
    <>
      {prev && <div style={{ position: "absolute", inset: 0, transform: `translateY(${-k * 100}%)` }}><FullImg src={src(prev.asset)!} from={ats[idx - 1] ?? 0} /></div>}
      <div key={idx} style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - k) * 100}%)` }}>
        <FullImg src={src(p.asset)!} from={a} />
        {p.label && <div style={{ position: "absolute", left: 18, bottom: 18, padding: "6px 16px", borderRadius: 8, backgroundColor: YEL, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: BG, textTransform: "uppercase", transform: `scale(${interpolate(frame, [a + 8, a + 16], [0, 1], clamp)})`, transformOrigin: "left" }}>{p.label}</div>}
      </div>
      {prev && <div style={{ position: "absolute", left: 0, right: 0, top: `${(1 - k) * 100}%`, height: 10, marginTop: -5, backgroundColor: SKY, boxShadow: `0 0 26px ${SKY}` }} />}
    </>
  );
};

// semicircle speedometer
const Gauge: React.FC<{ value: number; max: number; at: number; from?: number; label: string; reading: string; cx?: number; cy?: number; r?: number }> = ({ value, max, at, from = 0, label, reading, cx = 540, cy = 1210, r = 250 }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  const k = interpolate(frame, [at, at + 26], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 4) });
  const wob = frame > at + 26 ? Math.sin(frame / 3) * 0.6 : 0;
  const v = from + (value - from) * k;
  const ang = -180 + (Math.max(0, Math.min(max, v)) / max) * 180 + wob;
  const arc = (a0: number, a1: number, rr: number) => {
    const p0 = [cx + rr * Math.cos((a0 * Math.PI) / 180), cy + rr * Math.sin((a0 * Math.PI) / 180)];
    const p1 = [cx + rr * Math.cos((a1 * Math.PI) / 180), cy + rr * Math.sin((a1 * Math.PI) / 180)];
    return `M${p0[0]} ${p0[1]} A${rr} ${rr} 0 0 1 ${p1[0]} ${p1[1]}`;
  };
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <linearGradient id="gg" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={MINT} />
            <stop offset="0.5" stopColor={SKY} />
            <stop offset="1" stopColor={PINK} />
          </linearGradient>
        </defs>
        <path d={arc(-180, 0, r)} fill="none" stroke="#FFFFFF1A" strokeWidth="40" strokeLinecap="round" />
        <path d={arc(-180, Math.min(-0.1, ang), r)} fill="none" stroke="url(#gg)" strokeWidth="40" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 14px ${SKY})` }} />
        {Array.from({ length: 11 }, (_, i) => {
          const a = ((-180 + i * 18) * Math.PI) / 180;
          return <line key={i} x1={cx + (r - 40) * Math.cos(a)} y1={cy + (r - 40) * Math.sin(a)} x2={cx + (r - 62) * Math.cos(a)} y2={cy + (r - 62) * Math.sin(a)} stroke="#FFFFFF88" strokeWidth="5" strokeLinecap="round" />;
        })}
        <g transform={`rotate(${ang} ${cx} ${cy})`}>
          <path d={`M${cx} ${cy - 12} L${cx + r - 70} ${cy} L${cx} ${cy + 12} Z`} fill="#FFFFFF" />
        </g>
        <circle cx={cx} cy={cy} r={26} fill={RED} stroke="#FFFFFF" strokeWidth="6" />
      </svg>
      <div style={{ position: "absolute", left: cx - 300, width: 600, top: cy - r - 76, textAlign: "center", fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: "#FFFFFFAA", textTransform: "uppercase" }}>{label}</div>
      <div style={{ position: "absolute", left: cx - 300, width: 600, top: cy + 40, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 84, lineHeight: 1, color: "#FFFFFF", textShadow: `0 0 24px ${SKY}` }}>{reading}</div>
    </>
  );
};

// the app frame
const App: React.FC<{ sp: SpStep; panel: React.ReactNode; children?: React.ReactNode; punches?: number[]; finale?: boolean; logoSrc?: string }> = ({ sp, panel, children, punches = [], finale, logoSrc }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const theme = useTheme();
  const acc = sp.accent ?? SKY;
  const punch = Math.max(0, ...punches.map((p) => (frame >= p && frame < p + 10 ? 1 - (frame - p) / 10 : 0)));
  const nextAt = durationInFrames - 50;
  const p0 = sp.d0 ?? 0;
  const p1 = sp.d1 ?? p0;
  const dl = finale ? Math.min(100, p0 + (100 - p0) * interpolate(frame, [10, 60], [0, 1], clamp)) : p0 + (p1 - p0) * (frame / durationInFrames);
  const buf = interpolate(frame, [0, 12], [1, 0], clamp);
  const glitch = frame >= durationInFrames - 8 ? (frame - (durationInFrames - 8)) / 8 : 0;
  const bars = 1 + Math.floor((frame / 6) % 4);
  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 62%, ${JIO}, ${BG} 62%)` }} />
      {/* signal rings + packets */}
      {Array.from({ length: 4 }, (_, i) => {
        const t = ((frame + i * 25) % 100) / 100;
        return <div key={i} style={{ position: "absolute", left: 540 - 200 - t * 600, top: 1210 - 200 - t * 600, width: 400 + t * 1200, height: 400 + t * 1200, borderRadius: "50%", border: `3px solid ${acc}`, opacity: (1 - t) * 0.35 }} />;
      })}
      {Array.from({ length: 16 }, (_, i) => {
        const t = ((frame * 0.012 + i / 16) % 1);
        const x = 60 + t * 960;
        const y = 1700 - Math.sin(t * Math.PI) * 300 - (i % 4) * 30;
        return <div key={i} style={{ position: "absolute", left: x, top: y - 900, width: 14, height: 14, borderRadius: 4, backgroundColor: PARTY[i % PARTY.length], opacity: 0.55 }} />;
      })}
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + punch * 0.04})`, transformOrigin: "540px 700px", filter: buf > 0 ? `blur(${buf * 14}px)` : undefined }}>
        {/* status bar */}
        <div style={{ position: "absolute", left: 40, right: 40, top: 26, height: 60, display: "flex", alignItems: "center", gap: 18, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: "#FFFFFF" }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 5, height: 34 }}>
            {[0, 1, 2, 3].map((i) => <div key={i} style={{ width: 9, height: 10 + i * 8, borderRadius: 2, backgroundColor: i < bars ? "#FFFFFF" : "#FFFFFF44" }} />)}
          </div>
          <div style={{ padding: "2px 10px", borderRadius: 6, backgroundColor: RED, fontSize: 24 }}>4G</div>
          <div style={{ padding: "4px 14px", borderRadius: 10, backgroundColor: "#FFFFFF", color: JIO }}>AEM SPEED TEST</div>
          <div style={{ flex: 1 }} />
          <div style={{ fontSize: 28 }}>TEST {sp.n ?? 1}/{sp.total ?? 7}</div>
          <div style={{ width: 54, height: 26, borderRadius: 6, border: "3px solid #FFFFFF", padding: 2 }}><div style={{ width: `${30 + (sp.n ?? 1) * 10}%`, height: "100%", backgroundColor: MINT, borderRadius: 2 }} /></div>
        </div>
        {/* photo panel */}
        <div style={{ position: "absolute", left: 40, top: 110, width: 1000, height: 540, borderRadius: 30, overflow: "hidden", border: `6px solid ${acc}`, boxShadow: `0 0 40px ${acc}66, 0 20px 40px #00000088`, backgroundColor: "#000" }}>
          {panel}
          {logoSrc && <div style={{ position: "absolute", right: 16, top: 16, width: 84, height: 84, borderRadius: 42, backgroundColor: "#FFFFFF", padding: 6 }}><Img src={logoSrc} style={{ width: "100%", height: "100%" }} /></div>}
          {sp.next && frame >= nextAt && (
            <div style={{ position: "absolute", right: 16, bottom: 16, padding: "10px 20px", borderRadius: 14, backgroundColor: RED, border: "4px solid #FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 34, color: "#FFFFFF", textTransform: "uppercase", transform: `rotate(-3deg) scale(${pop(frame, nextAt, fps, 9)})` }}>
              <span style={{ color: YEL }}>NEXT TEST:</span> <EmphasisText text={sp.next} emphasisColor={YEL} />
            </div>
          )}
        </div>
        {children}
        {/* download bar */}
        <div style={{ position: "absolute", left: 40, right: 40, top: 1440, height: 96, borderRadius: 24, backgroundColor: "#FFFFFF14", border: "3px solid #FFFFFF33", padding: "12px 22px", display: "flex", flexDirection: "column", justifyContent: "center", gap: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 28, color: "#FFFFFF" }}>
            <span>{finale && dl >= 100 ? "DOWNLOAD COMPLETE: FOUNDER TRICK" : "DOWNLOADING: FOUNDER TRICK"}</span>
            <span style={{ color: dl >= 85 && dl < 100 ? YEL : "#FFFFFF" }}>{dl >= 85 && dl < 100 ? `BAS AUR ${Math.ceil(100 - dl)}%` : `${Math.floor(dl)}%`}</span>
          </div>
          <div style={{ height: 18, borderRadius: 9, backgroundColor: "#FFFFFF22", overflow: "hidden" }}>
            <div style={{ width: `${dl}%`, height: "100%", borderRadius: 9, background: `linear-gradient(90deg, ${MINT}, ${SKY}, ${PINK})`, backgroundSize: "200% 100%", backgroundPosition: `${frame * 3}px 0` }} />
          </div>
        </div>
      </div>
      {/* buffering spinner entry */}
      {buf > 0 && (
        <div style={{ position: "absolute", left: 440, top: 520, width: 200, height: 200, borderRadius: 100, border: "16px solid #FFFFFF33", borderTopColor: "#FFFFFF", transform: `rotate(${frame * 40}deg)`, opacity: buf }} />
      )}
      {/* signal-glitch exit */}
      {glitch > 0 && (
        <div style={{ position: "absolute", inset: 0, zIndex: 9 }}>
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} style={{ position: "absolute", left: (random(`g${i}${frame}`) - 0.5) * 300 * glitch, right: 0, top: i * 130, height: 60 + random(`h${i}`) * 70, backgroundColor: [SKY, PINK, MINT, "#FFFFFF"][i % 4], opacity: glitch * 0.85, mixBlendMode: "screen" }} />
          ))}
          <div style={{ position: "absolute", inset: 0, backgroundColor: BG, opacity: glitch * 0.6 }} />
        </div>
      )}
      <Burst />
      {/* caption strip */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, bottom: 0, background: `linear-gradient(180deg, #0B1336, #03061A)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, height: 12, display: "flex" }}>
        {PARTY.map((c, i) => <div key={i} style={{ flex: 1, backgroundColor: PARTY[(i + Math.floor(frame / 10)) % PARTY.length] }} />)}
      </div>
    </AbsoluteFill>
  );
};

const Hook: React.FC<SceneProps> = (props) => {
  const { frame, sp, src, cue, dur, logo } = useSp(props);
  const yaadAt = cue("ye", 14, 50);
  const photoAt = cue(sp.cue, yaadAt + 10, yaadAt + 60);
  const promAt = cue(sp.endCue ?? "trick", yaadAt + 6, dur - 40);
  const boomAt = cue(sp.cue2, photoAt + 10, dur - 50);
  const photos = sp.photos ?? [];
  return (
    <App sp={sp} punches={[yaadAt, promAt, photoAt, boomAt]} logoSrc={src(logo?.asset)} panel={
      <>
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 45%, ${SKY}, ${JIO} 55%, ${BG})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {Array.from({ length: 14 }, (_, i) => <div key={i} style={{ position: "absolute", left: "50%", top: "50%", width: 1400, height: 50, marginLeft: -700, marginTop: -25, background: "linear-gradient(90deg, transparent, #FFFFFF22, transparent)", transform: `rotate(${i * 13 + frame * 0.6}deg)` }} />)}
          <WordSlam text={sp.line ?? ""} from={4} size={118} />
        </div>
        {frame >= photoAt && <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - interpolate(frame - photoAt, [0, 10], [0, 1], { ...clamp, easing: ease })) * 100}%)` }}><Photos photos={photos} ats={[photoAt]} src={src} /></div>}
      </>
    }>
      <Chip text="Ye naam yaad hai?" at={yaadAt} x={40} y={680} bg={YEL} size={52} tilt={-2} />
      <Chip text="Founder? *trick end mein*" at={promAt} x={40} y={790} bg="#FFFFFF" size={44} tilt={1.5} />
      <Gauge value={100} max={100} at={boomAt} label="Internet ka daam" reading={frame >= boomAt + 20 ? "FREE!" : "..."} cy={1250} r={230} />
      {(sp.chips ?? []).map((c, i) => <Chip key={i} text={c.text} at={cue(c.cue, yaadAt, photoAt + 10 + i * 20)} x={600} y={870 + i * 90} bg={i ? "#FFFFFF" : MINT} size={44} tilt={i ? 1 : -2} />)}
      <Burst at={boomAt + 20} x={540} y={1150} n={30} />
    </App>
  );
};

const PhotosMode: React.FC<SceneProps> = (props) => {
  const { sp, src, cue } = useSp(props);
  const photos = sp.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(sp.cue, 2, 8);
  const chips = sp.chips ?? [];
  const ats = seq(chips, cue, tAt + 18, 28);
  const g = sp.gauge;
  return (
    <App sp={sp} punches={[tAt, ...ats, ...pAts.slice(1)]} logoSrc={src(props.scene.logo?.asset)} panel={<Photos photos={photos} ats={pAts} src={src} />}>
      <Title text={sp.title ?? ""} at={tAt} />
      {chips.map((c, i) => <Chip key={i} text={c.text} at={ats[i]} x={g ? 40 + (i % 2) * 60 : 60 + (i % 2) * 260} y={g ? 800 + i * 96 : 840 + i * 170} bg={[YEL, "#FFFFFF", MINT][i % 3]} size={g ? 46 : 76} tilt={i % 2 ? 2 : -2} />)}
      {g && <Gauge value={g.value} max={g.max} at={cue(g.cue, tAt, tAt + 20)} label={g.label} reading={g.reading} cy={1260} r={210} />}
    </App>
  );
};

const Counter: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, sp, src, cue, dur } = useSp(props);
  const photos = sp.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(sp.cue, 2, 8);
  const marks = sp.marks ?? [];
  const ats = seq(marks, cue, tAt + 20, 50);
  const cur = Math.max(-1, ats.filter((a) => frame >= a).length - 1);
  const prevV = cur > 0 ? marks[cur - 1].value : 0;
  const curV = cur >= 0 ? marks[cur].value : 0;
  const k = cur >= 0 ? interpolate(frame, [ats[cur], ats[cur] + 24], [0, 1], { ...clamp, easing: ease }) : 0;
  const v = prevV + (curV - prevV) * k;
  const day = cur >= 0 ? Math.round((cur > 0 ? marks[cur - 1].day : 0) + ((marks[cur].day) - (cur > 0 ? marks[cur - 1].day : 0)) * k) : 0;
  return (
    <App sp={sp} punches={[tAt, ...ats]} logoSrc={src(props.scene.logo?.asset)} panel={<Photos photos={photos} ats={pAts} src={src} />}>
      <Title text={sp.title ?? ""} at={tAt} />
      <div style={{ position: "absolute", left: 40, right: 40, top: 860, height: 520, borderRadius: 36, background: `linear-gradient(160deg, ${JIO}, #0E1A4A)`, border: `4px solid ${SKY}`, boxShadow: `0 0 50px ${SKY}55`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 }}>
        <div style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 30, letterSpacing: 5, color: "#FFFFFFAA" }}>CUSTOMERS</div>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 200, lineHeight: 1, color: "#FFFFFF", textShadow: `0 0 40px ${SKY}` }}>{v.toFixed(v < 10 && v % 1 ? 1 : 0)}<span style={{ fontSize: 80, color: YEL }}> CR</span></div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 10 }}>
          <div style={{ padding: "8px 22px", borderRadius: 30, backgroundColor: RED, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: "#FFFFFF" }}>DIN {day}</div>
          {cur >= 0 && <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 36, color: MINT, transform: `scale(${pop(frame, ats[cur] + 20, fps, 9)})` }}>{marks[cur].label}</div>}
        </div>
      </div>
      {ats.map((a, i) => <Burst key={i} at={a + 22} x={540} y={1050} n={22} />)}
    </App>
  );
};

const Price: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, sp, src, cue, dur } = useSp(props);
  const photos = sp.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(sp.cue, 2, 8);
  const oldAt = cue(sp.oldCue, tAt + 6, tAt + 30);
  const newAt = cue(sp.newCue, oldAt + 10, oldAt + 60);
  const g = sp.gauge ?? { value: 0, max: 300, label: "Rs per GB", reading: "" };
  const fallK = interpolate(frame, [newAt, newAt + 30], [0, 1], { ...clamp, easing: ease });
  const shown = frame < newAt ? (sp.oldValue ?? 269) * interpolate(frame, [oldAt, oldAt + 26], [0, 1], { ...clamp, easing: ease }) : (sp.oldValue ?? 269) + ((sp.newValue ?? 12) - (sp.oldValue ?? 269)) * fallK;
  return (
    <App sp={sp} punches={[tAt, oldAt, newAt]} logoSrc={src(props.scene.logo?.asset)} panel={<Photos photos={photos} ats={pAts} src={src} />}>
      <Title text={sp.title ?? ""} at={tAt} />
      {frame >= oldAt && (
        <div style={{ position: "absolute", left: 40, top: 800, padding: "10px 24px", borderRadius: 16, backgroundColor: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 46, color: BG, transform: `scale(${pop(frame, oldAt, fps, 10)}) rotate(-2deg)`, transformOrigin: "left" }}>
          {sp.oldLabel} <span style={{ position: "relative" }}>{sp.oldText}{frame >= newAt && <span style={{ position: "absolute", left: -6, right: -6, top: "48%", height: 8, backgroundColor: RED, transform: `scaleX(${interpolate(frame, [newAt, newAt + 8], [0, 1], clamp)}) rotate(-6deg)`, transformOrigin: "left" }} />}</span>
        </div>
      )}
      {frame >= newAt && (
        <div style={{ position: "absolute", right: 40, top: 800, padding: "10px 24px", borderRadius: 16, backgroundColor: MINT, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 46, color: BG, transform: `scale(${pop(frame, newAt + 20, fps, 10)}) rotate(2deg)`, transformOrigin: "right" }}>{sp.newLabel} {sp.newText}</div>
      )}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }} />
      <Gauge value={shown} max={g.max} at={-100} label={g.label} reading={`₹${shown < 20 ? shown.toFixed(0) : Math.round(shown)}`} cy={1290} r={230} />
      {frame >= newAt + 30 && frame < dur - 50 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 920, display: "flex", justifyContent: "center" }}>
          <div style={{ padding: "8px 26px", borderRadius: 14, backgroundColor: RED, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 50, color: "#FFFFFF", transform: `rotate(-4deg) scale(${pop(frame, newAt + 30, fps, 8)})` }}>{sp.stamp}</div>
        </div>
      )}
      <Burst at={newAt + 30} x={540} y={1100} n={30} />
    </App>
  );
};

const Poll: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, sp, src, cue, dur } = useSp(props);
  const photos = sp.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const opts = sp.options ?? [];
  const ats = seq(opts, cue, 30, 40);
  const cAt = cue(sp.endCue, (ats[ats.length - 1] ?? 30) + 10, dur - 50);
  return (
    <App sp={sp} punches={[...ats, cAt]} logoSrc={src(props.scene.logo?.asset)} panel={
      <>
        <Photos photos={photos} ats={pAts} src={src} />
        <div style={{ position: "absolute", inset: 0, backgroundColor: "#050B24AA", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 38, color: YEL, letterSpacing: 4 }}>NETWORK CHUNO</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 84, color: "#FFFFFF", textTransform: "uppercase", textAlign: "center", padding: "0 40px", lineHeight: 1.02, transform: `scale(${pop(frame, 4, fps, 10)})` }}><EmphasisText text={sp.question ?? ""} emphasisColor={YEL} /></div>
        </div>
      </>
    }>
      {opts.map((o, i) => {
        if (frame < ats[i]) return null;
        const c = i ? PINK : SKY;
        const bars = 1 + Math.floor(((frame + i * 7) / 5) % 4);
        return (
          <div key={i} style={{ position: "absolute", left: 40, top: 700 + i * 170, width: 1000, height: 140, borderRadius: 28, backgroundColor: c, boxShadow: `0 0 30px ${c}88`, display: "flex", alignItems: "center", gap: 26, padding: "0 30px", transform: `translateX(${(1 - pop(frame, ats[i], fps, 10)) * (i ? 700 : -700)}px)` }}>
            <div style={{ width: 90, height: 90, borderRadius: 45, backgroundColor: "#FFFFFF", color: c, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, display: "flex", alignItems: "center", justifyContent: "center" }}>{"AB"[i]}</div>
            <div style={{ flex: 1, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 44, color: "#FFFFFF", textTransform: "uppercase", lineHeight: 1.05 }}>{o.text}</div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 50 }}>{[0, 1, 2, 3].map((b) => <div key={b} style={{ width: 12, height: 14 + b * 12, borderRadius: 3, backgroundColor: b < bars ? "#FFFFFF" : "#FFFFFF55" }} />)}</div>
          </div>
        );
      })}
      <Chip text="Comment: *A ya B?*" at={cAt} x={190} y={1170} bg={YEL} size={84} tilt={-3} />
    </App>
  );
};

const Heart: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, sp, src, cue, dur } = useSp(props);
  const photos = sp.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(sp.cue, 2, 8);
  const qAt = cue(sp.quoteCue, tAt + 10, tAt + 50);
  const stampAt = cue(sp.stampCue, qAt + 10, dur - 60);
  return (
    <App sp={sp} punches={[tAt, qAt, stampAt, ...pAts.slice(1)]} logoSrc={src(props.scene.logo?.asset)} panel={<Photos photos={photos} ats={pAts} src={src} />}>
      <Title text={sp.title ?? ""} at={tAt} />
      {sp.quote && frame >= qAt && (
        <div style={{ position: "absolute", left: 40, right: 40, top: 840, padding: "44px 44px", borderRadius: 30, backgroundColor: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 72, lineHeight: 1.1, color: BG, textTransform: "uppercase", boxShadow: "0 24px 50px #00000088", transform: `rotate(-1.5deg) scale(${pop(frame, qAt, fps, 10)})` }}>
          <span style={{ color: RED, fontSize: 90, lineHeight: 0.5 }}>"</span><EmphasisText text={sp.quote} emphasisColor={RED} />
        </div>
      )}
      {sp.stamp && frame >= stampAt && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1230, display: "flex", justifyContent: "center" }}>
          <div style={{ padding: "14px 30px", border: `7px solid ${YEL}`, borderRadius: 16, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 60, color: YEL, backgroundColor: "#000000AA", transform: `rotate(-6deg) scale(${interpolate(frame - stampAt, [0, 6], [2.2, 1], clamp)})` }}>{sp.stamp}</div>
        </div>
      )}
    </App>
  );
};

const Lesson: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, sp, src, cue, dur } = useSp(props);
  const photos = sp.photos ?? [];
  const pts = sp.points ?? [];
  const ats = seq(pts, cue, 24, 34);
  const assetAt = cue(sp.assetCue, (ats[ats.length - 1] ?? 30) + 8, dur - 50);
  return (
    <App sp={sp} finale punches={[24, ...ats, assetAt]} logoSrc={src(props.scene.logo?.asset)} panel={
      <>
        <Photos photos={photos} ats={[0]} src={src} />
        {frame < 40 && (
          <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle, ${MINT}, ${JIO})`, display: "flex", alignItems: "center", justifyContent: "center", opacity: interpolate(frame, [28, 40], [1, 0], clamp) }}>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 116, color: "#FFFFFF", transform: `scale(${pop(frame, 4, fps, 10)})` }}>FOUNDER <span style={{ color: YEL }}>TRICK</span></div>
          </div>
        )}
      </>
    }>
      <div style={{ position: "absolute", left: 40, right: 40, top: 690, display: "flex", flexDirection: "column", gap: 20 }}>
        {pts.map((p, i) => frame >= ats[i] && (
          <div key={i} style={{ padding: "26px 30px", borderRadius: 24, backgroundColor: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 60, color: BG, textTransform: "uppercase", lineHeight: 1.05, boxShadow: "0 16px 30px #00000088", transform: `translateX(${(1 - pop(frame, ats[i], fps, 10)) * -700}px)` }}>
            <span style={{ color: RED }}>{i + 1}.</span> <EmphasisText text={p.text} emphasisColor={RED} />
          </div>
        ))}
      </div>
      {frame >= assetAt && (
        <div style={{ position: "absolute", left: 40, right: 40, top: 1180, padding: "22px 30px", borderRadius: 26, background: `linear-gradient(135deg, ${YEL}, #FFB800)`, fontFamily: theme.headlineFont, fontWeight: 900, color: BG, boxShadow: "0 16px 30px #00000088", transform: `scale(${pop(frame, assetAt, fps, 9)})` }}>
          <div style={{ fontSize: 30 }}>BRAND ASSET: {sp.assetType?.toUpperCase()}</div>
          <div style={{ fontSize: 74, textTransform: "uppercase", lineHeight: 1.05 }}>{sp.assetName}</div>
        </div>
      )}
      <Burst at={assetAt} x={540} y={1150} n={36} />
    </App>
  );
};

export const SpeedScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.sp?.mode ?? "hook";
  const M = { hook: Hook, photos: PhotosMode, counter: Counter, price: Price, poll: Poll, tag: Poll, heart: Heart, lesson: Lesson }[mode];
  return <M {...props} />;
};
