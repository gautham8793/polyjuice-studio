// "pw" scenes: a wall being painted. Behind everything a plaster wall gets painted top to bottom by a roller,
// each scene in its own colour (pw.bands: the stripes painted so far; pw.wall: this scene's colour), so the wall
// turns into a rainbow; at 100% the founder trick. A tape-measure meter at the right shows the percent.
// Every scene opens with a paint splash in its colour. Real photos are "painted in" by brush strokes, always
// whole (FullImg). Labels are brush strokes that paint in. Modes:
//   hook    fan deck + painted-in photo, the line in brush type, "YE LINE YAAD HAI?", logo, promise
//   street  a shutter rolls up on a real archive photo, chips
//   photo   one or two painted-in photos + shade card + chips
//   cans    one big painted-in photo + chips
//   poll    two shade-card options, comment bait
//   home    two photos + occasion chips + stamp + handprints + lines
//   lesson  points + brand asset + photo
// No emojis, no sound effects.
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { FullImg } from "../../components/FullImg";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { PwStep, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const MINT = "#32CEAD";
const INK = "#1E1426";
const PLASTER = "#EDE6DA";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const TOP = 40;
const BOT = 1560;
const RAINBOW = ["#6A1B9A", "#E53935", "#FFB300", "#1E88E5", "#43A047", "#EC407A"];

const usePw = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const pw = props.scene.pw as PwStep;
  const color = pw.color ?? "#6A1B9A";
  const red = pw.red ?? "#E53935";
  const wall = pw.wall ?? color;
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const words = props.words as Word[] | undefined;
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  return { frame, fps, dur: durationInFrames, theme, pw, color, red, wall, src, cue };
};

const seq = (items: { cue?: string }[] | undefined, cue: (c: string | undefined, a: number, f: number) => number, first = 6, gap = 30) => {
  const ats: number[] = [];
  (items ?? []).forEach((it, i) => ats.push(Math.max(i ? ats[i - 1] + 4 : first, cue(it.cue, i ? ats[i - 1] : 0, i ? ats[i - 1] + gap : first + 4))));
  return ats;
};

// paint splash transition at the start of each scene
const Splash: React.FC<{ c: string }> = ({ c }) => {
  const frame = useCurrentFrame();
  if (frame > 22) return null;
  const k = interpolate(frame, [0, 12], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  const fade = interpolate(frame, [10, 22], [1, 0], clamp);
  return (
    <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, opacity: fade, pointerEvents: "none" }}>
      <g transform={`translate(540 760) scale(${k * 3.4})`}>
        <path d="M0 -120 Q60 -150 90 -90 Q160 -80 130 -10 Q190 50 110 90 Q90 170 10 130 Q-60 190 -100 110 Q-190 90 -140 10 Q-200 -60 -110 -90 Q-90 -170 0 -120 Z" fill={c} />
      </g>
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2 + random(`sa${i}`);
        const d = 200 + k * (420 + random(`sd${i}`) * 420);
        return <circle key={i} cx={540 + Math.cos(a) * d} cy={760 + Math.sin(a) * d} r={14 + random(`sr${i}`) * 30} fill={c} />;
      })}
    </svg>
  );
};

