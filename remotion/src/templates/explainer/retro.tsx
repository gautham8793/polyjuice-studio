// "os" scenes: a retro 1-bit desktop ("AEM OS"). The reel plays as a vintage computer: dithered desktop, a
// menu bar with a clock, windows that zoom open from outline rectangles, a pointer that moves and clicks,
// and a locked file FOUNDER_TRICK.txt whose unlock bar fills across the whole reel (the open loop, p0 → p1).
// Photos always show whole (FullImg). Modes:
//   boot     the line typed in a window, "YE LINE YAAD HAI?", an "aired once" TV window, the locked file
//   info     a Get-Info style window: photo + rows on cue
//   shatter  a grey screen of identical figures; a hammer flies in and the screen cracks and falls
//   poll     an alert dialog with A/B/C buttons, comment bait
//   logo     the logo window + a club badge, emotional lines
//   lesson   FOUNDER_TRICK.txt unlocked: points typed, brand asset
// No emojis, no sound effects.
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { FullImg } from "../../components/FullImg";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { OsStep, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const MINT = "#32CEAD";
const BLUE = "#1A88D9";
const INK = "#111111";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const L = 50;
const W = 980;

const useOs = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const os = props.scene.os as OsStep;
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const words = props.words as Word[] | undefined;
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  return { frame, fps, dur: durationInFrames, theme, os, src, cue };
};

// Window chrome. Opens with the classic zoom-rectangle outlines, then the window pops.
const Win: React.FC<{ title: string; x: number; y: number; w: number; h: number; at: number; children?: React.ReactNode; dark?: boolean }> = ({ title, x, y, w, h, at, children, dark }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  const t = frame - at;
  if (t < 0) return null;
  const zoom = at <= 0 ? 1 : Math.min(1, t / 7);
  return (
    <>
      {at > 0 && t < 9 && [0, 1, 2].map((i) => {
        const k = Math.max(0, Math.min(1, (t - i * 1.5) / 7));
        if (k <= 0 || k >= 1) return null;
        return <div key={i} style={{ position: "absolute", left: x + (w / 2) * (1 - k), top: y + (h / 2) * (1 - k), width: w * k, height: h * k, border: `3px dotted ${INK}` }} />;
      })}
      {zoom >= 1 && (
        <div style={{ position: "absolute", left: x, top: y, width: w, height: h, backgroundColor: dark ? "#1D1D1F" : "#FFFFFF", border: `5px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}`, display: "flex", flexDirection: "column" }}>
          <div style={{ position: "relative", height: 56, flexShrink: 0, borderBottom: `5px solid ${INK}`, backgroundColor: "#FFFFFF", backgroundImage: `repeating-linear-gradient(180deg, ${INK} 0 3px, transparent 3px 8px)`, backgroundSize: "100% 40px", backgroundPosition: "0 8px", backgroundRepeat: "no-repeat", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ position: "absolute", left: 16, top: 12, width: 28, height: 28, backgroundColor: "#FFFFFF", border: `4px solid ${INK}` }} />
            <div style={{ padding: "0 18px", backgroundColor: "#FFFFFF", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 30, color: INK, letterSpacing: 1 }}>{title}</div>
          </div>
          <div style={{ position: "relative", flex: 1, overflow: "hidden" }}>{children}</div>
        </div>
      )}
    </>
  );
};

const Pointer: React.FC<{ path: { x: number; y: number; at: number; click?: boolean }[] }> = ({ path }) => {
  const frame = useCurrentFrame();
  if (!path.length) return null;
  let x = path[0].x;
  let y = path[0].y;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1];
    const b = path[i];
    const k = interpolate(frame, [b.at - 12, b.at], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
    if (frame >= b.at - 12) {
      x = a.x + (b.x - a.x) * k;
      y = a.y + (b.y - a.y) * k;
    }
  }
  const clicking = path.some((p) => p.click && frame >= p.at && frame < p.at + 6);
  return (
    <svg width="60" height="80" viewBox="0 0 30 40" style={{ position: "absolute", left: x, top: y, transform: `scale(${clicking ? 0.85 : 1})`, filter: "drop-shadow(3px 3px 0 #00000066)" }}>
      <path d="M2 2 L2 30 L9 23 L14 35 L19 33 L14 21 L24 21 Z" fill="#FFFFFF" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
    </svg>
  );
};

