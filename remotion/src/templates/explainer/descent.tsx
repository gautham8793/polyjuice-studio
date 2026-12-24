// "dv" scenes: a space-jump mission format. The whole reel is one flight: an altimeter on the right climbs
// to 39 km and falls back to 0, the sky behind changes with altitude (ground blue → black space with stars
// and the Earth's curve → blue again), and the founder trick waits at "0 KM: LANDING" (the open loop).
// Each scene sets dv.a0 → dv.a1 (km). Modes:
//   hook     the line, "YE LINE YAAD HAI?", capsule photo, "LANDING PE: AAPKI TRICK"
//   card     mission-log card: photo + rows on cue
//   sonic    jump: falling figure, shock rings, "AWAAZ SE TEZ"
//   counter  live viewer counter racing up
//   poll     A/B question, comment bait
//   chute    parachute opens, emotional lines
//   lesson   landing: points + brand asset
// No emojis, no sound effects.
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { assetSrc } from "../../components/SceneVisual";
import { FullImg } from "../../components/FullImg";
import { useTheme } from "../../theme";
import type { DvStep, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const MINT = "#32CEAD";
const BLUE = "#1A88D9";
const MAX = 39;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const useDv = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const dv = props.scene.dv as DvStep;
  const color = dv.color ?? "#DB0A40";
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const words = props.words as Word[] | undefined;
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  const alt = interpolate(frame, [0, durationInFrames], [dv.a0 ?? MAX, dv.a1 ?? MAX], { ...clamp, easing: (k) => (dv.ease === "in" ? k * k : dv.ease === "out" ? 1 - (1 - k) * (1 - k) : k) });
  return { frame, fps, dur: durationInFrames, theme, dv, color, src, cue, alt };
};

const mix = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;