const Wall: React.FC<{ pw: PwStep; wall: string; children: React.ReactNode; hands?: number }> = ({ pw, wall, children, hands = 0 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const p = interpolate(frame, [0, durationInFrames], [pw.p0 ?? 0, pw.p1 ?? 0], clamp);
  const done = p >= 0.995;
  const edge = TOP + (BOT - TOP) * p;
  const rx = 540 + Math.sin(frame / 9) * 300;
  const pts = Array.from({ length: 29 }, (_, i) => [i * 40, edge + Math.sin(i * 1.3 + frame / 6) * 6 + (random(`d${i}`) < 0.2 ? 18 : 0)] as const);
  const bands = pw.bands ?? [];
  const cur0 = TOP + (BOT - TOP) * (bands.length ? bands[bands.length - 1].a : 0);
  const top0 = bands.length > 1 ? Math.min(cur0, edge) : 0;
  const fillPath = `M 0 ${top0} L 1080 ${top0} L 1080 ${edge} ${[...pts].reverse().map(([x, y]) => `L ${x} ${y}`).join(" ")} Z`;
  return (
    <AbsoluteFill style={{ backgroundColor: PLASTER, overflow: "hidden" }}>
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 220 }, (_, i) => (
          <circle key={i} cx={random(`px${i}`) * 1080} cy={random(`py${i}`) * 1600} r={1 + random(`pr${i}`) * 2.5} fill="#C9BFAE" opacity={0.5} />
        ))}
        {bands.slice(0, -1).map((b, i) => {
          const y0 = i ? TOP + (BOT - TOP) * b.a : 0;
          const y1 = TOP + (BOT - TOP) * b.b + 2;
          return <rect key={i} x="0" y={y0} width="1080" height={y1 - y0} fill={b.c} />;
        })}
        <path d={fillPath} fill={wall} />
        {Array.from({ length: 6 }, (_, i) => {
          const x = 80 + random(`dx${i}`) * 920;
          const l = 20 + random(`dl${i}`) * 60 + Math.sin(frame / 10 + i) * 8;
          return <rect key={i} x={x} y={edge - 4} width="10" height={l} rx="5" fill={wall} />;
        })}
        {Array.from({ length: hands }, (_, i) => {
          const x = 700 + i * 90;
          const y = 1420 - (i % 2) * 40;
          return (
            <g key={`h${i}`} transform={`translate(${x} ${y}) rotate(${i % 2 ? 12 : -10}) scale(0.9)`} fill={RAINBOW[(i * 2 + 1) % 6]} opacity={0.95}>
              <ellipse cx="0" cy="10" rx="26" ry="30" />
              {[-22, -10, 2, 14].map((fx, k) => <rect key={k} x={fx} y={-40 - (k === 1 || k === 2 ? 8 : 0)} width="10" height="34" rx="5" />)}
              <rect x="22" y="-6" width="10" height="28" rx="5" transform="rotate(35 27 8)" />
            </g>
          );
        })}
      </svg>
      {!done && (
        <div style={{ position: "absolute", left: rx - 130, top: edge - 50, width: 272, height: 300 }}>
          <div style={{ width: 260, height: 70, borderRadius: 35, backgroundColor: wall, boxShadow: "inset 0 -10px 0 #00000033, 0 8px 16px #00000044" }} />
          <svg width="272" height="230" style={{ position: "absolute", top: 35 }}>
            <path d="M250 0 H262 V40 H130 V230" fill="none" stroke="#B0B6BE" strokeWidth="10" />
            <rect x="118" y="150" width="24" height="80" rx="10" fill={INK} />
          </svg>
        </div>
      )}
      <div style={{ position: "absolute", right: 14, top: TOP, width: 56, height: BOT - TOP, backgroundColor: "#FFD54F", borderRadius: 8, boxShadow: "0 4px 10px #00000033" }}>
        {Array.from({ length: 21 }, (_, i) => (
          <div key={i} style={{ position: "absolute", left: 0, top: (i / 20) * (BOT - TOP - 4), width: i % 5 ? 16 : 30, height: 3, backgroundColor: INK }} />
        ))}
        <div style={{ position: "absolute", left: -6, right: -6, top: Math.max(0, edge - TOP - 22), padding: "6px 0", borderRadius: 8, backgroundColor: done ? MINT : INK, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 22, color: "#FFFFFF" }}>{Math.round(p * 100)}%</div>
      </div>
      {children}
      <Splash c={wall} />
      <div style={{ position: "absolute", left: 40, top: 50, padding: "8px 18px", borderRadius: 10, backgroundColor: "#FFFFFFE6", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 28, color: INK, letterSpacing: 1 }}>
        AEM PAINT · <span style={{ color: done ? "#0A7F66" : "#E53935" }}>{done ? "WALL 100%: TRICK!" : "100% PE TRICK"}</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: BOT, bottom: 0, background: `linear-gradient(180deg, #2A1E30, #120B16)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: BOT, height: 18, display: "flex" }}>
        {RAINBOW.map((c) => <div key={c} style={{ flex: 1, backgroundColor: c }} />)}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 14, display: "flex" }}>
        <div style={{ flex: 1, backgroundColor: "#6A1B9A" }} />
        <div style={{ flex: 1, backgroundColor: "#E53935" }} />
        <div style={{ flex: 1, background: `linear-gradient(90deg, #1A88D9, ${MINT})` }} />
      </div>
    </AbsoluteFill>
  );
};

