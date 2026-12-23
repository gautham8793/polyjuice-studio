// The Neon Stack: "Something's in the Box" (client script "Reel 5", 15 Dec 2026). 1080x1920 @ 30 fps, 25 s.
// v2 (harsh: "make the design expert and add real animation and real images"): every object is a real photo.
//  - door + wreath (StockSnap CC0, graded to night), the box (rawpixel CC0 kraft box with red twine, cut out with
//    macOS Vision and split into lid + base), hands in a knit sweater (StockSnap CC0), the tree (rawpixel CC0),
//    Poly Haven deck + woven mat on real 3D perspective planes, a cut-out wreath on the logo wall.
//  - motion: falling snow in 3 depth layers, foreground bokeh parallax, push-ins with focus pulls, light leaking
//    from the real lid seam with a slow heartbeat, glowing dust, the real lid lifting off with light beams and
//    rising sparkles, word-by-word captions, cross-dissolves, film grain.
// Glow: brand violet + mint (harsh: "use different colour other than pink"). Voice only: no music, no SFX.
// No courier labels, brands or known Christmas characters; no giveaway or delivery-date promises.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { BrandMark, BrandWordmark, BRAND, clamp, LogoContext, mix, SANS, TUBE } from "./NeonBrand";

const IMG = "projects/2026-12-neon-stack-reels/images/";
const TEX = `${IMG}r3/tex/`;
const R12 = `${IMG}r12/`;
const VIO = "#9B5CFF";
const MINT = BRAND.mint;
const WARM = "#FFC07A";
const smooth = (t: number) => t * t * (3 - 2 * t);
const hex = (a: number) => Math.round(Math.max(0, Math.min(1, a)) * 255).toString(16).padStart(2, "0");
const XF = 10; // cross-dissolve length (frames)

export type GiftBoxProps = { logoWordmark: string; logoMark: string; vo?: { src: string; at: number; dur: number }[]; voiceVolume?: number };

export const GB = {
  door: [0, 150],
  box: [150, 375],
  hands: [375, 450],
  lid: [450, 540],
  fill: [540, 600],
  logo: [600, 750],
} as const;
export const GIFT_BOX_FRAMES = 750;

// ---------- design system ----------
// Captions: word-by-word rise, a thin violet->mint rule draws in under the line.
const Caption: React.FC<{ f: number; at: number; text: string; top?: number; dark?: boolean; size?: number }> = ({ f, at, text, top = 230, dark, size = 70 }) => {
  const lines = text.split("\n");
  let k = 0;
  const rule = interpolate(f, [at + 6, at + 22], [0, 1], { ...clamp, easing: smooth });
  return (
    <div style={{ position: "absolute", top, left: 60, right: 60, display: "flex", flexDirection: "column", alignItems: "center" }}>
      {lines.map((ln, li) => (
        <div key={li} style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `0 ${size * 0.26}px` }}>
          {ln.split(" ").map((w) => {
            const a = interpolate(f, [at + k * 3, at + k * 3 + 9], [0, 1], { ...clamp, easing: smooth });
            k++;
            return (
              <span key={`${li}${w}${k}`} style={{ fontFamily: SANS, fontWeight: 700, fontSize: size, lineHeight: 1.14, letterSpacing: -0.5, color: dark ? "#140a2e" : "#ffffff", opacity: a, transform: `translateY(${(1 - a) * 22}px)`, display: "inline-block", textShadow: dark ? "none" : "0 2px 2px rgba(0,0,0,0.5), 0 6px 30px rgba(0,0,0,0.75)", filter: `blur(${(1 - a) * 6}px)` }}>
                {w}
              </span>
            );
          })}
        </div>
      ))}
      <div style={{ marginTop: 18, width: 220 * rule, height: 4, borderRadius: 2, background: `linear-gradient(90deg, ${VIO}, ${MINT})`, boxShadow: dark ? "none" : `0 0 12px ${MINT}88`, opacity: rule }} />
    </div>
  );
};
// a soft dark band behind the captions so they always read
const CaptionShade: React.FC<{ o?: number }> = ({ o = 1 }) => <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55), rgba(0,0,0,0.0) 30%)", opacity: o }} />;

