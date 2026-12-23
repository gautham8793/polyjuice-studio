// "adm" look "mic": Admivera Q&A reel in the real brand kit (Plan of Action PDF, Dec 2026): forest green #0D5638,
// gold #D9A61E, cream #FAF6EE, Poppins, the real vector logo (assets/admivera-logo-white.svg / -green.svg).
// Layout: logo header, a 5-question tracker (Q5 locked until its scene = the open loop), a handheld mic with an
// Admivera cube flag "asking" a big speech-bubble question, a whole photo, and a cream JAWAAB card whose rows tick in
// on cue words. Gold sweep wipe on entry, mic swing, punch-zoom on cues, "AAGE:" tag in the last 1.6 s, footer
// unlock bar. End scene: big logo + FOLLOW button + DM keyword card + tag a friend. No emojis, no SFX.
import { loadFont as loadPoppins } from "@remotion/google-fonts/Poppins";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FullImg } from "../../components/FullImg";
import { assetSrc } from "../../components/SceneVisual";
import type { Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const PO = loadPoppins("normal", { weights: ["500", "700", "800", "900"], subsets: ["latin"] }).fontFamily;
const G = "#0D5638";
const G2 = "#1B7A50";
const GD = "#08402A";
const GOLD = "#D9A61E";
const GOLDL = "#F2C94C";
const CREAM = "#FAF6EE";
const INK = "#1D1D1B";
const RED = "#D64545";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

type MicRow = { text: string; label?: string; cue?: string; ok?: boolean | null; lock?: boolean; big?: boolean; count?: [number, number] };
export type MicStep = {
  look: "mic";
  n: number;
  total: number;
  loop?: string;
  qn?: number; // which tracker question is active (0 = hook, 6 = end)
  tracker?: string[];
  qlabel?: string; // "SAWAAL 1"
  question?: string; // bubble text, *word* = gold
  cue?: string;
  rows?: MicRow[];
  head?: string; // answer card header
  stamp?: { text: string; cue?: string; ok?: boolean };
  photo?: { asset: string; label?: string };
  source?: string;
  next?: string;
  save?: { cue?: string };
  end?: { dm: string; follow?: string; cue?: string; dmCue?: string; tagCue?: string };
};

const Logo: React.FC<{ src: string; h: number; style?: React.CSSProperties }> = ({ src, h, style }) => <Img src={src} style={{ height: h, width: "auto", ...style }} />;

// green backdrop with the PDF's soft gold rings and dot grid
const Back: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 25% 18%, ${G2} 0%, ${G} 45%, ${GD} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundImage: `radial-gradient(${GOLD}30 3px, transparent 3px)`, backgroundSize: "48px 48px", opacity: 0.5 }} />
      {[620, 820, 1040].map((r, i) => (
        <div key={i} style={{ position: "absolute", left: 1080 - r * 0.55 + Math.sin(frame / 60 + i) * 14, top: 1100 - r / 2, width: r, height: r, borderRadius: "50%", border: `3px solid ${GOLD}${i ? "40" : "66"}` }} />
      ))}
      <div style={{ position: "absolute", left: 640, top: 900, width: 560, height: 560, borderRadius: "50%", backgroundColor: "#ffffff0c" }} />
      {Array.from({ length: 16 }, (_, i) => {
        const sp = 1.2 + (i % 5) * 0.45;
        const y = 1980 - ((frame * sp + i * 137) % 2100);
        const x = (i * 263) % 1040 + Math.sin(frame / 25 + i) * 22;
        const r = 4 + (i % 4) * 3;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: r, height: r, borderRadius: "50%", backgroundColor: i % 3 ? GOLDL : "#fff", opacity: 0.25 + (i % 3) * 0.15, boxShadow: `0 0 ${r * 2}px ${GOLDL}` }} />;
      })}
    </AbsoluteFill>
  );
};