const Desktop: React.FC<{ os: OsStep; children: React.ReactNode }> = ({ os, children }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const p = interpolate(frame, [0, durationInFrames], [os.p0 ?? 0, os.p1 ?? 0], clamp);
  const open = p >= 0.999;
  const T = (os.t0 ?? 0) + frame / fps;
  const mm = 41 + Math.floor(T / 60);
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#A3AAAE", backgroundImage: `radial-gradient(#7E858A 1.4px, transparent 1.8px)`, backgroundSize: "6px 6px" }}>
      {/* menu bar */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 96, paddingTop: 30, backgroundColor: "#FFFFFF", borderBottom: `5px solid ${INK}`, display: "flex", alignItems: "center", gap: 34, paddingLeft: 40, paddingRight: 40, boxSizing: "border-box" }}>
        <div style={{ width: 44, height: 44, borderRadius: 10, background: `linear-gradient(135deg, ${BLUE}, ${MINT})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 20, color: "#FFFFFF" }}>AEM</div>
        {["File", "Kahani", "Trick"].map((m) => (
          <div key={m} style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 30, color: INK }}>{m}</div>
        ))}
        <div style={{ flex: 1 }} />
        <div style={{ fontFamily: "monospace", fontWeight: 900, fontSize: 30, color: INK }}>10:{String(mm % 60).padStart(2, "0")} AM</div>
      </div>
      {/* locked file + unlock bar */}
      <div style={{ position: "absolute", top: 120, left: L, width: W, height: 92, display: "flex", alignItems: "center", gap: 20, padding: "0 22px", backgroundColor: "#FFFFFF", border: `5px solid ${INK}`, boxShadow: `8px 8px 0 ${INK}`, boxSizing: "border-box" }}>
        <svg width="46" height="56" viewBox="0 0 46 56">
          <path d="M4 4 H30 L42 16 V52 H4 Z" fill="#FFFFFF" stroke={INK} strokeWidth="4" />
          <path d="M30 4 V16 H42" fill="none" stroke={INK} strokeWidth="4" />
          {!open && <rect x="14" y="30" width="18" height="14" rx="2" fill={INK} />}
          {!open && <path d="M17 30 V25 a6 6 0 0 1 12 0 V30" fill="none" stroke={INK} strokeWidth="3.5" />}
          {open && <path d="M12 36 l6 6 l12 -14" fill="none" stroke={MINT} strokeWidth="5" />}
        </svg>
        <div style={{ fontFamily: "monospace", fontWeight: 900, fontSize: 28, color: INK, whiteSpace: "nowrap" }}>FOUNDER_TRICK.txt</div>
        <div style={{ flex: 1, height: 30, border: `4px solid ${INK}`, backgroundColor: "#FFFFFF" }}>
          <div style={{ width: `${p * 100}%`, height: "100%", backgroundImage: `repeating-linear-gradient(90deg, ${INK} 0 10px, #555 10px 14px)`, backgroundColor: open ? MINT : undefined }} />
        </div>
        <div style={{ fontFamily: "monospace", fontWeight: 900, fontSize: 28, color: open ? "#0A7F66" : INK, width: 120, textAlign: "right" }}>{open ? "UNLOCKED" : `${Math.floor(p * 100)}%`}</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1545, bottom: 0, backgroundColor: "#1D1D1F", borderTop: `5px solid ${INK}` }} />
      {children}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 14, display: "flex" }}>
        <div style={{ flex: 1, backgroundColor: "#1D1D1F" }} />
        <div style={{ flex: 1, background: `linear-gradient(90deg, ${BLUE}, ${MINT})` }} />
      </div>
    </AbsoluteFill>
  );
};