const Grain: React.FC<{ f: number }> = ({ f }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.07, mixBlendMode: "overlay", pointerEvents: "none" }}>
    <filter id={`grain${f % 6}`}>
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 6} />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width="100%" height="100%" filter={`url(#grain${f % 6})`} />
  </svg>
);
const Vignette: React.FC<{ k?: number }> = ({ k = 0.62 }) => <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 68% at 50% 50%, transparent 48%, rgba(0,0,0,${k}) 100%)`, pointerEvents: "none" }} />;

// falling snow, 3 depth layers (far = small/slow/soft, near = big/fast/blurred)
const Snow: React.FC<{ f: number; n?: number; o?: number }> = ({ f, n = 70, o = 1 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", opacity: o }}>
    {Array.from({ length: n }).map((_, i) => {
      const layer = i % 3;
      const sz = [3, 6, 13][layer] + random(`sz${i}`) * [2, 3, 6][layer];
      const sp = [1.1, 2.0, 3.6][layer] * (0.8 + random(`sp${i}`) * 0.4);
      const y = ((random(`sy${i}`) * 2100 + f * sp) % 2100) - 90;
      const x = random(`sx${i}`) * 1140 - 30 + Math.sin(f / (30 + layer * 8) + i) * (10 + layer * 8);
      return <div key={i} style={{ position: "absolute", left: x, top: y, width: sz, height: sz, borderRadius: "50%", background: "#ffffff", opacity: [0.45, 0.7, 0.55][layer], filter: `blur(${[0.6, 1, 3.5][layer]}px)` }} />;
    })}
  </AbsoluteFill>
);
// out-of-focus warm lights drifting across the very front (parallax)
const FrontBokeh: React.FC<{ f: number; n?: number; color?: string; o?: number }> = ({ f, n = 7, color = WARM, o = 1 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", opacity: o }}>
    {Array.from({ length: n }).map((_, i) => {
      const r = 60 + random(`br${i}`) * 90;
      const x = ((((random(`bx${i}`) * 1400 - f * (1.6 + random(`bv${i}`))) % 1400) + 1400) % 1400) - 160;
      const y = random(`by${i}`) * 1920;
      return <div key={i} style={{ position: "absolute", left: x, top: y, width: r * 2, height: r * 2, borderRadius: "50%", background: `radial-gradient(circle, ${color}55, ${color}22 55%, ${color}00 72%)`, border: `1.5px solid ${color}22`, filter: "blur(3px)" }} />;
    })}
  </AbsoluteFill>
);
// glowing dust that rises in the box light
const Motes: React.FC<{ f: number; cx: number; cy: number; w: number; n?: number; o: number; up?: number }> = ({ f, cx, cy, w, n = 40, o, up = 1 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", opacity: o, mixBlendMode: "screen" }}>
    {Array.from({ length: n }).map((_, i) => {
      const life = 90 + random(`ml${i}`) * 80;
      const t = ((f + random(`mo${i}`) * life) % life) / life;
      const x = cx + (random(`mx${i}`) - 0.5) * w + Math.sin(f / 18 + i) * 14;
      const y = cy - t * (420 + random(`my${i}`) * 500) * up;
      const c = i % 3 === 0 ? VIO : MINT;
      const s = 3 + random(`ms${i}`) * 6;
      return <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: "50%", background: mix("#ffffff", c, 0.4), boxShadow: `0 0 ${s * 2}px ${c}`, opacity: Math.sin(t * Math.PI) }} />;
    })}
  </AbsoluteFill>
);

// warm bulbs along a path; each breathes softly (no strobing)
const along = (path: [number, number][], n: number, sag = 0): [number, number][] => {
  const segs = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1]));
  const total = segs.reduce((a, b) => a + b, 0);
  return Array.from({ length: n }, (_, k) => {
    let d = (k / (n - 1)) * total;
    for (let i = 0; i < segs.length; i++) {
      if (d <= segs[i] || i === segs.length - 1) {
        const t = Math.min(1, d / segs[i]);
        const a = path[i], b = path[i + 1];
        return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI * 6) * sag] as [number, number];
      }
      d -= segs[i];
    }
    return path[path.length - 1];
  });
};
const Bulbs: React.FC<{ f: number; pts: [number, number][]; r?: number; seed: string }> = ({ f, pts, r = 7, seed }) => (
  <>
    {pts.map(([x, y], i) => {
      const c = [WARM, "#FFE0A8", "#FF9F6B", "#FFD27A"][i % 4];
      const lv = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(f / 22 + random(`${seed}${i}`) * 6.28));
      return (
        <React.Fragment key={i}>
          <div style={{ position: "absolute", left: x - r * 4, top: y - r * 4, width: r * 8, height: r * 8, borderRadius: "50%", background: `radial-gradient(circle, ${c}AA, ${c}00 70%)`, opacity: lv }} />
          <div style={{ position: "absolute", left: x - r / 2, top: y - r / 2, width: r, height: r * 1.3, borderRadius: "50%", background: mix("#ffffff", c, 0.3), boxShadow: `0 0 ${r}px ${c}`, opacity: 0.6 + 0.4 * lv }} />
        </React.Fragment>
      );
    })}
  </>
);

// ---------- the real box (photo cut-out 1024x680, split into lid + base) ----------
// top face corners in the photo: L(40,285) B(625,72) R(748,355) N(150,575); the lid seam is L-N-R-B.
const SEAM = "40,285 150,575 748,355 625,72";
const BOX_W = 1024, BOX_H = 680;
const RealBox: React.FC<{ leak?: number; open?: number; id: string; grade?: string }> = ({ leak = 0, open = 0, id, grade = "none" }) => {
  const lidT = `translate(${-30 * open}px, ${-340 * open}px) rotate(${-6 * open}deg) scale(${1 + 0.08 * open})`;
  return (
    <div style={{ position: "relative", width: BOX_W, height: BOX_H }}>
      {/* contact shadow */}
      <svg width={BOX_W} height={BOX_H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <filter id={`cs${id}`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={18} /></filter>
        <polygon points="60,330 760,370 760,420 160,640 70,560" fill="#000" opacity={0.75} filter={`url(#cs${id})`} />
      </svg>
      <Img src={staticFile(`${R12}box-base.png`)} style={{ position: "absolute", inset: 0, width: BOX_W, height: BOX_H, filter: grade }} />
      {/* light inside (once the lid moves it is too bright to see past) */}
      {open > 0 ? (
        <svg width={BOX_W} height={BOX_H} style={{ position: "absolute", inset: 0, overflow: "visible", mixBlendMode: "screen" }}>
          <defs>
            <filter id={`ib${id}`} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={40} /></filter>
            <filter id={`ib2${id}`} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={14} /></filter>
            <linearGradient id={`bv${id}`} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#ffffff" stopOpacity={0.95} />
              <stop offset="0.22" stopColor={VIO} stopOpacity={0.75} />
              <stop offset="1" stopColor={VIO} stopOpacity={0} />
            </linearGradient>
            <linearGradient id={`bm${id}`} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#ffffff" stopOpacity={0.95} />
              <stop offset="0.22" stopColor={MINT} stopOpacity={0.7} />
              <stop offset="1" stopColor={MINT} stopOpacity={0} />
            </linearGradient>
          </defs>
          <polygon points="40,285 625,72 900,-1500 -500,-1500" fill={`url(#bv${id})`} opacity={0.9 * open} />
          <polygon points="150,575 748,355 1500,-1500 300,-1500" fill={`url(#bm${id})`} opacity={0.75 * open} />
          <polygon points="40,285 150,575 -700,-1500 -120,-1500" fill={`url(#bm${id})`} opacity={0.5 * open} />
          <polygon points={SEAM} fill={MINT} opacity={open} filter={`url(#ib${id})`} transform="translate(395 320) scale(1.25) translate(-395 -320)" />
          <polygon points={SEAM} fill={mix("#ffffff", MINT, 0.25)} opacity={0.85 * open} filter={`url(#ib2${id})`} />
          <polygon points="120,290 600,120 680,340 200,520" fill="#ffffff" opacity={open} filter={`url(#ib${id})`} />
        </svg>
      ) : null}
      {/* light leaking through the lid seam: sharp bright edge, soft spill */}
      {leak > 0 && open < 1 ? (
        <svg width={BOX_W} height={BOX_H} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: 1 - open }}>
          <filter id={`lk${id}`} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={16} /></filter>
          <filter id={`lk2${id}`} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={5} /></filter>
          <polyline points={SEAM} fill="none" stroke={VIO} strokeWidth={90} opacity={0.55 * leak} filter={`url(#lk${id})`} style={{ mixBlendMode: "screen" }} />
          <polyline points={SEAM} fill="none" stroke={MINT} strokeWidth={26} opacity={0.75 * leak} filter={`url(#lk2${id})`} style={{ mixBlendMode: "screen" }} />
          <polyline points={SEAM} fill="none" stroke={mix("#ffffff", MINT, 0.3)} strokeWidth={7} opacity={leak} strokeLinejoin="round" />
          <polyline points={SEAM} fill="none" stroke="#ffffff" strokeWidth={2.5} opacity={leak} strokeLinejoin="round" />
        </svg>
      ) : null}
      <div style={{ position: "absolute", inset: 0, transform: open > 0 ? lidT : undefined, transformOrigin: "400px 320px" }}>
        <Img src={staticFile(`${R12}box-lid.png`)} style={{ position: "absolute", inset: 0, width: BOX_W, height: BOX_H, filter: `${grade} drop-shadow(0 ${30 * open}px ${30 * open}px rgba(0,0,0,0.5))` }} />
        {open > 0 ? (
          <svg width={BOX_W} height={BOX_H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <polyline points="40,285 150,575 748,355" fill="none" stroke={MINT} strokeWidth={10} opacity={0.8 * open} />
          </svg>
        ) : null}
      </div>
    </div>
  );
};

