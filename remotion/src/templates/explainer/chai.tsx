// "tp" scenes: the reel is a morning newspaper at a chai tapri, "THE JAAGO TIMES". Each scene is one edition page:
// masthead with a ringing alarm clock and the edition time (6:01, 6:02 ... AM), a headline, a whole photo (FullImg),
// then a body block (highlights, stat boxes, opinion poll, quote column, editorial). Behind the paper the sun rises
// across the whole reel as the countdown ("SURAJ NIKAL RAHA HAI", full sun = founder trick), with a cutting-chai glass
// that fills beside it. Retention: newspaper spin-in entry, rising-steam exit wipe, word-slam hook, "AGLI KHABAR" note in
// the last 50 frames, camera punches, confetti. No emojis, no sound effects.
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { FullImg } from "../../components/FullImg";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { TpStep, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const PAPER = "#F7F0DE";
const INK = "#1B1A17";
const TBLUE = "#1C64B4";
const RED = "#D62828";
const ORANGE = "#FF8A00";
const YEL = "#FFC93C";
const MINT = "#32CEAD";
const CHAI = "#B9783F";
const PARTY = [RED, YEL, TBLUE, MINT, ORANGE];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const SERIF = "Georgia, 'Times New Roman', serif";

// paper geometry
const PX = 34;
const PW = 1012;
const PT = 120;
const PB = 1440;
const HEAD = 296;
const PHOTO = 444;
const PH = 520;
const BODY = 990;

const useTp = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const tp = props.scene.tp as TpStep;
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const words = props.words as Word[] | undefined;
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  return { frame, fps, dur: durationInFrames, theme, tp, src, cue, logo: props.scene.logo };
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
        const ang = random(`ca${i}${at}`) * Math.PI * 2;
        const v = 300 + random(`cv${i}${at}`) * 600;
        return <div key={i} style={{ position: "absolute", left: x + Math.cos(ang) * v * k, top: y + Math.sin(ang) * v * k + 700 * k * k, width: 22, height: 12, borderRadius: 3, backgroundColor: PARTY[i % PARTY.length], opacity: 1 - k * 0.7, transform: `rotate(${f * (12 + i) + i * 30}deg)` }} />;
      })}
    </div>
  );
};

// multi-word *emphasis* aware headline, words pop in
const Headline: React.FC<{ text: string; at: number; top?: number; size?: number; color?: string }> = ({ text, at, top = HEAD, size = 72, color = INK }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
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
    <div style={{ position: "absolute", left: PX + 30, right: 1080 - PX - PW + 30, top, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1.02, color, textTransform: "uppercase", textAlign: "center" }}>
      {words.map(({ w, em }, i) => {
        const q = frame >= at + i * 3 ? pop(frame, at + i * 3, fps, 12) : 0;
        return <span key={i} style={{ display: "inline-block", margin: "0 10px", color: em ? RED : color, opacity: Math.min(1, q * 2), transform: `translateY(${(1 - q) * 30}px)` }}>{w}</span>;
      })}
    </div>
  );
};

const Tag: React.FC<{ text: string; at: number; x: number; y: number; bg?: string; fg?: string; size?: number; tilt?: number }> = ({ text, at, x, y, bg = YEL, fg = INK, size = 46, tilt = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, padding: "12px 26px", borderRadius: 14, backgroundColor: bg, border: `4px solid ${INK}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, color: fg, textTransform: "uppercase", whiteSpace: "nowrap", boxShadow: `6px 6px 0 ${INK}`, transform: `rotate(${tilt}deg) scale(${pop(frame, at, fps, 10)})`, transformOrigin: "left" }}>
      <EmphasisText text={text} emphasisColor={bg === RED || bg === TBLUE ? YEL : RED} />
    </div>
  );
};

const Photos: React.FC<{ photos: { asset: string; label?: string }[]; ats: number[]; src: (a?: string | null) => string | undefined }> = ({ photos, ats, src }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  if (!photos.length) return null;
  const idx = Math.max(0, ats.filter((a) => frame >= a).length - 1);
  const a = ats[idx] ?? 0;
  const p = photos[idx];
  const k = idx > 0 ? interpolate(frame - a, [0, 12], [0, 1], { ...clamp, easing: ease }) : 1;
  return (
    <>
      {idx > 0 && k < 1 && <div style={{ position: "absolute", inset: 0 }}><FullImg src={src(photos[idx - 1].asset)!} from={ats[idx - 1] ?? 0} /></div>}
      <div key={idx} style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${(1 - k) * 100}% 0 0)` }}>
        <FullImg src={src(p.asset)!} from={a} />
        {p.label && <div style={{ position: "absolute", left: 14, bottom: 14, padding: "6px 14px", backgroundColor: PAPER, border: `3px solid ${INK}`, fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 26, color: INK, textTransform: "uppercase" }}>{p.label}</div>}
      </div>
      {idx > 0 && k < 1 && <div style={{ position: "absolute", top: 0, bottom: 0, left: `${k * 100}%`, width: 12, marginLeft: -6, backgroundColor: YEL }} />}
    </>
  );
};