const Punch: React.FC<{ at: number[]; shake?: number; children: React.ReactNode }> = ({ at, shake = 99999, children }) => {
  const frame = useCurrentFrame();
  let z = 1;
  for (const a of at) if (frame >= a && frame < a + 12) z = Math.max(z, 1 + 0.035 * Math.sin(((frame - a) / 12) * Math.PI));
  const sk = frame >= shake && frame < shake + 10 ? (10 - (frame - shake)) * 2.2 : 0;
  const dx = sk * Math.sin(frame * 2.7);
  const dy = sk * Math.cos(frame * 3.3) * 0.6;
  return <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) scale(${z})` }}>{children}</AbsoluteFill>;
};

// Indian number format: 300000 -> 3,00,000
const inr = (n: number) => {
  const s = String(Math.round(n));
  if (s.length <= 3) return s;
  const head = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `${head},${s.slice(-3)}`;
};

// scene-opening slam: a big gold number medallion lands, then flies up into the tracker
const Slam: React.FC<{ n: number; label: string }> = ({ n, label }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame > 22) return null;
  const k = pop(frame, 0, fps, 9);
  const fly = interpolate(frame, [11, 22], [0, 1], { ...clamp, easing: (t) => t * t });
  const x = interpolate(fly, [0, 1], [0, -340 + (n - 1) * 190]);
  const y = interpolate(fly, [0, 1], [0, -760]);
  const sc = k * interpolate(fly, [0, 1], [1, 0.18]);
  return (
    <AbsoluteFill style={{ zIndex: 45, pointerEvents: "none" }}>
      <AbsoluteFill style={{ backgroundColor: GD, opacity: interpolate(frame, [0, 3, 10, 16], [0, 0.55, 0.55, 0], clamp) }} />
      <div style={{ position: "absolute", left: 540 - 210, top: 900 - 210, width: 420, height: 420, borderRadius: "50%", transform: `translate(${x}px, ${y}px) scale(${sc}) rotate(${(1 - k) * -40}deg)`,
        background: `radial-gradient(circle at 35% 30%, ${GOLDL}, ${GOLD} 60%, #A87C0E)`, border: "10px solid #fff", boxShadow: `0 0 80px ${GOLD}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: PO, fontWeight: 900, fontSize: 210, lineHeight: 0.95, color: GD }}>{n}</div>
        <div style={{ fontFamily: PO, fontWeight: 800, fontSize: 40, letterSpacing: 4, color: GD }}>{label}</div>
      </div>
    </AbsoluteFill>
  );
};

// "save this reel" sticker: bookmark icon that pops and wiggles on its cue
const SaveSticker: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const k = pop(frame, at, fps, 9);
  const wig = Math.sin((frame - at) / 3) * interpolate(frame - at, [0, 30], [10, 2], clamp);
  return (
    <div style={{ position: "absolute", right: 46, top: 600, zIndex: 30, transform: `scale(${k}) rotate(${6 + wig}deg)`, transformOrigin: "50% 50%" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 26px", borderRadius: 26, backgroundColor: GOLDL, border: "5px solid #fff", boxShadow: "0 12px 0 #00000045" }}>
        <svg width="46" height="56" viewBox="0 0 20 24"><path d="M3 2 H17 V22 L10 16.5 L3 22 Z" fill={GD} /></svg>
        <div style={{ fontFamily: PO, fontWeight: 900, fontSize: 40, color: GD, lineHeight: 1 }}>SAVE<br /><span style={{ fontSize: 26, fontWeight: 800 }}>KAR LO</span></div>
      </div>
    </div>
  );
};

// photo card: flies in tilted, settles, floats, slow push-in, light sweep. The whole photo always stays in frame.
const PhotoCard: React.FC<{ src: string; label?: string; top: number; h: number }> = ({ src, label, top, h }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const k = pop(frame, 5, fps, 12);
  const push = interpolate(frame, [5, durationInFrames], [1, 1.07], clamp);
  const float = Math.sin(frame / 22) * 7;
  const tilt = (1 - k) * 14 + Math.sin(frame / 30) * 0.8;
  const shine = interpolate(frame, [16, 34], [-0.4, 1.4], clamp);
  return (
    <div style={{ position: "absolute", left: 56, right: 56, top, height: h, zIndex: 5, transform: `translate(${(1 - k) * 900}px, ${float}px) rotate(${tilt}deg) scale(${push})`, transformOrigin: "50% 60%" }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 30, overflow: "hidden", border: `6px solid ${GOLD}`, boxShadow: "0 26px 50px #0008" }}>
        <FullImg src={src} from={5} len={300} />
        <div style={{ position: "absolute", top: -100, bottom: -100, width: 260, left: `${shine * 100}%`, transform: "skewX(-18deg)", background: "linear-gradient(90deg, transparent, #ffffff55, transparent)" }} />
        {label && <div style={{ position: "absolute", left: 16, bottom: 14, padding: "4px 14px", borderRadius: 10, backgroundColor: "#000a", color: "#fff", fontFamily: PO, fontWeight: 500, fontSize: 22 }}>{label}</div>}
      </div>
    </div>
  );
};