// ---------- frames 1-2: the real door at night, tilt down to the box on the mat ----------
// door photo 960x1344: side windows (116-236 / 700-820, y 244-1156), doormat y 1222-1316, x 270-752.
const DOOR_FRAME: [number, number][] = [[258, 1180], [258, 232], [682, 232], [682, 1180]];
const DoorScene: React.FC = () => {
  const f = useCurrentFrame();
  const k = interpolate(f, [0, 150], [1.7, 1.84]);
  const t = smooth(interpolate(f, [70, 120], [0, 1], clamp));
  const cy = 560 + (1010 - 560) * t;
  const cx = 470 + (505 - 470) * t;
  const bulbs = along(DOOR_FRAME, 56, 5);
  return (
    <AbsoluteFill style={{ backgroundColor: "#05060c", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 960, height: 1344, transformOrigin: "0 0", transform: `translate(${540 - cx * k}px, ${960 - cy * k}px) scale(${k})` }}>
        <div style={{ position: "absolute", left: -200, top: 1290, width: 1360, height: 700, background: "linear-gradient(180deg, #8a8a88 0%, #5f605f 40%, #2c2d2e 100%)", filter: "brightness(0.5) saturate(0.8)" }} />
        <Img src={staticFile(`${R12}door.jpg`)} style={{ position: "absolute", inset: 0, width: 960, height: 1344, filter: "brightness(0.5) saturate(0.8) contrast(1.08)", WebkitMaskImage: "linear-gradient(180deg, #000 94%, transparent 100%)" }} />
        <div style={{ position: "absolute", left: -200, top: 0, width: 1360, height: 2000, background: "#26346a", mixBlendMode: "multiply", opacity: 0.55 }} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 55% 40% at 48% 30%, rgba(255,190,120,0.32), transparent 70%)", mixBlendMode: "screen" }} />
        {/* warm lit, curtained side windows (also hides a small figure in the photo's window) */}
        {[116, 700].map((x) => (
          <div key={x} style={{ position: "absolute", left: x, top: 244, width: 120, height: 912, background: "linear-gradient(180deg, rgba(255,186,105,0.93), rgba(214,124,62,0.92))", boxShadow: "0 0 50px rgba(255,170,90,0.45)", overflow: "hidden" }}>
            {[0.33, 0.66].map((p) => <div key={p} style={{ position: "absolute", left: 0, right: 0, top: `${p * 100}%`, height: 6, background: "rgba(60,40,30,0.6)" }} />)}
            <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(90deg, rgba(120,60,20,0.18) 0 10px, rgba(255,220,170,0.05) 10px 22px)" }} />
          </div>
        ))}
        <svg width={960} height={1344} style={{ position: "absolute", inset: 0 }}>
          <polyline points={bulbs.map((p) => p.join(",")).join(" ")} fill="none" stroke="#1d2a1a" strokeWidth={2} />
        </svg>
        <Bulbs f={f} pts={bulbs} r={8} seed="door" />
        {/* the real box on the mat, graded to the night */}
        <div style={{ position: "absolute", left: 505 - 400 * 0.36, top: 1262 - 360 * 0.36, width: BOX_W, height: BOX_H, transform: "scale(0.36) rotate(7deg)", transformOrigin: "0 0", opacity: interpolate(f, [54, 66], [0, 1], clamp) }}>
          <RealBox id="d" grade="brightness(0.48) saturate(0.8) contrast(1.05)" />
        </div>
        <div style={{ position: "absolute", left: 200, top: 1150, width: 600, height: 220, background: "radial-gradient(ellipse at 50% 40%, rgba(255,180,110,0.16), transparent 70%)" }} />
      </div>
      <Snow f={f} />
      <FrontBokeh f={f} n={6} o={0.8} />
      <Vignette />
      <CaptionShade o={interpolate(f, [88, 100], [0, 1], clamp)} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: interpolate(f, [0, 14], [1, 0], clamp) }} />
      <Caption f={f} at={96} text="A box showed up." />
    </AbsoluteFill>
  );
};

