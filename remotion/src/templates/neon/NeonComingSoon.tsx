// The Neon Stack "coming soon" engagement reels (18 Dec 2026), 35-50 s, 1080x1920 @ 30 fps. Three formats, one file:
//   word  "Your word in neon": a comment types, flies up and becomes the sign; the most-liked word gets lit in the launch reel
//   guess "Guess it before it lights up": a sign traces in unlit, 3-2-1, then powers on; round 5 lights up on launch day
//   tag   "Tag the friend": five friend types, each with their own sign; tag them
// Every scene follows the client's brand direction (BRAND_DIRECTION.md): one matte wall colour per scene, the sign centred in
// the upper half as LED neon on clear acrylic with 4 silver screws, crisp tubes with a white-hot core, glow only on the wall.
// Voice-driven: make_voice_cs.py writes props.scenes (absolute start/end + cue frames) and props.vo. No music, no SFX.
import React from "react";
import { AbsoluteFill, Audio, Img, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { BrandMark, BrandWordmark, BRAND, LogoContext, TUBE } from "./NeonBrand";
import { Acrylic, ActSign, ANTON, back, MONT, N, powerOn, smooth, TEXT_SHADOW, Tube, Wall, WALL, Wipe } from "./NeonRoom";

type Vo = { id: string; src: string; at: number; dur: number };
type Scene = {
  type: "hook" | "word" | "rule" | "guess" | "locked" | "tag" | "logo" | "end";
  start: number; end: number; wall: keyof typeof WALL; color: string; color2?: string;
  cues: Record<string, number>;
  kicker?: string; t1?: string; t2?: string; t3?: string; accent?: string; icon?: string; signWord?: string;
  comment?: string; label?: string; sample?: string; cta?: string; round?: string;
};
export type ComingSoonProps = { logoWordmark: string; logoMark: string; total: number; vo: Vo[]; scenes: Scene[]; actOffs?: number[]; voiceVolume?: number };
export const COMING_SOON_FRAMES = 1200;
const WIPE = 8;

const COL: Record<string, string> = { pink: "#FF3EA5", teal: "#19F0E0", cyan: N.cyan, warm: N.warm, yellow: N.yellow, red: N.red, lime: N.lime };
const col = (c?: string) => (c ? COL[c] ?? c : N.warm);

// icons in a 100 x 100 box; c: 1 = main colour, 2 = second colour
const ICONS: Record<string, { d: string; c: 1 | 2 }[]> = {
  chat: [{ d: "M 18 18 H 82 Q 92 18 92 28 V 62 Q 92 72 82 72 H 44 L 24 88 V 72 H 18 Q 8 72 8 62 V 28 Q 8 18 18 18 Z", c: 1 }, { d: "M 28 38 H 72 M 28 52 H 58", c: 2 }],
  heart: [{ d: "M 50 86 C 22 64 8 50 12 32 C 16 16 38 12 50 30 C 62 12 84 16 88 32 C 92 50 78 64 50 86 Z", c: 1 }],
  cup: [{ d: "M 22 40 H 70 V 62 Q 70 84 46 84 Q 22 84 22 62 Z", c: 1 }, { d: "M 70 46 Q 86 46 86 58 Q 86 70 70 70", c: 1 }, { d: "M 36 30 Q 30 22 36 14 M 48 30 Q 42 22 48 14 M 60 30 Q 54 22 60 14", c: 2 }, { d: "M 14 93 H 80", c: 2 }],
  moon: [{ d: "M 62 12 A 38 38 0 1 0 88 66 A 30 30 0 1 1 62 12 Z", c: 1 }, { d: "M 26 18 L 28 25 L 35 27 L 28 29 L 26 36 L 24 29 L 17 27 L 24 25 Z M 78 26 L 79 30 L 83 31 L 79 32 L 78 36 L 77 32 L 73 31 L 77 30 Z", c: 2 }],
  controller: [{ d: "M 26 34 H 74 Q 92 34 94 58 Q 96 82 82 82 Q 74 82 68 70 H 32 Q 26 82 18 82 Q 4 82 6 58 Q 8 34 26 34 Z", c: 1 }, { d: "M 26 50 V 64 M 19 57 H 33 M 68 52 L 68.1 52 M 78 60 L 78.1 60", c: 2 }],
  dumbbell: [{ d: "M 20 34 V 66 M 80 34 V 66 M 28 30 V 70 M 72 30 V 70", c: 1 }, { d: "M 8 44 V 56 M 92 44 V 56 M 28 50 H 72", c: 2 }],
  star: [{ d: "M 50 8 L 61 37 L 92 38 L 68 57 L 77 88 L 50 70 L 23 88 L 32 57 L 8 38 L 39 37 Z", c: 1 }],
  music: [{ d: "M 40 76 A 11 9 0 1 1 39.9 76 M 51 74 V 24 L 84 14 V 64 M 84 64 A 11 9 0 1 1 83.9 64", c: 1 }, { d: "M 51 36 L 84 26", c: 2 }],
  rocket: [{ d: "M 50 6 Q 72 24 72 56 V 76 H 28 V 56 Q 28 24 50 6 Z", c: 1 }, { d: "M 28 58 L 14 80 H 28 M 72 58 L 86 80 H 72", c: 1 }, { d: "M 50 30 A 8 8 0 1 1 49.9 30 M 42 84 L 50 96 L 58 84", c: 2 }],
  smiley: [{ d: "M 50 8 A 42 42 0 1 1 49.9 8", c: 1 }, { d: "M 36 38 V 44 M 64 38 V 44 M 30 60 Q 50 80 70 60", c: 2 }],
  lock: [{ d: "M 26 46 H 74 Q 80 46 80 52 V 86 Q 80 92 74 92 H 26 Q 20 92 20 86 V 52 Q 20 46 26 46 Z", c: 1 }, { d: "M 34 46 V 32 Q 34 14 50 14 Q 66 14 66 32 V 46", c: 1 }, { d: "M 50 62 V 74", c: 2 }],
  scribble: [{ d: "M 14 60 C 24 20 46 20 50 52 S 76 90 88 40", c: 1 }, { d: "M 20 84 C 40 70 60 96 82 78", c: 2 }],
};

const punch = (f: number, cues: number[], k = 0.03) => cues.reduce((s, c) => (f >= c && c > 0 ? s + k * Math.exp(-(f - c) / 5) : s), 0);
const pop = (f: number, at: number, k = 0.5) => { const t = (f - at) / 7; return t > 0 ? 1 + k * Math.max(0, 1 - back(t)) : 0; };
const accentText = (text: string, word: string | undefined, color: string) => {
  const i = word ? text.indexOf(word) : -1;
  if (!word || i < 0) return text;
  return <>{text.slice(0, i)}<span style={{ color, textShadow: `0 0 18px ${color}aa, ${TEXT_SHADOW}` }}>{word}</span>{text.slice(i + word.length)}</>;
};

// a neon word: tube-font letters with a coloured tube edge and a white-hot core; only the spill is soft
const NeonWord: React.FC<{ text: string; color: string; size: number; on: number }> = ({ text, color, size, on }) => {
  const lit = on > 0.05;
  return (
    <div style={{ position: "relative", fontFamily: TUBE, fontSize: size, lineHeight: 1.05, whiteSpace: "nowrap", textAlign: "center" }}>
      <div style={{ position: "absolute", inset: 0, color, filter: `blur(${size * 0.12}px)`, opacity: 0.6 * on }}>{text}</div>
      <div style={{ position: "relative", color: lit ? "#FFF8FC" : "#e3e6ea", WebkitTextStroke: `${Math.max(2, size * 0.06)}px ${lit ? color : "#c9cdd2"}`, paintOrder: "stroke fill", textShadow: lit ? `0 0 ${size * 0.035}px ${color}, 0 0 ${size * 0.1}px ${color}99` : "none", opacity: lit ? 1 : 0.45 }}>{text}</div>
    </div>
  );
};
const wordSize = (t: string, max = 170, width = 780) => Math.min(max, width / (Math.max(3, t.length) * 0.56));

const IconSvg: React.FC<{ name: string; size: number; c1: string; c2: string; on: number; on2?: number; draw?: number; x: number; y: number }> = ({ name, size, c1, c2, on, on2, draw = 1, x, y }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: "absolute", left: x - size / 2, top: y - size / 2, overflow: "visible" }}>
    {(ICONS[name] ?? []).map((ic, i) => <Tube key={i} d={ic.d} color={ic.c === 1 ? c1 : c2} w={3.6} on={ic.c === 1 ? on : on2 ?? on} draw={draw} />)}
  </svg>
);