const Typed: React.FC<{ text: string; at: number; speed?: number; size?: number; color?: string; emph?: string }> = ({ text, at, speed = 1.3, size = 64, color = INK, emph = BLUE }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  const plain = text.replace(/\*/g, "");
  const n = Math.floor(Math.max(0, frame - at) * speed);
  const shown = n >= plain.length;
  return (
    <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1.05, color, textTransform: "uppercase" }}>
      {shown ? <EmphasisText text={text} emphasisColor={emph} /> : <>{plain.slice(0, n)}<span style={{ opacity: Math.floor(frame / 8) % 2 ? 0 : 1 }}>_</span></>}
    </div>
  );
};

// ── modes ──
const Boot: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, os, cue, dur, src } = useOs(props);
  const hasIntro = !!os.intro;
  const qAt = hasIntro ? cue(os.introCue ?? "par", 20, 60) : -1;
  const tvAt = cue(os.cue ?? "ek", hasIntro ? qAt + 10 : 40, (hasIntro ? qAt : 0) + 50);
  const stampAt = cue(os.stampCue ?? "sirf", tvAt + 6, tvAt + 30);
  const lineAt = hasIntro ? cue(os.lineCue ?? "1984", stampAt + 6, stampAt + 40) : 2;
  const yaadAt = cue("ye", lineAt + 8, lineAt + 50);
  const lockAt = cue(os.endCue ?? "trick", yaadAt + 10, dur - 40);
  const logo = props.scene.logo;
  return (
    <Desktop os={os}>
      {hasIntro && (
        <Win title="APPLE.app" x={L} y={250} w={W} h={660} at={0}>
          <div style={{ position: "absolute", left: 40, top: 36, width: 540 }}>
            {logo && <Img src={src(logo.asset)!} style={{ width: 100 }} />}
            <div style={{ marginTop: 18 }}>
              <Typed text={os.intro ?? ""} at={4} speed={1.8} size={78} />
            </div>
          </div>
          {os.introPhoto && (
            <div style={{ position: "absolute", right: 30, top: 26, width: 330, height: 440, border: `5px solid ${INK}`, overflow: "hidden" }}>
              <FullImg src={src(os.introPhoto)!} />
            </div>
          )}
          {frame >= qAt && (
            <div style={{ position: "absolute", left: 30, right: 30, bottom: 30, padding: "14px 24px", backgroundColor: INK, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 50, color: "#FFFFFF", whiteSpace: "nowrap", textAlign: "center", transform: `scale(${pop(frame, qAt, fps, 9)})` }}>
              PAR YE CRAZE <span style={{ color: MINT }}>SHURU KAHAN SE?</span>
            </div>
          )}
        </Win>
      )}
      <Win title="AD_1984.tv" x={L + 60} y={hasIntro ? 940 : 730} w={W - 120} h={hasIntro ? 480 : 640} at={tvAt}>
        <AbsoluteFill style={{ backgroundColor: "#333" }}>
          <svg width="100%" height="100%">
            {Array.from({ length: 60 }, (_, i) => (
              <rect key={i} x={0} y={random(`st${i}${Math.floor(frame / 2)}`) * 600} width="100%" height={random(`sh${i}`) * 8 + 2} fill="#FFFFFF" opacity={random(`so${i}${frame}`) * 0.5} />
            ))}
          </svg>
        </AbsoluteFill>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div style={{ padding: "18px 36px", border: `8px solid #FFFFFF`, backgroundColor: "#000000AA", color: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 80, transform: `rotate(-6deg) scale(${interpolate(pop(frame, stampAt, fps, 8), [0, 1], [2, 1])})`, opacity: frame >= stampAt ? 1 : 0, textAlign: "center", lineHeight: 1 }}>
            EK AD.<br /><span style={{ color: MINT }}>SIRF 1 BAAR</span>
          </div>
        </AbsoluteFill>
      </Win>
      <Win title="LINE.txt" x={L + 30} y={hasIntro ? 300 : 260} w={W - 60} h={420} at={lineAt}>
        <div style={{ padding: "40px 44px" }}>
          <Typed text={os.line ?? ""} at={lineAt + 4} speed={1.6} size={88} />
          {frame >= yaadAt && <div style={{ marginTop: 30, display: "inline-block", padding: "12px 28px", backgroundColor: INK, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 50, color: "#FFFFFF", transform: `scale(${pop(frame, yaadAt, fps, 9)})` }}>YE LINE YAAD HAI?</div>}
        </div>
      </Win>
      {frame >= lockAt && (
        <div style={{ position: "absolute", top: 1440, right: L, padding: "12px 24px", backgroundColor: INK, color: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, transform: `scale(${pop(frame, lockAt, fps, 10)})` }}>
          TRICK <span style={{ color: MINT }}>END MEIN UNLOCK</span>
        </div>
      )}
      <Pointer path={[{ x: 900, y: 1300, at: 0 }, { x: 640, y: 760, at: Math.max(12, qAt), click: hasIntro }, { x: 560, y: 1100, at: tvAt, click: true }, { x: 600, y: 600, at: lineAt, click: true }, { x: 900, y: 1460, at: lockAt, click: true }]} />
    </Desktop>
  );
};

