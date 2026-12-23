// The Neon Stack feed posts (1080x1350, 4:5): carousels and statics from the content plan, in the reels'
// look (brick wall / blurred photo, neon tubes, the real logo). Rendered as stills at the last frame;
// the same composition plays as a short looping video if a "video version" is wanted.
import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { BRAND, BrandMark, BrandWordmark, BrickWall, clamp, flickerOn, Haze, LogoContext, mix, NEON, NeonText, pulse, SANS, TUBE } from "./NeonBrand";
import { Finish } from "./NeonParts";
import { Couch, QuoteSign } from "./NeonQuoteReel";
import { NamedIcon } from "./NeonShowIcons";

export type NeonPostProps = {
  post: "c1" | "c2" | "c3" | "c4" | "c5" | "c6" | "c7" | "c8" | "c9" | "c10" | "c11";
  slide: number; // 1-based
  logoWordmark: string;
  logoMark: string;
  data: Record<string, unknown>;
};

export const POST_W = 1080;
export const POST_H = 1350;

// ---------- shared bits ----------

const PostBug: React.FC = () => (
  <div style={{ position: "absolute", top: 54, left: 54, display: "flex", alignItems: "center", gap: 14 }}>
    <BrandMark height={64} glowK={0.5} />
    <BrandWordmark width={258} glowK={0.45} />
  </div>
);