// ---------- frames 3-5: the real box on a real deck + mat (3D planes), no name, then it glows ----------
const BoxScene: React.FC = () => {
  const f = useCurrentFrame(); // 0..235 (abs 150..385)
  const leakIn = smooth(interpolate(f, [70, 130], [0, 1], clamp));
  const pulse = f > 150 ? 0.74 + 0.26 * Math.sin(((f - 150) / 48) * Math.PI * 2 - Math.PI / 2) : 1; // ~1.6 s heartbeat
  const leak = leakIn * pulse;
  const z = interpolate(f, [0, 150, 235], [1.0, 1.14, 1.36]);
  const pan = interpolate(f, [0, 235], [-10, 20]);
  const bgBlur = interpolate(f, [0, 60], [3, 9], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden", opacity: interpolate(f, [0, XF], [0, 1], clamp) }}>
      <AbsoluteFill style={{ transform: `translateX(${pan}px) scale(${z})`, transformOrigin: "46% 72%" }}>
        {/* the door behind, out of focus */}
        <div style={{ position: "absolute", left: -200, top: -120, width: 1480, height: 1360, overflow: "hidden" }}>
          <Img src={staticFile(`${R12}door.jpg`)} style={{ position: "absolute", left: -700, top: -1100, width: 2880, height: 4032, filter: `brightness(0.42) saturate(0.75) blur(${bgBlur}px)` }} />
          <div style={{ position: "absolute", inset: 0, background: "#26346a", mixBlendMode: "multiply", opacity: 0.55 }} />
        </div>
        {/* porch deck and woven mat on true perspective planes */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1120, height: 900, perspective: 900, perspectiveOrigin: "50% 0%" }}>
          <div style={{ position: "absolute", left: -900, top: 0, width: 2880, height: 2400, transformOrigin: "50% 0%", transform: "rotateX(72deg)", background: `url(${staticFile(`${TEX}wood_floor_deck.jpg`)}) 0 0 / 900px 900px`, filter: "brightness(0.32) saturate(0.7)" }} />
          <div style={{ position: "absolute", left: 40, top: 40, width: 1000, height: 1500, transformOrigin: "50% 0%", transform: "rotateX(72deg)", background: `url(${staticFile(`${TEX}tatami_mat_borderless.jpg`)}) 0 0 / 520px 520px`, filter: "brightness(0.42) sepia(0.6) saturate(1.2) hue-rotate(-12deg)", boxShadow: "0 0 0 26px #2a1e14", borderRadius: 10 }} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1060, height: 160, background: "linear-gradient(180deg, rgba(0,0,0,0.7), transparent)" }} />
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 58% 20% at 50% 74%, ${VIO}${hex(0.55 * leak)}, ${MINT}${hex(0.18 * leak)} 55%, transparent 80%)`, mixBlendMode: "screen" }} />
        {/* the real box */}
        <div style={{ position: "absolute", left: 590 - 400 * 1.22, top: 1400 - 420 * 1.22, width: BOX_W, height: BOX_H, transform: "scale(1.22) rotate(9deg)", transformOrigin: "0 0" }}>
          <RealBox id="c" leak={leak} grade="brightness(0.62) saturate(0.9) contrast(1.06)" />
        </div>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 50% 26% at 50% 60%, ${VIO}${hex(0.35 * leak)}, transparent 75%)`, mixBlendMode: "screen" }} />
      </AbsoluteFill>
      <Motes f={f} cx={540} cy={1260} w={760} o={leak * 0.9} />
      <Snow f={f + 150} n={36} o={0.55} />
      <Vignette k={0.7} />
      <CaptionShade />
      {f < 150 ? <Caption f={f} at={12} text={"No name.\nNo address."} /> : <Caption f={f} at={160} text="…Why is it glowing?" />}
    </AbsoluteFill>
  );
};