export const Shade: React.FC<{ hex: string; no: string; name: string; at: number; x: number; y: number; w?: number; tilt?: number }> = ({ hex, no, name, at, x, y, w = 300, tilt = -4 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  const fill = interpolate(frame, [at + 4, at + 16], [0, 100], clamp);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, backgroundColor: "#FFFFFF", borderRadius: 10, boxShadow: "0 16px 30px #00000040", padding: 12, transform: `rotate(${tilt}deg) scale(${pop(frame, at, fps, 10)})` }}>
      <div style={{ height: w * 0.62, borderRadius: 6, backgroundColor: "#F1ECE4", overflow: "hidden" }}>
        <div style={{ width: "100%", height: `${fill}%`, backgroundColor: hex }} />
      </div>
      <div style={{ marginTop: 10, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: w * 0.075, letterSpacing: 2, color: "#8A8093" }}>SHADE {no}</div>
      <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: w * 0.12, lineHeight: 1.05, color: INK, textTransform: "uppercase" }}>{name}</div>
    </div>
  );
};

// a photo painted in by brush strokes (plaster strips wiped away one by one)
const Painted: React.FC<{ src: string; at: number; x: number; y: number; w: number; h: number; tilt?: number; c: string; label?: string; filter?: string }> = ({ src, at, x, y, w, h, tilt = 0, c, label, filter }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  if (frame < at) return null;
  const N = 5;
  const sh = (h - 24) / N;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `rotate(${tilt}deg)` }}>
      <div style={{ position: "absolute", inset: 0, border: "12px solid #FFFFFF", boxShadow: "0 20px 40px #00000050", overflow: "hidden", backgroundColor: "#FFFFFF" }}>
        <FullImg src={src} from={at} filter={filter} />
        {Array.from({ length: N }, (_, i) => {
          const s0 = at + i * 3;
          const k = interpolate(frame, [s0, s0 + 9], [0, 1], { ...clamp, easing: (t) => t * t * (3 - 2 * t) });
          if (k >= 1) return null;
          const fromLeft = i % 2 === 0;
          const side: React.CSSProperties = fromLeft ? { left: `${k * 100}%`, right: 0 } : { left: 0, right: `${k * 100}%` };
          const tip: React.CSSProperties = fromLeft ? { left: -26 } : { right: -26 };
          return (
            <div key={i} style={{ position: "absolute", top: i * sh - 2, height: sh + 4, backgroundColor: PLASTER, ...side }}>
              {k > 0 && <div style={{ position: "absolute", top: 0, bottom: 0, width: 52, borderRadius: 26, backgroundColor: c, ...tip }} />}
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: -18, left: w / 2 - 70, width: 140, height: 38, backgroundColor: "#F5E9B8DD", transform: "rotate(-3deg)" }} />
      {label && frame >= at + 18 && (
        <div style={{ position: "absolute", left: 10, bottom: -50, padding: "4px 14px", borderRadius: 8, backgroundColor: "#FFFFFFEE", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 28, color: INK, whiteSpace: "nowrap" }}>{label}</div>
      )}
    </div>
  );
};

// a label painted on as a brush stroke
const Stroke: React.FC<{ text: string; at: number; x: number; y: number; bg: string; fg?: string; size?: number; tilt?: number; center?: boolean }> = ({ text, at, x, y, bg, fg = "#FFFFFF", size = 52, tilt = 0, center }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  if (frame < at) return null;
  const k = interpolate(frame, [at, at + 9], [0, 100], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 2) });
  const body = (
    <div style={{ position: "relative", padding: "16px 40px", transform: `rotate(${tilt}deg)`, clipPath: `inset(-20px ${100 - k}% -20px -20px)` }}>
      <svg width="100%" height="100%" viewBox="0 0 400 100" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d="M6 22 Q2 8 22 10 L120 6 Q200 12 290 4 L382 8 Q398 10 396 30 L392 52 Q400 76 390 88 Q300 98 210 92 Q120 98 30 94 Q4 96 8 70 Q0 46 6 22 Z" fill={bg} />
        <path d="M20 30 Q200 20 380 28 M24 70 Q200 80 376 66" stroke="#FFFFFF" strokeOpacity="0.16" strokeWidth="5" fill="none" />
      </svg>
      <div style={{ position: "relative", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1.05, color: fg, textTransform: "uppercase", whiteSpace: "nowrap" }}>
        <EmphasisText text={text} emphasisColor={fg === "#FFFFFF" ? "#FFE082" : "#E53935"} />
      </div>
    </div>
  );
  return center ? <div style={{ position: "absolute", left: 0, right: 70, top: y, display: "flex", justifyContent: "center" }}>{body}</div> : <div style={{ position: "absolute", left: x, top: y }}>{body}</div>;
};