const Clock: React.FC<{ x: number; y: number; ring: boolean }> = ({ x, y, ring }) => {
  const frame = useCurrentFrame();
  const sh = ring ? Math.sin(frame * 2.2) * 10 : 0;
  return (
    <svg width={100} height={100} viewBox="0 0 100 100" style={{ position: "absolute", left: x, top: y, transform: `rotate(${sh}deg)` }}>
      <circle cx="26" cy="20" r="13" fill={RED} stroke={INK} strokeWidth="4" />
      <circle cx="74" cy="20" r="13" fill={RED} stroke={INK} strokeWidth="4" />
      <circle cx="50" cy="56" r="36" fill="#FFFFFF" stroke={INK} strokeWidth="6" />
      <path d="M50 56 V34 M50 56 L64 64" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <path d="M26 88 L18 98 M74 88 L82 98" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      {ring && <path d="M6 44 Q0 56 6 68 M94 44 Q100 56 94 68" fill="none" stroke={RED} strokeWidth="5" strokeLinecap="round" />}
    </svg>
  );
};

// cutting chai glass that fills with the reel
const Glass: React.FC<{ x: number; y: number; fill: number }> = ({ x, y, fill }) => {
  const frame = useCurrentFrame();
  const h = 100;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 80, height: h + 40 }}>
      {fill > 0.2 && [0, 1, 2].map((i) => {
        const t = ((frame + i * 14) % 42) / 42;
        return <div key={i} style={{ position: "absolute", left: 18 + i * 16, top: 26 - t * 30, width: 10, height: 26, borderRadius: 6, backgroundColor: "#FFFFFF", opacity: (1 - t) * 0.7, transform: `translateX(${Math.sin(t * 6 + i) * 5}px)` }} />;
      })}
      <svg width={80} height={h} viewBox="0 0 80 100" style={{ position: "absolute", top: 40 }}>
        <defs><clipPath id="gl"><path d="M6 4 L74 4 L64 96 L16 96 Z" /></clipPath></defs>
        <rect x="0" y={100 - fill * 92} width="80" height="100" fill={CHAI} clipPath="url(#gl)" />
        <path d="M6 4 L74 4 L64 96 L16 96 Z" fill="#FFFFFF22" stroke="#FFFFFF" strokeWidth="4" />
        {[24, 46, 68].map((yy) => <line key={yy} x1={10} y1={yy} x2={70} y2={yy} stroke="#FFFFFF55" strokeWidth="2" />)}
      </svg>
    </div>
  );
};