const Info: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, os, src, cue } = useOs(props);
  const rows = os.rows ?? [];
  const ats: number[] = [];
  rows.forEach((r, i) => ats.push(Math.max(i ? ats[i - 1] + 4 : 16, cue(r.cue, i ? ats[i - 1] : 0, i ? ats[i - 1] + 30 : 20))));
  const photo = os.photo ?? props.scene.visual?.asset;
  const ph = os.photoH ?? 760;
  return (
    <Desktop os={os}>
      <Win title={os.title ?? "INFO"} x={L} y={250} w={W} h={ph} at={2}>
        {photo && <FullImg src={src(photo)!} from={4} />}
      </Win>
      <Win title="GET INFO" x={L + 40} y={250 + ph + 24} w={W - 80} h={Math.max(300, 1520 - (250 + ph + 24))} at={10}>
        <div style={{ padding: "18px 30px" }}>
          {rows.map((r, i) => {
            const q = pop(frame, ats[i], fps, 13);
            return (
              <div key={i} style={{ display: "flex", alignItems: "baseline", gap: 18, padding: "8px 0", borderTop: i ? `3px dotted ${INK}55` : "none", opacity: Math.min(1, q * 2), transform: `translateX(${(1 - q) * -60}px)` }}>
                <div style={{ width: 190, flexShrink: 0, fontFamily: "monospace", fontWeight: 900, fontSize: 28, color: "#555" }}>{r.k}:</div>
                <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 50, lineHeight: 1.05, color: INK, textTransform: "uppercase" }}>
                  <EmphasisText text={r.v} emphasisColor={BLUE} />
                </div>
              </div>
            );
          })}
        </div>
      </Win>
      <Pointer path={[{ x: 980, y: 1500, at: 0 }, { x: 700, y: 900, at: ats[0] ?? 20 }, { x: 760, y: 1200, at: ats[rows.length - 1] ?? 40 }]} />
    </Desktop>
  );
};