const Sky: React.FC<{ alt: number }> = ({ alt }) => {
  const frame = useCurrentFrame();
  const h = alt / MAX; // 0 ground, 1 edge of space
  const top = h < 0.5 ? mix([70, 150, 230], [10, 30, 80], h * 2) : mix([10, 30, 80], [2, 4, 12], (h - 0.5) * 2);
  const bottom = h < 0.5 ? mix([180, 220, 250], [40, 90, 170], h * 2) : mix([40, 90, 170], [8, 20, 50], (h - 0.5) * 2);
  const stars = interpolate(h, [0.45, 0.85], [0, 1], clamp);
  const curve = interpolate(h, [0.55, 0.95], [0, 1], clamp);
  const ground = interpolate(h, [0, 0.12], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${top} 0%, ${bottom} 100%)` }}>
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, opacity: stars }}>
        {Array.from({ length: 120 }, (_, i) => (
          <circle key={i} cx={random(`x${i}`) * 1080} cy={random(`y${i}`) * 1500} r={random(`r${i}`) * 2.4 + 0.6} fill="#FFFFFF" opacity={0.4 + 0.6 * Math.abs(Math.sin(frame / 20 + i))} />
        ))}
      </svg>
      {curve > 0 && (
        <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, opacity: curve }}>
          <defs>
            <radialGradient id="earth" cx="50%" cy="0%" r="80%">
              <stop offset="0%" stopColor="#4FA3FF" />
              <stop offset="60%" stopColor="#1A4E9C" />
              <stop offset="100%" stopColor="#0B2350" />
            </radialGradient>
          </defs>
          <ellipse cx="540" cy={1920 + 2400 - curve * 520} rx="2600" ry="2400" fill="url(#earth)" />
          <ellipse cx="540" cy={1920 + 2400 - curve * 520} rx="2612" ry="2412" fill="none" stroke="#9FD4FF" strokeWidth="14" opacity="0.6" />
        </svg>
      )}
      {ground > 0 && (
        <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, opacity: ground }}>
          <path d="M0 1600 Q 270 1560 540 1590 T 1080 1570 V1920 H0 Z" fill="#C9A66B" />
          <path d="M0 1660 Q 300 1630 600 1660 T 1080 1650 V1920 H0 Z" fill="#B08850" />
        </svg>
      )}
      {/* drifting clouds at mid altitude */}
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, opacity: interpolate(h, [0.05, 0.2, 0.35, 0.5], [0, 0.5, 0.5, 0], clamp) }}>
        {[0, 1, 2, 3].map((i) => (
          <ellipse key={i} cx={((i * 380 + frame * (i % 2 ? 2 : 3)) % 1500) - 200} cy={((i * 470 - frame * 14) % 2000 + 2000) % 2000} rx={220} ry={60} fill="#FFFFFF" opacity={0.7} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

const STATUS = (dv: DvStep) => dv.status ?? "";

const Hud: React.FC<{ dv: DvStep; alt: number; color: string }> = ({ dv, alt, color }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  const T = (dv.t0 ?? 0) + frame / fps;
  const Y0 = 330;
  const Y1 = 1470;
  const y = Y1 - (alt / MAX) * (Y1 - Y0);
  const landed = alt <= 0.05;
  return (
    <>
      <div style={{ position: "absolute", top: 60, left: 50, right: 50, display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ padding: "10px 22px", backgroundColor: "#000000AA", border: `3px solid ${MINT}`, borderRadius: 12 }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 34, color: "#FFFFFF", letterSpacing: 2 }}>MISSION: <span style={{ color: MINT }}>BRAND STRATOS</span></div>
          <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 22, color: "#FFFFFFAA", letterSpacing: 3 }}>BY ADS EASY MEDIA</div>
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ padding: "10px 20px", backgroundColor: "#000000AA", borderRadius: 12, fontFamily: "monospace", fontWeight: 900, fontSize: 38, color: "#FFFFFF" }}>
          T+{String(Math.floor(T / 60)).padStart(2, "0")}:{String(Math.floor(T % 60)).padStart(2, "0")}
        </div>
      </div>
      {/* altimeter */}
      <div style={{ position: "absolute", top: Y0 - 60, left: 880, width: 150, height: Y1 - Y0 + 160 }}>
        <div style={{ position: "absolute", top: 60, left: 60, width: 14, height: Y1 - Y0, borderRadius: 7, background: `linear-gradient(180deg, #000 0%, ${BLUE} 60%, ${MINT} 100%)`, border: "3px solid #FFFFFF88" }} />
        {[0, 10, 20, 30, 39].map((k) => (
          <div key={k} style={{ position: "absolute", top: 60 + (Y1 - Y0) * (1 - k / MAX) - 14, left: 86, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 24, color: "#FFFFFFCC" }}>{k}</div>
        ))}
        <div style={{ position: "absolute", top: 0, left: 0, width: 150, textAlign: "center", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 24, color: "#FFFFFFAA", letterSpacing: 2 }}>ALT KM</div>
        <div style={{ position: "absolute", top: 60 + (y - Y0) - 26, left: 18, display: "flex", alignItems: "center" }}>
          <div style={{ padding: "6px 10px", backgroundColor: color, borderRadius: 8, fontFamily: "monospace", fontWeight: 900, fontSize: 30, color: "#FFFFFF", boxShadow: `0 0 24px ${color}` }}>{alt.toFixed(1)}</div>
        </div>
        <div style={{ position: "absolute", top: Y1 - Y0 + 82, left: -30, width: 210, padding: "8px 0", textAlign: "center", backgroundColor: landed ? MINT : "#000000AA", border: `3px solid ${MINT}`, borderRadius: 10, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 22, color: landed ? "#000" : MINT, lineHeight: 1.15 }}>
          0 KM: LANDING<br />= FOUNDER TRICK
        </div>
      </div>
      {STATUS(dv) && (
        <div style={{ position: "absolute", top: 190, left: 50, display: "flex", alignItems: "center", gap: 12, padding: "8px 18px", backgroundColor: "#000000AA", borderRadius: 10 }}>
          <div style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: color, opacity: Math.floor(frame / 12) % 2 ? 0.3 : 1 }} />
          <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 28, color: "#FFFFFF", letterSpacing: 3 }}>STATUS: {STATUS(dv)}</div>
        </div>
      )}
    </>
  );
};