const Paper: React.FC<{ tp: TpStep; children?: React.ReactNode; photo: React.ReactNode; punches?: number[]; finale?: boolean; logoSrc?: string }> = ({ tp, children, photo, punches = [], finale, logoSrc }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const theme = useTheme();
  const n = tp.n ?? 1;
  const total = tp.total ?? 7;
  const punch = Math.max(0, ...punches.map((p) => (frame >= p && frame < p + 10 ? 1 - (frame - p) / 10 : 0)));
  const nextAt = durationInFrames - 50;
  const p0 = tp.d0 ?? 0;
  const p1 = tp.d1 ?? p0;
  const prog = finale ? Math.min(100, p0 + (100 - p0) * interpolate(frame, [10, 60], [0, 1], clamp)) : p0 + (p1 - p0) * (frame / durationInFrames);
  const spin = interpolate(frame, [0, 14], [0, 1], { ...clamp, easing: ease });
  const steam = frame >= durationInFrames - 12 ? (frame - (durationInFrames - 12)) / 12 : 0;
  const ring = frame < 22;
  // sky warms as the sun rises
  const sunY = 1540 - (prog / 100) * 150;
  const sky = `linear-gradient(180deg, ${prog > 60 ? "#FFB347" : "#2B3A67"} 0%, ${prog > 30 ? "#FF7E5F" : "#4B4E8A"} 55%, #FFD27A 100%)`;
  return (
    <AbsoluteFill style={{ background: sky, overflow: "hidden" }}>
      {/* rays */}
      {Array.from({ length: 12 }, (_, i) => <div key={i} style={{ position: "absolute", left: 540 - 900, top: sunY - 30, width: 1800, height: 60, background: "linear-gradient(90deg, transparent, #FFFFFF22, transparent)", transform: `rotate(${i * 15 + frame * 0.3}deg)`, opacity: prog / 120 }} />)}
      {/* paper */}
      <div style={{ position: "absolute", left: PX, top: PT, width: PW, height: PB - PT, transformOrigin: "540px 780px", transform: `rotate(${(1 - spin) * 720 - 0.6}deg) scale(${(0.1 + 0.9 * spin) * (1 + punch * 0.03)})`, backgroundColor: PAPER, boxShadow: "0 30px 60px #00000066", borderRadius: 6, overflow: "hidden" }}>
        {/* fold + column rules */}
        <div style={{ position: "absolute", left: 0, right: 0, top: (PB - PT) / 2, height: 3, background: "linear-gradient(90deg, #0000, #0000001A, #0000)" }} />
        <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, #0000 0 38px, #0000000A 38px 40px)" }} />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: `rotate(${(1 - spin) * 720}deg) scale(${(0.1 + 0.9 * spin) * (1 + punch * 0.03)})`, transformOrigin: "540px 780px" }}>
        {/* masthead */}
        <Clock x={PX + 22} y={PT + 18} ring={ring} />
        <div style={{ position: "absolute", left: PX + 130, right: 1080 - PX - PW + 200, top: PT + 22, fontFamily: SERIF, fontWeight: 900, fontSize: 70, color: INK, letterSpacing: 1, whiteSpace: "nowrap", lineHeight: 1 }}>The Jaago Times</div>
        {logoSrc && <div style={{ position: "absolute", right: 1080 - PX - PW + 20, top: PT + 30, width: 180, height: 56, display: "flex", alignItems: "center" }}><Img src={logoSrc} style={{ width: "100%", objectFit: "contain" }} /></div>}
        <div style={{ position: "absolute", left: PX + 20, right: 1080 - PX - PW + 20, top: PT + 118, height: 44, borderTop: `4px solid ${INK}`, borderBottom: `2px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 26, color: INK, letterSpacing: 2 }}>
          <span>SUBAH 6:0{n} AM</span>
          <span style={{ color: RED }}>EDITION {n}/{total}</span>
          <span>COMMENT KARO</span>
        </div>
        {/* photo */}
        <div style={{ position: "absolute", left: PX + 20, width: PW - 40, top: PHOTO, height: PH, overflow: "hidden", border: `4px solid ${INK}`, backgroundColor: "#222" }}>{photo}</div>
        {children}
        {tp.next && frame >= nextAt && (
          <div style={{ position: "absolute", right: 70, top: PHOTO + PH - 90, padding: "14px 22px", backgroundColor: YEL, border: `4px solid ${INK}`, boxShadow: `6px 6px 0 ${INK}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 34, color: INK, textTransform: "uppercase", transform: `rotate(-4deg) scale(${pop(frame, nextAt, fps, 9)})` }}>
            <span style={{ color: RED }}>AGLI KHABAR:</span> <EmphasisText text={tp.next} emphasisColor={RED} />
          </div>
        )}
      </div>
      {/* sunrise countdown strip */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1440, height: 120, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 470, top: sunY - 1440, width: 140, height: 140, borderRadius: 70, background: `radial-gradient(circle, #FFF6C8, ${YEL} 60%, ${ORANGE})`, boxShadow: `0 0 60px ${YEL}` }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 44, backgroundColor: "#3A2A1E" }} />
        <div style={{ position: "absolute", left: 40, top: 16, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 28, color: "#FFFFFF", textShadow: "0 2px 8px #0008" }}>{finale && prog >= 100 ? "SURAJ NIKAL AAYA: FOUNDER TRICK" : "SURAJ NIKAL RAHA HAI"}</div>
        <div style={{ position: "absolute", right: 140, top: 16, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 28, color: prog >= 85 && prog < 100 ? YEL : "#FFFFFF", textShadow: "0 2px 8px #0008" }}>{prog >= 85 && prog < 100 ? `BAS AUR ${Math.ceil((100 - prog) / 15)}` : `TRICK ${Math.floor(prog)}%`}</div>
        <Glass x={970} y={-24} fill={prog / 100} />
      </div>
      {/* steam exit */}
      {steam > 0 && (
        <div style={{ position: "absolute", inset: 0, zIndex: 9 }}>
          {Array.from({ length: 14 }, (_, i) => (
            <div key={i} style={{ position: "absolute", left: (i % 7) * 170 - 80, top: 1920 - steam * 2300 + (i % 2) * 260 + random(`s${i}`) * 200, width: 380, height: 380, borderRadius: 190, backgroundColor: "#FFFFFF", opacity: 0.92, filter: "blur(18px)" }} />
          ))}
        </div>
      )}
      {/* caption strip */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, bottom: 0, background: "linear-gradient(180deg, #2A1D14, #120C08)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, height: 10, display: "flex" }}>{PARTY.map((c, i) => <div key={i} style={{ flex: 1, backgroundColor: PARTY[(i + Math.floor(frame / 12)) % PARTY.length] }} />)}</div>
    </AbsoluteFill>
  );
};