const Shatter: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, os, cue, dur } = useOs(props);
  const runAt = cue(os.cue ?? "athlete", 20, 80);
  const hitAt = cue(os.endCue ?? "screen", runAt + 14, runAt + 50);
  const t = frame - hitAt;
  const cracked = t >= 0;
  const fall = Math.max(0, t - 10);
  const X = L;
  const Y = 260;
  const WW = W;
  const HH = 920;
  const shards = Array.from({ length: 14 }, (_, i) => ({ x: (i % 4) * 0.25 + random(`a${i}`) * 0.1, y: Math.floor(i / 4) * 0.27 + random(`b${i}`) * 0.1, r: random(`c${i}`) }));
  return (
    <Desktop os={os}>
      <Win title="GREY_DUNIYA.screen" x={X} y={Y} w={WW} h={HH} at={2} dark>
        {/* rows of identical grey figures watching */}
        {(!cracked || fall < 30) && (
          <AbsoluteFill style={{ backgroundColor: "#3B3E42", opacity: cracked ? interpolate(fall, [0, 24], [1, 0], clamp) : 1 }}>
            <div style={{ position: "absolute", top: 60, left: "50%", transform: "translateX(-50%)", width: 600, height: 360, backgroundColor: "#7D8489", border: "6px solid #222", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 90, color: "#2B2E31", letterSpacing: 8 }}>SAB SAME</div>
            {Array.from({ length: 3 }, (_, r) =>
              Array.from({ length: 7 }, (_, c) => (
                <svg key={`${r}-${c}`} width="110" height="130" viewBox="0 0 110 130" style={{ position: "absolute", left: 30 + c * 132 + (r % 2) * 30, top: 470 + r * 110 }}>
                  <circle cx="55" cy="38" r="26" fill="#8A9196" />
                  <path d="M12 130 Q12 70 55 70 Q98 70 98 130 Z" fill="#6E757A" />
                </svg>
              )),
            )}
          </AbsoluteFill>
        )}
        {/* runner + hammer */}
        {frame >= runAt && !cracked && (
          <svg width="300" height="300" viewBox="0 0 300 300" style={{ position: "absolute", left: interpolate(frame, [runAt, hitAt], [-260, 340], clamp), top: 470 }}>
            <circle cx="150" cy="60" r="28" fill="#FFFFFF" />
            <path d="M120 96 H180 V180 H120 Z" fill="#FFFFFF" />
            <rect x="120" y="150" width="60" height="34" fill="#DB0A40" />
            <line x1="130" y1="184" x2={110 + Math.sin(frame / 2) * 30} y2="270" stroke="#FFFFFF" strokeWidth="18" strokeLinecap="round" />
            <line x1="170" y1="184" x2={190 - Math.sin(frame / 2) * 30} y2="270" stroke="#FFFFFF" strokeWidth="18" strokeLinecap="round" />
            <g transform={`rotate(${interpolate(frame, [hitAt - 14, hitAt], [-40, 160], clamp)} 175 110)`}>
              <line x1="175" y1="110" x2="175" y2="0" stroke="#8B5A2B" strokeWidth="12" />
              <rect x="150" y="-20" width="50" height="34" fill="#CCCCCC" stroke="#333" strokeWidth="4" />
            </g>
          </svg>
        )}
        {cracked && (
          <>
            <AbsoluteFill style={{ backgroundColor: "#FFFFFF", opacity: interpolate(t, [0, 8], [1, 0], clamp) }} />
            {shards.map((s, i) => (
              <div key={i} style={{ position: "absolute", left: `${s.x * 100}%`, top: `${s.y * 100}%`, width: "26%", height: "28%", backgroundColor: "#7D8489", border: "3px solid #DDD", clipPath: `polygon(${10 + s.r * 20}% 0, 100% ${s.r * 30}%, ${80 - s.r * 20}% 100%, 0 ${60 + s.r * 30}%)`, transform: `translate(${(s.r - 0.5) * fall * 8}px, ${fall * fall * 0.6}px) rotate(${(s.r - 0.5) * fall * 4}deg)`, opacity: interpolate(fall, [0, 40], [1, 0], clamp) }} />
            ))}
            <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: interpolate(fall, [0, 20], [1, 0], clamp) }}>
              {Array.from({ length: 10 }, (_, i) => {
                const a = (i / 10) * Math.PI * 2;
                return <line key={i} x1="50%" y1="35%" x2={`${50 + Math.cos(a) * 70}%`} y2={`${35 + Math.sin(a) * 70}%`} stroke="#FFFFFF" strokeWidth="5" />;
              })}
            </svg>
            <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: interpolate(t, [16, 26], [0, 1], clamp) }}>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 150, color: "#FFFFFF", textAlign: "center", lineHeight: 0.95, transform: `scale(${pop(frame, hitAt + 16, fps, 8)})` }}>CHAKNA<br /><span style={{ color: MINT }}>CHOOR!</span></div>
            </AbsoluteFill>
          </>
        )}
      </Win>
      {os.note && <div style={{ position: "absolute", top: Y + HH + 30, left: L, width: W, textAlign: "center", fontFamily: "monospace", fontWeight: 900, fontSize: 28, color: INK, opacity: 0.8 }}>{os.note}</div>}
      <Pointer path={[{ x: 980, y: 1400, at: 0 }, { x: 1000, y: 1450, at: dur }]} />
    </Desktop>
  );
};