// ── modes ──
const Hook: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, pw, red, wall, src, cue, dur } = usePw(props);
  const fan = interpolate(frame, [2, 20], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  const yaadAt = cue("ye", 14, 50);
  const logoAt = cue(pw.cue ?? "brand", yaadAt + 8, yaadAt + 60);
  const promAt = cue(pw.endCue ?? "trick", yaadAt + 6, dur - 40);
  const logo = props.scene.logo;
  return (
    <Wall pw={pw} wall={wall}>
      <div style={{ position: "absolute", left: 250, top: 620, width: 0, height: 0 }}>
        {RAINBOW.map((h, i) => (
          <div key={i} style={{ position: "absolute", left: 0, top: 0, width: 100, height: 440, borderRadius: 12, backgroundColor: "#FFFFFF", padding: 8, boxShadow: "0 10px 24px #00000044", transformOrigin: "50px 420px", transform: `translate(-50px, -420px) rotate(${(i - 2.5) * 15 * fan + Math.sin(frame / 14 + i) * 2}deg)` }}>
            <div style={{ height: 330, backgroundColor: h, borderRadius: 8 }} />
          </div>
        ))}
        <div style={{ position: "absolute", left: -18, top: -18, width: 36, height: 36, borderRadius: 18, backgroundColor: INK }} />
      </div>
      {src(pw.photo) && <Painted src={src(pw.photo)!} at={4} x={500} y={190} w={460} h={460} tilt={3} c={RAINBOW[2]} />}
      <div style={{ position: "absolute", left: 60, top: 700, width: 900, textAlign: "center", fontFamily: theme.handFont, fontWeight: 700, fontSize: 104, lineHeight: 1, color: INK, textShadow: "0 4px 0 #FFFFFF", clipPath: `inset(-20px ${100 - interpolate(frame, [4, 28], [0, 100], clamp)}% -20px -20px)` }}>
        <EmphasisText text={pw.line ?? ""} emphasisColor={red} />
      </div>
      <Stroke text="Ye line yaad hai?" at={yaadAt} x={0} y={970} bg={INK} size={56} center />
      {logo && frame >= logoAt && (
        <div style={{ position: "absolute", left: 230, top: 1120, width: 560, padding: "18px 26px", backgroundColor: "#FFFFFF", borderRadius: 18, boxShadow: "0 14px 30px #00000040", transform: `scale(${pop(frame, logoAt, fps, 10)})` }}>
          <Img src={src(logo.asset)!} style={{ width: "100%" }} />
        </div>
      )}
      <Stroke text="Wall 100% = *aapki trick*" at={promAt} x={0} y={1330} bg={MINT} fg={INK} size={44} center />
    </Wall>
  );
};

const Street: React.FC<SceneProps> = (props) => {
  const { frame, theme, pw, wall, src, cue } = usePw(props);
  const upAt = cue(pw.cue, 4, 10);
  const up = interpolate(frame, [upAt, upAt + 24], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 2) });
  const chips = pw.chips ?? [];
  const ats = seq(chips, cue, 10, 20);
  return (
    <Wall pw={pw} wall={wall}>
      <Shade hex={pw.shadeHex ?? "#8D8D8D"} no={pw.shadeNo ?? ""} name={pw.shadeName ?? ""} at={2} x={60} y={140} w={300} />
      <div style={{ position: "absolute", left: 400, top: 200, width: 540, height: 720 }}>
        <div style={{ position: "absolute", left: -20, top: -60, width: 580, height: 70, backgroundColor: "#5A4E63", borderRadius: "10px 10px 0 0", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 36, color: "#FFFFFF", letterSpacing: 3 }}>{pw.photoLabel}</div>
        <div style={{ position: "absolute", inset: 0, border: "10px solid #FFFFFF", overflow: "hidden", backgroundColor: "#222" }}>
          <FullImg src={src(pw.photo)!} filter="sepia(0.35)" />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: `${(1 - up) * 100}%`, background: "repeating-linear-gradient(180deg, #9EA4AB 0 26px, #7F868E 26px 32px)", boxShadow: "0 8px 12px #00000044" }} />
      </div>
      {pw.photo2 && <Painted src={src(pw.photo2)!} at={cue(pw.cue2, upAt + 20, upAt + 40)} x={70} y={520} w={300} h={420} tilt={-3} c={RAINBOW[2]} label={pw.photo2Label} />}
      {chips.map((c, i) => <Stroke key={i} text={c.text} at={ats[i]} x={i % 2 ? 360 : 70} y={1040 + i * 130} bg={i % 2 ? "#E53935" : INK} size={54} tilt={i % 2 ? 2 : -2} />)}
    </Wall>
  );
};