// ---------- frame 6: real hands in a knit sweater hold the glowing box ----------
const HandsScene: React.FC = () => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, 85], [1.05, 1.17]);
  const pulse = 0.8 + 0.2 * Math.sin((f / 48) * Math.PI * 2);
  const grow = interpolate(f, [0, 85], [0.75, 1.15]);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden", opacity: interpolate(f, [0, XF], [0, 1], clamp) }}>
      <AbsoluteFill style={{ transform: `scale(${z}) rotate(${interpolate(f, [0, 85], [-1, 1])}deg)`, transformOrigin: "30% 50%" }}>
        <Img src={staticFile(`${R12}hands.jpg`)} style={{ position: "absolute", left: -100, top: 0, width: 1280, height: 1920, filter: "brightness(0.72) saturate(0.85)" }} />
        <AbsoluteFill style={{ background: "#2b2350", mixBlendMode: "multiply", opacity: 0.45 }} />
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 48% 30% at 26% 47%, ${MINT}${hex(0.6 * pulse * grow)}, ${VIO}${hex(0.28 * pulse * grow)} 50%, transparent 78%)`, mixBlendMode: "screen" }} />
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 30% 14% at 30% 34%, rgba(255,255,255,${0.35 * pulse * grow}), transparent 70%)`, mixBlendMode: "screen" }} />
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 40% 30% at 85% 18%, ${WARM}33, transparent 70%)`, mixBlendMode: "screen" }} />
      </AbsoluteFill>
      <Motes f={f} cx={300} cy={980} w={500} o={0.8 * grow} n={30} />
      <FrontBokeh f={f + 200} n={5} o={0.7} />
      <Vignette />
    </AbsoluteFill>
  );
};

// ---------- frame 7: the real lid lifts in front of the real tree; light floods out ----------
const LidScene: React.FC = () => {
  const f = useCurrentFrame(); // 0..100
  const open = interpolate(f, [12, 62], [0, 1], { ...clamp, easing: smooth });
  const z = interpolate(f, [0, 100], [1.0, 1.1]);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden", opacity: interpolate(f, [0, XF], [0, 1], clamp) }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "50% 70%" }}>
        {/* only the upper, object-free part of the tree photo, shallow depth of field */}
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1200, overflow: "hidden", WebkitMaskImage: "linear-gradient(180deg, #000 60%, transparent 88%)" }}>
          <Img src={staticFile(`${R12}tree.png`)} style={{ position: "absolute", left: -314, top: -40, width: 1708, height: 2560, filter: `brightness(${0.5 + 0.35 * open}) saturate(0.95) blur(6px)` }} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1180, bottom: 0, background: "linear-gradient(180deg, rgba(10,8,6,0), rgba(11,9,7,0.92) 30%, #0b0907 60%)" }} />
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 85% 60% at 50% 48%, ${VIO}${hex(0.5 * open)}, ${MINT}${hex(0.22 * open)} 45%, transparent 80%)`, mixBlendMode: "screen" }} />
        <div style={{ position: "absolute", left: 600 - 400 * 1.15, top: 1330 - 420 * 1.15, width: BOX_W, height: BOX_H, transform: "scale(1.15) rotate(9deg)", transformOrigin: "0 0" }}>
          <RealBox id="l" leak={1} open={open} grade="brightness(0.7) saturate(0.95)" />
        </div>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 50% 40% at 50% 42%, rgba(255,255,255,${0.3 * open}), transparent 70%)`, mixBlendMode: "screen" }} />
      </AbsoluteFill>
      {/* overexposed bloom over the opening: too bright to see inside */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 42% 16% at 47% 66%, rgba(255,255,255,${0.95 * open}), ${MINT}${hex(0.55 * open)} 45%, ${VIO}${hex(0.25 * open)} 70%, transparent 85%)`, mixBlendMode: "screen" }} />
      <Motes f={f} cx={540} cy={1180} w={640} n={60} o={open} up={1.4} />
      <Vignette k={0.55} />
      <CaptionShade />
      <Caption f={f} at={24} text={"This Christmas,\ngifting changes."} />
    </AbsoluteFill>
  );
};