const Shell: React.FC<{ props: SceneProps; children: React.ReactNode }> = ({ props, children }) => {
  const { dv, alt, color } = useDv(props);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Sky alt={alt} />
      {children}
      <Hud dv={dv} alt={alt} color={color} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 14, display: "flex" }}>
        <div style={{ flex: 1, backgroundColor: color }} />
        <div style={{ flex: 1, background: `linear-gradient(90deg, ${BLUE}, ${MINT})` }} />
      </div>
    </AbsoluteFill>
  );
};

const CW = 790; // content width (left of the altimeter)

const Panel: React.FC<{ top: number; children: React.ReactNode; at?: number; border?: string }> = ({ top, children, at = 0, border = "#FFFFFF33" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const q = pop(frame, at, fps, 13);
  return (
    <div style={{ position: "absolute", top, left: 50, width: CW, padding: 30, borderRadius: 28, backgroundColor: "#06101FCC", border: `3px solid ${border}`, backdropFilter: "blur(6px)", opacity: Math.min(1, q * 2), transform: `translateY(${(1 - q) * 60}px)` }}>{children}</div>
  );
};

// ── modes ──
const Hook: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, dv, color, src, cue, dur } = useDv(props);
  const yaadAt = cue("ye", 10, 50);
  const photoAt = cue(dv.cue ?? "ek", yaadAt + 20, yaadAt + 70);
  const promAt = cue(dv.endCue ?? "landing", photoAt + 10, dur - 50);
  return (
    <Shell props={props}>
      {frame < photoAt && (
        <div style={{ position: "absolute", top: 420, left: 50, width: CW, textAlign: "center" }}>
          {props.scene.logo && <Img src={src(props.scene.logo.asset)!} style={{ width: 420, transform: `scale(${pop(frame, 0, fps, 10)})` }} />}
          <div style={{ marginTop: 40, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 104, lineHeight: 1, color: "#FFFFFF", textTransform: "uppercase", transform: `scale(${interpolate(pop(frame, 2, fps, 9), [0, 1], [1.6, 1])})` }}>
            <EmphasisText text={dv.line ?? ""} emphasisColor={color} />
          </div>
          <div style={{ marginTop: 50, display: "inline-block", padding: "14px 34px", backgroundColor: color, borderRadius: 999, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, color: "#FFFFFF", transform: `scale(${pop(frame, yaadAt, fps, 9)})` }}>YE LINE YAAD HAI?</div>
        </div>
      )}
      {frame >= photoAt && (
        <>
          <div style={{ position: "absolute", top: 290, left: 50, width: CW, height: 760, borderRadius: 30, overflow: "hidden", border: "5px solid #FFFFFF", transform: `scale(${pop(frame, photoAt, fps, 12)})` }}>
            <FullImg src={src(props.scene.visual?.asset)!} from={photoAt} />
          </div>
          <div style={{ position: "absolute", top: 1080, left: 50, width: CW, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 84, lineHeight: 0.95, color: "#FFFFFF", opacity: interpolate(frame, [photoAt + 6, photoAt + 14], [0, 1], clamp), textShadow: "0 6px 20px #000000AA" }}>
            <span style={{ color }}>39 KM</span> UPAR SE EK JUMP
          </div>
          <div style={{ position: "absolute", top: 1260, left: 50, width: CW, display: "flex", justifyContent: "center", opacity: interpolate(frame, [promAt, promAt + 8], [0, 1], clamp), transform: `translateY(${interpolate(frame, [promAt, promAt + 8], [30, 0], clamp)}px)` }}>
            <div style={{ padding: "16px 28px", backgroundColor: "#000000CC", border: `4px solid ${MINT}`, borderRadius: 16, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 46, color: "#FFFFFF" }}>
              LANDING PE: <span style={{ color: MINT }}>AAPKI TRICK</span>
            </div>
          </div>
        </>
      )}
    </Shell>
  );
};