const Photo: React.FC<SceneProps> = (props) => {
  const { pw, wall, src, cue } = usePw(props);
  const chips = pw.chips ?? [];
  const ats = seq(chips, cue, 10, 24);
  const ph = pw.photos ?? [];
  const pAts = seq(ph, cue, 4, 20);
  const pos = [
    [420, 170, 500, 640, 2],
    [60, 540, 330, 440, -3],
  ];
  return (
    <Wall pw={pw} wall={wall}>
      <Shade hex={pw.shadeHex ?? "#B39DDB"} no={pw.shadeNo ?? ""} name={pw.shadeName ?? ""} at={2} x={60} y={140} w={300} />
      {ph.map((p, i) => {
        const [x, y, w, h, t] = pos[i % 2];
        return <Painted key={i} src={src(p.asset)!} at={pAts[i]} x={x} y={y} w={w} h={h} tilt={t} c={RAINBOW[(i * 3 + 1) % 6]} label={p.label} />;
      })}
      {chips.map((c, i) => <Stroke key={i} text={c.text} at={ats[i]} x={i % 2 ? 380 : 70} y={1080 + i * 130} bg={i % 2 ? "#E53935" : "#6A1B9A"} size={52} tilt={i % 2 ? 2 : -2} />)}
    </Wall>
  );
};

const Cans: React.FC<SceneProps> = (props) => {
  const { pw, wall, src, cue } = usePw(props);
  const chips = pw.chips ?? [];
  const ats = seq(chips, cue, 20, 24);
  return (
    <Wall pw={pw} wall={wall}>
      <Shade hex={pw.shadeHex ?? "#1E88E5"} no={pw.shadeNo ?? ""} name={pw.shadeName ?? ""} at={2} x={60} y={140} w={280} />
      <Painted src={src(pw.photo)!} at={6} x={380} y={170} w={560} h={760} tilt={2} c={RAINBOW[4]} label={pw.photoLabel} />
      {chips.map((c, i) => <Stroke key={i} text={c.text} at={ats[i]} x={i % 2 ? 330 : 60} y={1040 + i * 130} bg={i % 2 ? "#E53935" : INK} size={50} tilt={i % 2 ? 2 : -2} />)}
    </Wall>
  );
};

const Poll: React.FC<SceneProps> = (props) => {
  const { frame, pw, red, wall, cue } = usePw(props);
  const opts = pw.options ?? [];
  const ats = opts.map((o, i) => cue(o.cue, 10, 30 + i * 20));
  const cAt = cue(pw.endCue, (ats[ats.length - 1] ?? 30) + 6, 100);
  return (
    <Wall pw={pw} wall={wall}>
      <Stroke text={pw.question ?? ""} at={2} x={0} y={260} bg={INK} size={72} center />
      {opts.map((o, i) => (
        <Shade key={i} hex={i ? red : "#FFB300"} no={String.fromCharCode(65 + i)} name={o.text} at={ats[i]} x={110 + i * 430} y={540} w={380} tilt={i ? 4 : -4} />
      ))}
      {frame >= cAt && <Stroke text="Comment: A ya B?" at={cAt} x={0} y={1180} bg={MINT} fg={INK} size={56} center />}
    </Wall>
  );
};