// ---------- frame 8: the light fills the screen, then cut to black ----------
const FillScene: React.FC = () => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, 18], [0, 1], { ...clamp, easing: smooth });
  if (f >= 56) return <AbsoluteFill style={{ backgroundColor: "#000" }} />;
  const breathe = 1.06 + 0.04 * Math.sin(f / 9);
  return (
    <AbsoluteFill style={{ backgroundColor: "#06070c" }}>
      <AbsoluteFill style={{ opacity: a, transform: `scale(${breathe})`, background: `radial-gradient(ellipse 75% 55% at 50% 50%, #ffffff, ${mix("#ffffff", MINT, 0.5)} 35%, ${MINT} 62%, ${VIO} 100%)` }} />
      <Caption f={f} at={14} text="Worth the wait." top={880} dark size={84} />
    </AbsoluteFill>
  );
};

// ---------- frame 9: the logo as a wall-mounted neon sign, a real wreath above it ----------
const Word: React.FC<{ text: string; color: string; on: number; size: number }> = ({ text, color, on, size }) => {
  const lit = on > 0.05;
  const base: React.CSSProperties = { fontFamily: TUBE, fontSize: size, lineHeight: 1, whiteSpace: "nowrap", letterSpacing: size * 0.04 };
  return (
    <div style={{ position: "relative" }}>
      <div style={{ ...base, position: "absolute", inset: 0, color, filter: "blur(14px)", opacity: lit ? 0.95 * Math.min(1, on) : 0 }}>{text}</div>
      <div style={{ ...base, position: "relative", color: lit ? mix("#ffffff", color, 0.3) : mix("#2a2a30", color, 0.2), WebkitTextStroke: lit ? `2px ${mix("#ffffff", color, 0.65)}` : `2px ${mix("#1a1a20", color, 0.25)}`, textShadow: lit ? `0 0 1px #fff, 0 0 3px ${color}, 0 0 8px ${color}` : "0 3px 3px rgba(0,0,0,0.5)", opacity: lit ? 0.4 + 0.6 * Math.min(1, on) : 1 }}>{text}</div>
    </div>
  );
};