const LogoPill: React.FC<{ logo: string; kicker?: string; color: string }> = ({ logo, kicker, color }) => (
  <>
    <div style={{ position: "absolute", top: 58, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ padding: "14px 30px", borderRadius: 40, background: "rgba(6,7,11,0.72)", boxShadow: "0 6px 18px rgba(0,0,0,0.3)" }}>
        <Img src={staticFile(logo)} style={{ width: 270, height: 45, display: "block" }} />
      </div>
    </div>
    {kicker ? (
      <div style={{ position: "absolute", top: 160, left: 0, right: 0, textAlign: "center", fontFamily: MONT, fontWeight: 900, fontSize: 36, letterSpacing: 5, color: "#fff", textShadow: TEXT_SHADOW }}>
        <span style={{ color }}>●</span>&nbsp; {kicker}
      </div>
    ) : null}
  </>
);

const Big: React.FC<{ f: number; at: number; top: number; size?: number; children: React.ReactNode; k?: number }> = ({ f, at, top, size = 118, children, k = 0.45 }) => (
  <div style={{ position: "absolute", top, left: 60, right: 60, textAlign: "center", fontFamily: ANTON, fontSize: size, lineHeight: 1.04, color: "#fff", textShadow: TEXT_SHADOW, opacity: f >= at ? 1 : 0, transform: `scale(${pop(f, at, k) || 1})` }}>{children}</div>
);

