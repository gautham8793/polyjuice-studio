// "rc" scenes: a live race-broadcast format. Athletics-track backdrop, a race clock, and a progress track
// START → LAP 1 → LAP 2 → FINISH where a runner marker moves through the whole reel; the founder trick waits
// at the finish line (the open loop). Modes:
//   start      starting lights + the line's words slam in, logo, "FINISH LINE PE: AAPKI TRICK"
//   athlete    photo in a broadcast frame, lane number, athlete name plates on cue
//   standings  a leaderboard (qualitative, no numbers), stamp
//   water      "WATER BREAK": question, blank slots, stopwatch ring (comment bait)
//   finish     finishing tape breaks, trick steps as splits, brand asset as a medal
// No emojis, no sound effects.
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { RcStep, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const MINT = "#32CEAD";
const BLUE = "#1A88D9";
const NAVY = "#0B1622";
const TRACK = "#B8432A";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const useRc = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const rc = props.scene.rc as RcStep;
  const color = rc.color ?? "#FF6B00";
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const words = props.words as Word[] | undefined;
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  return { frame, fps, dur: durationInFrames, theme, rc, color, src, cue };
};

// Track surface with perspective lanes.
const Track: React.FC = () => {
  const frame = useCurrentFrame();
  const shift = (frame * 6) % 160;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NAVY} 0%, #14202E 38%, ${TRACK} 38.2%, #9E3722 100%)` }}>
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 9 }, (_, i) => {
          const xb = -400 + i * 235;
          const xt = 330 + i * 52;
          return <line key={i} x1={xt} y1={734} x2={xb} y2={1920} stroke="#FFFFFFCC" strokeWidth={5} />;
        })}
        {Array.from({ length: 8 }, (_, i) => {
          const y = 760 + Math.pow((i * 160 + shift) / 1300, 1.7) * 1200;
          return <line key={`h${i}`} x1={0} y1={y} x2={1080} y2={y} stroke="#FFFFFF14" strokeWidth={3} />;
        })}
      </svg>
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(#00000022 1.5px, transparent 2px)", backgroundSize: "9px 9px" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 60%, #00000099 100%)" }} />
    </AbsoluteFill>
  );
};

const Checker: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 4 4">
    {Array.from({ length: 16 }, (_, i) => <rect key={i} x={i % 4} y={Math.floor(i / 4)} width={1} height={1} fill={(i + Math.floor(i / 4)) % 2 ? "#FFFFFF" : "#111"} />)}
  </svg>
);

const Hud: React.FC<{ rc: RcStep; color: string }> = ({ rc, color }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const t = (rc.t0 ?? 0) + frame / fps;
  const mm = String(Math.floor(t / 60)).padStart(2, "0");
  const ss = (t % 60).toFixed(1).padStart(4, "0");
  const p = interpolate(frame, [0, durationInFrames], [rc.p0 ?? 0, rc.p1 ?? 0], clamp);
  const marks = ["START", "LAP 1", "LAP 2", "FINISH"];
  const X0 = 90;
  const X1 = 960;
  const done = (rc.p1 ?? 0) >= 0.999 && frame > durationInFrames - 20;
  return (
    <>
      <div style={{ position: "absolute", top: 60, left: 50, right: 50, display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 22px", backgroundColor: "#000", borderLeft: `10px solid ${color}` }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 36, color: "#FFFFFF", letterSpacing: 2 }}>BRAND RACE</div>
          <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 26, color: MINT }}>BY ADS EASY MEDIA</div>
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ padding: "10px 22px", backgroundColor: "#000", fontFamily: "monospace", fontWeight: 900, fontSize: 44, color: color, letterSpacing: 2 }}>
          {mm}:{ss}
        </div>
      </div>
      <div style={{ position: "absolute", top: 170, left: 0, right: 0, height: 110 }}>
        <div style={{ position: "absolute", left: X0, width: X1 - X0, top: 30, height: 10, borderRadius: 5, backgroundColor: "#FFFFFF33" }} />
        <div style={{ position: "absolute", left: X0, width: (X1 - X0) * p, top: 30, height: 10, borderRadius: 5, background: `linear-gradient(90deg, ${BLUE}, ${color})` }} />
        {marks.map((m, i) => {
          const x = X0 + ((X1 - X0) * i) / 3;
          const passed = p >= i / 3 - 0.001;
          const fin = i === 3;
          return (
            <div key={m} style={{ position: "absolute", left: x - 70, width: 140, top: 14, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
              {fin ? <Checker size={42} /> : <div style={{ width: 30, height: 30, marginTop: 6, borderRadius: 15, backgroundColor: passed ? color : "#1B2633", border: "5px solid #FFFFFF" }} />}
              <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 24, color: fin ? MINT : passed ? "#FFFFFF" : "#FFFFFF77", letterSpacing: 1 }}>{fin ? "FINISH: TRICK" : m}</div>
            </div>
          );
        })}
        {!done && (
          <svg width="56" height="56" viewBox="0 0 56 56" style={{ position: "absolute", left: X0 + (X1 - X0) * p - 28, top: -22 }}>
            <path d="M28 52 L10 22 A20 20 0 1 1 46 22 Z" fill={color} stroke="#FFFFFF" strokeWidth="4" />
            <circle cx="28" cy="20" r="7" fill="#FFFFFF" />
          </svg>
        )}
      </div>
    </>
  );
};