const LogoScene: React.FC = () => {
  const f = useCurrentFrame();
  const seq = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.8, 0.25, 0.25, 0.9, 0.9, 0.35, 0.35, 0.35, 1];
  const on = f < seq.length ? seq[f] : 1;
  const soon = f < 46 ? 0 : f < 48 ? 0.8 : f < 50 ? 0.3 : interpolate(f, [50, 53], [0.7, 1], clamp);
  const sway = Math.sin(f / 30) * 1.2;
  const z = interpolate(f, [0, 150], [1.04, 1]);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})` }}>
        <AbsoluteFill style={{ overflow: "hidden" }}>
          <Img src={staticFile(`${TEX}red_brick.jpg`)} style={{ position: "absolute", left: -420, top: 0, width: 1920, height: 1920, objectFit: "cover", filter: "brightness(0.2) saturate(0.6)" }} />
        </AbsoluteFill>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 24% at 50% 60%, ${BRAND.violet}88, ${MINT}22 55%, transparent 80%)`, mixBlendMode: "screen", opacity: on }} />
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 40% 18% at 50% 16%, rgba(255,190,120,0.22), transparent 70%)" }} />
        <div style={{ position: "absolute", left: 540 - 3, top: 0, width: 6, height: 150, background: "#8f1016" }} />
        <div style={{ position: "absolute", left: 540 - 250, top: 110, width: 500, height: 357, transform: `rotate(${sway}deg)`, transformOrigin: "50% 0%" }}>
          <Img src={staticFile(`${R12}wreath.png`)} style={{ width: "100%", height: "100%", filter: "brightness(1) drop-shadow(0 18px 18px rgba(0,0,0,0.7))" }} />
        </div>
        <div style={{ position: "absolute", left: 50, top: 600, width: 980, height: 880, borderRadius: 34, background: "linear-gradient(150deg, rgba(255,255,255,0.07), rgba(255,255,255,0.02) 45%, rgba(255,255,255,0.05))", border: "2px solid rgba(255,255,255,0.18)", boxShadow: "0 30px 60px rgba(0,0,0,0.45)" }} />
        {[[86, 636], [994, 636], [86, 1444], [994, 1444]].map(([x, y], i) => (
          <div key={i} style={{ position: "absolute", left: x - 12, top: y - 12, width: 24, height: 24, borderRadius: 12, background: "radial-gradient(circle at 35% 35%, #f4f4f8, #8d8d99 60%, #3b3b44)", boxShadow: "0 3px 5px rgba(0,0,0,0.6)" }} />
        ))}
        <div style={{ position: "absolute", top: 680, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
          <BrandMark height={300} on={on} glowK={0.6} />
          <div style={{ position: "relative", width: 900, height: 150 }}>
            <BrandWordmark width={900} neon={on} stack={on >= 0.8 ? 1 : 0} the={on >= 0.8 ? 1 : 0} glowK={0.55} />
          </div>
          <div style={{ marginTop: 30 }}>
            <Word text="ARRIVING SOON" color={MINT} on={soon} size={92} />
          </div>
        </div>
      </AbsoluteFill>
      <Snow f={f + 600} n={40} o={0.5} />
      <Vignette k={0.5} />
    </AbsoluteFill>
  );
};

