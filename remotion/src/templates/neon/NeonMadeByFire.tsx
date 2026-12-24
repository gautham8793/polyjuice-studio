// The Neon Stack Reel 6 "Made by Fire" (client "Reel.pdf", 18 Dec 2026). The body of the teaser (NeonTeaser adds the hook
// and the end slide). Voice-driven: scenes follow the voice ids f1..f7 (make_voice_teasers.py).
// The client's own policy note: the signs are LED neon flex on acrylic, not glass, so "Bent by hand" becomes "Shaped by
// hand" and the fire is the laser that cuts the acrylic. Real CC0 photos (StockSnap: match flame, grinder sparks, tool
// wall) + code-drawn laser, flex and tubes. The finished sign is never readable. Warm orange fire shots turn into pink
// and teal light. No faces, no other brands, no fast strobing.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { BrandMark, BrandWordmark, BRAND, clamp, LogoContext } from "./NeonBrand";
import { Acrylic, ANTON, back, N, powerOn, smooth, TEXT_SHADOW, Tube, Wall, WALL } from "./NeonRoom";

type Vo = { id: string; src: string; at: number; dur: number };
export type MadeByFireProps = { logoWordmark: string; logoMark: string; vo?: Vo[]; len?: number; voiceVolume?: number };

const IMG = "projects/2026-12-neon-stack-reels/images/r6f/";
const PINK = "#FF3EA5", TEAL = "#19F0E0", FIRE = "#FF8A1F";

// a caption: words pop in one after another, crisp, bottom third
const Caption: React.FC<{ f: number; at: number; text: string; color: string; top?: number }> = ({ f, at, text, color, top = 1400 }) => {
  const words = text.split(" ");
  return (
    <div style={{ position: "absolute", top, left: 60, right: 60, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 26px", fontFamily: ANTON, fontSize: 118, lineHeight: 1.08, color: "#fff" }}>
      {words.map((w, i) => {
        const t = (f - at - i * 4) / 6;
        const last = i === words.length - 1;
        return (
          <span key={i} style={{ opacity: t > 0 ? 1 : 0, transform: `translateY(${t > 0 ? (1 - Math.min(1, back(t))) * 30 : 30}px)`, display: "inline-block", color: last ? color : "#fff", textShadow: last ? `0 0 22px ${color}aa, ${TEXT_SHADOW}` : TEXT_SHADOW }}>{w}</span>
        );
      })}
    </div>
  );
};

const Vignette: React.FC<{ k?: number }> = ({ k = 0.75 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 60% at 50% 45%, transparent 40%, rgba(0,0,0,${k}) 100%)` }} />
);

// ---------- 1. it starts with fire (real match photo) ----------
const FireScene: React.FC<{ len: number; cue: number }> = ({ len, cue }) => {
  const f = useCurrentFrame();
  const ign = interpolate(f, [2, 9], [0, 1], clamp);
  const flash = interpolate(f, [2, 5, 14], [0, 1, 0], clamp);
  const flick = 1 + (random(`fl${Math.floor(f / 2)}`) - 0.5) * 0.08;
  const sc = 1 + 0.14 * (f / len);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${sc})`, transformOrigin: "540px 820px", opacity: ign }}>
        <Img src={staticFile(`${IMG}match.jpg`)} style={{ position: "absolute", left: -111, top: 397, width: 1180, filter: `brightness(${(1 + flash * 1.2) * flick}) saturate(1.15)` }} />
      </div>
      <AbsoluteFill style={{ background: `radial-gradient(circle 420px at 540px 800px, ${FIRE}${Math.round(40 * ign * flick).toString(16).padStart(2, "0")}, transparent 70%)`, mixBlendMode: "screen" }} />
      <Vignette k={0.8} />
      <Caption f={f} at={cue} text="IT STARTS WITH FIRE." color={FIRE} />
    </AbsoluteFill>
  );
};

