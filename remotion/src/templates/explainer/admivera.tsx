// "adm" scenes: Admivera week-1 reels (Dec 2026). One brand (navy / saffron / mint, "admivera" wordmark, "Compare
// before you pay"), five different LOOKS so no two reels share a layout:
//   compare  - paper board, University A vs B columns, rows fill in, a stamp slams on one column
//   night    - window on a city, sky turns from day to night as the wall clock runs, sticky notes on the wall,
//              a laptop on the desk shows the photo
//   form     - clipboard with an admission form "LEARNER #001": fields type in, boxes tick, photo slot
//   calc     - phone calculator: the sum builds on the display, keys light as they are "pressed"
//   browser  - a counsellor's browser: URL types in, checklist rows spin then turn ✓ / ✗, a cursor follows
// Shared retention: footer "END MEIN" unlock bar (step n / total), punch-zoom on cue words, "AAGE:" teaser in the
// last 1.6 s, and an end card (tag a friend + DM keyword). No emojis, no SFX.
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";
import { AbsoluteFill, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { FullImg } from "../../components/FullImg";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";
import { MicLook } from "./admivera-mic";

const CAVEAT = loadCaveat("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;
const NAVY = "#0E1B3D";
const SAFF = "#FF6B2C";
const MINT = "#14A57E";
const SKY = "#3A6FF7";
const RED = "#E5484D";
const SUN = "#F2B705";
const PAPER = "#F7F5F0";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

type Row = { text?: string; label?: string; a?: string; b?: string; aOk?: boolean; bOk?: boolean; ok?: boolean | null; cue?: string; value?: string };
export type AdmStep = {
  look: "compare" | "night" | "form" | "calc" | "browser" | "board" | "mic";
  stage?: "before" | "bridge" | "after";
  status?: string;
  pass?: { course: string; via: string; dur: string; sem: string; cue?: string };
  comment?: { word: string; reply: string; cue?: string; tagCue?: string };
  source?: string;
  n?: number;
  total?: number;
  loop?: string; // footer unlock label, e.g. "5 STEP CHECK"
  kicker?: string;
  title?: string;
  cue?: string;
  rows?: Row[];
  stamp?: { text: string; cue?: string; ok?: boolean; side?: "a" | "b" };
  photo?: { asset: string; label?: string; cue?: string };
  clock?: [number, number];
  url?: string;
  badge?: string;
  next?: string;
  end?: { ask: string; handle?: string; dm: string; cue?: string; dmCue?: string };
};

const useAdm = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const s = (props.scene as any).adm as AdmStep;
  const words = props.words as Word[] | undefined;
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const rows = s.rows ?? [];
  const ats: number[] = [];
  rows.forEach((r, i) => {
    const prev = i ? ats[i - 1] : 0;
    ats.push(Math.max(i ? prev + 6 : 8, cue(r.cue, prev, prev + (i ? 34 : 24))));
  });
  const tAt = cue(s.cue, 0, 4);
  const last = ats.length ? ats[ats.length - 1] : tAt;
  const stampAt = s.stamp ? cue(s.stamp.cue, last + 4, last + 26) : 99999;
  const photoAt = s.photo ? cue(s.photo.cue, 0, 0) : 99999;
  return { frame, fps, dur: durationInFrames, font: theme.headlineFont, s, rows, ats, tAt, stampAt, photoAt, src, cue };
};

// ---------------------------------------------------------------- shared chrome
const Wordmark: React.FC<{ dark?: boolean; size?: number }> = ({ dark, size = 46 }) => {
  const theme = useTheme();
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, color: dark ? "#fff" : NAVY, letterSpacing: "-0.02em" }}>
      <div style={{ width: size * 0.9, height: size * 0.9, borderRadius: size * 0.25, background: `linear-gradient(135deg, ${SAFF}, #FF9A5C)`, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: size * 0.62 }}>A</div>
      admivera
    </div>
  );
};

const Header: React.FC<{ dark?: boolean }> = ({ dark }) => {
  const theme = useTheme();
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 46, display: "flex", alignItems: "center", justifyContent: "space-between", zIndex: 20 }}>
      <Wordmark dark={dark} />
      <div style={{ padding: "10px 22px", borderRadius: 999, border: `3px solid ${dark ? "#ffffff55" : NAVY + "33"}`, fontFamily: theme.headlineFont, fontWeight: 800, fontSize: 26, color: dark ? "#fff" : NAVY, letterSpacing: 1 }}>COMPARE BEFORE YOU PAY</div>
    </div>
  );
};