// ---------- scenes (f is local; cues are local) ----------
type SP = { s: Scene; f: number; len: number; logo: string };

const HookScene: React.FC<SP> = ({ s, f, len, logo }) => {
  const c1 = col(s.color), c2 = col(s.color2);
  const on = powerOn(f, 2);
  return (
    <>
      <LogoPill logo={logo} kicker={s.kicker} color={c1} />
      <Acrylic x={250} y={340} w={580} h={520} r={60} tint={c1} />
      {s.icon ? <IconSvg name={s.icon} size={380} c1={c1} c2={c2} on={on} on2={powerOn(f, 6)} x={540} y={600} /> : null}
      {s.signWord ? <div style={{ position: "absolute", top: 600 - wordSize(s.signWord, 300, 460) * 0.55, left: 0, right: 0, display: "flex", justifyContent: "center" }}><NeonWord text={s.signWord} color={c1} size={wordSize(s.signWord, 300, 460)} on={on} /></div> : null}
      <div style={{ position: "absolute", top: 960, left: 60, right: 60, display: "flex", flexDirection: "column", alignItems: "center", gap: 30, textAlign: "center", fontFamily: ANTON, color: "#fff", textShadow: TEXT_SHADOW }}>
        <div style={{ fontSize: 112, lineHeight: 1.03, opacity: f >= s.cues.t1 ? 1 : 0, transform: `scale(${pop(f, s.cues.t1) || 1})` }}>{s.t1}</div>
        <div style={{ fontSize: Math.min(132, 960 / ((s.t2 ?? "").length * 0.47)), lineHeight: 1.03, opacity: f >= s.cues.t2 ? 1 : 0, transform: `scale(${pop(f, s.cues.t2) || 1})` }}>{accentText(s.t2 ?? "", s.accent, c1)}</div>
        {s.t3 ? <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 46, letterSpacing: 3, color: N.warm, opacity: f >= s.cues.t3 ? 1 : 0, transform: `scale(${pop(f, s.cues.t3) || 1})` }}>{s.t3}</div> : null}
      </div>
    </>
  );
};