// ---------- 2. a laser cuts the clear acrylic ----------
const cutPt = (t: number) => ({ x: 170 + 740 * t, y: 760 + 170 * Math.sin(t * Math.PI * 2.2) - 60 * Math.cos(t * Math.PI * 5) });
const cutPath = (t0: number, t1: number, n = 90) => {
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) { const p = cutPt(t0 + ((t1 - t0) * i) / n); pts.push(`${p.x.toFixed(1)} ${p.y.toFixed(1)}`); }
  return `M ${pts.join(" L ")}`;
};
const LaserScene: React.FC<{ len: number; cue: number }> = ({ len, cue }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [4, len - 4], [0.05, 0.95], clamp);
  const p = cutPt(t);
  const jit = (random(`lj${f}`) - 0.5) * 6;
  return (
    <AbsoluteFill style={{ backgroundColor: "#07060a", overflow: "hidden" }}>
      {/* the workshop, far behind and dark */}
      <Img src={staticFile(`${IMG}tools.jpg`)} style={{ position: "absolute", left: -500, top: 0, height: 1920, filter: "brightness(0.2) sepia(0.6) saturate(1.6) blur(7px)", transform: `translateX(${-f * 0.6}px)` }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.5), rgba(0,0,0,0.1) 40%, rgba(0,0,0,0.7))" }} />
      {/* clear acrylic sheet on the bed */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `perspective(1600px) rotateX(24deg) scale(${1.05 + 0.04 * (f / len)})`, transformOrigin: "540px 820px" }}>
        <div style={{ position: "absolute", left: 90, top: 420, width: 900, height: 760, borderRadius: 12, background: "linear-gradient(135deg, rgba(255,255,255,0.13), rgba(255,255,255,0.03) 45%, rgba(255,200,150,0.07))", border: "2px solid rgba(255,255,255,0.4)", boxShadow: "inset 0 2px 0 rgba(255,255,255,0.4)" }} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {/* cooled groove behind, hot line near the beam */}
          <path d={cutPath(0.05, t)} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={3.5} strokeLinecap="round" />
          <path d={cutPath(Math.max(0.05, t - 0.05), t)} fill="none" stroke={FIRE} strokeWidth={7} strokeLinecap="round" opacity={0.9} />
          <path d={cutPath(Math.max(0.05, t - 0.025), t)} fill="none" stroke="#FFF4D6" strokeWidth={3} strokeLinecap="round" />
          {/* the burn point */}
          <circle cx={p.x} cy={p.y} r={46} fill={FIRE} opacity={0.35} style={{ filter: "blur(14px)" }} />
          <circle cx={p.x} cy={p.y} r={9 + jit * 0.4} fill="#FFFBEA" />
          {/* sparks */}
          {Array.from({ length: 16 }).map((_, i) => {
            const life = ((f * 1.7 + i * 7) % 12) / 12;
            const a = random(`sa${i}${Math.floor((f * 1.7 + i * 7) / 12)}`) * Math.PI * 2;
            const sp = 40 + random(`ss${i}`) * 110;
            const x = p.x + Math.cos(a) * sp * life, y = p.y + Math.sin(a) * sp * life * 0.6 + 60 * life * life;
            return <line key={i} x1={x} y1={y} x2={x - Math.cos(a) * 14} y2={y - Math.sin(a) * 9} stroke={i % 3 ? "#FFD08A" : "#fff"} strokeWidth={3} strokeLinecap="round" opacity={1 - life} />;
          })}
        </svg>
      </div>
      {/* the laser head and beam (above the sheet) */}
      <div style={{ position: "absolute", left: p.x - 46, top: p.y - 470, width: 92, height: 300, borderRadius: 14, background: "linear-gradient(90deg, #26272c, #5c5f68 45%, #1b1c20)", boxShadow: "0 20px 40px rgba(0,0,0,0.6)" }}>
        <div style={{ position: "absolute", left: 22, bottom: -40, width: 48, height: 52, clipPath: "polygon(0 0, 100% 0, 70% 100%, 30% 100%)", background: "linear-gradient(90deg, #3a3b41, #8a8d96 50%, #2a2b30)" }} />
      </div>
      <div style={{ position: "absolute", left: p.x - 2, top: p.y - 120, width: 4, height: 120, background: `linear-gradient(180deg, ${FIRE}00, ${FIRE} 60%, #fff)`, boxShadow: `0 0 16px ${FIRE}` }} />
      {/* real sparks, light only */}
      <Img src={staticFile(`${IMG}sparks.jpg`)} style={{ position: "absolute", left: -260, top: 380, width: 1500, opacity: 0.45, mixBlendMode: "screen", clipPath: "inset(0 30% 0 0)", transform: `translateX(${f * 1.2}px)` }} />
      <Vignette k={0.6} />
      <Caption f={f} at={cue} text="CUT BY LASER." color={FIRE} />
    </AbsoluteFill>
  );
};