const Footer: React.FC<{ s: AdmStep; dark?: boolean }> = ({ s, dark }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const total = s.total ?? 6;
  const n = s.n ?? 1;
  const p0 = (n - 1) / total;
  const p1 = n / total;
  const p = interpolate(frame, [0, durationInFrames], [p0, p1], clamp);
  const done = n >= total;
  return (
    <div style={{ position: "absolute", left: 50, right: 50, bottom: 44, zIndex: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 26, letterSpacing: 2, color: dark ? "#fff" : NAVY, marginBottom: 10 }}>
        <span>{done ? "UNLOCKED: " : "END MEIN: "}<span style={{ color: SAFF }}>{s.loop ?? "FREE COMPARE"}</span></span>
        <span style={{ opacity: 0.7 }}>{n}/{total}</span>
      </div>
      <div style={{ height: 22, borderRadius: 11, backgroundColor: dark ? "#ffffff22" : NAVY + "18", overflow: "hidden", position: "relative" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${p * 100}%`, borderRadius: 11, background: `linear-gradient(90deg, ${SAFF}, ${SUN})` }} />
        {Array.from({ length: total - 1 }, (_, i) => <div key={i} style={{ position: "absolute", top: 0, bottom: 0, left: `${((i + 1) / total) * 100}%`, width: 4, backgroundColor: dark ? NAVY : PAPER }} />)}
      </div>
    </div>
  );
};

const NextTag: React.FC<{ text?: string; top?: number }> = ({ text, top = 150 }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const at = durationInFrames - Math.round(1.6 * fps);
  if (!text || frame < at) return null;
  return (
    <div style={{ position: "absolute", right: 40, top, zIndex: 25, transform: `rotate(4deg) scale(${pop(frame, at, fps, 10)})`, transformOrigin: "right top" }}>
      <div style={{ padding: "14px 26px", borderRadius: 16, backgroundColor: SUN, boxShadow: "0 8px 0 #00000033", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 34, color: NAVY }}>
        AAGE: <EmphasisText text={text} emphasisColor={RED} />
      </div>
    </div>
  );
};

// camera punch on every cue
const Punch: React.FC<{ at: number[]; children: React.ReactNode }> = ({ at, children }) => {
  const frame = useCurrentFrame();
  let z = 1;
  for (const a of at) if (frame >= a && frame < a + 12) z = Math.max(z, 1 + 0.035 * Math.sin(((frame - a) / 12) * Math.PI));
  return <AbsoluteFill style={{ transform: `scale(${z})` }}>{children}</AbsoluteFill>;
};

const Title: React.FC<{ text?: string; kicker?: string; at: number; top: number; color?: string; size?: number; em?: string; right?: number }> = ({ text, kicker, at, top, color = NAVY, size = 84, em = SAFF, right = 60 }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  if (!text) return null;
  const words = text.split(" ");
  return (
    <div style={{ position: "absolute", left: 60, right, top, zIndex: 6 }}>
      {kicker && <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, letterSpacing: 4, color: em, marginBottom: 8, opacity: frame >= at ? 1 : 0 }}>{kicker}</div>}
      <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1.02, color, letterSpacing: "-0.02em" }}>
        {words.map((w, i) => {
          const a = at + i * 3;
          const k = interpolate(frame, [a, a + 7], [0, 1], { ...clamp, easing: ease });
          const emph = w.startsWith("*") || w.endsWith("*");
          return <span key={i} style={{ display: "inline-block", marginRight: "0.22em", opacity: k, transform: `translateY(${(1 - k) * 40}px)`, color: emph ? em : undefined }}>{w.replace(/\*/g, "")}</span>;
        })}
      </div>
    </div>
  );
};

const Stamp: React.FC<{ text: string; at: number; ok?: boolean; style?: React.CSSProperties }> = ({ text, at, ok, style }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  if (frame < at) return null;
  const k = interpolate(frame - at, [0, 6], [2.4, 1], clamp);
  const c = ok ? MINT : RED;
  return (
    <div style={{ position: "absolute", zIndex: 12, padding: "8px 30px", border: `8px solid ${c}`, borderRadius: 14, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 70, color: c, backgroundColor: "#ffffffd9", transform: `rotate(${ok ? -6 : 8}deg) scale(${k})`, opacity: interpolate(frame - at, [0, 3], [0, 1], clamp), ...style }}>{text}</div>
  );
};

const Burst: React.FC<{ at: number; x: number; y: number }> = ({ at, x, y }) => {
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < 0 || f > 30) return null;
  return (
    <>
      {Array.from({ length: 22 }, (_, i) => {
        const a = random(`b${i}${at}`) * Math.PI * 2;
        const v = 10 + random(`v${i}${at}`) * 14;
        return <div key={i} style={{ position: "absolute", zIndex: 13, left: x + Math.cos(a) * v * f, top: y + Math.sin(a) * v * f + 0.6 * f * f, width: 16, height: 16, borderRadius: i % 2 ? 8 : 2, backgroundColor: [SAFF, SUN, MINT, SKY][i % 4], opacity: interpolate(f, [18, 30], [1, 0], clamp) }} />;
      })}
    </>
  );
};

const Mark: React.FC<{ ok?: boolean | null; size?: number }> = ({ ok, size = 54 }) => {
  if (ok === undefined || ok === null) return <div style={{ width: size, height: size }} />;
  return (
    <div style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: ok ? MINT : RED, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
      <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 20 20">
        {ok ? <path d="M3 10.5 L8 15 L17 5" stroke="#fff" strokeWidth={3.4} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M4 4 L16 16 M16 4 L4 16" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" />}
      </svg>
    </div>
  );
};

// end card, drawn on top of any look
const EndCard: React.FC<{ s: AdmStep; dark?: boolean; projectPath?: string }> = ({ s, dark, projectPath }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const e = s.end!;
  const handle = e.handle ?? "@dost_ka_naam";
  const typed = Math.max(0, Math.min(handle.length, Math.floor((frame - 34) / 2)));
  const dmAt = Math.min(durationInFrames - 40, 70);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 470, zIndex: 8 }}>
      <div style={{ padding: "34px 40px", borderRadius: 34, backgroundColor: "#fff", boxShadow: "0 24px 60px #0E1B3D33", transform: `scale(${pop(frame, 14, fps, 12)})` }}>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 800, fontSize: 28, letterSpacing: 3, color: SAFF }}>TAG KARO</div>
        <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 14, padding: "18px 24px", borderRadius: 18, backgroundColor: PAPER, border: `3px solid ${NAVY}22` }}>
          <div style={{ width: 58, height: 58, borderRadius: 29, background: `linear-gradient(135deg, ${SKY}, ${MINT})` }} />
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 800, fontSize: 46, color: SKY }}>{handle.slice(0, typed)}<span style={{ opacity: frame % 20 < 10 ? 1 : 0 }}>|</span></div>
        </div>
      </div>
      {frame >= dmAt && (
        <div style={{ marginTop: 30, padding: "30px 40px", borderRadius: 34, background: `linear-gradient(135deg, ${NAVY}, #1F3A7A)`, transform: `scale(${pop(frame, dmAt, fps, 11)})`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 800, fontSize: 28, letterSpacing: 3, color: "#ffffffaa" }}>FREE COUNSELLING</div>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, color: "#fff" }}>DM karo: <span style={{ color: SUN }}>{e.dm}</span></div>
          </div>
          <div style={{ width: 96, height: 96, borderRadius: 26, backgroundColor: SAFF, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + 0.06 * Math.sin(frame / 5)})` }}>
            <svg width="56" height="56" viewBox="0 0 24 24"><path d="M2 12 L22 3 L15 22 L11 13 Z" fill="#fff" /></svg>
          </div>
        </div>
      )}
      {s.photo && frame >= dmAt + 10 && <div style={{ position: "relative", marginTop: 30, height: 330, borderRadius: 28, overflow: "hidden", opacity: interpolate(frame, [dmAt + 10, dmAt + 20], [0, 1], clamp) }}><FullImg src={staticFile(assetSrc(s.photo.asset, projectPath ?? ""))} from={dmAt + 10} /></div>}
      {frame >= dmAt + 16 && <div style={{ marginTop: 34, display: "flex", justifyContent: "center", opacity: interpolate(frame, [dmAt + 16, dmAt + 26], [0, 1], clamp) }}><Wordmark dark={dark} size={58} /></div>}
    </div>
  );
};

// ---------------------------------------------------------------- look: compare
const CompareLook: React.FC<SceneProps> = (props) => {
  const { frame, fps, font, s, rows, ats, tAt, stampAt, photoAt, src } = useAdm(props);
  const colX = [60, 560];
  const colW = 460;
  return (
    <AbsoluteFill style={{ backgroundColor: PAPER, backgroundImage: `radial-gradient(${NAVY}12 2px, transparent 2px)`, backgroundSize: "36px 36px" }}>
      <Header />
      <Punch at={[tAt, ...ats, stampAt]}>
        <Title text={s.title} kicker={s.kicker} at={tAt} top={170} size={78} />
        {s.photo && frame >= photoAt && !s.end && rows.length === 0 && (
          <div style={{ position: "absolute", left: 60, right: 60, top: 420, height: 900, borderRadius: 28, overflow: "hidden", opacity: interpolate(frame - photoAt, [0, 8], [0, 1], clamp) }}>
            <FullImg src={src(s.photo.asset)!} from={photoAt} />
            {s.photo.label && <div style={{ position: "absolute", left: 20, bottom: 18, padding: "6px 16px", borderRadius: 10, backgroundColor: "#000a", color: "#fff", fontFamily: font, fontWeight: 700, fontSize: 26 }}>{s.photo.label}</div>}
          </div>
        )}
        {!s.end && rows.length > 0 && (
          <>
            {["UNIVERSITY A", "UNIVERSITY B"].map((h, c) => {
              const top = 420;
              return (
                <div key={c} style={{ position: "absolute", left: colX[c], width: colW, top, height: 110 + rows.length * 200 + 30, borderRadius: 30, backgroundColor: "#fff", border: `4px solid ${c ? SKY : SAFF}`, boxShadow: "0 14px 0 #0E1B3D14", transform: `translateY(${interpolate(frame, [0, 12], [80, 0], { ...clamp, easing: ease })}px)` }}>
                  <div style={{ padding: "18px 0", textAlign: "center", borderRadius: "26px 26px 0 0", backgroundColor: c ? SKY : SAFF, color: "#fff", fontFamily: font, fontWeight: 900, fontSize: 36, letterSpacing: 2 }}>{h}</div>
                </div>
              );
            })}
            {rows.map((r, i) => {
              if (frame < ats[i]) return null;
              const top = 545 + i * 200;
              const k = pop(frame, ats[i], fps, 12);
              return (
                <div key={i} style={{ position: "absolute", left: 60, right: 60, top, zIndex: 5 }}>
                  <div style={{ display: "flex", justifyContent: "center" }}><div style={{ padding: "6px 22px", borderRadius: 999, backgroundColor: NAVY, fontFamily: font, fontWeight: 800, fontSize: 28, color: "#fff", letterSpacing: 1, transform: `scale(${k})` }}>{r.label}</div></div>
                  <div style={{ display: "flex", gap: 40, marginTop: 18 }}>
                    {[{ t: r.a, ok: r.aOk }, { t: r.b, ok: r.bOk }].map((v, c) => (
                      <div key={c} style={{ flex: 1, display: "flex", alignItems: "center", gap: 14, padding: "0 26px", transform: `scale(${k})` }}>
                        <Mark ok={v.ok} size={70} />
                        <span style={{ fontFamily: font, fontWeight: 900, fontSize: 58, color: NAVY }}>{v.t}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
            {s.stamp && <Stamp text={s.stamp.text} at={stampAt} ok={s.stamp.ok} style={{ left: s.stamp.side === "a" ? 110 : 600, top: 560 + rows.length * 200 - 130 }} />}
            {s.stamp && <Burst at={stampAt} x={s.stamp.side === "a" ? 290 : 790} y={560 + rows.length * 200 - 90} />}
            {s.photo && frame >= photoAt && (
              <div style={{ position: "absolute", left: 60, right: 60, top: 420 + 110 + rows.length * 200 + 60, bottom: 470, borderRadius: 28, overflow: "hidden", border: `4px solid ${NAVY}`, opacity: interpolate(frame - photoAt, [0, 8], [0, 1], clamp) }}>
                <FullImg src={src(s.photo.asset)!} from={photoAt} />
                {s.photo.label && <div style={{ position: "absolute", left: 20, bottom: 18, padding: "6px 16px", borderRadius: 10, backgroundColor: "#000a", color: "#fff", fontFamily: font, fontWeight: 700, fontSize: 26 }}>{s.photo.label}</div>}
              </div>
            )}
          </>
        )}
        {s.end && <EndCard s={s} projectPath={props.projectPath} />}
      </Punch>
      <NextTag text={s.next} />
      <Footer s={s} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- look: night
const Clock: React.FC<{ h: number; x: number; y: number; r: number }> = ({ h, x, y, r }) => {
  const hr = ((h % 12) / 12) * 360;
  const mn = ((h % 1) * 360);
  const theme = useTheme();
  const label = `${Math.floor(h) % 24 > 12 ? Math.floor(h) % 12 : Math.floor(h) % 24}:${String(Math.floor((h % 1) * 60)).padStart(2, "0")} ${Math.floor(h) % 24 >= 12 ? "PM" : "AM"}`;
  return (
    <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, zIndex: 4 }}>
      <svg width={r * 2} height={r * 2} viewBox="-100 -100 200 200">
        <circle r="96" fill="#fff" stroke={NAVY} strokeWidth="8" />
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1="0" y1="-80" x2="0" y2={i % 3 ? -72 : -64} stroke={NAVY} strokeWidth={i % 3 ? 4 : 7} transform={`rotate(${i * 30})`} />)}
        <line x1="0" y1="8" x2="0" y2="-46" stroke={NAVY} strokeWidth="9" strokeLinecap="round" transform={`rotate(${hr})`} />
        <line x1="0" y1="10" x2="0" y2="-70" stroke={SAFF} strokeWidth="5" strokeLinecap="round" transform={`rotate(${mn})`} />
        <circle r="8" fill={SAFF} />
      </svg>
      <div style={{ textAlign: "center", marginTop: 8, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: "#fff", textShadow: "0 3px 0 #0006" }}>{label}</div>
    </div>
  );
};

const NightLook: React.FC<SceneProps> = (props) => {
  const { frame, fps, dur, font, s, rows, ats, tAt, stampAt, photoAt, src } = useAdm(props);
  const [h0, h1] = s.clock ?? [22, 22.3];
  const h = interpolate(frame, [0, dur], [h0, h1], clamp);
  const night = h >= 12 ? interpolate(h, [16, 19.5], [0, 1], clamp) : interpolate(h, [5, 7], [1, 0], clamp);
  const day = Math.min(1, Math.max(0, 1 - night));
  const sky = `linear-gradient(180deg, ${mix("#7EC8FF", "#0B1330", night)}, ${mix("#CFEFFF", "#27306B", night)})`;
  const notes = ["#FFE37A", "#FFB8A1", "#A8F0D4", "#BFD4FF"];
  return (
    <AbsoluteFill style={{ backgroundColor: "#2A2238" }}>
      {/* window */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1500, background: sky }}>
        {night > 0.3 && Array.from({ length: 40 }, (_, i) => <div key={i} style={{ position: "absolute", left: random(`sx${i}`) * 1080, top: random(`sy${i}`) * 600, width: 5, height: 5, borderRadius: 3, backgroundColor: "#fff", opacity: (night - 0.3) * (0.4 + 0.6 * Math.abs(Math.sin(frame / 9 + i))) }} />)}
        <div style={{ position: "absolute", left: 600, top: 420 + night * 40, width: 110, height: 110, borderRadius: 55, backgroundColor: night > 0.5 ? "#F4F1DE" : "#FFD34D", boxShadow: `0 0 80px ${night > 0.5 ? "#F4F1DE88" : "#FFD34D"}` }} />
        {Array.from({ length: 12 }, (_, i) => {
          const w = 70 + random(`bw${i}`) * 60;
          const bh = 260 + random(`bh${i}`) * 380;
          const x = i * 92 - 20;
          return (
            <div key={i} style={{ position: "absolute", left: x, bottom: 300, width: w, height: bh, backgroundColor: mix("#5A6E9A", "#141A38", night) }}>
              {Array.from({ length: 10 }, (_, j) => <div key={j} style={{ position: "absolute", left: 10 + (j % 3) * 20, top: 16 + Math.floor(j / 3) * 40, width: 12, height: 20, backgroundColor: random(`wl${i}${j}`) < 0.5 + night * 0.3 ? "#FFD97A" : "#00000033", opacity: 0.3 + night * 0.7 }} />)}
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 300, backgroundColor: mix("#C9A57A", "#3B2A22", night) }} />
      </div>
      {/* window frame */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1500, border: "30px solid #3B2F4A", boxSizing: "border-box", zIndex: 2 }} />
      <Header dark />
      <Punch at={[tAt, ...ats, stampAt]}>
        <Clock h={h} x={905} y={300} r={105} />
        <Title text={s.title} kicker={s.kicker} at={tAt} top={170} size={66} color="#fff" em={SUN} right={250} />
        {/* desk + laptop */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1180, height: 300, backgroundColor: "#6B4A33", zIndex: 3, boxShadow: "0 -10px 0 #8A6244" }} />
        {!s.end && (
          <div style={{ position: "absolute", left: 250, top: 880, width: 580, zIndex: 4 }}>
            <div style={{ height: 330, borderRadius: "22px 22px 0 0", backgroundColor: "#1C2333", padding: 16, boxSizing: "border-box", boxShadow: night > 0.5 ? "0 0 90px #8FB2FF88" : undefined }}>
              <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 10, overflow: "hidden", backgroundColor: "#DCE7FF" }}>
                {s.photo && frame >= photoAt && <FullImg src={src(s.photo.asset)!} from={photoAt} />}
                {s.photo?.label && <div style={{ position: "absolute", left: 12, bottom: 10, padding: "4px 12px", borderRadius: 8, backgroundColor: "#000a", color: "#fff", fontFamily: font, fontWeight: 700, fontSize: 22 }}>{s.photo.label}</div>}
              </div>
            </div>
            <div style={{ height: 34, marginLeft: -40, marginRight: -40, borderRadius: "0 0 20px 20px", backgroundColor: "#9AA3B5" }} />
          </div>
        )}
        {/* sticky notes on the wall */}
        {!s.end && rows.map((r, i) => {
          if (frame < ats[i]) return null;
          const k = pop(frame, ats[i], fps, 10);
          const left = i % 2 ? 560 : 80;
          const top = 520 + Math.floor(i / 2) * 175;
          return (
            <div key={i} style={{ position: "absolute", left, top, width: 440, zIndex: 5, padding: "22px 26px", backgroundColor: notes[i % 4], boxShadow: "0 12px 18px #0005", transform: `rotate(${i % 2 ? 3 : -3}deg) scale(${k})`, fontFamily: font, fontWeight: 800, fontSize: 38, lineHeight: 1.1, color: NAVY }}>
              <div style={{ position: "absolute", left: 190, top: -14, width: 60, height: 26, backgroundColor: "#ffffff99" }} />
              <EmphasisText text={r.text ?? ""} emphasisColor={RED} />
            </div>
          );
        })}
        {s.stamp && <Stamp text={s.stamp.text} at={stampAt} ok={s.stamp.ok} style={{ left: 300, top: 980 }} />}
        {s.stamp && <Burst at={stampAt} x={540} y={1030} />}
        {s.end && <EndCard s={s} dark projectPath={props.projectPath} />}
      </Punch>
      <NextTag text={s.next} />
      <Footer s={s} dark />
      {day > 2 && null}
    </AbsoluteFill>
  );
};

const mix = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(",")})`;
};

// ---------------------------------------------------------------- look: form
const FormLook: React.FC<SceneProps> = (props) => {
  const { frame, fps, font, s, rows, ats, tAt, stampAt, photoAt, src } = useAdm(props);
  const enter = interpolate(frame, [0, 12], [1, 0], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ background: "linear-gradient(160deg, #C98B52, #A86A38)" }}>
      {Array.from({ length: 14 }, (_, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: i * 140, height: 3, backgroundColor: "#00000014" }} />)}
      <Header dark />
      <Punch at={[tAt, ...ats, stampAt]}>
        {/* clipboard */}
        <div style={{ position: "absolute", left: 50, right: 50, top: 150, bottom: 160, borderRadius: 36, backgroundColor: "#7A4A26", transform: `translateY(${enter * 300}px) rotate(${enter * -4}deg)` }}>
          <div style={{ position: "absolute", left: 30, right: 30, top: 70, bottom: 30, backgroundColor: "#fff", borderRadius: 10, boxShadow: "0 6px 0 #0002" }} />
          <div style={{ position: "absolute", left: 340, width: 300, top: -20, height: 90, borderRadius: 18, background: "linear-gradient(#D8DCE4, #9AA2B2)", boxShadow: "0 6px 0 #0003" }} />
        </div>
        <div style={{ position: "absolute", left: 110, right: 110, top: 250, transform: `translateY(${enter * 300}px)`, zIndex: 3 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontFamily: font, fontWeight: 900, fontSize: 30, letterSpacing: 3, color: SAFF }}>{s.kicker ?? "ADMIVERA · LEARNER FORM"}</div>
              <div style={{ fontFamily: font, fontWeight: 900, fontSize: 64, lineHeight: 1.02, color: NAVY, maxWidth: 560, marginTop: 6 }}>{frame >= tAt && <EmphasisText text={s.title ?? ""} emphasisColor={SAFF} />}</div>
            </div>
            <div style={{ position: "relative", width: 230, height: 280, border: `4px dashed ${NAVY}55`, borderRadius: 12, overflow: "hidden", flex: "none" }}>
              {false ? null : (
                <svg width="230" height="280" viewBox="0 0 230 280"><circle cx="115" cy="105" r="52" fill={NAVY + "22"} /><path d="M30 270 C40 190 190 190 200 270 Z" fill={NAVY + "22"} /><text x="115" y="128" textAnchor="middle" fontSize="72" fontWeight="900" fill={SAFF} fontFamily={font}>?</text></svg>
              )}
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: 4, backgroundColor: NAVY, color: "#fff", textAlign: "center", fontFamily: font, fontWeight: 800, fontSize: 20 }}>PHOTO</div>
            </div>
          </div>
          {!s.end && rows.map((r, i) => {
            const on = frame >= ats[i];
            const val = r.value ?? "";
            const n = on ? Math.min(val.length, Math.floor((frame - ats[i]) / 1.2)) : 0;
            return (
              <div key={i} style={{ marginTop: i ? 40 : 70, display: "flex", alignItems: "center", gap: 26 }}>
                <div style={{ width: 76, height: 76, border: `5px solid ${NAVY}`, borderRadius: 10, flex: "none", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {on && r.ok !== null && <svg width="66" height="66" viewBox="0 0 20 20" style={{ transform: `scale(${pop(frame, ats[i] + 4, fps, 9)})` }}><path d="M3 10.5 L8 15 L17 4" stroke={r.ok === false ? RED : MINT} strokeWidth={3.6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                </div>
                <div style={{ flex: 1, borderBottom: `3px solid ${NAVY}33`, paddingBottom: 8 }}>
                  <div style={{ fontFamily: font, fontWeight: 800, fontSize: 32, color: NAVY + "88", letterSpacing: 1 }}>{r.label}</div>
                  <div style={{ fontFamily: CAVEAT, fontWeight: 700, fontSize: 72, lineHeight: 1.1, color: SKY, minHeight: 80 }}>{val.slice(0, n)}</div>
                </div>
              </div>
            );
          })}
        </div>
        {s.photo && !s.end && frame >= photoAt && (
          <div style={{ position: "absolute", left: 120, top: 1080, width: 520, height: 390, padding: "18px 18px 60px", backgroundColor: "#fff", boxShadow: "0 14px 30px #0005", transform: `rotate(-4deg) scale(${pop(frame, photoAt, fps, 12)})`, zIndex: 4 }}>
            <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}><FullImg src={src(s.photo.asset)!} from={photoAt} /></div>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 12, textAlign: "center", fontFamily: CAVEAT, fontWeight: 700, fontSize: 34, color: NAVY }}>{s.photo.label}</div>
            <div style={{ position: "absolute", left: 230, top: -24, width: 60, height: 70, border: `8px solid #9AA2B2`, borderRadius: 30, borderBottom: "none" }} />
          </div>
        )}
        {s.stamp && <Stamp text={s.stamp.text} at={stampAt} ok={s.stamp.ok} style={{ left: 560, top: 1200 }} />}
        {s.stamp && <Burst at={stampAt} x={760} y={1250} />}
        {s.end && <EndCard s={s} projectPath={props.projectPath} />}
      </Punch>
      <NextTag text={s.next} />
      <Footer s={s} dark />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- look: calc
const KEYS = ["C", "%", "÷", "×", "7", "8", "9", "−", "4", "5", "6", "+", "1", "2", "3", "=", "0", ",", ".", "₹"];
const CalcLook: React.FC<SceneProps> = (props) => {
  const { frame, fps, font, s, rows, ats, tAt, stampAt } = useAdm(props);
  // which keys are lit: chars of the row that is typing now
  const cur = ats.filter((a) => frame >= a).length - 1;
  const typing = cur >= 0 ? (rows[cur].text ?? "") : "";
  const tf = cur >= 0 ? frame - ats[cur] : -1;
  const ch = tf >= 0 && tf < typing.length * 2 ? typing[Math.floor(tf / 2)] : "";
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 30% 20%, #23407F, ${NAVY} 70%)` }}>
      <Header dark />
      <Punch at={[tAt, ...ats, stampAt]}>
        <Title text={s.title} kicker={s.kicker} at={tAt} top={160} size={68} color="#fff" em={SUN} />
        {s.badge && <div style={{ position: "absolute", right: 60, top: 160, padding: "8px 18px", borderRadius: 10, backgroundColor: SUN, fontFamily: font, fontWeight: 900, fontSize: 24, color: NAVY, transform: "rotate(3deg)" }}>{s.badge}</div>}
        {!s.end && (
          <div style={{ position: "absolute", left: 170, width: 740, top: 400, height: 1080, borderRadius: 80, backgroundColor: "#111522", border: "10px solid #2E3550", boxShadow: "0 30px 80px #0008", transform: `translateY(${interpolate(frame, [0, 12], [120, 0], { ...clamp, easing: ease })}px)` }}>
            <div style={{ position: "absolute", left: 300, top: 20, width: 120, height: 30, borderRadius: 15, backgroundColor: "#000" }} />
            {/* display */}
            <div style={{ position: "absolute", left: 40, right: 40, top: 80, height: 400, display: "flex", flexDirection: "column", justifyContent: "flex-end", alignItems: "flex-end", gap: 4 }}>
              {rows.map((r, i) => {
                if (frame < ats[i]) return null;
                const t = r.text ?? "";
                const n = Math.min(t.length, Math.floor((frame - ats[i]) / 2) + 1);
                const isRes = r.ok === true;
                const latest = i === rows.length - 1 || frame < ats[i + 1];
                return <div key={i} style={{ fontFamily: font, fontWeight: isRes ? 900 : 600, fontSize: isRes ? 110 : latest ? 72 : 50, whiteSpace: "nowrap", color: isRes ? SUN : latest ? "#fff" : "#ffffff77", lineHeight: 1.05, textAlign: "right" }}>{t.slice(0, n)}{r.label && n >= t.length ? <span style={{ fontSize: 34, color: "#ffffffaa", marginLeft: 12 }}>{r.label}</span> : null}</div>;
              })}
            </div>
            {/* keypad */}
            <div style={{ position: "absolute", left: 40, right: 40, top: 500, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
              {KEYS.map((k) => {
                const lit = ch === k || (k === "−" && ch === "-") || (k === "×" && ch === "x");
                const op = ["÷", "×", "−", "+", "="].includes(k);
                return <div key={k} style={{ height: 88, borderRadius: 44, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: font, fontWeight: 700, fontSize: 46, color: "#fff", backgroundColor: lit ? "#fff" : op ? SAFF : ["C", "%"].includes(k) ? "#5A6178" : "#2C3246", ...(lit ? { color: NAVY, transform: "scale(0.92)" } : {}) }}>{k}</div>;
              })}
            </div>
          </div>
        )}
        {s.stamp && <Stamp text={s.stamp.text} at={stampAt} ok={s.stamp.ok} style={{ left: 260, top: 520 }} />}
        {s.stamp && <Burst at={stampAt} x={540} y={580} />}
        {s.end && <EndCard s={s} dark projectPath={props.projectPath} />}
      </Punch>
      <NextTag text={s.next} />
      <Footer s={s} dark />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- look: browser
const BrowserLook: React.FC<SceneProps> = (props) => {
  const { frame, fps, font, s, rows, ats, tAt, stampAt, photoAt, src } = useAdm(props);
  const url = s.url ?? "admivera.com/check";
  const typed = Math.min(url.length, Math.max(0, Math.floor((frame - 4) / 1.3)));
  const cur = Math.max(0, ats.filter((a) => frame >= a).length - 1);
  const cx = interpolate(frame, [ats[cur] ?? 0, (ats[cur] ?? 0) + 10], [700, 880], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ background: "linear-gradient(135deg, #1D2C5C, #0E1B3D)" }}>
      {Array.from({ length: 8 }, (_, i) => <div key={i} style={{ position: "absolute", left: (i * 173) % 1080, top: 200 + ((i * 311) % 1300), width: 220, height: 220, borderRadius: 110, backgroundColor: [SAFF, SKY, MINT][i % 3] + "14" }} />)}
      <Header dark />
      <Punch at={[tAt, ...ats, stampAt]}>
        <div style={{ position: "absolute", left: 40, right: 40, top: 150, bottom: 150, borderRadius: 28, backgroundColor: "#fff", overflow: "hidden", boxShadow: "0 30px 80px #0007", transform: `scale(${interpolate(frame, [0, 10], [0.9, 1], { ...clamp, easing: ease })})` }}>
          {/* tab strip */}
          <div style={{ height: 70, backgroundColor: "#E7EAF2", display: "flex", alignItems: "flex-end", gap: 8, paddingLeft: 110 }}>
            {[0, 1, 2].map((d) => <div key={d} style={{ position: "absolute", left: 26 + d * 30, top: 26, width: 18, height: 18, borderRadius: 9, backgroundColor: [RED, SUN, MINT][d] }} />)}
            <div style={{ padding: "12px 26px", borderRadius: "14px 14px 0 0", backgroundColor: "#fff", fontFamily: font, fontWeight: 700, fontSize: 24, color: NAVY }}>{s.kicker ?? "Admivera check"}</div>
            <div style={{ padding: "12px 26px", fontFamily: font, fontWeight: 600, fontSize: 24, color: "#8A93A8" }}>Notes</div>
          </div>
          {/* url bar */}
          <div style={{ margin: "16px 24px", padding: "14px 24px", borderRadius: 999, backgroundColor: "#F1F3F8", display: "flex", alignItems: "center", gap: 14, fontFamily: font, fontWeight: 600, fontSize: 30, color: NAVY }}>
            <svg width="26" height="26" viewBox="0 0 20 20"><rect x="4" y="9" width="12" height="9" rx="2" fill={MINT} /><path d="M7 9 V6 a3 3 0 0 1 6 0 V9" stroke={MINT} strokeWidth="2.4" fill="none" /></svg>
            {url.slice(0, typed)}<span style={{ opacity: frame % 20 < 10 && typed < url.length ? 1 : 0 }}>|</span>
          </div>
          {/* page */}
          {s.photo && frame >= photoAt && !s.end && (
            <div style={{ position: "absolute", left: 24, right: 24, top: rows.length ? 330 + rows.length * 150 + (s.stamp ? 150 : 10) : 170, bottom: rows.length ? 330 : 700, borderRadius: 18, overflow: "hidden", border: `3px solid ${NAVY}22` }}>
              <FullImg src={src(s.photo.asset)!} from={photoAt} />
              {s.photo.label && <div style={{ position: "absolute", left: 16, bottom: 14, padding: "4px 14px", borderRadius: 8, backgroundColor: "#000a", color: "#fff", fontFamily: font, fontWeight: 700, fontSize: 24 }}>{s.photo.label}</div>}
            </div>
          )}
        </div>
        <Title text={s.title} at={tAt} top={s.end || rows.length ? 330 : 1110} size={66} />
        {!s.end && rows.map((r, i) => {
          if (frame < ats[i]) return null;
          const resolved = frame >= ats[i] + 16;
          const top = 470 + i * 150;
          return (
            <div key={i} style={{ position: "absolute", left: 80, right: 80, top, height: 124, zIndex: 4, display: "flex", alignItems: "center", gap: 22, padding: "0 24px", borderRadius: 20, backgroundColor: resolved ? (r.ok === false ? "#FDE7E8" : r.ok ? "#E3F6EF" : "#F1F3F8") : "#F1F3F8", transform: `translateX(${interpolate(frame - ats[i], [0, 8], [60, 0], { ...clamp, easing: ease })}px)`, opacity: interpolate(frame - ats[i], [0, 6], [0, 1], clamp) }}>
              {resolved ? <Mark ok={r.ok} size={68} /> : <div style={{ width: 68, height: 68, borderRadius: 34, border: `7px solid ${SKY}33`, borderTopColor: SKY, transform: `rotate(${(frame - ats[i]) * 30}deg)`, boxSizing: "border-box" }} />}
              <span style={{ fontFamily: font, fontWeight: 800, fontSize: 48, color: NAVY }}><EmphasisText text={r.text ?? ""} emphasisColor={SAFF} /></span>
            </div>
          );
        })}
        {!s.end && rows.length > 0 && (
          <svg width="56" height="70" viewBox="0 0 20 25" style={{ position: "absolute", left: cx, top: 470 + cur * 150 + 56, zIndex: 9 }}><path d="M2 1 L2 20 L7 15 L10 23 L13 22 L10 14 L17 14 Z" fill="#fff" stroke={NAVY} strokeWidth="1.6" /></svg>
        )}
        {s.stamp && <Stamp text={s.stamp.text} at={stampAt} ok={s.stamp.ok} style={{ left: 330, top: 470 + rows.length * 150 + 20 }} />}
        {s.stamp && <Burst at={stampAt} x={540} y={470 + rows.length * 150 + 70} />}
        {s.end && <EndCard s={s} projectPath={props.projectPath} />}
      </Punch>
      <NextTag text={s.next} />
      <Footer s={s} dark />
    </AbsoluteFill>
  );
};


// ---------------------------------------------------------------- look: board (BAB as an airport departure board)
const FLAP_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const Flaps: React.FC<{ text: string; at: number; size?: number; color?: string }> = ({ text, at, size = 60, color = "#FFE9A8" }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  return (
    <div style={{ display: "flex", gap: 6, flexWrap: "nowrap" }}>
      {text.split("").map((c, i) => {
        const settle = at + 4 + i * 2;
        const f = frame - at;
        const shown = frame >= settle ? c : f < 0 ? " " : FLAP_CHARS[Math.floor(random(`f${i}${Math.floor(frame / 2)}`) * FLAP_CHARS.length)];
        const flipping = frame < settle && f >= 0;
        return (
          <div key={i} style={{ position: "relative", width: size * 0.78, height: size * 1.25, borderRadius: 6, backgroundColor: "#1B1E26", boxShadow: "inset 0 2px 0 #ffffff14, 0 3px 0 #000a", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 800, fontSize: size, color: c === " " ? "transparent" : color, overflow: "hidden", transform: flipping ? `scaleY(${0.75 + 0.25 * Math.abs(Math.sin(frame))})` : undefined }}>
            {shown}
            <div style={{ position: "absolute", left: 0, right: 0, top: "50%", height: 2, backgroundColor: "#000" }} />
          </div>
        );
      })}
    </div>
  );
};

const STAGE_COL = { before: RED, bridge: SAFF, after: MINT } as const;

const BoardLook: React.FC<SceneProps> = (props) => {
  const { frame, fps, dur, font, s, rows, ats, tAt, stampAt, photoAt, src, cue } = useAdm(props);
  const stage = s.stage ?? "before";
  const col = STAGE_COL[stage];
  const total = s.total ?? 8;
  const n = s.n ?? 1;
  const secs = Math.max(0, Math.round(interpolate(frame, [0, dur], [(total - n + 1) * 7, (total - n) * 7], clamp)));
  const passAt = s.pass ? cue(s.pass.cue, 0, 10) : 99999;
  const passK = interpolate(frame, [passAt, passAt + 14], [0, 1], { ...clamp, easing: ease });
  const grey = stage === "before" ? 1 : 0;
  const status = s.status ?? (stage === "before" ? "DELAYED" : stage === "after" ? "ON TIME" : "BOARDING");
  const blink = stage === "before" ? (Math.floor(frame / 12) % 2 ? 1 : 0.35) : 1;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #2A2F3A, #12141A 70%)" }}>
      {Array.from({ length: 6 }, (_, i) => <div key={i} style={{ position: "absolute", top: 0, left: 60 + i * 190, width: 110, height: 10, borderRadius: 5, backgroundColor: "#FFF6D8", boxShadow: "0 0 40px 14px #FFF6D855" }} />)}
      <Header dark />
      <Punch at={[tAt, ...ats, stampAt, passAt]}>
        {/* BAB stage tabs */}
        <div style={{ position: "absolute", left: 50, right: 50, top: 150, display: "flex", gap: 14 }}>
          {(["before", "after", "bridge"] as const).map((k) => {
            const on = k === stage;
            return <div key={k} style={{ flex: 1, padding: "14px 0", textAlign: "center", borderRadius: 16, fontFamily: font, fontWeight: 900, fontSize: 32, letterSpacing: 3, color: on ? "#fff" : "#ffffff55", backgroundColor: on ? STAGE_COL[k] : "#ffffff10", boxShadow: on ? `0 0 30px ${STAGE_COL[k]}88` : undefined, transform: on ? `scale(${pop(frame, 0, fps, 12) * 0.06 + 0.97})` : undefined }}>{k.toUpperCase()}</div>;
          })}
        </div>
        {/* board */}
        <div style={{ position: "absolute", left: 40, right: 40, top: 250, height: 640, borderRadius: 26, backgroundColor: "#0B0C10", border: "6px solid #3A3F4C", boxShadow: "0 20px 50px #000a", overflow: "hidden" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 28px", backgroundColor: "#FFD23F", fontFamily: font, fontWeight: 900, fontSize: 30, color: "#111", letterSpacing: 2 }}>
            <span>DEPARTURES · FLIGHT MBA-24</span>
            <span>BOARDING IN 00:{String(secs).padStart(2, "0")}</span>
          </div>
          {s.title && <div style={{ padding: "16px 28px 0", fontFamily: font, fontWeight: 900, fontSize: 56, lineHeight: 1.05, color: "#fff", opacity: interpolate(frame, [tAt, tAt + 8], [0, 1], clamp) }}><EmphasisText text={s.title} emphasisColor={col} /></div>}
          <div style={{ padding: "10px 28px" }}>
            {rows.map((r, i) => (
              <div key={i} style={{ marginTop: 22, opacity: frame >= ats[i] ? 1 : 0.18 }}>
                <div style={{ fontFamily: font, fontWeight: 800, fontSize: 26, letterSpacing: 3, color: col }}>{r.label}</div>
                <div style={{ marginTop: 6 }}><Flaps text={(r.text ?? "").toUpperCase()} at={ats[i]} size={rows.length > 2 ? 64 : rows.length > 1 ? 74 : 86} /></div>
              </div>
            ))}
          </div>
          <div style={{ position: "absolute", right: 24, bottom: 20, padding: "10px 22px", borderRadius: 10, backgroundColor: stage === "after" ? MINT : stage === "bridge" ? SAFF : RED, fontFamily: font, fontWeight: 900, fontSize: 34, color: "#fff", opacity: blink, letterSpacing: 2 }}>{status}</div>
          {s.source && <div style={{ position: "absolute", left: 28, bottom: 26, fontFamily: font, fontWeight: 700, fontSize: 22, color: "#ffffff88" }}>{s.source}</div>}
        </div>
        {/* gate window: photo, boarding pass, or the comment panel */}
        <div style={{ position: "absolute", left: 40, right: 40, top: 920, height: 520, borderRadius: 30, overflow: "hidden", border: "10px solid #4A505E", backgroundColor: "#000" }}>
          {s.photo && frame >= photoAt && <FullImg src={src(s.photo.asset)!} from={photoAt} filter={grey ? "grayscale(1) brightness(0.8)" : stage === "after" ? "saturate(1.25)" : undefined} />}
          {s.photo?.label && <div style={{ position: "absolute", left: 16, top: 14, padding: "4px 14px", borderRadius: 8, backgroundColor: "#000a", color: "#fff", fontFamily: font, fontWeight: 700, fontSize: 22 }}>{s.photo.label}</div>}
          <div style={{ position: "absolute", right: 16, top: 14, padding: "6px 16px", borderRadius: 8, backgroundColor: col, color: "#fff", fontFamily: font, fontWeight: 900, fontSize: 26 }}>GATE {String(n).padStart(2, "0")}</div>
          {s.pass && frame >= passAt && (
            <div style={{ position: "absolute", left: 40, right: 40, bottom: 30, height: 330, borderRadius: 26, backgroundColor: "#fff", boxShadow: "0 20px 40px #000a", transform: `translateY(${(1 - passK) * 420}px) rotate(${(1 - passK) * -6}deg)`, display: "flex", overflow: "hidden" }}>
              <div style={{ flex: 1, padding: "22px 30px" }}>
                <div style={{ fontFamily: font, fontWeight: 900, fontSize: 24, letterSpacing: 3, color: SAFF }}>BOARDING PASS · THE BRIDGE</div>
                <div style={{ fontFamily: font, fontWeight: 900, fontSize: 60, color: NAVY, lineHeight: 1.05, marginTop: 6 }}>{s.pass.course}</div>
                <div style={{ fontFamily: font, fontWeight: 800, fontSize: 32, color: NAVY + "cc", marginTop: 4 }}>{s.pass.via}</div>
                <div style={{ display: "flex", gap: 36, marginTop: 20 }}>
                  {[["DURATION", s.pass.dur], ["SEMESTERS", s.pass.sem], ["PASSENGER", "AAP"]].map(([a, b]) => <div key={a}><div style={{ fontFamily: font, fontWeight: 800, fontSize: 20, color: "#8A93A8", letterSpacing: 2 }}>{a}</div><div style={{ fontFamily: font, fontWeight: 900, fontSize: 36, color: NAVY }}>{b}</div></div>)}
                </div>
              </div>
              <div style={{ width: 150, borderLeft: "4px dashed #D5D9E2", display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: SAFF }}>
                <div style={{ display: "flex", gap: 4, transform: "rotate(90deg)" }}>{Array.from({ length: 26 }, (_, i) => <div key={i} style={{ width: random(`bc${i}`) < 0.5 ? 4 : 8, height: 90, backgroundColor: "#fff" }} />)}</div>
              </div>
            </div>
          )}
          {s.comment && <CommentPanel c={s.comment} cue={cue} />}
        </div>
        {s.stamp && <Stamp text={s.stamp.text} at={stampAt} ok={s.stamp.ok} style={{ left: 300, top: 760 }} />}
        {s.stamp && <Burst at={stampAt} x={540} y={810} />}
      </Punch>
      <NextTag text={s.next} top={868} />
      <Footer s={s} dark />
    </AbsoluteFill>
  );
};

const CommentPanel: React.FC<{ c: NonNullable<AdmStep["comment"]>; cue: (c: string | undefined, a: number, f: number) => number }> = ({ c, cue }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const at = cue(c.cue, 0, 40);
  const typed = Math.max(0, Math.min(c.word.length, Math.floor((frame - at) / 4)));
  const sent = at + c.word.length * 4 + 8;
  const replyAt = sent + 10;
  const tagAt = Math.min(durationInFrames - 30, cue(c.tagCue, replyAt, replyAt + 30));
  const bubble = (who: string, txt: React.ReactNode, colr: string, k: number, mine?: boolean) => (
    <div style={{ display: "flex", gap: 16, alignItems: "flex-start", marginTop: 18, transform: `scale(${k})`, transformOrigin: "left" }}>
      <div style={{ width: 64, height: 64, borderRadius: 32, flex: "none", background: mine ? `linear-gradient(135deg, ${SKY}, ${MINT})` : `linear-gradient(135deg, ${SAFF}, #FF9A5C)`, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 34 }}>{mine ? "" : "A"}</div>
      <div><div style={{ fontFamily: theme.headlineFont, fontWeight: 800, fontSize: 26, color: "#8A93A8" }}>{who}</div><div style={{ fontFamily: theme.headlineFont, fontWeight: 800, fontSize: 40, color: colr }}>{txt}</div></div>
    </div>
  );
  return (
    <div style={{ position: "absolute", inset: 0, backgroundColor: "#fff", padding: "22px 34px" }}>
      <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: NAVY, borderBottom: "2px solid #E3E6EE", paddingBottom: 10 }}>Comments</div>
      {frame >= sent && bubble("@aap", c.word, NAVY, pop(frame, sent, fps, 12), true)}
      {frame >= replyAt && bubble("@admivera", c.reply, SAFF, pop(frame, replyAt, fps, 12))}
      {frame >= tagAt && <div style={{ position: "absolute", right: 30, top: 18, padding: "8px 22px", borderRadius: 999, backgroundColor: SKY, color: "#fff", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 28, transform: `scale(${pop(frame, tagAt, fps, 10)}) rotate(3deg)` }}>+ TAG @dost</div>}
      <div style={{ position: "absolute", left: 30, right: 30, bottom: 22, display: "flex", alignItems: "center", gap: 16, padding: "14px 22px", borderRadius: 999, border: `4px solid ${frame >= at && frame < sent ? SAFF : "#E3E6EE"}` }}>
        <div style={{ flex: 1, fontFamily: theme.headlineFont, fontWeight: 800, fontSize: 40, color: NAVY }}>{frame < sent ? <>{c.word.slice(0, typed)}<span style={{ opacity: frame % 20 < 10 ? 1 : 0 }}>|</span></> : <span style={{ color: "#B5BBC8" }}>Comment karo...</span>}</div>
        <div style={{ padding: "8px 24px", borderRadius: 999, backgroundColor: SAFF, color: "#fff", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, transform: frame >= sent - 4 && frame < sent + 6 ? "scale(0.9)" : undefined }}>POST</div>
      </div>
    </div>
  );
};

export const AdmiveraScene: React.FC<SceneProps> = (props) => {
  const look = ((props.scene as any).adm as AdmStep)?.look ?? "compare";
  const L = { compare: CompareLook, night: NightLook, form: FormLook, calc: CalcLook, browser: BrowserLook, board: BoardLook, mic: MicLook }[look];
  return <L {...props} />;
};