// a comment types at the bottom, the word flies up onto the acrylic and powers on
const WordScene: React.FC<SP> = ({ s, f, logo }) => {
  const c1 = col(s.color);
  const { type, light } = s.cues;
  const text = s.comment ?? "";
  const typed = text.slice(0, Math.max(0, Math.floor((f - type) / 1.3)));
  const fly = smooth(Math.min(1, Math.max(0, (f - (light - 9)) / 9)));
  const on = powerOn(f, light);
  const size = wordSize(s.signWord ?? "", 170, 760);
  const liked = f >= light;
  return (
    <>
      <LogoPill logo={logo} kicker={s.kicker} color={c1} />
      <Acrylic x={100} y={400} w={880} h={420} r={50} tint={c1} />
      {f >= light - 9 ? (
        <div style={{ position: "absolute", top: 610 - size * 0.55, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `translateY(${(1 - fly) * 760}px) scale(${0.35 + 0.65 * fly})`, opacity: 0.4 + 0.6 * fly }}>
          <NeonWord text={s.signWord ?? ""} color={c1} size={size} on={on} />
        </div>
      ) : null}
      <Big f={f} at={light} top={900} size={96}>{accentText(s.t1 ?? "", s.accent, c1)}</Big>
      {/* the comment */}
      <div style={{ position: "absolute", top: 1240, left: 90, width: 900, height: 170, borderRadius: 32, background: "rgba(8,9,14,0.82)", border: "3px solid rgba(255,255,255,0.45)", boxShadow: "0 14px 30px rgba(0,0,0,0.35)", transform: `scale(${pop(f, type, 0.15) || 1})`, opacity: f >= type - 2 ? 1 : 0 }}>
        <div style={{ position: "absolute", left: 28, top: 30, width: 70, height: 70, borderRadius: 35, background: `linear-gradient(135deg, ${BRAND.violet}, ${BRAND.mint})` }} />
        <div style={{ position: "absolute", left: 120, top: 26, fontFamily: MONT, fontWeight: 900, fontSize: 30, color: "#ffffffbb" }}>@you</div>
        <div style={{ position: "absolute", left: 120, top: 66, right: 110, fontFamily: MONT, fontWeight: 800, fontSize: 48, color: "#fff", whiteSpace: "nowrap" }}>{typed}<span style={{ opacity: Math.floor(f / 8) % 2 ? 0 : 1, color: c1 }}>|</span></div>
        <svg width={60} height={60} viewBox="0 0 100 100" style={{ position: "absolute", right: 32, top: 54, transform: `scale(${liked ? 1 + 0.4 * Math.max(0, 1 - (f - light) / 7) : 1})` }}>
          <path d={ICONS.heart[0].d} fill={liked ? N.red : "none"} stroke={liked ? N.red : "#fff"} strokeWidth={7} />
        </svg>
      </div>
      <div style={{ position: "absolute", top: 1440, left: 0, right: 0, textAlign: "center", fontFamily: MONT, fontWeight: 900, fontSize: 36, letterSpacing: 4, color: "#ffffffcc", textShadow: TEXT_SHADOW, opacity: f >= light + 6 ? 1 : 0 }}>YOUR COMMENT &nbsp;→&nbsp; OUR NEON</div>
    </>
  );
};