const WordSlam: React.FC<{ text: string; from: number; size: number }> = ({ text, from, size }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 26px", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1, textTransform: "uppercase", padding: "0 30px" }}>
      {text.split(" ").map((w, i) => {
        const a = from + i * 7;
        if (frame < a) return <span key={i} style={{ opacity: 0 }}>{w}</span>;
        const k = interpolate(frame, [a, a + 6], [0, 1], { ...clamp, easing: ease });
        return <span key={i} style={{ display: "inline-block", color: i % 2 ? YEL : "#FFFFFF", transform: `scale(${2.4 - 1.4 * k}) rotate(${(1 - k) * (i % 2 ? 8 : -8)}deg)`, textShadow: `0 8px 0 ${INK}` }}>{w}</span>;
      })}
    </div>
  );
};

const Hook: React.FC<SceneProps> = (props) => {
  const { frame, tp, src, cue, dur, logo } = useTp(props);
  const yaadAt = cue("ye", 14, 50);
  const promAt = cue(tp.endCue ?? "trick", yaadAt + 6, yaadAt + 40);
  const photoAt = cue(tp.cue, promAt + 6, promAt + 40);
  const chips = tp.chips ?? [];
  const ats = seq(chips, cue, photoAt + 10, 30);
  return (
    <Paper tp={tp} punches={[yaadAt, promAt, photoAt, ...ats]} logoSrc={src(logo?.asset)} photo={
      <>
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 50%, ${ORANGE}, ${RED} 70%)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {Array.from({ length: 12 }, (_, i) => <div key={i} style={{ position: "absolute", left: "50%", top: "50%", width: 1400, height: 60, marginLeft: -700, marginTop: -30, background: "linear-gradient(90deg, transparent, #FFFFFF33, transparent)", transform: `rotate(${i * 15 + frame * 0.6}deg)` }} />)}
          <WordSlam text={tp.line ?? ""} from={10} size={150} />
        </div>
        {frame >= photoAt && <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${(1 - interpolate(frame - photoAt, [0, 12], [0, 1], { ...clamp, easing: ease })) * 100}% 0 0)` }}><Photos photos={tp.photos ?? []} ats={[photoAt]} src={src} /></div>}
      </>
    }>
      <Headline text={tp.title ?? "*Breaking:* subah ki khabar"} at={4} top={HEAD + 8} size={64} />
      <Tag text="Ye line yaad hai?" at={yaadAt} x={70} y={BODY + 20} bg={YEL} size={60} tilt={-2} />
      <Tag text="Founder? *trick end mein*" at={promAt} x={70} y={BODY + 140} bg="#FFFFFF" size={48} tilt={1.5} />
      {chips.map((c, i) => <Tag key={i} text={c.text} at={ats[i]} x={110 + i * 40} y={BODY + 260 + i * 110} bg={i ? MINT : TBLUE} fg={i ? INK : "#FFFFFF"} size={48} tilt={i ? 2 : -2} />)}
    </Paper>
  );
};

const PhotosMode: React.FC<SceneProps> = (props) => {
  const { tp, src, cue } = useTp(props);
  const photos = tp.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(tp.cue, 2, 10);
  const chips = tp.chips ?? [];
  const ats = seq(chips, cue, tAt + 18, 30);
  return (
    <Paper tp={tp} punches={[tAt, ...ats, ...pAts.slice(1)]} logoSrc={src(props.scene.logo?.asset)} photo={<Photos photos={photos} ats={pAts} src={src} />}>
      <Headline text={tp.title ?? ""} at={tAt} top={HEAD} />
      {chips.map((c, i) => <Tag key={i} text={c.text} at={ats[i]} x={70 + (i % 2) * 180} y={BODY + 30 + i * 135} bg={[YEL, "#FFFFFF", MINT, TBLUE][i % 4]} fg={i % 4 === 3 ? "#FFFFFF" : INK} size={58} tilt={i % 2 ? 2 : -2} />)}
    </Paper>
  );
};

const Stats: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, tp, src, cue } = useTp(props);
  const photos = tp.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(tp.cue, 2, 10);
  const stats = tp.stats ?? [];
  const ats = seq(stats, cue, tAt + 20, 40);
  return (
    <Paper tp={tp} punches={[tAt, ...ats, ...pAts.slice(1)]} logoSrc={src(props.scene.logo?.asset)} photo={<Photos photos={photos} ats={pAts} src={src} />}>
      <Headline text={tp.title ?? ""} at={tAt} top={HEAD} />
      <div style={{ position: "absolute", left: PX + 20, right: 1080 - PX - PW + 20, top: BODY + 20, display: "flex", gap: 20 }}>
        {stats.map((s, i) => {
          const on = frame >= ats[i];
          const k = on ? interpolate(frame, [ats[i], ats[i] + 22], [0, 1], { ...clamp, easing: ease }) : 0;
          return (
            <div key={i} style={{ flex: 1, height: 340, padding: "22px 16px", backgroundColor: [TBLUE, RED, INK][i % 3], border: `4px solid ${INK}`, boxShadow: `8px 8px 0 ${YEL}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, opacity: on ? 1 : 0.15, transform: `scale(${on ? pop(frame, ats[i], fps, 10) : 0.9})` }}>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: stats.length > 2 ? 110 : 150, lineHeight: 1, color: "#FFFFFF" }}>{Math.round(s.value * k)}<span style={{ color: YEL, fontSize: stats.length > 2 ? 52 : 70 }}>{s.suffix}</span></div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: "#FFFFFF", textTransform: "uppercase", textAlign: "center", lineHeight: 1.05 }}>{s.label}</div>
            </div>
          );
        })}
      </div>
      {ats.map((a, i) => <Burst key={i} at={a + 20} x={200 + i * 330} y={BODY + 200} n={18} />)}
    </Paper>
  );
};