const BlurPhoto: React.FC<{ src: string; pos?: string; tint: string; blur?: number; bright?: number; tintK?: number }> = ({ src, pos = "50% 40%", tint, blur = 18, bright = 0.42, tintK = 0.35 }) => (
  <AbsoluteFill style={{ backgroundColor: "#05050a", overflow: "hidden" }}>
    <Img src={staticFile(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${1.1 + blur / 120})`, filter: `blur(${blur}px) brightness(${bright}) saturate(0.85)` }} />
    <AbsoluteFill style={{ background: tint, mixBlendMode: "color", opacity: tintK }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 70% at 50% 45%, transparent 35%, rgba(0,0,0,0.8) 100%)" }} />
  </AbsoluteFill>
);

const Pill: React.FC<{ children: React.ReactNode; color?: string; style?: React.CSSProperties }> = ({ children, color = BRAND.mint, style }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 14, padding: "16px 34px", borderRadius: 999, background: "rgba(8,8,16,0.7)", border: `2px solid ${color}88`, boxShadow: `0 0 26px ${color}33`, fontFamily: SANS, fontWeight: 700, fontSize: 38, color: "#fff", ...style }}>
    {children}
  </div>
);

const Swipe: React.FC = () => (
  <div style={{ position: "absolute", right: 54, bottom: 54 }}>
    <Pill>
      SWIPE
      <svg width={40} height={28} viewBox="0 0 40 28">
        <path d="M2 14 H34 M24 4 L36 14 L24 24" stroke={BRAND.mint} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Pill>
  </div>
);

// ---------- C1: Whose number is this? (F1) ----------

type C1Data = { title: string; sub: string; drivers: { n: string; name: string; team: string; photo: string; pos?: string; blur?: number }[]; endTitle: string; endSign: string; endSub: string };

const C1: React.FC<{ d: C1Data; slide: number }> = ({ d, slide }) => {
  const f = useCurrentFrame();
  if (slide === 1) {
    return (
      <AbsoluteFill>
        <BrickWall spill={NEON.lime} light={0.9} spillY={52} />
        <Haze f={f} tint={NEON.lime} amount={0.5} />
        <div style={{ position: "absolute", top: 210, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
          {d.title.split("|").map((l, i) => (
            <NeonText key={i} color={NEON.pink} size={124} on={flickerOn(f, 4 + i * 4)}>
              {l}
            </NeonText>
          ))}
        </div>
        <div style={{ position: "absolute", top: 600, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 34 }}>
          {d.drivers.map((r, i) => (
            <div key={r.n} style={{ transform: `translateY(${[30, -10, 20, -20, 10][i] ?? 0}px) rotate(${[-4, 3, -2, 4, -3][i] ?? 0}deg)` }}>
              <NeonText color={NEON.lime} size={132} on={flickerOn(f, 14 + i * 3) * pulse(f + i * 7, 40, 0.15)}>
                {r.n}
              </NeonText>
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", top: 900, left: 80, right: 80, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 44, lineHeight: 1.35, color: "#ffffffe6" }}>{d.sub}</div>
        <PostBug />
        <Swipe />
      </AbsoluteFill>
    );
  }
  if (slide >= 2 && slide <= d.drivers.length + 1) {
    const r = d.drivers[slide - 2];
    return (
      <AbsoluteFill>
        <BlurPhoto src={r.photo} pos={r.pos} tint={NEON.lime} blur={r.blur} />
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 40% at 50% 44%, ${NEON.lime}30, transparent 70%)`, mixBlendMode: "screen" }} />
        <div style={{ position: "absolute", top: 190, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 34, letterSpacing: 14, color: "#ffffffb0" }}>{`NUMBER ${slide - 1} / ${d.drivers.length}`}</div>
        </div>
        <div style={{ position: "absolute", top: 240, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <NeonText color={NEON.lime} size={560} on={flickerOn(f, 4) * pulse(f, 40, 0.12)} style={{ letterSpacing: -10 }}>
            {r.n}
          </NeonText>
        </div>
        <div style={{ position: "absolute", bottom: 120, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "18px 44px", borderRadius: 28, background: "rgba(6,10,18,0.7)", border: `1.5px solid ${NEON.blue}66`, boxShadow: `0 0 30px ${NEON.blue}33` }}>
            <div style={{ fontFamily: TUBE, fontSize: 64, color: mix("#ffffff", NEON.blue, 0.4), textShadow: `0 0 12px ${NEON.blue}, 0 0 30px ${NEON.blue}` }}>{r.name}</div>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: 6, color: "#ffffff99", marginTop: 2 }}>{r.team}</div>
          </div>
        </div>
        <PostBug />
      </AbsoluteFill>
    );
  }
  // last slide: a custom number sign on a garage wall
  const pegs: React.ReactNode[] = [];
  for (let y = 0; y < 14; y++) for (let x = 0; x < 22; x++) pegs.push(<circle key={`${x}-${y}`} cx={40 + x * 48} cy={1020 + y * 26} r={3} fill="#1c1c24" />);
  return (
    <AbsoluteFill>
      <BrickWall spill={BRAND.violet} light={0.8} spillY={46} />
      <svg width={1080} height={1350} style={{ position: "absolute", inset: 0 }}>
        <rect x={0} y={1000} width={1080} height={350} fill="#0c0c12" />
        {pegs}
        {/* a wrench and a helmet outline on the pegboard */}
        <path d="M170 1090 l140 140 m-150 -150 a26 26 0 1 0 22 22 M300 1220 a24 24 0 1 0 30 30" stroke="#2a2a36" strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d="M700 1230 C700 1120 780 1070 880 1075 C960 1080 1000 1140 1005 1210 L1008 1240 L700 1240 Z" fill="#141420" stroke="#2a2a36" strokeWidth={6} />
      </svg>
      <div style={{ position: "absolute", top: 180, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        {d.endTitle.split("|").map((l, i) => (
          <NeonText key={i} color={NEON.pink} size={112} on={flickerOn(f, 4 + i * 4)}>
            {l}
          </NeonText>
        ))}
      </div>
      <div style={{ position: "absolute", top: 500, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ position: "relative", padding: "34px 70px", borderRadius: 30, background: "linear-gradient(150deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))", border: "1.5px solid rgba(255,255,255,0.18)", boxShadow: `0 30px 60px rgba(0,0,0,0.5), inset 0 0 40px ${NEON.lime}22` }}>
          {[["4%", "12%"], ["96%", "12%"], ["4%", "88%"], ["96%", "88%"]].map(([x, y]) => (
            <div key={x + y} style={{ position: "absolute", left: x, top: y, width: 16, height: 16, marginLeft: -8, marginTop: -8, borderRadius: 8, background: "radial-gradient(circle at 35% 35%, #f4f4f8, #8d8d99 60%, #3b3b44)" }} />
          ))}
          <NeonText color={NEON.lime} size={230} on={flickerOn(f, 16) * pulse(f, 40, 0.12)} style={{ fontStyle: "italic", transform: "skewX(-8deg)" }}>
            {d.endSign}
          </NeonText>
        </div>
      </div>
      <div style={{ position: "absolute", top: 880, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Pill color={BRAND.mint} style={{ fontSize: 42 }}>{d.endSub}</Pill>
      </div>
      <PostBug />
    </AbsoluteFill>
  );
};

// ---------- C2: 5 TV lines that deserve neon (+ giveaway) ----------

type C2Data = { title: string; sub: string; badge: string; quotes: { line: string; show: string; color: string; glow?: string }[]; endTitle: string; endSub: string; rules: string };

const LivingRoom: React.FC<{ tint: string; light?: number }> = ({ tint, light = 0.8 }) => (
  <AbsoluteFill style={{ backgroundColor: "#0e0710" }}>
    <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,0.022) 0px, rgba(255,255,255,0.022) 26px, transparent 26px, transparent 52px)" }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 38% at 50% 34%, ${tint}55, transparent 72%)`, mixBlendMode: "screen", opacity: light }} />
    <Couch rim={tint} dim={0.95} style={{ position: "absolute", left: 0, top: 960 }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, transparent 22%, transparent 80%, rgba(0,0,0,0.6) 100%)" }} />
  </AbsoluteFill>
);

const VoteBadge: React.FC<{ n: number; color: string }> = ({ n, color }) => (
  <div style={{ position: "absolute", top: 46, right: 54, width: 104, height: 104, borderRadius: 52, display: "flex", alignItems: "center", justifyContent: "center", border: `4px solid ${mix("#ffffff", color, 0.5)}`, boxShadow: `0 0 14px ${color}, 0 0 40px ${color}88, inset 0 0 18px ${color}66`, background: "rgba(0,0,0,0.45)" }}>
    <span style={{ fontFamily: TUBE, fontSize: 70, color: mix("#ffffff", color, 0.5), textShadow: `0 0 10px ${color}, 0 0 26px ${color}` }}>{n}</span>
  </div>
);

const C2: React.FC<{ d: C2Data; slide: number }> = ({ d, slide }) => {
  const f = useCurrentFrame();
  if (slide === 1) {
    return (
      <AbsoluteFill>
        <LivingRoom tint={BRAND.violet} />
        <Haze f={f} tint={BRAND.violet} amount={0.5} />
        <div style={{ position: "absolute", top: 190, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
          {d.title.split("|").map((l, i) => (
            <NeonText key={i} color="#ffffff" size={104} on={flickerOn(f, 4 + i * 4)} style={{ textShadow: `0 0 4px #fff, 0 0 16px ${BRAND.violet}, 0 0 44px ${BRAND.violet}, 0 0 90px ${BRAND.violet}` }}>
              {l}
            </NeonText>
          ))}
        </div>
        <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <Pill color={NEON.pink} style={{ fontSize: 40 }}>
            <svg width={40} height={40} viewBox="0 0 24 24">
              <path d="M3 10h18v4H3z M5 14h14v7H5z M12 10v11 M12 10C9 10 7 5 9.5 4.5S12 10 12 10zm0 0c3 0 5-5 2.5-5.5S12 10 12 10z" stroke={NEON.pink} strokeWidth={1.6} fill="none" strokeLinejoin="round" />
            </svg>
            {d.badge}
          </Pill>
        </div>
        <div style={{ position: "absolute", top: 680, left: 90, right: 90, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 44, lineHeight: 1.35, color: "#ffffffe6" }}>{d.sub}</div>
        <PostBug />
        <Swipe />
      </AbsoluteFill>
    );
  }
  if (slide >= 2 && slide <= d.quotes.length + 1) {
    const q = d.quotes[slide - 2];
    return (
      <AbsoluteFill>
        <LivingRoom tint={q.glow ?? q.color} />
        <div style={{ position: "absolute", top: 220, height: 720, left: 0, right: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <QuoteSign text={q.line} color={q.color} glow={q.glow} on={flickerOn(f, 4)} width={940} size={q.line.length <= 8 ? 190 : undefined} f={f} />
        </div>
        <div style={{ position: "absolute", top: 160, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 32, letterSpacing: 12, color: "#ffffffa0" }}>{`LINE ${slide - 1}`}</div>
        </div>
        <div style={{ position: "absolute", bottom: 64, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <Pill color={q.glow ?? q.color} style={{ fontSize: 40, letterSpacing: 4 }}>{q.show.toUpperCase()}</Pill>
        </div>
        <VoteBadge n={slide - 1} color={q.glow ?? q.color} />
        <PostBug />
      </AbsoluteFill>
    );
  }
  // last slide: all five on one wall + the vote
  const pos: [number, number][] = [
    [285, 470],
    [795, 470],
    [540, 700],
    [285, 930],
    [795, 930],
  ];
  return (
    <AbsoluteFill>
      <BrickWall spill={BRAND.violet} light={0.75} spillY={50} />
      <Haze f={f} tint={BRAND.violet} amount={0.4} />
      {d.quotes.map((q, i) => (
        <div key={i} style={{ position: "absolute", left: pos[i][0], top: pos[i][1], transform: "translate(-50%, -50%)" }}>
          <div style={{ position: "relative" }}>
            <QuoteSign text={q.line} color={q.color} glow={q.glow} on={flickerOn(f, 4 + i * 4)} width={430} size={q.line.length > 18 ? 38 : 50} f={f + i * 9} cable={false} />
            <div style={{ position: "absolute", top: -22, left: -22, width: 56, height: 56, borderRadius: 28, display: "flex", alignItems: "center", justifyContent: "center", background: "#0b0b12", border: `3px solid ${q.glow ?? q.color}`, boxShadow: `0 0 16px ${q.glow ?? q.color}`, fontFamily: TUBE, fontSize: 36, color: "#fff" }}>{i + 1}</div>
          </div>
        </div>
      ))}
      <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        {d.endTitle.split("|").map((l, i) => (
          <NeonText key={i} color={NEON.pink} size={84} on={flickerOn(f, 26 + i * 3)}>
            {l}
          </NeonText>
        ))}
      </div>
      <div style={{ position: "absolute", top: 1105, left: 70, right: 70, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <Pill color={BRAND.mint} style={{ fontSize: 31, whiteSpace: "nowrap" }}>{d.endSub}</Pill>
        <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 26, color: "#ffffff99", textAlign: "center" }}>{d.rules}</div>
      </div>
      <PostBug />
    </AbsoluteFill>
  );
};

// ---------- C3: guess the show from 3 neon icons (static) ----------

type C3Data = { title: string; rows: { icons: string[]; color: string }[]; footer: string };

const C3: React.FC<{ d: C3Data }> = ({ d }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <BrickWall spill={NEON.pink} light={0.6} spillY={14} />
      <AbsoluteFill style={{ background: "rgba(4,4,10,0.35)" }} />
      <div style={{ position: "absolute", top: 140, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        {d.title.split("|").map((l, i) => (
          <NeonText key={i} color={i === 0 ? NEON.pink : "#ffffff"} size={i === 0 ? 92 : 56} on={flickerOn(f, 4 + i * 4)} glowK={i === 0 ? 1 : 0.6} style={i === 0 ? undefined : { textShadow: `0 0 4px #fff, 0 0 14px ${NEON.pink}, 0 0 34px ${NEON.pink}` }}>
            {l}
          </NeonText>
        ))}
      </div>
      <div style={{ position: "absolute", top: 330, left: 44, right: 44, display: "flex", flexDirection: "column", gap: 14 }}>
        {d.rows.map((r, i) => (
          <div key={i} style={{ height: 162, display: "flex", alignItems: "center", gap: 18, padding: "0 22px", borderRadius: 28, background: "rgba(10,10,20,0.62)", border: `1.5px solid ${r.color}55`, boxShadow: `inset 0 0 30px ${r.color}14` }}>
            <div style={{ width: 70, height: 70, flexShrink: 0, borderRadius: 35, display: "flex", alignItems: "center", justifyContent: "center", border: `3px solid ${mix("#ffffff", r.color, 0.5)}`, boxShadow: `0 0 14px ${r.color}`, fontFamily: TUBE, fontSize: 44, color: "#fff", textShadow: `0 0 10px ${r.color}` }}>{i + 1}</div>
            <div style={{ display: "flex", gap: 14, flex: 1, justifyContent: "center" }}>
              {r.icons.map((ic) => (
                <NamedIcon key={ic} name={ic} size={140} color={r.color} on={flickerOn(f, 10 + i * 3)} />
              ))}
            </div>
            <div style={{ width: 190, height: 74, flexShrink: 0, borderRadius: 18, border: `2.5px dashed ${r.color}99`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: TUBE, fontSize: 52, color: mix("#ffffff", r.color, 0.5), textShadow: `0 0 12px ${r.color}` }}>?</div>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", bottom: 40, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Pill color={BRAND.mint} style={{ fontSize: 30 }}>{d.footer}</Pill>
      </div>
      <PostBug />
    </AbsoluteFill>
  );
};

// ---------- C6: name the famous TV town's station (static) ----------

type C6Data = { title: string; letters: string; unlit: number[]; hint: string; bg?: string; bgPos?: string; bgBlur?: number; ask?: string; tiles?: string; ticketFrom?: string; ticketTo?: string };

const C6: React.FC<{ d: C6Data }> = ({ d }) => {
  const f = useCurrentFrame();
  const Y = "#FFD34D";
  const stars = Array.from({ length: 40 }).map((_, i) => {
    const x = (i * 263) % 1080;
    const y = 40 + ((i * 137) % 360);
    return <circle key={i} cx={x} cy={y} r={1.4 + (i % 3) * 0.6} fill="#ffffff" opacity={0.25 + (i % 4) * 0.12} />;
  });
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #050816 0%, #0b1230 46%, #120c1c 70%, #07060b 100%)" }}>
      {d.bg ? <BlurPhoto src={d.bg} pos={d.bgPos} tint={Y} blur={d.bgBlur ?? 16} bright={0.8} tintK={0.1} /> : null}
      {d.bg ? <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,5,12,0.82) 0%, rgba(4,5,12,0.25) 30%, rgba(4,5,12,0.2) 60%, rgba(4,5,12,0.85) 100%)" }} /> : null}
      {d.bg ? null : (
      <svg width={1080} height={1350} style={{ position: "absolute", inset: 0 }}>
        {stars}
        {/* hills */}
        <path d="M0 760 Q140 690 280 740 T560 720 T840 735 T1080 700 V860 H0 Z" fill="#070b18" />
        {/* platform canopy edge */}
        <path d="M0 0 H1080 V70 H0 Z" fill="#0a0a10" />
        {Array.from({ length: 28 }).map((_, i) => (
          <path key={i} d={`M${i * 40} 70 l20 18 l20 -18`} fill="#0a0a10" />
        ))}
        {/* platform + edge line + tracks */}
        <path d="M0 1040 H1080 V1350 H0 Z" fill="#17141c" />
        <path d="M0 1040 H1080" stroke={Y} strokeOpacity={0.5} strokeWidth={10} />
        <path d="M0 1062 H1080" stroke="#0b0a0e" strokeWidth={16} />
        <path d="M0 960 H1080 M0 1000 H1080" stroke="#3a3440" strokeWidth={6} />
        {Array.from({ length: 22 }).map((_, i) => (
          <rect key={i} x={i * 52} y={955} width={30} height={52} fill="#1c1820" />
        ))}
        {/* board posts */}
        <rect x={190} y={760} width={22} height={290} fill="#1d1d26" />
        <rect x={868} y={760} width={22} height={290} fill="#1d1d26" />
        {/* lamp post */}
        <rect x={86} y={420} width={14} height={640} fill="#1a1a22" />
        <path d="M70 420 H116 L106 386 H80 Z" fill="#1a1a22" />
        <circle cx={93} cy={440} r={16} fill="#ffe7a8" style={{ filter: "drop-shadow(0 0 20px #ffd27a) drop-shadow(0 0 60px #ffb84a)" }} />
      </svg>
      )}
      {/* lamp glow on the platform */}
      {d.bg ? null : <AbsoluteFill style={{ background: "radial-gradient(ellipse 30% 22% at 9% 34%, #ffcf7a33, transparent 70%)" }} />}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 18% at 50% 60%, ${Y}33, transparent 70%)`, mixBlendMode: "screen" }} />
      {/* the station board */}
      <div style={{ position: "absolute", top: d.ask ? 380 : 560, left: 140, right: 140, height: 220, borderRadius: 18, background: "linear-gradient(180deg, #16130b, #0c0a06)", border: `4px solid ${Y}66`, boxShadow: `0 0 40px ${Y}33, inset 0 0 40px #000`, display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
        {Array.from(d.letters).map((ch, i) => {
          const off = d.unlit.includes(i);
          return (
            <NeonText key={i} color={Y} size={150} on={off ? 0 : flickerOn(f, 8 + i * 2) * pulse(f + i * 5, 50, 0.1)} style={{ width: 100, letterSpacing: 0 }}>
              {ch}
            </NeonText>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: 790, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 120 }}>
        {Array.from(d.letters).map((_, i) => (d.unlit.includes(i) ? <div key={i} /> : null))}
      </div>
      <div style={{ position: "absolute", top: 160, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        {d.title.split("|").map((l, i) => (
          <NeonText key={i} color="#ffffff" size={i === 0 ? 76 : 76} on={flickerOn(f, 4 + i * 4)} glowK={0.7} style={{ textShadow: `0 0 4px #fff, 0 0 16px ${NEON.pink}, 0 0 40px ${NEON.pink}` }}>
            {l}
          </NeonText>
        ))}
      </div>
      {d.ask ? (
        <>
          <div style={{ position: "absolute", top: 650, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 44, color: "#fff", textShadow: "0 2px 14px rgba(0,0,0,0.9)" }}>{d.ask}</div>
          <div style={{ position: "absolute", top: 725, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 22 }}>
            {Array.from(d.tiles ?? "").map((t, i) => (
              <div key={i} style={{ width: 112, height: 112, borderRadius: 22, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(10,8,4,0.7)", border: `3px solid ${Y}`, boxShadow: `0 0 14px ${Y}88, inset 0 0 16px ${Y}33`, fontFamily: TUBE, fontSize: 70, color: mix("#ffffff", Y, 0.5), textShadow: `0 0 10px ${Y}, 0 0 24px ${Y}`, transform: `translateY(${Math.sin((f + i * 9) / 10) * 4}px)` }}>
                {t}
              </div>
            ))}
          </div>
          {/* retro train ticket */}
          <div style={{ position: "absolute", top: 900, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <div style={{ transform: "rotate(-4deg)", width: 700, padding: "22px 34px", borderRadius: 14, background: "linear-gradient(135deg, #f3e3b8, #e6cf93)", boxShadow: "0 20px 50px rgba(0,0,0,0.6)", display: "flex", alignItems: "center", gap: 26, position: "relative" }}>
              <div style={{ position: "absolute", left: 160, top: 10, bottom: 10, borderLeft: "3px dashed #8a6d2e" }} />
              <div style={{ width: 120, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 22, letterSpacing: 2, color: "#5a3f10", lineHeight: 1.2 }}>
                90s
                <br />
                EXPRESS
              </div>
              <div style={{ flex: 1, fontFamily: SANS, color: "#3d2a08" }}>
                <div style={{ fontWeight: 600, fontSize: 24, letterSpacing: 3 }}>FROM: {d.ticketFrom}</div>
                <div style={{ fontWeight: 800, fontSize: 44, letterSpacing: 4, marginTop: 4 }}>TO: {d.ticketTo}</div>
              </div>
            </div>
          </div>
          <div style={{ position: "absolute", top: 1180, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <Pill color={Y} style={{ fontSize: 36 }}>{d.hint}</Pill>
          </div>
        </>
      ) : (
        <div style={{ position: "absolute", top: 1120, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <Pill color={Y} style={{ fontSize: 36 }}>{d.hint}</Pill>
        </div>
      )}
      <PostBug />
    </AbsoluteFill>
  );
};

// ---------- C8: rate this setup 1-10 (static) ----------

type C8Data = { title: string; tag: string; footer: string; bg?: string; bgPos?: string; bgBlur?: number; scale?: string; crown?: boolean };

const C8: React.FC<{ d: C8Data }> = ({ d }) => {
  const f = useCurrentFrame();
  const V = BRAND.violet;
  const M = BRAND.mint;
  const on = flickerOn(f, 6) * pulse(f, 46, 0.1);
  const keys: React.ReactNode[] = [];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 16; c++) {
      const hue = 260 + ((c * 9 + r * 6) % 110);
      keys.push(<rect key={`${r}-${c}`} x={322 + c * 30 + r * 5} y={1068 + r * 24} width={24} height={18} rx={4} fill="#0d0b14" stroke={`hsl(${hue}, 100%, 65%)`} strokeOpacity={0.9} strokeWidth={1.6} />);
    }
  return (
    <AbsoluteFill style={{ backgroundColor: "#06050b" }}>
      {/* wall, lit only by the sign */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #0c0a14 0%, #08070d 70%)" }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 32% at 50% 34%, ${V}55, transparent 72%)`, mixBlendMode: "screen", opacity: on }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 50% 14% at 50% 84%, ${M}30, transparent 72%)`, mixBlendMode: "screen" }} />
      {d.bg ? (
        <>
          <BlurPhoto src={d.bg} pos={d.bgPos} tint={V} blur={d.bgBlur ?? 14} bright={0.95} tintK={0.06} />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,3,10,0.85) 0%, rgba(4,3,10,0.35) 34%, rgba(4,3,10,0.05) 55%, rgba(4,3,10,0.2) 72%, rgba(4,3,10,0.88) 100%)" }} />
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 30% at 50% 36%, ${V}44, transparent 72%)`, mixBlendMode: "screen", opacity: on }} />
        </>
      ) : null}
      {d.bg ? null : (
      <svg width={1080} height={1350} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="scr" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#1b0f3a" />
            <stop offset="0.5" stopColor="#3a1670" />
            <stop offset="1" stopColor="#0b3a4a" />
          </linearGradient>
          <linearGradient id="scr2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0b2b3a" />
            <stop offset="1" stopColor="#12093a" />
          </linearGradient>
          <linearGradient id="deskTop" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1a1626" />
            <stop offset="1" stopColor="#0b0910" />
          </linearGradient>
        </defs>
        {/* ultrawide monitor */}
        <rect x={190} y={690} width={700} height={290} rx={16} fill="#050409" stroke="#24202e" strokeWidth={4} />
        <rect x={204} y={704} width={672} height={262} rx={8} fill="url(#scr)" />
        {/* abstract game HUD on screen */}
        <path d="M204 900 Q340 820 470 880 T740 840 T876 870 V966 H204 Z" fill="#0a0716" opacity={0.85} />
        <circle cx={760} cy={760} r={34} fill="none" stroke={M} strokeOpacity={0.8} strokeWidth={3} />
        <path d="M226 726 H330 M226 742 H300" stroke={M} strokeOpacity={0.7} strokeWidth={6} strokeLinecap="round" />
        <rect x={540} y={980} width={10} height={60} fill="#15121c" />
        <path d="M480 1046 H610" stroke="#15121c" strokeWidth={14} strokeLinecap="round" />
        {/* vertical side monitor */}
        <rect x={912} y={640} width={150} height={300} rx={12} fill="#050409" stroke="#24202e" strokeWidth={4} transform="rotate(-8 987 790)" />
        <rect x={922} y={652} width={130} height={276} rx={6} fill="url(#scr2)" transform="rotate(-8 987 790)" />
        {/* speakers */}
        <rect x={92} y={880} width={74} height={150} rx={14} fill="#0c0a12" stroke="#22202c" strokeWidth={3} />
        <circle cx={129} cy={930} r={18} fill="#08070c" stroke={V} strokeOpacity={0.6} strokeWidth={3} />
        <circle cx={129} cy={990} r={24} fill="#08070c" stroke={V} strokeOpacity={0.6} strokeWidth={3} />
        {/* desk */}
        <path d="M0 1040 H1080 V1160 H0 Z" fill="url(#deskTop)" />
        <path d="M0 1040 H1080" stroke={V} strokeOpacity={0.55} strokeWidth={4} />
        <path d="M0 1160 H1080 V1350 H0 Z" fill="#07060b" />
        <path d="M0 1162 H1080" stroke={M} strokeWidth={6} style={{ filter: `drop-shadow(0 0 10px ${M}) drop-shadow(0 0 30px ${M})` }} />
        {/* mouse pad + keyboard + mouse */}
        <rect x={290} y={1054} width={620} height={92} rx={12} fill="#0f0c18" stroke={V} strokeOpacity={0.7} strokeWidth={3} />
        {keys}
        <ellipse cx={858} cy={1100} rx={20} ry={28} fill="#0d0b14" stroke={M} strokeWidth={2.4} />
        {/* headset on a stand */}
        <rect x={960} y={930} width={10} height={112} fill="#17141f" />
        <path d="M932 950 Q965 880 998 950" fill="none" stroke="#2a2536" strokeWidth={12} strokeLinecap="round" />
        <rect x={922} y={944} width={24} height={40} rx={10} fill="#141120" stroke={V} strokeOpacity={0.7} strokeWidth={2} />
        <rect x={986} y={944} width={24} height={40} rx={10} fill="#141120" stroke={V} strokeOpacity={0.7} strokeWidth={2} />
        {/* plant */}
        <path d="M40 1040 L52 990 H96 L108 1040 Z" fill="#141018" />
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M74 990 q${-40 + i * 20} ${-50 - (i % 2) * 20} ${-30 + i * 15} ${-80 - (i % 3) * 10}`} fill="none" stroke="#1d3b26" strokeWidth={9} strokeLinecap="round" />
        ))}
      </svg>
      )}
      {/* the sign: the only light in the room */}
      <div style={{ position: "absolute", top: d.crown ? 440 : 380, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ position: "relative", padding: "26px 56px 20px", borderRadius: 26, background: "linear-gradient(150deg, rgba(255,255,255,0.07), rgba(255,255,255,0.02))", border: "1.5px solid rgba(255,255,255,0.14)", boxShadow: `inset 0 0 40px ${V}33` }}>
          {d.crown ? (
            <div style={{ position: "absolute", top: -64, left: "50%", marginLeft: -55 }}>
              <NamedIcon name="crownSmall" size={110} color="#FFD34D" on={flickerOn(f, 10)} />
            </div>
          ) : null}
          <NeonText color={V} size={d.tag.length > 8 ? 128 : 150} on={on} style={{ fontStyle: "italic", transform: "skewX(-8deg)", letterSpacing: 4, textShadow: `0 0 4px #fff, 0 0 14px ${V}, 0 0 36px ${V}, 0 0 80px ${V}, 0 0 140px ${V}99` }}>
            {d.tag}
          </NeonText>
          <svg width={520} height={30} viewBox="0 0 520 30" style={{ display: "block", margin: "0 auto", overflow: "visible", filter: `drop-shadow(0 0 6px ${M}) drop-shadow(0 0 18px ${M})` }}>
            <path d="M10 15 H200 L215 4 L230 26 L245 15 H510" stroke={mix("#ffffff", M, 0.5)} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
      <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        {d.title.split("|").map((l, i) => (
          <NeonText key={i} color="#ffffff" size={i === 0 ? 96 : 120} on={flickerOn(f, 2 + i * 4)} glowK={0.8} style={{ textShadow: `0 0 4px #fff, 0 0 16px ${i === 0 ? NEON.pink : M}, 0 0 44px ${i === 0 ? NEON.pink : M}` }}>
            {l}
          </NeonText>
        ))}
      </div>
      {d.scale ? (
        <div style={{ position: "absolute", bottom: 150, left: 40, right: 40, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 36, color: "#fff", textShadow: "0 2px 12px rgba(0,0,0,0.9)" }}>{d.scale}</div>
          <div style={{ display: "flex", gap: 10 }}>
            {Array.from({ length: 10 }).map((_, i) => {
              const hue = Math.round((i / 9) * 125); // red → green
              const c = `hsl(${hue}, 100%, 58%)`;
              const top = i === 9;
              return (
                <div key={i} style={{ width: 86, height: 86, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(6,6,12,0.75)", border: `3px solid ${c}`, boxShadow: top ? `0 0 18px ${c}, 0 0 44px ${c}` : `0 0 10px ${c}66`, transform: top ? `scale(${1.08 + 0.05 * Math.sin(f / 6)})` : undefined, fontFamily: TUBE, fontSize: 46, color: "#fff", textShadow: `0 0 10px ${c}` }}>
                  {i + 1}
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
      <div style={{ position: "absolute", bottom: 56, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Pill color={NEON.pink} style={{ fontSize: 34 }}>{d.footer}</Pill>
      </div>
      <PostBug />
    </AbsoluteFill>
  );
};

// ---------- C4 / C5 / C7 / C9 / C10 / C11: shared slide kit ----------

type Bgd = { bg?: string; bgPos?: string; tint?: string; blur?: number; bright?: number };
type Sign = { text: string; color: string; width?: number };
export type KitSlide = Bgd & {
  kind: "cover" | "sign" | "oops" | "doodle" | "answers" | "thenNow" | "fact" | "bars" | "outro";
  title?: string;
  titleColor?: string;
  body?: string;
  footer?: string;
  sign?: Sign;
  signs?: Sign[];
  stamp?: string;
  variant?: "spelling" | "size" | "colour" | "fuse";
  icons?: string[];
  num?: string;
  answers?: { icons: string[]; name: string }[];
  brand?: string;
  thenYear?: string;
  thenText?: string;
  nowText?: string;
  year?: string;
  name?: string;
  bars?: { colors: string[]; circle?: string; wave?: string; stripe?: string }[];
};
type KitData = { slides: KitSlide[] };

const Backdrop: React.FC<Bgd> = ({ bg, bgPos, tint = BRAND.violet, blur = 14, bright = 0.42 }) =>
  bg ? (
    <BlurPhoto src={bg} pos={bgPos} tint={tint} blur={blur} bright={bright} tintK={0.18} />
  ) : (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 40%, #15102a, #05050a 75%)" }} />
  );

const Lines: React.FC<{ text: string; color?: string; size?: number; f: number; top: number }> = ({ text, color = "#ffffff", size, f, top }) => {
  const ls = text.split("|");
  const longest = Math.max(...ls.map((l) => l.length));
  const fs = size ?? Math.min(124, Math.floor(1700 / Math.max(8, longest)));
  return (
    <div style={{ position: "absolute", top, left: 50, right: 50, display: "flex", flexDirection: "column", alignItems: "center" }}>
      {ls.map((l, i) => (
        <NeonText key={i} color={color} size={fs} on={flickerOn(f, 2 + i * 4)} glowK={0.85} style={{ textAlign: "center", lineHeight: 1.08, textShadow: `0 0 4px #fff, 0 0 16px ${i % 2 ? NEON.pink : BRAND.mint}, 0 0 44px ${i % 2 ? NEON.pink : BRAND.mint}` }}>
          {l}
        </NeonText>
      ))}
    </div>
  );
};

const Body: React.FC<{ text: string; top: number; size?: number }> = ({ text, top, size = 44 }) => (
  <div style={{ position: "absolute", top, left: 90, right: 90, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: size, lineHeight: 1.3, color: "#fff", textShadow: "0 3px 18px rgba(0,0,0,0.95)" }}>{text}</div>
);

const Page: React.FC<{ n: number; of: number }> = ({ n, of }) => (
  <div style={{ position: "absolute", top: 62, right: 54, fontFamily: SANS, fontWeight: 800, fontSize: 34, letterSpacing: 4, color: "#ffffffb0" }}>{`${n}/${of}`}</div>
);

const Footer: React.FC<{ text: string; color?: string; lift?: boolean }> = ({ text, color = NEON.pink, lift }) => (
  <div style={{ position: "absolute", bottom: lift ? 150 : 56, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <Pill color={color} style={{ fontSize: 34 }}>{text}</Pill>
  </div>
);

const Stamp: React.FC<{ text: string; top: number }> = ({ text, top }) => (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ transform: "rotate(-6deg)", padding: "14px 40px", border: "6px solid #FF3B3B", borderRadius: 18, fontFamily: SANS, fontWeight: 800, fontSize: 84, letterSpacing: 4, color: "#FF3B3B", background: "rgba(10,0,0,0.55)", textShadow: "0 0 18px #FF3B3B88", boxShadow: "0 0 30px #FF3B3B55" }}>{text}</div>
  </div>
);

const Bar: React.FC<{ b: NonNullable<KitSlide["bars"]>[number]; n: number }> = ({ b, n }) => {
  const W = 780, H = 118;
  const seg = W / b.colors.length;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
      <div style={{ width: 84, height: 84, borderRadius: 42, display: "flex", alignItems: "center", justifyContent: "center", background: "#0b0b12", border: "3px solid #fff", fontFamily: TUBE, fontSize: 52, color: "#fff", boxShadow: "0 0 14px #ffffff88" }}>{n}</div>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ overflow: "visible" }}>
        <defs>
          <clipPath id={`bar${n}`}>
            <rect x={0} y={0} width={W} height={H} rx={H / 2} />
          </clipPath>
        </defs>
        <g clipPath={`url(#bar${n})`}>
          {b.colors.map((c, i) => (
            <rect key={i} x={i * seg} y={0} width={seg + 1} height={H} fill={c} opacity={0.92} />
          ))}
          {b.stripe ? <rect x={0} y={H * 0.62} width={W} height={H * 0.2} fill={b.stripe} /> : null}
          {b.circle ? <circle cx={W / 2} cy={H / 2} r={H * 0.34} fill={b.circle} /> : null}
          {b.wave ? <path d={`M40 ${H * 0.62} C 160 ${H * 0.15}, 260 ${H * 0.95}, 390 ${H * 0.5} S 620 ${H * 0.2}, 740 ${H * 0.55}`} fill="none" stroke={b.wave} strokeWidth={9} strokeLinecap="round" /> : null}
        </g>
        <rect x={0} y={0} width={W} height={H} rx={H / 2} fill="none" stroke="#ffffffcc" strokeWidth={4} style={{ filter: `drop-shadow(0 0 10px ${b.colors[0]}) drop-shadow(0 0 26px ${b.colors[b.colors.length - 1]})` }} />
      </svg>
    </div>
  );
};

const SignBox: React.FC<{ label: string; color: string; children: React.ReactNode }> = ({ label, color, children }) => (
  <div style={{ position: "relative", width: 900, padding: "44px 44px 34px", borderRadius: 30, background: "rgba(8,8,16,0.72)", border: `4px solid ${color}`, boxShadow: `0 0 26px ${color}88, inset 0 0 30px ${color}22` }}>
    <div style={{ position: "absolute", top: -34, left: 40, padding: "8px 30px", borderRadius: 999, background: color, fontFamily: TUBE, fontSize: 48, color: "#0b0b12", boxShadow: `0 0 20px ${color}` }}>{label}</div>
    {children}
  </div>
);

const KitPost: React.FC<{ d: KitData; slide: number }> = ({ d, slide }) => {
  const f = useCurrentFrame();
  const s = d.slides[slide - 1] ?? d.slides[0];
  const n = d.slides.length;
  const multi = n > 1;
  const last = slide === n;
  return (
    <AbsoluteFill>
      <Backdrop bg={s.bg} bgPos={s.bgPos} tint={s.tint} blur={s.blur} bright={s.bright} />

      {s.kind === "cover" || s.kind === "outro" ? (
        <>
          {s.sign ? (
            <div style={{ position: "absolute", top: Math.max(640, 230 + (s.title ?? "").split("|").length * 125 + 70), left: 0, right: 0, display: "flex", justifyContent: "center" }}>
              <QuoteSign text={s.sign.text} color={s.sign.color} on={flickerOn(f, 8)} width={s.sign.width ?? 760} f={f} cable={false} />
            </div>
          ) : null}
          {s.title ? <Lines text={s.title} f={f} top={s.sign ? 230 : 380} /> : null}
          {s.body ? <Body text={s.body} top={s.sign ? 1040 : 800} size={48} /> : null}
        </>
      ) : null}

      {s.kind === "sign" && s.sign ? (
        <>
          <div style={{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <QuoteSign text={s.sign.text} color={s.sign.color} on={flickerOn(f, 6) * pulse(f, 40, 0.06)} width={s.sign.width ?? 920} f={f + slide * 7} cable={false} />
          </div>
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 40% at 50% 50%, ${s.sign.color}33, transparent 70%)`, mixBlendMode: "screen" }} />
          {s.body ? <Body text={s.body} top={1010} /> : null}
        </>
      ) : null}

      {s.kind === "oops" && s.sign ? (
        <>
          {s.variant === "colour" ? (
            <div style={{ position: "absolute", top: 330, left: 40, right: 40, display: "flex", justifyContent: "space-between" }}>
              {[
                { label: "ON SCREEN", color: s.sign.color },
                { label: "IN REAL LIFE", color: s.signs?.[0]?.color ?? "#C47A3A" },
              ].map((x, i) => (
                <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
                  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, letterSpacing: 6, color: "#fff" }}>{x.label}</div>
                  <QuoteSign text={s.sign!.text} color={x.color} on={1} width={470} f={f + i * 9} cable={false} />
                </div>
              ))}
            </div>
          ) : (
            <div style={{ position: "absolute", top: s.variant === "size" ? 140 : 330, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
              <div style={{ position: "relative" }}>
                {s.variant === "spelling"
                  ? [
                      { x: -10, c: "#FF2E2E" },
                      { x: 10, c: "#2EE6FF" },
                    ].map((g, i) => (
                      <div key={i} style={{ position: "absolute", inset: 0, transform: `translateX(${g.x}px)`, opacity: 0.45, mixBlendMode: "screen" }}>
                        <QuoteSign text={s.sign!.text} color={g.c} on={1} width={s.sign!.width ?? 900} f={f} cable={false} />
                      </div>
                    ))
                  : null}
                <QuoteSign text={s.sign.text} color={s.sign.color} on={s.variant === "fuse" ? 0.07 : 1} width={s.variant === "size" ? 1500 : s.sign.width ?? 900} f={f} cable={false} />
              </div>
            </div>
          )}
          {s.variant === "fuse" ? (
            <div style={{ position: "absolute", top: 250, right: 120 }}>
              <svg width={120} height={170} viewBox="0 0 120 170" style={{ filter: "drop-shadow(0 0 8px #FFD34D) drop-shadow(0 0 24px #FFD34D)" }}>
                <path d="M70 6 L22 92 H58 L42 164 L100 66 H62 Z" fill="none" stroke="#FFF3B0" strokeWidth={7} strokeLinejoin="round" />
              </svg>
            </div>
          ) : null}
          {s.stamp ? <Stamp text={s.stamp} top={s.variant === "size" ? 820 : 800} /> : null}
          {s.body ? <Body text={s.body} top={1000} /> : null}
        </>
      ) : null}

      {s.kind === "doodle" ? (
        <>
          <div style={{ position: "absolute", top: 180, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <NeonText color={BRAND.mint} size={110} on={flickerOn(f, 2)}>
              {s.num ?? ""}
            </NeonText>
          </div>
          <div style={{ position: "absolute", top: 380, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 40 }}>
            {(s.icons ?? []).map((ic, i) => (
              <NamedIcon key={i} name={ic} size={(s.icons ?? []).length > 1 ? 440 : 600} color={NEON.pink} on={flickerOn(f, 6 + i * 4)} />
            ))}
          </div>
          {s.body ? <Body text={s.body} top={1010} /> : null}
        </>
      ) : null}

      {s.kind === "answers" ? (
        <>
          <Lines text={s.title ?? "ANSWERS"} f={f} top={150} size={100} />
          <div style={{ position: "absolute", top: 330, left: 60, right: 60, display: "flex", flexDirection: "column", gap: 22 }}>
            {(s.answers ?? []).map((a, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 24, padding: "14px 26px", borderRadius: 26, background: "rgba(8,8,16,0.72)", border: `3px solid ${BRAND.mint}66` }}>
                <div style={{ fontFamily: TUBE, fontSize: 56, color: "#fff", width: 56 }}>{i + 1}</div>
                <div style={{ display: "flex", gap: 6 }}>
                  {a.icons.map((ic, k) => (
                    <NamedIcon key={k} name={ic} size={120} color={NEON.pink} />
                  ))}
                </div>
                <div style={{ flex: 1, fontFamily: TUBE, fontSize: 60, lineHeight: 1.05, color: "#fff", textShadow: `0 0 10px ${BRAND.mint}, 0 0 26px ${BRAND.mint}` }}>{a.name}</div>
              </div>
            ))}
          </div>
        </>
      ) : null}

      {s.kind === "thenNow" ? (
        <>
          <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <NeonText color="#ffffff" size={130} on={flickerOn(f, 2)} glowK={0.9} style={{ textShadow: `0 0 4px #fff, 0 0 18px ${BRAND.violet}, 0 0 50px ${BRAND.violet}` }}>
              {s.brand ?? ""}
            </NeonText>
          </div>
          <div style={{ position: "absolute", top: 400, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 70 }}>
            <SignBox label={`THEN · ${s.thenYear ?? ""}`} color={NEON.pink}>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 42, lineHeight: 1.3, color: "#fff" }}>{s.thenText}</div>
            </SignBox>
            <SignBox label="NOW" color={NEON.blue}>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 42, lineHeight: 1.3, color: "#fff" }}>{s.nowText}</div>
            </SignBox>
          </div>
        </>
      ) : null}

      {s.kind === "fact" ? (
        <>
          <div style={{ position: "absolute", top: 200, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <NeonText color={NEON.lime} size={250} on={flickerOn(f, 2) * pulse(f, 30, 0.12)}>
              {s.year ?? ""}
            </NeonText>
            <NeonText color={NEON.white} size={(s.name ?? "").length > 9 ? 110 : 140} on={flickerOn(f, 8)}>
              {s.name ?? ""}
            </NeonText>
          </div>
          {s.body ? (
            <div style={{ position: "absolute", top: 800, left: 80, right: 80, padding: "36px 40px", borderRadius: 30, background: "rgba(8,8,16,0.72)", border: `3px solid ${NEON.lime}88`, boxShadow: `0 0 24px ${NEON.lime}33`, fontFamily: SANS, fontWeight: 700, fontSize: 46, lineHeight: 1.32, color: "#fff", textAlign: "center" }}>{s.body}</div>
          ) : null}
        </>
      ) : null}

      {s.kind === "bars" ? (
        <>
          {s.title ? <Lines text={s.title} f={f} top={160} size={84} /> : null}
          <div style={{ position: "absolute", top: 400, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
            {(s.bars ?? []).map((b, i) => (
              <Bar key={i} b={b} n={i + 1} />
            ))}
          </div>
        </>
      ) : null}

      {s.footer ? <Footer text={s.footer} lift={multi && !last} /> : null}
      {multi && !last ? <Swipe /> : null}
      {multi ? <Page n={slide} of={n} /> : null}
      <PostBug />
    </AbsoluteFill>
  );
};

// ---------- the composition ----------

export const NeonPost: React.FC<NeonPostProps> = ({ post, slide, logoWordmark, logoMark, data }) => (
  <LogoContext.Provider value={{ wordmark: logoWordmark, mark: logoMark }}>
    <AbsoluteFill style={{ backgroundColor: NEON.night }}>
      {post === "c1" ? <C1 d={data as unknown as C1Data} slide={slide} /> : null}
      {post === "c2" ? <C2 d={data as unknown as C2Data} slide={slide} /> : null}
      {post === "c3" ? <C3 d={data as unknown as C3Data} /> : null}
      {post === "c6" ? <C6 d={data as unknown as C6Data} /> : null}
      {post === "c8" ? <C8 d={data as unknown as C8Data} /> : null}
      {["c4", "c5", "c7", "c9", "c10", "c11"].includes(post) ? <KitPost d={data as unknown as KitData} slide={slide} /> : null}
      <Finish />
    </AbsoluteFill>
  </LogoContext.Provider>
);

export const NEON_POST_FRAMES = 60;