const RuleScene: React.FC<SP> = ({ s, f, logo }) => {
  const c1 = col(s.color), c2 = col(s.color2);
  const on = powerOn(f, 2);
  const beat = 1 + 0.05 * Math.max(0, Math.sin(f / 5));
  return (
    <>
      <LogoPill logo={logo} kicker={s.kicker} color={c1} />
      <Acrylic x={310} y={330} w={460} h={440} r={56} tint={c1} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${beat})`, transformOrigin: "540px 550px" }}>
        <IconSvg name="heart" size={320} c1={c1} c2={c2} on={on} x={540} y={552} />
      </div>
      <Big f={f} at={s.cues.t1} top={880} size={92}>{s.t1}</Big>
      <Big f={f} at={s.cues.t2} top={1010} size={138}>{accentText(s.t2 ?? "", s.accent, c1)}</Big>
      <Big f={f} at={s.cues.t3} top={1180} size={104}>{s.t3}</Big>
      <div style={{ position: "absolute", top: 1360, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: f >= s.cues.t3 + 8 ? 1 : 0 }}>
        <div style={{ padding: "14px 34px", borderRadius: 40, background: c1, fontFamily: MONT, fontWeight: 900, fontSize: 38, letterSpacing: 2, color: "#0b0c10", transform: `rotate(-2deg) scale(${pop(f, s.cues.t3 + 8, 0.3) || 1})` }}>MOST LIKES WINS THE LIGHT</div>
      </div>
    </>
  );
};

// a sign traces in unlit, 3-2-1, then powers on with its name
const GuessScene: React.FC<SP> = ({ s, f, logo }) => {
  const c1 = col(s.color), c2 = col(s.color2);
  const { start, c3, c2: cTwo, c1: cOne, reveal } = s.cues;
  const draw = f >= reveal ? 1 : Math.min(0.86, Math.max(0.02, ((f - start) / Math.max(1, reveal - start)) * 0.9));
  const on = powerOn(f, reveal);
  const n = f >= cOne ? "1" : f >= cTwo ? "2" : f >= c3 ? "3" : "";
  const ringT = f < c3 ? 1 : Math.max(0, 1 - (f - c3) / Math.max(1, reveal - c3));
  const R = 92, CIRC = 2 * Math.PI * R;
  return (
    <>
      <LogoPill logo={logo} kicker={s.round} color={c1} />
      <Acrylic x={190} y={300} w={700} h={640} r={60} tint={c1} />
      <IconSvg name={s.icon ?? "heart"} size={500} c1={c1} c2={c2} on={on} on2={powerOn(f, reveal + 4)} draw={draw} x={540} y={620} />
      {f < reveal ? (
        <>
          <div style={{ position: "absolute", top: 1010, left: 0, right: 0, textAlign: "center", fontFamily: ANTON, fontSize: 96, color: "#fff", textShadow: TEXT_SHADOW }}>GUESS IT!</div>
          <svg width={240} height={240} style={{ position: "absolute", left: 420, top: 1150 }}>
            <circle cx={120} cy={120} r={R} fill="rgba(8,9,14,0.6)" stroke="rgba(255,255,255,0.2)" strokeWidth={14} />
            <circle cx={120} cy={120} r={R} fill="none" stroke={c1} strokeWidth={14} strokeLinecap="round" strokeDasharray={`${CIRC * ringT} ${CIRC}`} transform="rotate(-90 120 120)" />
          </svg>
          <div style={{ position: "absolute", top: 1170, left: 0, right: 0, textAlign: "center", fontFamily: ANTON, fontSize: 150, lineHeight: 1.2, color: "#fff", transform: `scale(${pop(f, n === "3" ? c3 : n === "2" ? cTwo : cOne, 0.5) || 1})` }}>{n || "?"}</div>
        </>
      ) : (
        <div style={{ position: "absolute", top: 1060, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${pop(f, reveal, 0.4) || 1})` }}>
          <NeonWord text={s.label ?? ""} color={c1} size={wordSize(s.label ?? "", 190, 820)} on={powerOn(f, reveal + 2)} />
        </div>
      )}
    </>
  );
};

const LockedScene: React.FC<SP> = ({ s, f, logo }) => {
  const c1 = col(s.color), c2 = col(s.color2);
  const shake = f >= s.cues.t2 && f < s.cues.t2 + 8 ? Math.sin(f * 2.2) * 8 * (1 - (f - s.cues.t2) / 8) : 0;
  return (
    <>
      <LogoPill logo={logo} kicker={s.round} color={c1} />
      <Acrylic x={190} y={300} w={700} h={640} r={60} tint={c1} />
      {/* frosted acrylic cover over the secret sign (no blurred tubes: the sign simply isn't shown yet) */}
      <div style={{ position: "absolute", left: 230, top: 340, width: 620, height: 560, borderRadius: 40, background: `linear-gradient(160deg, rgba(255,255,255,0.34), rgba(255,255,255,0.16) 55%, ${c2}22)`, border: "2px solid rgba(255,255,255,0.5)", boxShadow: "inset 0 2px 0 rgba(255,255,255,0.5)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.25, mixBlendMode: "overlay" }}>
        <filter id="frost"><feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves={2} seed={4} /></filter>
        <rect x={230} y={340} width={620} height={560} rx={40} filter="url(#frost)" />
      </svg>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${shake}px)` }}>
        <IconSvg name="lock" size={260} c1={c1} c2={N.warm} on={powerOn(f, 4)} x={540} y={620} />
      </div>
      <Big f={f} at={s.cues.t1} top={1020} size={150}>{accentText(s.t1 ?? "", s.accent, c1)}</Big>
      <Big f={f} at={s.cues.t2} top={1200} size={92}>{s.t2}</Big>
    </>
  );
};

const TagScene: React.FC<SP> = ({ s, f, logo }) => {
  const c1 = col(s.color), c2 = col(s.color2);
  const { type, sign, line } = s.cues;
  const size = wordSize(s.signWord ?? "", 150, 720);
  const caret = Math.floor(f / 8) % 2 === 0;
  return (
    <>
      <LogoPill logo={logo} kicker={s.round} color={c1} />
      <Acrylic x={150} y={290} w={780} h={620} r={56} tint={c1} />
      <IconSvg name={s.icon ?? "star"} size={270} c1={c1} c2={c2} on={powerOn(f, sign)} on2={powerOn(f, sign + 4)} x={540} y={500} />
      <div style={{ position: "absolute", top: 700, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <NeonWord text={s.signWord ?? ""} color={c1} size={size} on={powerOn(f, sign + 6)} />
      </div>
      <Big f={f} at={type} top={980} size={128}>{accentText(s.t1 ?? "", s.accent, c1)}</Big>
      <div style={{ position: "absolute", top: 1150, left: 80, right: 80, textAlign: "center", fontFamily: MONT, fontWeight: 800, fontSize: 50, lineHeight: 1.25, color: "#fff", textShadow: TEXT_SHADOW, opacity: f >= line ? 1 : 0, transform: `translateY(${f >= line ? (1 - Math.min(1, back((f - line) / 7))) * 24 : 24}px)` }}>{s.t2}</div>
      <div style={{ position: "absolute", top: 1330, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: f >= line + 10 ? 1 : 0, transform: `scale(${pop(f, line + 10, 0.3) || 1})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "18px 36px", borderRadius: 44, background: "rgba(8,9,14,0.82)", border: `3px solid ${c1}`, fontFamily: MONT, fontWeight: 900, fontSize: 42, color: "#fff" }}>
          TAG YOUR <span style={{ color: c1 }}>{(s.t1 ?? "").replace(/^THE /, "")}</span> <span style={{ color: c1 }}>@</span><span style={{ opacity: caret ? 1 : 0 }}>|</span>
        </div>
      </div>
    </>
  );
};