const Poll: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, tp, src, cue, dur } = useTp(props);
  const opts = tp.options ?? [];
  const ats = seq(opts, cue, 30, 40);
  const cAt = cue(tp.endCue, (ats[ats.length - 1] ?? 30) + 10, dur - 50);
  return (
    <Paper tp={tp} punches={[...ats, cAt]} logoSrc={src(props.scene.logo?.asset)} photo={
      <>
        <Photos photos={tp.photos ?? []} ats={[0]} src={src} />
        <div style={{ position: "absolute", inset: 0, backgroundColor: "#1B1A17B0", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
          <div style={{ padding: "6px 20px", backgroundColor: RED, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 36, color: "#FFFFFF", letterSpacing: 4 }}>OPINION POLL</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 90, color: "#FFFFFF", textTransform: "uppercase", textAlign: "center", padding: "0 40px", lineHeight: 1.02, transform: `scale(${pop(frame, 4, fps, 10)})` }}><EmphasisText text={tp.question ?? ""} emphasisColor={YEL} /></div>
        </div>
      </>
    }>
      <Headline text={tp.title ?? "Aap *kaun* ho?"} at={2} top={HEAD} />
      {opts.map((o, i) => {
        if (frame < ats[i]) return null;
        const c = i ? RED : TBLUE;
        return (
          <div key={i} style={{ position: "absolute", left: PX + 20, right: 1080 - PX - PW + 20, top: BODY + 20 + i * 160, height: 140, backgroundColor: "#FFFFFF", border: `5px solid ${INK}`, boxShadow: `8px 8px 0 ${c}`, display: "flex", alignItems: "center", gap: 24, padding: "0 26px", transform: `translateX(${(1 - pop(frame, ats[i], fps, 10)) * (i ? 800 : -800)}px)` }}>
            <div style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: c, color: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 60, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{"AB"[i]}</div>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 46, color: INK, textTransform: "uppercase", lineHeight: 1.05 }}><EmphasisText text={o.text} emphasisColor={c} /></div>
          </div>
        );
      })}
      <Tag text="Comment: *A ya B?*" at={cAt} x={260} y={BODY + 330} bg={YEL} size={60} tilt={-3} />
    </Paper>
  );
};