// ---------- 3. shaped by hand: white LED flex laid into the groove ----------
const SHAPE = (t: number) => ({ x: 120 + 840 * t, y: 840 + 210 * Math.sin(t * Math.PI * 1.6 + 0.4) });
const shapePath = (t0: number, t1: number, n = 80) => {
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) { const p = SHAPE(t0 + ((t1 - t0) * i) / n); pts.push(`${p.x.toFixed(1)} ${p.y.toFixed(1)}`); }
  return `M ${pts.join(" L ")}`;
};
const Flex: React.FC<{ d: string; w?: number }> = ({ d, w = 40 }) => (
  <g>
    <path d={d} fill="none" stroke="rgba(0,0,0,0.45)" strokeWidth={w + 8} strokeLinecap="round" strokeLinejoin="round" transform="translate(6 14)" style={{ filter: "blur(6px)" }} />
    <path d={d} fill="none" stroke="#cfd3d8" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke="#f4f5f7" strokeWidth={w * 0.55} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke="#ffffff" strokeWidth={w * 0.16} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="2 14" opacity={0.9} />
  </g>
);
const ShapeScene: React.FC<{ len: number; cue: number }> = ({ len, cue }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [2, len - 6], [0.08, 0.9], { ...clamp, easing: (x) => smooth(x) });
  const p = SHAPE(t), q = SHAPE(t + 0.004);
  const ang = Math.atan2(q.y - p.y, q.x - p.x);
  // the unbent rest of the strip runs straight on from the bend point
  const tail = `M ${p.x} ${p.y} L ${p.x + Math.cos(ang) * 900} ${p.y + Math.sin(ang) * 900 - 260}`;
  const deg = (ang * 180) / Math.PI;
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0908", overflow: "hidden" }}>
      <Img src={staticFile(`${IMG}tools.jpg`)} style={{ position: "absolute", left: -700, top: -200, height: 1100, filter: "brightness(0.18) sepia(0.7) saturate(1.5) blur(10px)" }} />
      {/* worktable with the cut acrylic on it, warm work light from the left */}
      <div style={{ position: "absolute", left: 0, top: 560, width: 1080, height: 1360, background: "linear-gradient(180deg, #2a1d14, #120c08)" }} />
      <div style={{ position: "absolute", left: 40, top: 600, width: 1000, height: 560, borderRadius: 16, background: "linear-gradient(135deg, rgba(255,255,255,0.12), rgba(255,255,255,0.03) 50%, rgba(255,210,160,0.06))", border: "2px solid rgba(255,255,255,0.35)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 700px 500px at 20% 45%, rgba(255,170,90,0.22), transparent 70%)", mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1.15 + 0.1 * (f / len)})`, transformOrigin: `${p.x}px ${p.y}px` }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <path d={shapePath(0.02, 0.98)} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth={4} strokeDasharray="10 10" />
          <Flex d={tail} />
          <Flex d={shapePath(0.02, t)} />
        </svg>
        {/* gloved fingertips pressing the strip in at the bend */}
        <div style={{ position: "absolute", left: p.x - 50, top: p.y - 300, width: 100, height: 320, borderRadius: 50, background: "linear-gradient(90deg, #121317, #3b3e46 40%, #1a1b20)", boxShadow: "0 18px 30px rgba(0,0,0,0.6)", transform: `rotate(${deg + 70}deg)`, transformOrigin: "50px 300px" }} />
        <div style={{ position: "absolute", left: p.x - 45, top: p.y - 280, width: 90, height: 300, borderRadius: 45, background: "linear-gradient(90deg, #101114, #34373e 40%, #17181c)", boxShadow: "0 18px 30px rgba(0,0,0,0.6)", transform: `rotate(${deg + 125}deg)`, transformOrigin: "45px 280px", opacity: 0.95 }} />
      </div>
      <Vignette k={0.65} />
      <Caption f={f} at={cue} text="SHAPED BY HAND." color={N.warm} />
    </AbsoluteFill>
  );
};

// ---------- 4. one letter at a time: unlit pieces on the table, shallow focus ----------
const PIECES = [
  { d: "M 0 0 C 60 -120 180 -120 200 0 S 320 130 380 0", x: 80, y: 760, s: 0.9, blur: 6 },
  { d: "M 0 0 C 0 -150 150 -150 150 0 C 150 150 0 150 0 0", x: 640, y: 700, s: 0.8, blur: 5 },
  { d: "M 0 0 L 0 -200 C 90 -200 140 -150 140 -100 C 140 -50 90 0 0 0", x: 160, y: 1130, s: 1.1, blur: 0 },
  { d: "M 0 0 C 80 -160 220 -160 260 -40 C 290 40 360 40 400 -20", x: 470, y: 1180, s: 1.15, blur: 0 },
  { d: "M 0 0 C -40 -120 120 -160 160 -60 C 190 20 90 90 0 0", x: 790, y: 1720, s: 1.3, blur: 9 },
  { d: "M 0 0 C 120 -60 240 60 360 0", x: 40, y: 1800, s: 1.4, blur: 10 },
];
const LettersScene: React.FC<{ len: number; cue: number }> = ({ len, cue }) => {
  const f = useCurrentFrame();
  const dx = -40 * (f / len);
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0908", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #050404 0%, #1d140d 35%, #2b1d13 70%, #120c08 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 800px 520px at 70% 40%, rgba(255,160,80,0.25), transparent 70%)", mixBlendMode: "screen" }} />
      {PIECES.map((pc, i) => (
        <svg key={i} width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", filter: pc.blur ? `blur(${pc.blur}px)` : undefined, transform: `translateX(${dx * (pc.s - 0.5)}px)` }}>
          <g transform={`translate(${pc.x} ${pc.y}) scale(${pc.s})`}><Flex d={pc.d} w={30} /></g>
        </svg>
      ))}
      <Vignette k={0.7} />
      <Caption f={f} at={cue} text="ONE LETTER AT A TIME." color={N.warm} />
    </AbsoluteFill>
  );
};

// ---------- 5 + 6. it comes alive, then the glow swallows it (the sign is never readable) ----------
const SIGN = [
  { d: "M 140 820 C 260 560 430 570 470 760 S 640 1060 770 820 S 930 560 990 760", c: PINK },
  { d: "M 230 1010 C 420 930 610 1110 880 1000", c: TEAL },
];
const AliveScene: React.FC<{ len: number; cue: number; lightAt: number; pull?: boolean; capText: string; capColor: string }> = ({ len, cue, lightAt, pull, capText, capColor }) => {
  const f = useCurrentFrame();
  const on0 = pull ? 1 : powerOn(f, lightAt);
  const on1 = pull ? 1 : powerOn(f, lightAt + 6);
  const spark = !pull && f >= lightAt - 6 && f < lightAt + 2;
  const sc = pull ? interpolate(f, [0, len], [2.3, 1.05], { ...clamp, easing: (x) => smooth(x) }) : 2.4 - 0.1 * (f / len);
  const bloom = pull ? interpolate(f, [len * 0.35, len - 8], [0, 1], clamp) : 0;
  const black = pull ? interpolate(f, [len - 8, len - 1], [0, 1], clamp) : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${sc})`, transformOrigin: "190px 760px" }}>
        <Wall color={WALL.terracotta} glow={PINK} on={0.3 + 0.6 * on0} cx={560} cy={850} />
        <Acrylic x={90} y={480} w={960} h={700} tint={PINK} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {SIGN.map((s, i) => <Tube key={i} d={s.d} color={s.c} w={16} on={i ? on1 : on0} />)}
          {spark ? <circle cx={140} cy={820} r={10 + random(`sp${f}`) * 10} fill="#fff" style={{ filter: "drop-shadow(0 0 12px #fff)" }} /> : null}
        </svg>
      </div>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 45% at 50% 45%, #FFE6F3, ${PINK}cc 35%, ${PINK}00 80%)`, opacity: bloom }} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: black }} />
      <Caption f={f} at={cue} text={capText} color={capColor} />
    </AbsoluteFill>
  );
};