const LogoScene: React.FC<SP> = ({ s, f }) => {
  const on = powerOn(f, 4);
  const soon = powerOn(f, 22);
  const c1 = col(s.color);
  return (
    <>
      <Acrylic x={90} y={420} w={900} h={760} tint={BRAND.mint} />
      <div style={{ position: "absolute", top: 490, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
        <BrandMark height={300} on={on} glowK={0.45} />
        <div style={{ position: "relative", width: 860, height: 143 }}>
          <BrandWordmark width={860} neon={on} stack={on >= 0.8 ? 1 : 0} the={on >= 0.8 ? 1 : 0} glowK={0.4} />
        </div>
      </div>
      <div style={{ position: "absolute", top: 1290, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <NeonWord text="COMING SOON" color={c1} size={120} on={soon} />
      </div>
    </>
  );
};

const EndScene: React.FC<SP & { offs?: number[] }> = ({ s, f, logo, offs }) => {
  const c1 = col(s.color), c2 = col(s.color2);
  const { q1, q2, act } = s.cues;
  const actsOn = f >= act - 4;
  const lowerOut = actsOn ? Math.max(0, 1 - (f - (act - 4)) / 4) : 1;
  const sample = s.sample ?? "";
  const typed = sample.slice(0, Math.max(0, Math.floor((f - q1 - 10) / 1.1)));
  const boxIn = smooth(Math.min(1, Math.max(0, (f - q1 - 6) / 8)));
  const arrowY = Math.abs(Math.sin(f / 6)) * -16;
  const done = typed.length === sample.length;
  return (
    <>
      <LogoPill logo={logo} kicker="COMING SOON" color={c1} />
      <Acrylic x={360} y={250} w={360} h={340} r={46} tint={c1} />
      {s.icon ? <IconSvg name={s.icon} size={250} c1={c1} c2={c2} on={powerOn(f, 3)} on2={powerOn(f, 7)} x={540} y={420} /> : null}
      {s.signWord ? <div style={{ position: "absolute", top: 420 - 120, left: 0, right: 0, display: "flex", justifyContent: "center" }}><NeonWord text={s.signWord} color={c1} size={210} on={powerOn(f, 3)} /></div> : null}
      <Big f={f} at={q1} top={680} size={112} k={0.35}>{accentText(s.t1 ?? "", s.accent, c1)}</Big>
      <div style={{ opacity: lowerOut }}>
        <div style={{ position: "absolute", top: 1110, left: 110, width: 860, height: 240, borderRadius: 30, background: "rgba(8,9,14,0.8)", border: "3px solid rgba(255,255,255,0.5)", boxShadow: "0 14px 30px rgba(0,0,0,0.35)", opacity: boxIn, transform: `translateY(${(1 - boxIn) * 60}px)` }}>
          <div style={{ position: "absolute", top: 26, left: 30, display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 54, height: 54, borderRadius: 27, background: `linear-gradient(135deg, ${BRAND.violet}, ${BRAND.mint})` }} />
            <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 30, color: "#ffffffaa" }}>Add a comment...</div>
          </div>
          <div style={{ position: "absolute", top: 112, left: 34, right: 150, fontFamily: MONT, fontWeight: 800, fontSize: 44, lineHeight: 1.2, color: "#fff" }}>
            {typed}<span style={{ opacity: Math.floor(f / 8) % 2 === 0 ? 1 : 0, color: c1 }}>|</span>
          </div>
          <div style={{ position: "absolute", right: 28, bottom: 30, padding: "10px 22px", borderRadius: 22, background: done ? c1 : "rgba(255,255,255,0.15)", fontFamily: MONT, fontWeight: 900, fontSize: 28, color: done ? "#0b0c10" : "#ffffff88" }}>POST</div>
        </div>
        <div style={{ position: "absolute", top: 1420, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 22, opacity: f >= q2 ? 1 : 0, transform: `scale(${pop(f, q2, 0.4) || 1})` }}>
          <svg width={56} height={62} viewBox="0 0 70 70" style={{ transform: `translateY(${arrowY}px)` }}><path d="M 35 6 L 35 56 M 14 36 L 35 58 L 56 36" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></svg>
          <div style={{ fontFamily: ANTON, fontSize: 84, color: "#fff", textShadow: TEXT_SHADOW }}>{s.cta ?? "COMMENT BELOW"}</div>
          <svg width={56} height={62} viewBox="0 0 70 70" style={{ transform: `translateY(${arrowY}px)` }}><path d="M 35 6 L 35 56 M 14 36 L 35 58 L 56 36" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      </div>
      {actsOn ? <ActSign f={f} at={act} offs={offs} tag="SO YOU DON'T MISS THE LAUNCH" /> : null}
    </>
  );
};

const SCENES: Record<Scene["type"], React.FC<SP & { offs?: number[] }>> = {
  hook: HookScene, word: WordScene, rule: RuleScene, guess: GuessScene, locked: LockedScene, tag: TagScene, logo: LogoScene, end: EndScene,
};

const SceneFrame: React.FC<{ s: Scene; from: number; first: boolean; logo: string; offs?: number[] }> = ({ s, from, first, logo, offs }) => {
  const f = useCurrentFrame();
  const len = s.end - from;
  const local: Scene = { ...s, cues: Object.fromEntries(Object.entries(s.cues).map(([k, v]) => [k, v - from])) };
  const C = SCENES[s.type];
  const c1 = col(s.color);
  const zoom = 1 + 0.035 * (f / Math.max(1, len)) + punch(f, Object.values(local.cues));
  const jolt = Object.values(local.cues).some((c) => f >= c && f < c + 4 && c > 0) ? (random(`j${s.start}${f}`) - 0.5) * 6 : 0;
  const body = (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Wall color={WALL[s.wall]} glow={c1} on={0.85} cy={s.type === "end" ? 430 : 600} />
      <AbsoluteFill style={{ transform: `translate(${jolt}px, ${jolt * 0.5}px) scale(${zoom})`, transformOrigin: "50% 40%" }}>
        <C s={local} f={f} len={len} logo={logo} offs={offs} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
  return first ? body : <Wipe f={f} color={c1}>{body}</Wipe>;
};

export const NeonComingSoon: React.FC<ComingSoonProps> = (p) => (
  <LogoContext.Provider value={{ wordmark: p.logoWordmark, mark: p.logoMark }}>
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {p.scenes.map((s, i) => {
        const from = i === 0 ? 0 : s.start - WIPE;
        return (
          <Sequence key={i} from={from} durationInFrames={s.end - from}>
            <SceneFrame s={s} from={from} first={i === 0} logo={p.logoWordmark} offs={p.actOffs} />
          </Sequence>
        );
      })}
      {p.vo.map((v, i) => (
        <Sequence key={`v${i}`} from={v.at} durationInFrames={v.dur + 6}>
          <Audio src={staticFile(v.src)} volume={p.voiceVolume ?? 1} />
        </Sequence>
      ))}
    </AbsoluteFill>
  </LogoContext.Provider>
);