const Frame: React.FC<{ rc: RcStep; color: string; children: React.ReactNode }> = ({ rc, color, children }) => (
  <AbsoluteFill style={{ overflow: "hidden" }}>
    <Track />
    {children}
    <Hud rc={rc} color={color} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 14, display: "flex" }}>
      <div style={{ flex: 1, backgroundColor: color }} />
      <div style={{ flex: 1, background: `linear-gradient(90deg, ${BLUE}, ${MINT})` }} />
    </div>
  </AbsoluteFill>
);

// ── modes ──
const Start: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, rc, color, src, cue, dur } = useRc(props);
  const ws = rc.words ?? [];
  const ats: number[] = [];
  ws.forEach((w, i) => ats.push(Math.max(i ? ats[i - 1] + 5 : 2, cue(w.replace(/[^a-z]/gi, ""), i ? ats[i - 1] : 0, i ? ats[i - 1] + 10 : 2))));
  const goAt = (ats[ats.length - 1] ?? 0) + 8;
  const promAt = cue(rc.cue, goAt, dur - 50);
  const logo = props.scene.logo;
  return (
    <Frame rc={rc} color={color}>
      {src(props.scene.visual?.asset) && (
        <AbsoluteFill style={{ opacity: interpolate(frame, [goAt, goAt + 16], [0, 0.5], clamp) }}>
          <Img src={src(props.scene.visual?.asset)!} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(1) contrast(1.2)", transform: `scale(${interpolate(frame, [goAt, dur], [1.2, 1.05], clamp)})` }} />
          <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NAVY}EE 0%, transparent 45%, #000000DD 100%)` }} />
        </AbsoluteFill>
      )}
      {/* starting lights */}
      <div style={{ position: "absolute", top: 340, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 40 }}>
        {[0, 1, 2].map((i) => {
          const on = frame >= (ats[i] ?? 9999);
          const go = frame >= goAt;
          return <div key={i} style={{ width: 120, height: 120, borderRadius: 60, border: "8px solid #000", backgroundColor: go ? MINT : on ? color : "#2A2F36", boxShadow: on || go ? `0 0 50px ${go ? MINT : color}` : "none" }} />;
        })}
      </div>
      <div style={{ position: "absolute", top: 540, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        {ws.map((w, i) => {
          const q = pop(frame, ats[i], fps, 9);
          return (
            <div key={i} style={{ height: 240, fontFamily: theme.headlineFont, fontWeight: 900, fontStyle: "italic", fontSize: 250, lineHeight: 0.95, color: i === ws.length - 1 ? color : "#FFFFFF", textTransform: "uppercase", opacity: frame >= ats[i] ? 1 : 0, transform: `translateX(${(1 - q) * 300}px) skewX(-8deg)`, textShadow: "0 10px 30px #000000AA" }}>{w}</div>
          );
        })}
      </div>
      {logo && frame >= goAt && <Img src={src(logo.asset)!} style={{ position: "absolute", top: 1290, left: "50%", width: 220, transform: `translateX(-50%) scale(${pop(frame, goAt, fps, 10)})`, filter: "invert(1)" }} />}
      <div style={{ position: "absolute", top: 1420, left: 50, right: 50, display: "flex", justifyContent: "center", opacity: interpolate(frame, [promAt, promAt + 8], [0, 1], clamp), transform: `translateY(${interpolate(frame, [promAt, promAt + 8], [30, 0], clamp)}px)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "16px 28px", backgroundColor: "#000", border: `4px solid ${MINT}` }}>
          <Checker size={44} />
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 44, color: "#FFFFFF" }}>3 LAPS. <span style={{ color: MINT }}>FINISH LINE PE: AAPKI TRICK</span></div>
        </div>
      </div>
    </Frame>
  );
};

const Athlete: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, rc, color, src, cue } = useRc(props);
  const shots = rc.shots ?? [];
  const sAts: number[] = [];
  shots.forEach((s, i) => sAts.push(i === 0 ? 0 : Math.max(sAts[i - 1] + 6, cue(s.cue, sAts[i - 1], sAts[i - 1] + 50))));
  const cur = Math.max(0, sAts.filter((a) => frame >= a).length - 1);
  const s = shots[cur];
  const t = frame - (sAts[cur] ?? 0);
  const plates = rc.plates ?? [];
  const pAts: number[] = [];
  plates.forEach((p, i) => pAts.push(Math.max(i ? pAts[i - 1] + 4 : 4, cue(p.cue, i ? pAts[i - 1] : 0, i ? pAts[i - 1] + 40 : 6))));
  const pi = pAts.filter((a) => frame >= a).length - 1;
  const plate = plates[pi];
  const pq = pi >= 0 ? pop(frame, pAts[pi], fps, 13) : 0;
  return (
    <Frame rc={rc} color={color}>
      <div style={{ position: "absolute", top: 320, left: 50, right: 50, height: 1180, borderRadius: 28, overflow: "hidden", border: "6px solid #FFFFFF", boxShadow: "0 30px 80px #000000AA" }}>
        {s && <Img src={src(s.asset)!} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: s.pos ?? "50% 50%", transform: `scale(${interpolate(t, [0, 150], [1.14, 1.02], clamp)}) translateX(${interpolate(t, [0, 150], [-24, 24], clamp)}px)` }} />}
        <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 55%, #000000CC 100%)" }} />
        {sAts.slice(1).some((a) => frame >= a && frame < a + 3) && <AbsoluteFill style={{ backgroundColor: "#FFFFFF", opacity: 0.6 }} />}
        {plate && (
          <div style={{ position: "absolute", left: 30, right: 30, bottom: 40, display: "flex", alignItems: "stretch", transform: `translateX(${(1 - pq) * -900}px)` }}>
            <div style={{ width: 120, backgroundColor: color, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 84, color: "#000" }}>{plate.lane ?? pi + 1}</div>
            <div style={{ flex: 1, padding: "16px 26px", backgroundColor: "#000000E6" }}>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 64, lineHeight: 1, color: "#FFFFFF", textTransform: "uppercase" }}>
                <EmphasisText text={plate.name} emphasisColor={color} />
              </div>
              {plate.info && <div style={{ marginTop: 8, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 32, color: MINT, letterSpacing: 2, textTransform: "uppercase" }}>{plate.info}</div>}
            </div>
          </div>
        )}
      </div>
    </Frame>
  );
};

const Standings: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, rc, color, cue } = useRc(props);
  const rows = rc.rows ?? [];
  const at = cue(rc.cue, 0, 6);
  const stampAt = cue(rc.stampCue, at + 20, at + 50);
  return (
    <Frame rc={rc} color={color}>
      <div style={{ position: "absolute", top: 380, left: 60, right: 60, backgroundColor: "#000000E0", border: "4px solid #FFFFFF22", borderRadius: 20, overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "24px 34px", backgroundColor: color }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, color: "#000" }}>STANDINGS</div>
          <div style={{ flex: 1 }} />
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, color: "#000" }}>{rc.stamp ? "1988" : ""}</div>
        </div>
        {rows.map((r, i) => {
          const q = pop(frame, at + 6 + i * 8, fps, 13);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 30, padding: "34px 34px", borderTop: "3px solid #FFFFFF22", opacity: Math.min(1, q * 2), transform: `translateX(${(1 - q) * 200}px)`, backgroundColor: r.lead ? "transparent" : `${color}22` }}>
              <div style={{ width: 90, height: 90, borderRadius: 45, backgroundColor: r.lead ? "#FFFFFF" : color, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 58, color: "#000" }}>{i + 1}</div>
              <div style={{ flex: 1, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 80, color: r.lead ? "#FFFFFF" : color }}>{r.name}</div>
              <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 36, color: "#FFFFFFAA", letterSpacing: 2 }}>{r.gap}</div>
            </div>
          );
        })}
      </div>
      {rc.stamp && (
        <div style={{ position: "absolute", top: 1010, left: 0, right: 0, textAlign: "center" }}>
          <span style={{ display: "inline-block", padding: "16px 40px", border: `8px solid ${color}`, backgroundColor: "#000000AA", color, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 96, letterSpacing: 6, transform: `rotate(-6deg) scale(${interpolate(pop(frame, stampAt, fps, 8), [0, 1], [2, 1])})`, opacity: frame >= stampAt ? 1 : 0 }}>{rc.stamp}</span>
        </div>
      )}
    </Frame>
  );
};

const Water: React.FC<SceneProps> = (props) => {
  const { frame, fps, dur, theme, rc, color, cue } = useRc(props);
  const qAt = cue(rc.cue, 6, 20);
  const end = cue(rc.endCue, qAt + 20, dur - 20);
  const n = Math.max(1, Math.ceil(interpolate(frame, [qAt + 10, end], [3, 0], clamp)));
  return (
    <Frame rc={rc} color={color}>
      <AbsoluteFill style={{ backgroundColor: "#000000AA" }} />
      <div style={{ position: "absolute", top: 380, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 30, transform: `scale(${interpolate(pop(frame, 0, fps, 8), [0, 1], [1.6, 1])})` }}>
        <svg width="110" height="190" viewBox="0 0 110 190">
          <rect x="38" y="4" width="34" height="22" rx="4" fill={MINT} stroke="#FFF" strokeWidth="5" />
          <path d="M20 40 Q20 26 36 26 H74 Q90 26 90 40 V170 Q90 184 76 184 H34 Q20 184 20 170 Z" fill="#FFFFFF22" stroke="#FFF" strokeWidth="6" />
          <rect x="26" y={interpolate(frame, [0, dur], [70, 140], clamp)} width="58" height={interpolate(frame, [0, dur], [108, 38], clamp)} rx="8" fill={BLUE} />
        </svg>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontStyle: "italic", fontSize: 150, lineHeight: 0.9, color: "#FFFFFF" }}>
          WATER<br /><span style={{ color: MINT }}>BREAK</span>
        </div>
      </div>
      <div style={{ position: "absolute", top: 800, left: 70, right: 70, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 84, lineHeight: 1.05, color: "#FFFFFF", textTransform: "uppercase", opacity: interpolate(frame, [qAt, qAt + 8], [0, 1], clamp) }}>
        <EmphasisText text={rc.question ?? ""} emphasisColor={color} />
      </div>
      <div style={{ position: "absolute", top: 1050, left: 90, right: 90, display: "flex", gap: 40 }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ flex: 1, height: 100, borderRadius: 16, border: `5px dashed ${frame > qAt + 10 + i * 8 ? color : "#FFFFFF44"}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: "#FFFFFF66" }}>SHABD {i + 1}</div>
        ))}
      </div>
      {frame >= qAt + 10 && (
        <div style={{ position: "absolute", top: 1220, left: 440, width: 200, height: 200 }}>
          <svg width="200" height="200" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r="86" fill="#000" stroke="#FFFFFF22" strokeWidth="12" />
            <circle cx="100" cy="100" r="86" fill="none" stroke={color} strokeWidth="12" strokeLinecap="round" strokeDasharray={540} strokeDashoffset={540 * interpolate(frame, [qAt + 10, end], [0, 1], clamp)} transform="rotate(-90 100 100)" />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: frame >= end ? 50 : 100, color: "#FFFFFF" }}>{frame >= end ? "GO" : n}</div>
        </div>
      )}
    </Frame>
  );
};