const Check: React.FC<{ ok?: boolean | null; lock?: boolean; size?: number }> = ({ ok, lock, size = 54 }) => {
  const bg = lock ? INK : ok === false ? RED : GOLD;
  return (
    <div style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
      <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 20 20">
        {lock ? (
          <>
            <rect x="4" y="9" width="12" height="9" rx="2" fill={GOLDL} />
            <path d="M6.5 9 V6.5 a3.5 3.5 0 0 1 7 0 V9" stroke={GOLDL} strokeWidth="2.4" fill="none" />
          </>
        ) : ok === false ? (
          <path d="M4 4 L16 16 M16 4 L4 16" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" />
        ) : (
          <path d="M3 10.5 L8 15 L17 5" stroke="#fff" strokeWidth={3.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        )}
      </svg>
    </div>
  );
};

// 5 question chips; active = gold, done = check, locked Q5 until its turn
const Tracker: React.FC<{ s: MicStep }> = ({ s }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = s.tracker ?? ["COURSE", "VALID?", "FAYDA", "FEES", "PLACEMENT"];
  const q = s.qn ?? 0;
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: 168, display: "flex", gap: 10, zIndex: 20 }}>
      {t.map((x, i) => {
        const idx = i + 1;
        const active = idx === q;
        const done = idx < q || q >= 6;
        const locked = idx === t.length && q < t.length;
        const k = q === 0 ? pop(frame, 6 + i * 7, fps, 12) : 1;
        const unlock = idx === q && locked === false && idx === t.length ? interpolate(frame, [0, 14], [1.4, 1], clamp) : 1;
        return (
          <div key={i} style={{ flex: idx === t.length ? 1.45 : 1, height: 68, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, transform: `scale(${k * unlock})`,
            backgroundColor: active ? GOLD : done ? "#ffffff26" : locked ? GD : "#ffffff12", border: `3px solid ${active ? GOLDL : locked ? GOLD : "#ffffff30"}`,
            fontFamily: PO, fontWeight: 800, fontSize: 22, color: active ? GD : "#fff", letterSpacing: 0.5, boxShadow: active ? `0 0 26px ${GOLD}99` : undefined }}>
            {locked ? <Check lock size={34} /> : done ? <Check ok size={30} /> : <span style={{ fontWeight: 900 }}>{idx}</span>}
            <span style={{ whiteSpace: "nowrap" }}>{locked ? "END MEIN" : x}</span>
          </div>
        );
      })}
    </div>
  );
};

const Header: React.FC<{ logo: string }> = ({ logo }) => (
  <div style={{ position: "absolute", left: 50, right: 50, top: 50, display: "flex", alignItems: "center", justifyContent: "space-between", zIndex: 20 }}>
    <Logo src={logo} h={82} />
    <div style={{ padding: "10px 22px", borderRadius: 999, backgroundColor: GOLD, fontFamily: PO, fontWeight: 800, fontSize: 25, color: GD, letterSpacing: 1.5 }}>ONLINE MBA · 5 SAWAAL</div>
  </div>
);