// ---------- 7. the logo as a neon sign on the terracotta wall ----------
const LogoScene: React.FC<{ len: number }> = ({ len }) => {
  const f = useCurrentFrame();
  const on = powerOn(f, 6);
  const soon = powerOn(f, 30);
  const sc = 1.04 - 0.04 * smooth(Math.min(1, f / len));
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${sc})` }}>
        <Wall color={WALL.terracotta} glow={BRAND.violet} on={0.3 + 0.6 * on} cy={760} />
        <Acrylic x={90} y={470} w={900} h={760} tint={BRAND.mint} />
        <div style={{ position: "absolute", top: 540, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
          <BrandMark height={300} on={on} glowK={0.45} />
          <div style={{ position: "relative", width: 860, height: 143 }}>
            <BrandWordmark width={860} neon={on} stack={on >= 0.8 ? 1 : 0} the={on >= 0.8 ? 1 : 0} glowK={0.4} />
          </div>
        </div>
        <div style={{ position: "absolute", top: 1330, left: 0, right: 0, textAlign: "center", fontFamily: ANTON, fontSize: 120, letterSpacing: 6, color: soon > 0.5 ? N.warm : "rgba(255,255,255,0.25)", textShadow: soon > 0.5 ? `0 0 14px ${N.yellow}cc, 0 0 40px ${N.yellow}66, ${TEXT_SHADOW}` : "none", opacity: 0.4 + 0.6 * soon }}>COMING SOON</div>
      </div>
    </AbsoluteFill>
  );
};

export const NeonMadeByFire: React.FC<MadeByFireProps> = (p) => {
  const vo = p.vo ?? [];
  const at = (id: string) => vo.find((v) => v.id === id)?.at ?? 0;
  const len = p.len ?? 560;
  const cut = (id: string) => at(id) - 5;
  const scenes: [number, number, (l: number, s: number) => React.ReactNode][] = [
    [0, cut("f2"), (l) => <FireScene len={l} cue={at("f1")} />],
    [cut("f2"), cut("f3"), (l, s) => <LaserScene len={l} cue={at("f2") - s} />],
    [cut("f3"), cut("f4"), (l, s) => <ShapeScene len={l} cue={at("f3") - s} />],
    [cut("f4"), cut("f5"), (l, s) => <LettersScene len={l} cue={at("f4") - s} />],
    [cut("f5"), cut("f6"), (l, s) => <AliveScene len={l} cue={at("f5") - s + 20} lightAt={at("f5") - s + 24} capText="THEN IT COMES ALIVE." capColor={PINK} />],
    [cut("f6"), cut("f7"), (l, s) => <AliveScene len={l} cue={at("f6") - s} lightAt={0} pull capText="MADE FOR YOU." capColor={PINK} />],
    [cut("f7"), len, (l) => <LogoScene len={l} />],
  ];
  return (
    <LogoContext.Provider value={{ wordmark: p.logoWordmark, mark: p.logoMark }}>
      <AbsoluteFill style={{ backgroundColor: "#000" }}>
        {scenes.map(([a, b, el], i) => (
          <Sequence key={i} from={a} durationInFrames={Math.max(1, b - a)}>{el(b - a, a)}</Sequence>
        ))}
        {vo.map((v, i) => (
          <Sequence key={`v${i}`} from={v.at} durationInFrames={v.dur + 6}>
            <Audio src={staticFile(v.src)} volume={p.voiceVolume ?? 1} />
          </Sequence>
        ))}
      </AbsoluteFill>
    </LogoContext.Provider>
  );
};