const Finish: React.FC<SceneProps> = (props) => {
  const { frame, fps, dur, theme, rc, color, cue } = useRc(props);
  const tape = interpolate(frame, [4, 20], [0, 1], { ...clamp, easing: (k) => 1 - Math.pow(1 - k, 3) });
  const pts = rc.points ?? [];
  const ats: number[] = [];
  pts.forEach((p, i) => ats.push(Math.max(i ? ats[i - 1] + 4 : 18, cue(p.cue, i ? ats[i - 1] : 0, i ? ats[i - 1] + 30 : 24))));
  const assetAt = cue(rc.assetCue, ats[ats.length - 1] ?? 20, dur - 40);
  return (
    <Frame rc={rc} color={color}>
      <AbsoluteFill style={{ backgroundColor: "#000000B0" }} />
      {/* finishing tape */}
      {tape < 1 && (
        <>
          <div style={{ position: "absolute", top: 820, left: 0, width: 540, height: 26, backgroundColor: MINT, transformOrigin: "left center", transform: `rotate(${tape * 35}deg) translateX(${-tape * 300}px)` }} />
          <div style={{ position: "absolute", top: 820, right: 0, width: 540, height: 26, backgroundColor: MINT, transformOrigin: "right center", transform: `rotate(${-tape * 35}deg) translateX(${tape * 300}px)` }} />
        </>
      )}
      <div style={{ position: "absolute", top: 340, left: 60, right: 60, display: "flex", alignItems: "center", gap: 24, opacity: interpolate(frame, [8, 16], [0, 1], clamp) }}>
        <Checker size={90} />
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontStyle: "italic", fontSize: 110, lineHeight: 0.95, color: "#FFFFFF" }}>FINISH: <span style={{ color: MINT }}>TRICK</span></div>
      </div>
      <div style={{ position: "absolute", top: 560, left: 60, right: 60, display: "flex", flexDirection: "column", gap: 24 }}>
        {pts.map((p, i) => {
          const q = pop(frame, ats[i], fps, 12);
          return (
            <div key={i} style={{ display: "flex", alignItems: "stretch", opacity: Math.min(1, q * 2), transform: `translateX(${(1 - q) * -500}px)` }}>
              <div style={{ width: 200, padding: "18px 0", backgroundColor: color, textAlign: "center", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 30, color: "#000", letterSpacing: 2 }}>SPLIT {i + 1}</div>
              <div style={{ flex: 1, padding: "18px 26px", backgroundColor: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 52, color: "#000", textTransform: "uppercase", lineHeight: 1.1 }}>{p.text}</div>
            </div>
          );
        })}
      </div>
      {rc.assetName && (
        <div style={{ position: "absolute", top: 1080, left: 60, right: 60, display: "flex", alignItems: "center", gap: 30, padding: "26px 30px", border: `5px solid ${MINT}`, borderRadius: 24, backgroundColor: "#000000CC", transform: `scale(${pop(frame, assetAt, fps, 10)})` }}>
          <svg width="150" height="190" viewBox="0 0 150 190">
            <path d="M40 0 L75 70 L110 0 H90 L75 34 L60 0 Z" fill={BLUE} />
            <circle cx="75" cy="120" r="62" fill={color} stroke="#FFFFFF" strokeWidth="8" />
            <circle cx="75" cy="120" r="40" fill="none" stroke="#00000055" strokeWidth="5" />
            <text x="75" y="136" textAnchor="middle" fontFamily="sans-serif" fontWeight="900" fontSize="44" fill="#000">1</text>
          </svg>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 30, letterSpacing: 4, color: MINT }}>BRAND ASSET: {(rc.assetType ?? "").toUpperCase()}</div>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 64, lineHeight: 1.02, color: "#FFFFFF", textTransform: "uppercase" }}>{rc.assetName}</div>
          </div>
        </div>
      )}
    </Frame>
  );
};

export const RaceScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.rc?.mode ?? "athlete";
  const M = { start: Start, athlete: Athlete, standings: Standings, water: Water, finish: Finish }[mode];
  return <M {...props} />;
};