const Heart: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, tp, src, cue, dur } = useTp(props);
  const photos = tp.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(tp.cue, 2, 10);
  const qAt = cue(tp.quoteCue, tAt + 10, tAt + 50);
  const stampAt = cue(tp.stampCue, qAt + 10, dur - 60);
  return (
    <Paper tp={tp} punches={[tAt, qAt, stampAt, ...pAts.slice(1)]} logoSrc={src(props.scene.logo?.asset)} photo={<Photos photos={photos} ats={pAts} src={src} />}>
      <Headline text={tp.title ?? ""} at={tAt} top={HEAD} />
      {tp.quote && frame >= qAt && (
        <div style={{ position: "absolute", left: PX + 40, right: 1080 - PX - PW + 40, top: BODY + 30, padding: "30px 10px 0", borderTop: `6px double ${INK}`, fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 70, lineHeight: 1.12, color: INK, textAlign: "center", opacity: interpolate(frame, [qAt, qAt + 10], [0, 1], clamp), transform: `translateY(${(1 - pop(frame, qAt, fps, 10)) * 30}px)` }}>
          <EmphasisText text={`"${tp.quote}"`} emphasisColor={RED} />
        </div>
      )}
      {tp.stamp && frame >= stampAt && (
        <div style={{ position: "absolute", left: 0, right: 0, top: BODY + 330, display: "flex", justifyContent: "center" }}>
          <div style={{ padding: "12px 30px", border: `8px solid ${RED}`, borderRadius: 12, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 66, color: RED, backgroundColor: "#FFFFFFCC", transform: `rotate(-6deg) scale(${interpolate(frame - stampAt, [0, 6], [2.2, 1], clamp)})` }}>{tp.stamp}</div>
        </div>
      )}
    </Paper>
  );
};

const Lesson: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, tp, src, cue, dur } = useTp(props);
  const pts = tp.points ?? [];
  const ats = seq(pts, cue, 24, 34);
  const assetAt = cue(tp.assetCue, (ats[ats.length - 1] ?? 30) + 8, dur - 50);
  return (
    <Paper tp={tp} finale punches={[24, ...ats, assetAt]} logoSrc={src(props.scene.logo?.asset)} photo={
      <>
        <Photos photos={tp.photos ?? []} ats={[0]} src={src} />
        {frame >= assetAt && (
          <div style={{ position: "absolute", inset: 0, backgroundColor: "#1B1A17C0", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, transform: `scale(${pop(frame, assetAt, fps, 9)})` }}>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 36, color: YEL, letterSpacing: 4 }}>BRAND ASSET: {tp.assetType?.toUpperCase()}</div>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 150, color: "#FFFFFF", textShadow: `0 8px 0 ${RED}`, textTransform: "uppercase" }}>{tp.assetName}</div>
          </div>
        )}
      </>
    }>
      <Headline text="Editorial: *founder trick*" at={4} top={HEAD} />
      <div style={{ position: "absolute", left: PX + 20, right: 1080 - PX - PW + 20, top: BODY + 20, display: "flex", flexDirection: "column", gap: 22 }}>
        {pts.map((p, i) => frame >= ats[i] && (
          <div key={i} style={{ padding: "22px 26px", backgroundColor: "#FFFFFF", border: `4px solid ${INK}`, boxShadow: `7px 7px 0 ${[TBLUE, RED, YEL][i % 3]}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, color: INK, textTransform: "uppercase", lineHeight: 1.05, transform: `translateX(${(1 - pop(frame, ats[i], fps, 10)) * -800}px)` }}>
            <span style={{ color: RED }}>{i + 1}.</span> <EmphasisText text={p.text} emphasisColor={RED} />
          </div>
        ))}
      </div>
      <Burst at={assetAt} x={540} y={660} n={40} />
    </Paper>
  );
};

export const ChaiScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.tp?.mode ?? "hook";
  const M = { hook: Hook, photos: PhotosMode, stats: Stats, poll: Poll, tag: Poll, heart: Heart, lesson: Lesson }[mode];
  return <M {...props} />;
};