const Card: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, dv, color, src, cue } = useDv(props);
  const rows = dv.rows ?? [];
  const ats: number[] = [];
  rows.forEach((r, i) => ats.push(Math.max(i ? ats[i - 1] + 4 : 4, cue(r.cue, i ? ats[i - 1] : 0, i ? ats[i - 1] + 30 : 6))));
  const photoAt = cue(dv.photoCue, 0, 4);
  const photo = dv.photo ?? props.scene.visual?.asset;
  return (
    <Shell props={props}>
      {photo && (
        <div style={{ position: "absolute", top: 290, left: 50, width: CW, height: 640, borderRadius: 28, overflow: "hidden", border: "5px solid #FFFFFF", opacity: frame >= photoAt ? 1 : 0, transform: `scale(${pop(frame, photoAt, fps, 12)})` }}>
          <FullImg src={src(photo)!} from={photoAt} />
          {dv.tag && <div style={{ position: "absolute", top: 20, left: 20, padding: "8px 18px", backgroundColor: color, borderRadius: 8, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 28, color: "#FFFFFF", letterSpacing: 3 }}>{dv.tag}</div>}
        </div>
      )}
      <Panel top={photo ? 960 : 380} at={ats[0] ?? 4} border={`${MINT}88`}>
        <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 28, color: MINT, letterSpacing: 4, marginBottom: 10 }}>{dv.title ?? "MISSION LOG"}</div>
        {rows.map((r, i) => {
          const q = pop(frame, ats[i], fps, 13);
          return (
            <div key={i} style={{ display: "flex", alignItems: "baseline", gap: 20, padding: "12px 0", borderTop: i ? "2px solid #FFFFFF22" : "none", opacity: Math.min(1, q * 2), transform: `translateX(${(1 - q) * -80}px)` }}>
              <div style={{ width: 210, flexShrink: 0, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 28, color: "#FFFFFF88", letterSpacing: 2 }}>{r.k}</div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 54, lineHeight: 1.05, color: "#FFFFFF", textTransform: "uppercase" }}>
                <EmphasisText text={r.v} emphasisColor={color} />
              </div>
            </div>
          );
        })}
      </Panel>
    </Shell>
  );
};

const Figure: React.FC<{ color: string; chute?: number }> = ({ color, chute = 0 }) => (
  <svg width="260" height="420" viewBox="0 0 260 420">
    {chute > 0 && (
      <g opacity={chute} transform={`translate(130 120) scale(${0.3 + 0.7 * chute}) translate(-130 -120)`}>
        <path d="M10 130 Q130 -20 250 130 Q190 110 130 130 Q70 110 10 130 Z" fill={color} stroke="#FFFFFF" strokeWidth="6" />
        <path d="M70 118 Q130 60 190 118" fill="none" stroke="#FFFFFF" strokeWidth="5" />
        {[14, 70, 190, 246].map((x) => <line key={x} x1={x} y1={128} x2={130} y2={270} stroke="#FFFFFF" strokeWidth="3" />)}
      </g>
    )}
    <g transform={chute > 0 ? "translate(0 0)" : "translate(0 -60) rotate(-25 130 300)"}>
      <circle cx="130" cy="262" r="26" fill="#FFFFFF" stroke="#C9D3DD" strokeWidth="5" />
      <rect x="112" y="288" width="36" height="70" rx="16" fill="#FFFFFF" stroke="#C9D3DD" strokeWidth="5" />
      <line x1="114" y1="300" x2={chute > 0 ? 86 : 70} y2={chute > 0 ? 270 : 290} stroke="#FFFFFF" strokeWidth="14" strokeLinecap="round" />
      <line x1="146" y1="300" x2={chute > 0 ? 174 : 190} y2={chute > 0 ? 270 : 290} stroke="#FFFFFF" strokeWidth="14" strokeLinecap="round" />
      <line x1="122" y1="354" x2="112" y2="410" stroke="#FFFFFF" strokeWidth="15" strokeLinecap="round" />
      <line x1="138" y1="354" x2="150" y2="410" stroke="#FFFFFF" strokeWidth="15" strokeLinecap="round" />
    </g>
  </svg>
);