const Poll: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, os, cue } = useOs(props);
  const opts = os.options ?? [];
  const ats = opts.map((o, i) => cue(o.cue, 0, 24 + i * 20));
  const cAt = cue(os.endCue ?? "comment", ats[ats.length - 1] ?? 40, 90);
  return (
    <Desktop os={os}>
      <Win title="AAPKI BAARI" x={L} y={330} w={W} h={1050} at={2}>
        <div style={{ padding: "40px 44px", display: "flex", gap: 30 }}>
          <svg width="120" height="120" viewBox="0 0 120 120" style={{ flexShrink: 0 }}>
            <path d="M60 8 L114 108 H6 Z" fill="#FFFFFF" stroke={INK} strokeWidth="8" strokeLinejoin="round" />
            <rect x="54" y="42" width="12" height="36" fill={INK} />
            <rect x="54" y="86" width="12" height="12" fill={INK} />
          </svg>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 76, lineHeight: 1.03, color: INK, textTransform: "uppercase" }}>
            <EmphasisText text={os.question ?? ""} emphasisColor={BLUE} />
          </div>
        </div>
        <div style={{ padding: "0 44px", display: "flex", flexDirection: "column", gap: 24 }}>
          {opts.map((o, i) => {
            const q = pop(frame, ats[i], fps, 12);
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 24, padding: "20px 26px", border: `6px solid ${INK}`, borderRadius: 22, opacity: Math.min(1, q * 2), transform: `scale(${q})` }}>
                <div style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: INK, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 50, color: "#FFFFFF" }}>{String.fromCharCode(65 + i)}</div>
                <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 60, color: INK, textTransform: "uppercase" }}>{o.text}</div>
              </div>
            );
          })}
        </div>
        <div style={{ position: "absolute", left: 44, right: 44, bottom: 36, display: "flex", justifyContent: "flex-end", transform: `scale(${pop(frame, cAt, fps, 9)})` }}>
          <div style={{ padding: "16px 40px", border: `8px double ${INK}`, borderRadius: 20, backgroundColor: MINT, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 50, color: INK }}>COMMENT KARO</div>
        </div>
      </Win>
      <Pointer path={[{ x: 900, y: 1500, at: 0 }, { x: 700, y: 1300, at: cAt, click: true }]} />
    </Desktop>
  );
};