// each scene runs XF frames longer so the next one can dissolve in over it
const S: React.FC<{ r: readonly [number, number]; tail?: boolean; children: React.ReactNode }> = ({ r, tail = true, children }) => (
  <Sequence from={r[0]} durationInFrames={r[1] - r[0] + (tail ? XF : 0)}>
    {children}
  </Sequence>
);

const GrainLayer: React.FC = () => {
  const f = useCurrentFrame();
  return <Grain f={f} />;
};

export const NeonGiftBox: React.FC<GiftBoxProps> = (p) => (
  <LogoContext.Provider value={{ wordmark: p.logoWordmark, mark: p.logoMark }}>
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <S r={GB.door}><DoorScene /></S>
      <S r={GB.box}><BoxScene /></S>
      <S r={GB.hands}><HandsScene /></S>
      <S r={GB.lid}><LidScene /></S>
      <S r={GB.fill} tail={false}><FillScene /></S>
      <S r={GB.logo} tail={false}><LogoScene /></S>
      <GrainLayer />
      {(p.vo ?? []).map((v, i) => (
        <Sequence key={i} from={v.at} durationInFrames={v.dur + 6}>
          <Audio src={staticFile(v.src)} volume={p.voiceVolume ?? 1} />
        </Sequence>
      ))}
    </AbsoluteFill>
  </LogoContext.Provider>
);