const Sonic: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, dv, color, cue } = useDv(props);
  const boom = cue(dv.cue, 10, 60);
  const jiggle = Math.sin(frame / 2) * (frame >= boom ? 4 : 2);
  return (
    <Shell props={props}>
      <div style={{ position: "absolute", top: 330, left: 50, width: CW, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontStyle: "italic", fontSize: 200, color: "#FFFFFF", transform: `scale(${interpolate(pop(frame, 0, fps, 8), [0, 1], [2, 1])})`, textShadow: `0 0 40px ${color}` }}>JUMP!</div>
      {/* speed streaks */}
      <svg width={CW} height="1100" style={{ position: "absolute", top: 400, left: 50 }}>
        {Array.from({ length: 22 }, (_, i) => {
          const x = random(`sx${i}`) * CW;
          const y = ((random(`sy${i}`) * 1100 - frame * 40) % 1100 + 1100) % 1100;
          return <line key={i} x1={x} y1={y} x2={x} y2={y + 120} stroke="#FFFFFF" strokeWidth="3" opacity="0.35" />;
        })}
      </svg>
      {frame >= boom && [0, 1, 2].map((i) => {
        const t = (frame - boom - i * 8) / 30;
        if (t < 0 || t > 1) return null;
        return <div key={i} style={{ position: "absolute", left: 445 - t * 400, top: 960 - t * 400, width: t * 800, height: t * 800, borderRadius: "50%", border: `8px solid ${MINT}`, opacity: 1 - t }} />;
      })}
      <div style={{ position: "absolute", top: 760, left: 315 + jiggle, transform: "scale(1.0)" }}>
        <Figure color={color} />
      </div>
      <div style={{ position: "absolute", top: 1240, left: 50, width: CW, display: "flex", justifyContent: "center", opacity: frame >= boom ? 1 : 0, transform: `scale(${interpolate(pop(frame, boom, fps, 8), [0, 1], [1.8, 1])})` }}>
        <div style={{ padding: "18px 34px", backgroundColor: color, borderRadius: 18, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 70, color: "#FFFFFF", textAlign: "center", lineHeight: 1 }}>
          AWAAZ SE TEZ
          <div style={{ fontFamily: theme.bodyFont, fontSize: 30, letterSpacing: 3, marginTop: 8, color: "#FFFFFFDD" }}>BINA KISI PLANE KE</div>
        </div>
      </div>
    </Shell>
  );
};