const Logo: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, os, src, cue } = useOs(props);
  const lines = os.lines ?? [];
  const ats: number[] = [];
  lines.forEach((l, i) => ats.push(Math.max(i ? ats[i - 1] + 4 : 4, cue(l.cue, i ? ats[i - 1] : 0, i ? ats[i - 1] + 40 : 6))));
  const badgeAt = cue(os.stampCue, ats[ats.length - 1] ?? 30, 120);
  return (
    <Desktop os={os}>
      <Win title={os.title ?? "LOGO"} x={L} y={250} w={W} h={640} at={2} dark>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          {os.photo && <Img src={src(os.photo)!} style={{ height: 440, transform: `scale(${pop(frame, 6, fps, 10)})` }} />}
        </AbsoluteFill>
        {frame >= badgeAt && (
          <div style={{ position: "absolute", right: 30, bottom: 30, padding: "14px 26px", border: `6px solid ${MINT}`, borderRadius: 999, color: MINT, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 52, transform: `rotate(-6deg) scale(${interpolate(pop(frame, badgeAt, fps, 8), [0, 1], [2, 1])})` }}>{os.stamp}</div>
        )}
      </Win>
      <Win title="KAHANI.txt" x={L + 40} y={920} w={W - 80} h={560} at={8}>
        <div style={{ padding: "26px 34px", display: "flex", flexDirection: "column", gap: 14 }}>
          {lines.map((l, i) => (frame >= ats[i] ? <Typed key={i} text={l.text} at={ats[i]} speed={2} size={i === lines.length - 1 ? 64 : 52} /> : null))}
        </div>
      </Win>
    </Desktop>
  );
};

const Lesson: React.FC<SceneProps> = (props) => {
  const { frame, fps, dur, theme, os, cue } = useOs(props);
  const pts = os.points ?? [];
  const ats: number[] = [];
  pts.forEach((p, i) => ats.push(Math.max(i ? ats[i - 1] + 6 : 14, cue(p.cue, i ? ats[i - 1] : 0, i ? ats[i - 1] + 30 : 20))));
  const assetAt = cue(os.assetCue, ats[ats.length - 1] ?? 20, dur - 40);
  return (
    <Desktop os={os}>
      <Win title="FOUNDER_TRICK.txt" x={L} y={250} w={W} h={1240} at={2}>
        <div style={{ padding: "36px 44px", display: "flex", flexDirection: "column", gap: 26 }}>
          <div style={{ display: "inline-flex", alignSelf: "flex-start", padding: "10px 22px", backgroundColor: MINT, fontFamily: "monospace", fontWeight: 900, fontSize: 32, color: INK, transform: `scale(${pop(frame, 4, fps, 9)})` }}>UNLOCKED</div>
          {pts.map((p, i) =>
            frame >= ats[i] ? (
              <div key={i} style={{ display: "flex", gap: 22, alignItems: "baseline" }}>
                <div style={{ fontFamily: "monospace", fontWeight: 900, fontSize: 44, color: BLUE }}>{i + 1}.</div>
                <Typed text={p.text} at={ats[i]} speed={2.2} size={60} />
              </div>
            ) : null,
          )}
        </div>
        {os.assetName && (
          <div style={{ position: "absolute", left: 40, right: 40, bottom: 40, padding: "22px 28px", backgroundColor: "#1D1D1F", border: `5px solid ${MINT}`, transform: `scale(${pop(frame, assetAt, fps, 10)})` }}>
            <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 28, letterSpacing: 4, color: MINT }}>BRAND ASSET: {(os.assetType ?? "").toUpperCase()}</div>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 64, color: "#FFFFFF", textTransform: "uppercase" }}>{os.assetName}</div>
          </div>
        )}
      </Win>
    </Desktop>
  );
};