const Footer: React.FC<{ s: MicStep }> = ({ s }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = interpolate(frame, [0, durationInFrames], [(s.n - 1) / s.total, s.n / s.total], clamp);
  const done = s.n >= s.total;
  return (
    <div style={{ position: "absolute", left: 50, right: 50, bottom: 44, zIndex: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: PO, fontWeight: 800, fontSize: 25, letterSpacing: 1.5, color: "#fff", marginBottom: 10 }}>
        <span>{done ? "UNLOCKED: " : "END MEIN: "}<span style={{ color: GOLDL }}>{s.loop ?? "PLACEMENT KA SACH"}</span></span>
        <span style={{ opacity: 0.7 }}>{s.n}/{s.total}</span>
      </div>
      <div style={{ height: 20, borderRadius: 10, backgroundColor: "#ffffff22", overflow: "hidden", position: "relative" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${p * 100}%`, borderRadius: 10, background: `linear-gradient(90deg, ${GOLD}, ${GOLDL})` }} />
        {Array.from({ length: s.total - 1 }, (_, i) => <div key={i} style={{ position: "absolute", top: 0, bottom: 0, left: `${((i + 1) / s.total) * 100}%`, width: 4, backgroundColor: G }} />)}
      </div>
    </div>
  );
};

const NextTag: React.FC<{ text?: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const at = durationInFrames - Math.round(1.6 * fps);
  if (!text || frame < at) return null;
  return (
    <div style={{ position: "absolute", right: 40, top: 262, zIndex: 25, transform: `rotate(4deg) scale(${pop(frame, at, fps, 10)})`, transformOrigin: "right top" }}>
      <div style={{ padding: "12px 24px", borderRadius: 16, backgroundColor: GOLDL, boxShadow: "0 8px 0 #00000040", fontFamily: PO, fontWeight: 900, fontSize: 32, color: GD }}>AAGE: {text}</div>
    </div>
  );
};

// handheld interview mic with an Admivera cube flag
const Mic: React.FC<{ logo: string; at: number }> = ({ logo, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = pop(frame, at, fps, 11);
  const sway = Math.sin(frame / 9) * 2.5;
  return (
    <div style={{ position: "absolute", left: 30, top: 300, width: 250, height: 420, zIndex: 9, transform: `translate(${(1 - k) * -260}px, ${(1 - k) * 120}px) rotate(${-18 + sway + (1 - k) * -30}deg)`, transformOrigin: "50% 100%" }}>
      {/* handle */}
      <div style={{ position: "absolute", left: 100, top: 205, width: 50, height: 230, borderRadius: "10px 10px 24px 24px", background: "linear-gradient(90deg, #222 0%, #4a4a4a 45%, #1a1a1a 100%)" }} />
      {/* cube flag */}
      <div style={{ position: "absolute", left: 52, top: 150, width: 146, height: 96, borderRadius: 12, background: `linear-gradient(180deg, ${G2}, ${G})`, border: `3px solid ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 20px #0006" }}>
        <Logo src={logo} h={34} />
      </div>
      {/* grille head */}
      <div style={{ position: "absolute", left: 55, top: 0, width: 140, height: 150, borderRadius: "70px 70px 40px 40px", background: "radial-gradient(circle at 35% 30%, #d9d9d9 0%, #8a8a8a 55%, #3c3c3c 100%)", overflow: "hidden", boxShadow: "0 12px 24px #0007" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(#2228 2.4px, transparent 2.6px)", backgroundSize: "11px 11px" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 96, height: 10, backgroundColor: "#555" }} />
      </div>
      {/* sound rings */}
      {[0, 1, 2].map((i) => {
        const f = (frame + i * 12) % 36;
        return <div key={i} style={{ position: "absolute", left: 125 - f * 3, top: 70 - f * 3, width: f * 6, height: f * 6, borderRadius: "50%", border: `4px solid ${GOLDL}`, opacity: interpolate(f, [0, 36], [0.7, 0], clamp) }} />;
      })}
    </div>
  );
};

const Bubble: React.FC<{ label?: string; text?: string; at: number; big?: boolean }> = ({ label, text, at, big }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!text) return null;
  const k = pop(frame, at, fps, 12);
  const words = text.split(" ");
  return (
    <div style={{ position: "absolute", left: 270, right: 46, top: 290, zIndex: 10, transform: `scale(${k}) rotate(${Math.sin(frame / 18) * 0.8}deg)`, transformOrigin: "0% 70%" }}>
      <div style={{ position: "relative", padding: "26px 34px 30px", borderRadius: 40, backgroundColor: "#fff", boxShadow: "0 18px 0 #0000002a" }}>
        {label && <div style={{ display: "inline-block", padding: "6px 18px", borderRadius: 999, backgroundColor: G, color: GOLDL, fontFamily: PO, fontWeight: 800, fontSize: 24, letterSpacing: 2, marginBottom: 10 }}>{label}</div>}
        <div style={{ fontFamily: PO, fontWeight: 900, fontSize: big ? 66 : 60, lineHeight: 1.08, color: INK, letterSpacing: "-0.02em" }}>
          {words.map((w, i) => {
            const a = at + 4 + i * 3;
            const kk = interpolate(frame, [a, a + 6], [0, 1], { ...clamp, easing: ease });
            const em = w.includes("*");
            return <span key={i} style={{ display: "inline-block", marginRight: "0.22em", opacity: kk, transform: `translateY(${(1 - kk) * 28}px) scale(${0.8 + 0.2 * kk})`, color: em ? G2 : undefined, textDecoration: em ? `underline 8px ${GOLD}` : undefined, textUnderlineOffset: 10 }}>{w.replace(/\*/g, "")}</span>;
          })}
        </div>
        <div style={{ position: "absolute", left: -34, bottom: 54, width: 0, height: 0, borderTop: "22px solid transparent", borderBottom: "22px solid transparent", borderRight: "40px solid #fff" }} />
      </div>
    </div>
  );
};

const Stamp: React.FC<{ text: string; at: number; ok?: boolean }> = ({ text, at, ok }) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const k = interpolate(frame - at, [0, 6], [2.4, 1], clamp);
  const c = ok ? G2 : RED;
  return (
    <div style={{ position: "absolute", right: 70, top: 1100, zIndex: 14, padding: "6px 26px", border: `8px solid ${c}`, borderRadius: 14, fontFamily: PO, fontWeight: 900, fontSize: 58, color: c, backgroundColor: "#ffffffe6", transform: `rotate(${ok ? -6 : 7}deg) scale(${k})`, opacity: interpolate(frame - at, [0, 3], [0, 1], clamp) }}>{text}</div>
  );
};

const EndBlock: React.FC<{ s: MicStep; logo: string; cue: (c: string | undefined, a: number, f: number) => number }> = ({ s, logo, cue }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const e = s.end!;
  const fAt = cue(e.cue, 0, 30);
  const dAt = Math.min(durationInFrames - 30, cue(e.dmCue, fAt + 6, fAt + 60));
  const tAt = Math.min(durationInFrames - 20, cue(e.tagCue, dAt + 6, dAt + 14));
  const followed = frame >= fAt + 22;
  const tap = frame >= fAt + 8 && frame < fAt + 30;
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", zIndex: 10, transform: `scale(${pop(frame, 4, fps, 12)})` }}>
        <Logo src={logo} h={170} />
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 520, textAlign: "center", fontFamily: PO, fontWeight: 800, fontSize: 44, color: "#fff", lineHeight: 1.2, opacity: interpolate(frame, [8, 18], [0, 1], clamp) }}>
        Compare karo, <span style={{ color: GOLDL }}>phir admission lo.</span>
      </div>
      {/* follow button */}
      <div style={{ position: "absolute", left: 140, right: 140, top: 680, zIndex: 11, transform: `scale(${pop(frame, fAt, fps, 11) * (tap ? 0.95 : 1)})` }}>
        <div style={{ padding: "30px 0", borderRadius: 28, textAlign: "center", backgroundColor: followed ? "#ffffff22" : GOLD, border: `4px solid ${GOLDL}`, fontFamily: PO, fontWeight: 900, fontSize: 56, color: followed ? "#fff" : GD, letterSpacing: 1 }}>
          {followed ? "FOLLOWING ✓" : e.follow ?? "FOLLOW ADMIVERA"}
        </div>
        {tap && <div style={{ position: "absolute", right: 70, top: 40, width: 60 + (frame - fAt - 8) * 5, height: 60 + (frame - fAt - 8) * 5, marginRight: -(frame - fAt - 8) * 2.5, marginTop: -(frame - fAt - 8) * 2.5, borderRadius: "50%", border: `5px solid #fff`, opacity: interpolate(frame - fAt - 8, [0, 22], [0.9, 0], clamp) }} />}
      </div>
      {/* DM card */}
      {frame >= dAt && (
        <div style={{ position: "absolute", left: 70, right: 70, top: 890, zIndex: 11, padding: "34px 40px", borderRadius: 34, backgroundColor: CREAM, boxShadow: "0 20px 0 #00000033", transform: `scale(${pop(frame, dAt, fps, 11)})`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontFamily: PO, fontWeight: 800, fontSize: 26, letterSpacing: 2.5, color: GOLD }}>ONLINE MBA CONSULTATION</div>
            <div style={{ fontFamily: PO, fontWeight: 900, fontSize: 62, color: G, lineHeight: 1.1 }}>DM karo: <span style={{ color: INK, backgroundColor: GOLDL, padding: "0 14px", borderRadius: 12 }}>{e.dm}</span></div>
          </div>
          <div style={{ width: 104, height: 104, borderRadius: 28, backgroundColor: G, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + 0.06 * Math.sin(frame / 5)})`, flex: "none" }}>
            <svg width="58" height="58" viewBox="0 0 24 24"><path d="M2 12 L22 3 L15 22 L11 13 Z" fill={GOLDL} /></svg>
          </div>
        </div>
      )}
      {/* recap: all 5 questions answered */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 1250, zIndex: 10 }}>
        <div style={{ textAlign: "center", fontFamily: PO, fontWeight: 800, fontSize: 26, letterSpacing: 3, color: GOLDL, marginBottom: 14, opacity: interpolate(frame, [14, 22], [0, 1], clamp) }}>5 / 5 SAWAAL · JAWAAB MIL GAYE</div>
        <div style={{ display: "flex", gap: 10 }}>
          {(s.tracker ?? ["COURSE", "VALID?", "FAYDA", "FEES", "PLACEMENT"]).map((x, i) => (
            <div key={i} style={{ flex: i === 4 ? 1.45 : 1, height: 64, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: "#ffffff1c", border: `3px solid ${GOLD}`, fontFamily: PO, fontWeight: 800, fontSize: 21, color: "#fff", transform: `scale(${pop(frame, 16 + i * 5, fps, 12)})` }}>
              <Check ok size={28} />{x}
            </div>
          ))}
        </div>
      </div>
      {frame >= tAt && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1130, display: "flex", justifyContent: "center", zIndex: 11, transform: `rotate(${-3 + Math.sin((frame - tAt) / 3) * interpolate(frame - tAt, [0, 24], [6, 0], clamp)}deg) scale(${pop(frame, tAt, fps, 10)})` }}>
          <div style={{ padding: "14px 30px", borderRadius: 999, border: `3px dashed ${GOLDL}`, fontFamily: PO, fontWeight: 800, fontSize: 36, color: "#fff" }}>MBA soch rahe dost ko <span style={{ color: GOLDL }}>TAG</span> karo</div>
        </div>
      )}
    </>
  );
};

export const MicLook: React.FC<SceneProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = (props.scene as any).adm as MicStep;
  const words = props.words as Word[] | undefined;
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  const src = (a: string) => staticFile(assetSrc(a, props.projectPath));
  const logoW = src("assets/admivera-logo-white.svg");
  const rows = s.rows ?? [];
  const qAt = cue(s.cue, 0, 4);
  const ats: number[] = [];
  rows.forEach((r, i) => {
    const prev = i ? ats[i - 1] : qAt + 10;
    ats.push(Math.max(prev + 6, cue(r.cue, prev, prev + 24)));
  });
  const last = ats.length ? ats[ats.length - 1] : qAt;
  const stampAt = s.stamp ? cue(s.stamp.cue, last, last + 20) : 99999;
  const wipe = interpolate(frame, [0, 10], [0, 1], clamp);
  const saveAt = s.save ? cue(s.save.cue, last, 99999) : 99999;
  const hasPhoto = !!s.photo && !s.end;
  const cardTop = hasPhoto ? 1205 : 660;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Back />
      <Header logo={logoW} />
      {s.qn !== undefined && !s.end && <Tracker s={s} />}
      <Punch at={[qAt, ...ats, stampAt]} shake={s.stamp ? stampAt + 3 : 99999}>
        {s.end ? (
          <EndBlock s={s} logo={logoW} cue={cue} />
        ) : (
          <>
            <Mic logo={logoW} at={0} />
            <Bubble label={s.qlabel} text={s.question} at={qAt} big={s.qn === 0} />
            {hasPhoto && <PhotoCard src={src(s.photo!.asset)} label={s.photo!.label} top={636} h={548} />}
            {rows.length > 0 && frame >= ats[0] - 4 && (
              <div style={{ position: "absolute", left: 60, right: 60, top: cardTop, zIndex: 8, padding: "22px 34px 26px", borderRadius: 32, backgroundColor: CREAM, boxShadow: "0 16px 0 #00000030", transform: `translateY(${interpolate(frame, [ats[0] - 4, ats[0] + 6], [60, 0], { ...clamp, easing: ease })}px)`, opacity: interpolate(frame, [ats[0] - 4, ats[0] + 2], [0, 1], clamp) }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: PO, fontWeight: 800, fontSize: 25, letterSpacing: 3, color: GOLD, marginBottom: 6 }}>
                  <div style={{ width: 40, height: 5, backgroundColor: GOLD, borderRadius: 3 }} />{s.head ?? "JAWAAB"}
                </div>
                {rows.map((r, i) => {
                  if (frame < ats[i]) return null;
                  const k = pop(frame, ats[i], fps, 13);
                  const hl = interpolate(frame, [ats[i] + 3, ats[i] + 13], [0, 100], { ...clamp, easing: ease });
                  const cnt = r.count ? interpolate(frame, [ats[i], ats[i] + 26], [0, 1], { ...clamp, easing: ease }) : 1;
                  const txt = r.count ? `₹${inr(Math.round((r.count[0] * cnt) / 1000) * 1000)} – ₹${inr(Math.round((r.count[1] * cnt) / 1000) * 1000)}` : r.text;
                  return (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, padding: "12px 0", borderTop: i ? `2px dashed ${G}22` : undefined, transform: `translateX(${(1 - k) * 60}px)`, opacity: Math.min(1, k * 1.4) }}>
                      <Check ok={r.ok} lock={r.lock} size={r.big ? 60 : 50} />
                      <div style={{ flex: 1 }}>
                        {r.label && <div style={{ fontFamily: PO, fontWeight: 700, fontSize: 22, letterSpacing: 1.5, color: "#7A7466" }}>{r.label}</div>}
                        <div style={{ display: "inline", fontFamily: PO, fontWeight: 800, fontSize: r.big ? 52 : 42, lineHeight: 1.12, color: r.lock ? "#9A9384" : r.ok === false ? RED : G,
                          backgroundImage: `linear-gradient(${GOLDL}88, ${GOLDL}88)`, backgroundRepeat: "no-repeat", backgroundSize: `${r.lock ? 0 : hl}% 38%`, backgroundPosition: "0 88%", fontVariantNumeric: "tabular-nums" }}>{txt}</div>
                      </div>
                    </div>
                  );
                })}
                {s.source && <div style={{ marginTop: 8, fontFamily: PO, fontWeight: 500, fontSize: 18, color: "#8A8476" }}>{s.source}</div>}
              </div>
            )}
            {s.stamp && <Stamp text={s.stamp.text} at={stampAt} ok={s.stamp.ok} />}
            {s.save && <SaveSticker at={saveAt} />}
          </>
        )}
      </Punch>
      {/* gold sweep entry wipe */}
      {wipe < 1 && <div style={{ position: "absolute", top: -200, bottom: -200, width: 420, left: -500 + wipe * 2200, transform: "skewX(-14deg)", background: `linear-gradient(90deg, transparent, ${GOLD}, ${GOLDL}, transparent)`, zIndex: 40, opacity: 0.9 }} />}
      {!s.end && <Slam n={s.qn || 5} label={s.qn ? "SAWAAL" : "SAWAAL"} />}
      <NextTag text={s.next} />
      <Footer s={s} />
    </AbsoluteFill>
  );
};