const Counter: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, dv, color, cue } = useDv(props);
  const at = cue(dv.cue, 4, 10);
  const end = cue(dv.endCue, at + 20, at + 60);
  const n = Math.round(interpolate(frame, [at, end], [0, dv.value ?? 8000000], { ...clamp, easing: (k) => 1 - Math.pow(1 - k, 2.5) }));
  const done = frame >= end;
  return (
    <Shell props={props}>
      <Panel top={360} at={2} border={`${color}AA`}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ padding: "6px 16px", backgroundColor: color, borderRadius: 8, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 30, color: "#FFFFFF", letterSpacing: 3 }}>LIVE</div>
          <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 30, color: "#FFFFFFCC", letterSpacing: 2 }}>{dv.title ?? ""}</div>
        </div>
        <div style={{ marginTop: 26, height: 360, borderRadius: 20, background: "linear-gradient(160deg, #0B1B36, #000)", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden" }}>
          <svg width="160" height="160" viewBox="0 0 160 160"><circle cx="80" cy="80" r="74" fill={color} /><path d="M62 50 L114 80 L62 110 Z" fill="#FFFFFF" /></svg>
          <div style={{ position: "absolute", bottom: 0, left: 0, height: 10, width: `${interpolate(frame, [0, 300], [10, 100], clamp)}%`, backgroundColor: color }} />
        </div>
        <div style={{ marginTop: 24, fontFamily: "monospace", fontWeight: 900, fontSize: 104, color: "#FFFFFF", letterSpacing: -2 }}>
          {n.toLocaleString("en-IN")}{done ? "+" : ""}
        </div>
        <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 34, color: MINT, letterSpacing: 3 }}>LOG EK SAATH DEKH RAHE THE</div>
      </Panel>
      {dv.stamp && (
        <div style={{ position: "absolute", top: 1220, left: 50, width: CW, textAlign: "center" }}>
          <span style={{ display: "inline-block", padding: "14px 36px", border: `8px solid ${MINT}`, borderRadius: 14, color: MINT, backgroundColor: "#000000AA", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 80, transform: `rotate(-5deg) scale(${interpolate(pop(frame, cue(dv.stampCue, end, end + 10), fps, 8), [0, 1], [2, 1])})`, opacity: frame >= cue(dv.stampCue, end, end + 10) ? 1 : 0 }}>{dv.stamp}</span>
        </div>
      )}
    </Shell>
  );
};

const Poll: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, dv, color, cue } = useDv(props);
  const opts = dv.options ?? [];
  const ats = opts.map((o, i) => cue(o.cue, 0, 20 + i * 20));
  const cAt = cue(dv.endCue, ats[ats.length - 1] ?? 30, 80);
  return (
    <Shell props={props}>
      <div style={{ position: "absolute", top: 360, left: 50, width: CW, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 96, lineHeight: 1.02, color: "#FFFFFF", textTransform: "uppercase", transform: `scale(${interpolate(pop(frame, 0, fps, 9), [0, 1], [1.5, 1])})` }}>
        <EmphasisText text={dv.question ?? ""} emphasisColor={color} />
      </div>
      <div style={{ position: "absolute", top: 700, left: 50, width: CW, display: "flex", flexDirection: "column", gap: 34 }}>
        {opts.map((o, i) => {
          const q = pop(frame, ats[i], fps, 12);
          const c = i ? BLUE : color;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 26, padding: "26px 30px", borderRadius: 24, backgroundColor: "#06101FDD", border: `5px solid ${c}`, opacity: Math.min(1, q * 2), transform: `scale(${q})` }}>
              <div style={{ width: 100, height: 100, borderRadius: 50, backgroundColor: c, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 64, color: "#FFFFFF" }}>{String.fromCharCode(65 + i)}</div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 70, color: "#FFFFFF", textTransform: "uppercase" }}>{o.text}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: 1180, left: 50, width: CW, display: "flex", justifyContent: "center", transform: `scale(${pop(frame, cAt, fps, 9)})` }}>
        <div style={{ padding: "16px 40px", backgroundColor: MINT, borderRadius: 999, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, color: "#000" }}>COMMENT: A YA B?</div>
      </div>
    </Shell>
  );
};