// Problem → solution: PEHLE typed commands + error, AB point-and-click on icons, then the launch photo.
const Solve: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, os, src, cue } = useOs(props);
  const errAt = cue(os.cue ?? "type", 10, 50);
  const clickAt = cue(os.stampCue ?? "mouse", errAt + 14, errAt + 60);
  const launchAt = cue(os.endCue ?? "do", clickAt + 20, clickAt + 80);
  const cmds = os.lines?.map((l) => l.text) ?? ["C:\\> RUN LETTER.DOC", "C:\\> PRINT /F:2"];
  const typed = Math.floor(Math.max(0, frame - 4) * 1.4);
  let left = typed;
  const opened = frame >= clickAt + 14;
  return (
    <Desktop os={os}>
      <Win title="PEHLE: COMMANDS" x={L} y={250} w={W} h={360} at={2} dark>
        <div style={{ padding: "22px 30px", fontFamily: "monospace", fontWeight: 900, fontSize: 40, lineHeight: 1.35, color: "#9BE59B" }}>
          {cmds.map((c, i) => {
            const n = Math.max(0, Math.min(c.length, left));
            left -= c.length;
            return <div key={i}>{c.slice(0, n)}</div>;
          })}
          {frame >= errAt && <div style={{ color: "#FF5A5A", transform: `scale(${pop(frame, errAt, fps, 9)})`, transformOrigin: "left" }}>ERROR: COMMAND NOT FOUND</div>}
        </div>
        {frame >= errAt && <div style={{ position: "absolute", right: 24, bottom: 20, padding: "8px 18px", backgroundColor: "#FF5A5A", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: "#FFFFFF", transform: `rotate(-4deg) scale(${pop(frame, errAt + 6, fps, 9)})` }}>MUSHKIL!</div>}
      </Win>
      <Win title="AB: MACINTOSH" x={L} y={640} w={W} h={360} at={Math.max(14, clickAt - 16)}>
        <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center", height: "calc(100% - 96px)", padding: "0 30px" }}>
          {["LETTER", "PHOTOS", "TRASH"].map((n, i) => {
            const hit = i === 0 && frame >= clickAt && frame < clickAt + 14;
            return (
              <div key={n} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                <svg width="110" height="120" viewBox="0 0 110 120">
                  {i === 2 ? (
                    <g fill={hit ? INK : "#FFFFFF"} stroke={INK} strokeWidth="6"><rect x="25" y="30" width="60" height="80" /><rect x="15" y="16" width="80" height="14" /></g>
                  ) : i === 1 ? (
                    <path d="M8 30 H45 L55 42 H102 V108 H8 Z" fill="#FFFFFF" stroke={INK} strokeWidth="6" />
                  ) : (
                    <g><path d="M20 6 H70 L92 28 V114 H20 Z" fill={hit ? INK : "#FFFFFF"} stroke={INK} strokeWidth="6" /><path d="M70 6 V28 H92" fill="none" stroke={hit ? "#FFFFFF" : INK} strokeWidth="6" /></g>
                  )}
                </svg>
                <div style={{ padding: "2px 10px", backgroundColor: hit ? INK : "transparent", color: hit ? "#FFFFFF" : INK, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 28 }}>{n}</div>
              </div>
            );
          })}
        </div>
        {opened && (
          <div style={{ position: "absolute", left: 30, right: 30, bottom: 24, padding: "12px 20px", backgroundColor: MINT, border: `5px solid ${INK}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 46, color: INK, textAlign: "center", transform: `scale(${pop(frame, clickAt + 14, fps, 9)})` }}>
            MOUSE SE CLICK. KAAM HO GAYA.
          </div>
        )}
      </Win>
      {os.photo && (
        <Win title="LAUNCH: 24 JAN 1984" x={L + 120} y={1030} w={W - 240} h={480} at={launchAt}>
          <FullImg src={src(os.photo)!} from={launchAt} />
        </Win>
      )}
      <Pointer path={[{ x: 900, y: 1450, at: 0 }, { x: 900, y: 1300, at: Math.max(14, clickAt - 16) }, { x: 230, y: 760, at: clickAt, click: true }, { x: 820, y: 1300, at: launchAt }]} />
    </Desktop>
  );
};

export const RetroScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.os?.mode ?? "info";
  const M = { boot: Boot, solve: Solve, info: Info, shatter: Shatter, poll: Poll, logo: Logo, lesson: Lesson }[mode];
  return <M {...props} />;
};