const Home: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, pw, wall, src, cue } = usePw(props);
  const ph = pw.photos ?? [];
  const pAts = seq(ph, cue, 2, 30);
  const chips = pw.chips ?? [];
  const cAts = seq(chips, cue, 6, 14);
  const stampAt = cue(pw.stampCue, (cAts[cAts.length - 1] ?? 30) + 4, 80);
  const lines = pw.lines ?? [];
  const ats = seq(lines, cue, stampAt + 6, 30);
  const handsAt = cue(pw.cue, stampAt + 6, stampAt + 40);
  const hands = frame >= handsAt ? Math.min(3, 1 + Math.floor((frame - handsAt) / 8)) : 0;
  return (
    <Wall pw={pw} wall={wall} hands={hands}>
      {ph[0] && <Painted src={src(ph[0].asset)!} at={pAts[0]} x={70} y={150} w={430} h={520} tilt={-3} c={RAINBOW[2]} />}
      {ph[1] && <Painted src={src(ph[1].asset)!} at={pAts[1]} x={530} y={190} w={410} h={520} tilt={3} c={RAINBOW[0]} />}
      <div style={{ position: "absolute", left: 40, top: 750, width: 920, display: "flex", justifyContent: "center", gap: 14 }}>
        {chips.map((c, i) => (
          <div key={i} style={{ position: "relative", width: 290, height: 110 }}>
            <Stroke text={c.text} at={cAts[i]} x={0} y={0} bg={RAINBOW[(i * 2 + 1) % 6]} size={44} tilt={(i - 1) * 3} />
          </div>
        ))}
      </div>
      {pw.stamp && frame >= stampAt && (
        <div style={{ position: "absolute", left: 0, right: 70, top: 900, display: "flex", justifyContent: "center" }}>
          <div style={{ padding: "12px 34px", border: "10px solid #E53935", color: "#E53935", backgroundColor: "#FFFFFFEE", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 70, transform: `rotate(-5deg) scale(${interpolate(pop(frame, stampAt, fps, 8), [0, 1], [2, 1])})`, whiteSpace: "nowrap" }}>{pw.stamp}</div>
        </div>
      )}
      {lines.map((l, i) => {
        if (frame < ats[i]) return null;
        const q = pop(frame, ats[i], fps, 14);
        return (
          <div key={i} style={{ position: "absolute", left: 40, width: 920, top: 1090 + i * 120, textAlign: "center", fontFamily: theme.handFont, fontWeight: 700, fontSize: 88, color: "#FFFFFF", textShadow: `0 5px 0 ${INK}88`, opacity: Math.min(1, q * 2), transform: `translateY(${(1 - q) * 30}px)` }}>
            <EmphasisText text={l.text} emphasisColor="#FFE082" />
          </div>
        );
      })}
    </Wall>
  );
};

const Lesson: React.FC<SceneProps> = (props) => {
  const { frame, fps, dur, theme, pw, color, red, wall, src, cue } = usePw(props);
  const pts = pw.points ?? [];
  const ats = seq(pts, cue, 12, 30);
  const assetAt = cue(pw.assetCue, ats[ats.length - 1] ?? 20, dur - 40);
  return (
    <Wall pw={pw} wall={wall}>
      <div style={{ position: "absolute", left: 60, top: 140, width: 900, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 92, lineHeight: 1, color: "#FFFFFF", textShadow: `0 5px 0 ${INK}66`, transform: `scale(${interpolate(pop(frame, 2, fps, 9), [0, 1], [1.3, 1])})`, transformOrigin: "left" }}>
        WALL 100%. <span style={{ color: "#FFE082" }}>TRICK!</span>
      </div>
      <div style={{ position: "absolute", left: 60, top: 300, width: 520, display: "flex", flexDirection: "column", gap: 22 }}>
        {pts.map((p, i) => {
          const q = pop(frame, ats[i], fps, 12);
          return (
            <div key={i} style={{ padding: "18px 22px", borderRadius: 16, backgroundColor: "#FFFFFF", borderLeft: `14px solid ${RAINBOW[(i * 2 + 1) % 6]}`, boxShadow: "0 10px 22px #00000033", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 46, lineHeight: 1.05, color: INK, textTransform: "uppercase", opacity: Math.min(1, q * 2), transform: `translateX(${(1 - q) * -200}px)` }}>
              <EmphasisText text={p.text} emphasisColor={red} />
            </div>
          );
        })}
      </div>
      {src(pw.photo) && <Painted src={src(pw.photo)!} at={cue(pw.cue, 10, 40)} x={620} y={320} w={340} h={500} tilt={3} c={RAINBOW[3]} />}
      {pw.assetName && (
        <div style={{ position: "absolute", left: 60, top: 1000, width: 880, padding: "24px 30px", borderRadius: 22, backgroundColor: "#FFFFFF", border: `6px solid #FFB300`, boxShadow: "0 16px 34px #00000044", transform: `scale(${pop(frame, assetAt, fps, 10)})` }}>
          <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 28, letterSpacing: 4, color: red }}>BRAND ASSET: {(pw.assetType ?? "").toUpperCase()}</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 70, color: color, textTransform: "uppercase" }}>{pw.assetName}</div>
        </div>
      )}
    </Wall>
  );
};

export const PaintWallScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.pw?.mode ?? "hook";
  const M = { hook: Hook, street: Street, photo: Photo, cans: Cans, poll: Poll, home: Home, lesson: Lesson }[mode];
  return <M {...props} />;
};