const Chute: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, dv, color, cue } = useDv(props);
  const open = cue(dv.cue, 10, 50);
  const chute = interpolate(frame, [open, open + 16], [0, 1], clamp);
  const lines = dv.lines ?? [];
  const ats: number[] = [];
  lines.forEach((l, i) => ats.push(Math.max(i ? ats[i - 1] + 4 : 2, cue(l.cue, i ? ats[i - 1] : 0, i ? ats[i - 1] + 40 : 4))));
  const sway = chute > 0 ? Math.sin(frame / 18) * 5 : 0;
  return (
    <Shell props={props}>
      <div style={{ position: "absolute", top: 330, left: 310, transform: `rotate(${sway}deg) translateY(${chute > 0 ? -80 * chute : Math.sin(frame / 3) * 6}px)`, transformOrigin: "130px 120px" }}>
        <Figure color={color} chute={chute} />
      </div>
      <div style={{ position: "absolute", top: 860, left: 50, width: CW, display: "flex", flexDirection: "column", gap: 16 }}>
        {lines.map((l, i) => {
          const q = pop(frame, ats[i], fps, 14);
          const last = i === lines.length - 1;
          return frame >= ats[i] ? (
            <div key={i} style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: last ? 92 : 64, lineHeight: 1.02, color: last ? "#FFFFFF" : "#FFFFFFCC", textTransform: "uppercase", opacity: Math.min(1, q * 2), transform: `translateY(${(1 - q) * 30}px)`, textShadow: "0 6px 24px #000000AA" }}>
              <EmphasisText text={l.text} emphasisColor={last ? MINT : color} />
            </div>
          ) : null;
        })}
      </div>
    </Shell>
  );
};

const Lesson: React.FC<SceneProps> = (props) => {
  const { frame, fps, dur, theme, dv, color, cue } = useDv(props);
  const pts = dv.points ?? [];
  const ats: number[] = [];
  pts.forEach((p, i) => ats.push(Math.max(i ? ats[i - 1] + 4 : 14, cue(p.cue, i ? ats[i - 1] : 0, i ? ats[i - 1] + 30 : 20))));
  const assetAt = cue(dv.assetCue, ats[ats.length - 1] ?? 20, dur - 40);
  return (
    <Shell props={props}>
      <div style={{ position: "absolute", top: 330, left: 50, width: CW, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 104, lineHeight: 0.98, color: "#0B1622", textTransform: "uppercase", transform: `scale(${interpolate(pop(frame, 0, fps, 9), [0, 1], [1.4, 1])})`, transformOrigin: "left" }}>
        LANDED.<br /><span style={{ color }}>AAPKI TRICK</span>
      </div>
      <div style={{ position: "absolute", top: 600, left: 50, width: CW, display: "flex", flexDirection: "column", gap: 22 }}>
        {pts.map((p, i) => {
          const q = pop(frame, ats[i], fps, 12);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 22, padding: "20px 26px", borderRadius: 20, backgroundColor: "#FFFFFF", boxShadow: "0 12px 30px #0B162233", opacity: Math.min(1, q * 2), transform: `translateX(${(1 - q) * -300}px)` }}>
              <div style={{ width: 70, height: 70, flexShrink: 0, borderRadius: 35, backgroundColor: color, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 44, color: "#FFFFFF" }}>{i + 1}</div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 52, lineHeight: 1.05, color: "#0B1622", textTransform: "uppercase" }}>
                <EmphasisText text={p.text} emphasisColor={color} />
              </div>
            </div>
          );
        })}
      </div>
      {dv.assetName && (
        <div style={{ position: "absolute", top: 1180, left: 50, width: CW, padding: "24px 30px", borderRadius: 24, backgroundColor: "#0B1622", border: `5px solid ${MINT}`, transform: `scale(${pop(frame, assetAt, fps, 10)})` }}>
          <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 28, letterSpacing: 4, color: MINT }}>BRAND ASSET: {(dv.assetType ?? "").toUpperCase()}</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 66, color: "#FFFFFF", textTransform: "uppercase" }}>{dv.assetName}</div>
        </div>
      )}
    </Shell>
  );
};

export const DescentScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.dv?.mode ?? "card";
  const M = { hook: Hook, card: Card, sonic: Sonic, counter: Counter, poll: Poll, chute: Chute, lesson: Lesson }[mode];
  return <M {...props} />;
};
