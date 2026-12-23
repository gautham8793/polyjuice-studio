// "mk" scenes: Ads Easy Media "N MISTAKES" agency reel (white grid page, teal swoosh, blue glow). Each mistake is one
// scene: a two-line headline that slams in ("#1" + title + subtitle), a red "GALTI 01 / 05" pill, a UI mockup that
// SHOWS the mistake (posting calendar, product-only feed, weak bio, late DM reply, boost settings), then a teal FIX
// card slides up on its cue and the mockup flips to the fixed state. A 5-step tracker sits under the card (step 5 =
// SABSE MEHNGI, an open loop) and an "AAGE:" sticker teases the next mistake. Hook = stressed-owner illustration +
// "CUSTOMERS 0" sticker, then 5 locked mistake cards. Finale = comment-a-number box, DM card, tag-a-friend box.
// No emojis, no SFX. Widget texts can be overridden from scene.mk (`d`).
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

export type MkStep = {
  mode: "hook" | "calendar" | "grid" | "bio" | "dm" | "boost" | "finale";
  n?: number;
  total?: number;
  title?: string; // headline, *emphasis* in blue
  sub?: string;
  titleCue?: string;
  fix?: string;
  fixCue?: string;
  next?: string; // "AAGE:" teaser text
  cues?: Record<string, string>;
  d?: Record<string, any>; // widget text overrides
  illustration?: string; // hook image asset
  person?: string; // cut-out PNG of the recurring person (right side)
  happy?: string; // cut-out swapped in on the fix cue
  products?: string[]; // grid mode: 9 real product photos
  stories?: { asset?: string; label?: string; kind?: string }[]; // grid mode: tiles after the fix
  note?: string; // boost mode: real banknote photo that flies away
};

const NAVY = "#0B1622";
const BLUE = "#1A88D9";
const TEAL = "#32CEAD";
const TEAL_D = "#0E9C80";
const RED = "#E5484D";
const GREY = "#5B6B7C";
const PAGE = "#F6F8FB";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const pad2 = (n: number) => String(n).padStart(2, "0");

const useMk = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const mk = (props.scene as any).mk as MkStep;
  const words = props.words as Word[] | undefined;
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  const k = (key: string, def: string) => mk.cues?.[key] ?? def;
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  return { frame, fps, dur: durationInFrames, theme, mk, cue, k, src, d: mk.d ?? {} };
};

// ───────────── page backdrop: grid, teal swoosh, blue glow ─────────────
const Backdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 40) * 10;
  const draw = interpolate(frame, [0, 22], [1, 0], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ backgroundColor: PAGE, overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundImage: `linear-gradient(${BLUE}12 2px, transparent 2px), linear-gradient(90deg, ${BLUE}12 2px, transparent 2px)`, backgroundSize: "72px 72px", backgroundPosition: `18px ${18 + frame * 0.4}px` }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d={`M -80 ${980 + drift} C 180 ${760 + drift}, 380 ${1180 - drift}, 620 ${980 - drift} S 980 ${760 + drift}, 1180 ${900 + drift}`} stroke={TEAL} strokeWidth={46} fill="none" strokeLinecap="round" opacity={0.85} strokeDasharray={1700} strokeDashoffset={1700 * draw} />
      </svg>
      <div style={{ position: "absolute", left: -200, right: -200, bottom: -520, height: 1100, background: `radial-gradient(ellipse at 50% 40%, ${BLUE}55, ${BLUE}22 40%, transparent 70%)` }} />
      {/* floating dots and plus signs */}
      {Array.from({ length: 16 }, (_, i) => {
        const x = random(`px${i}`) * 1080;
        const y0 = random(`py${i}`) * 1500;
        const sp = 0.4 + random(`ps${i}`) * 0.9;
        const y = ((y0 - frame * sp) % 1500 + 1500) % 1500;
        const plus = i % 3 === 0;
        const c = i % 2 ? TEAL : BLUE;
        const s = 10 + random(`pz${i}`) * 14;
        return plus ? (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: s * 1.6, height: s * 1.6, transform: `rotate(${frame * 2 + i * 20}deg)`, opacity: 0.45 }}>
            <div style={{ position: "absolute", left: "40%", top: 0, width: "20%", height: "100%", backgroundColor: c, borderRadius: 3 }} />
            <div style={{ position: "absolute", top: "40%", left: 0, height: "20%", width: "100%", backgroundColor: c, borderRadius: 3 }} />
          </div>
        ) : (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: s, backgroundColor: c, opacity: 0.35 }} />
        );
      })}
    </AbsoluteFill>
  );
};

// confetti burst (teal / blue / navy squares) from a point
const Burst: React.FC<{ at: number; x?: number; y?: number; n?: number }> = ({ at, x = 540, y = 1300, n = 40 }) => {
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < 0 || f > 50) return null;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 9 }}>
      {Array.from({ length: n }, (_, i) => {
        const a = -Math.PI / 2 + (random(`ba${i}${at}`) - 0.5) * Math.PI * 1.3;
        const v = 14 + random(`bv${i}${at}`) * 22;
        const px = x + Math.cos(a) * v * f;
        const py = y + Math.sin(a) * v * f + 0.9 * f * f;
        return <div key={i} style={{ position: "absolute", left: px, top: py, width: 16, height: i % 2 ? 16 : 26, borderRadius: i % 4 === 0 ? 8 : 3, backgroundColor: [TEAL, BLUE, NAVY, "#FFC93C"][i % 4], transform: `rotate(${f * 12 + i * 30}deg)`, opacity: interpolate(f, [34, 50], [1, 0], clamp) }} />;
      })}
    </div>
  );
};

// the recurring real person (cut-out PNG), right side, in front of the mockup. Pops up from below, breathes,
// and swaps to a happy photo on the fix cue with a ring burst.
const Person: React.FC<{ src?: string; happy?: string; swapAt?: number; left?: number; bottom?: number; h?: number; w?: number; at?: number }> = ({ src, happy, swapAt, left = 520, bottom = 1250, h = 720, w = 580, at = 2 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!src) return null;
  const k = pop(frame, at, fps, 11);
  const swapped = happy && swapAt !== undefined && frame >= swapAt;
  const sk = swapped ? pop(frame, swapAt!, fps, 8) : 1;
  const bob = Math.sin(frame / 14) * 6;
  const ring = swapped ? interpolate(frame - swapAt!, [0, 16], [0, 1], clamp) : 0;
  return (
    <div style={{ position: "absolute", left, top: bottom - h, width: w, height: h, zIndex: 4, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: w * 0.12, right: w * 0.12, bottom: h * 0.1, aspectRatio: "1", borderRadius: "50%", background: `radial-gradient(circle, #FFFFFF, ${TEAL}55 60%, transparent 72%)`, transform: `scale(${k})` }} />
      {swapped && ring < 1 && <div style={{ position: "absolute", left: w / 2 - 300 * ring, top: h * 0.45 - 300 * ring, width: 600 * ring, height: 600 * ring, borderRadius: "50%", border: `${14 * (1 - ring)}px solid ${TEAL}`, opacity: 1 - ring }} />}
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - k) * h * 0.7 + bob}px) scale(${swapped ? 0.9 + 0.1 * sk : 1}) rotate(${Math.sin(frame / 22) * 0.8}deg)`, transformOrigin: "50% 100%", filter: "drop-shadow(0 24px 30px #0B162240)" }}>
        <Img src={swapped ? happy! : src} style={{ width: "100%", height: "100%", objectFit: "contain", objectPosition: "50% 100%", WebkitMaskImage: "linear-gradient(to bottom, #000 86%, transparent 100%)", maskImage: "linear-gradient(to bottom, #000 86%, transparent 100%)" }} />
      </div>
    </div>
  );
};

// ───────────── headline: words slam in ─────────────
const Slam: React.FC<{ text: string; at: number; size: number; color?: string; emph?: string; top: number; stagger?: number; weight?: number; font?: string }> = ({ text, at, size, color = NAVY, emph = BLUE, top, stagger = 4, weight = 900, font }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  // split keeping *emphasis* groups as coloured words
  const toks: { w: string; e: boolean }[] = [];
  text.split(/(\*[^*]+\*)/g).filter(Boolean).forEach((p) => {
    const e = p.startsWith("*") && p.endsWith("*");
    (e ? p.slice(1, -1) : p).split(" ").filter(Boolean).forEach((w) => toks.push({ w, e }));
  });
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `0 ${size * 0.24}px`, fontFamily: font ?? theme.headlineFont, fontWeight: weight, fontSize: size, lineHeight: 1.04, textAlign: "center" }}>
      {toks.map((t, i) => {
        const a = at + i * stagger;
        const kk = interpolate(frame, [a, a + 7], [0, 1], { ...clamp, easing: ease });
        const mk = t.e ? interpolate(frame, [a + 6, a + 14], [0, 1], { ...clamp, easing: ease }) : 0;
        return (
          <span key={i} style={{ position: "relative", display: "inline-block", color: t.e ? emph : color, opacity: kk, transform: `translateY(${(1 - kk) * 40}px) scale(${1.5 - 0.5 * kk})` }}>
            {t.e && <span style={{ position: "absolute", left: -4, bottom: size * 0.06, height: size * 0.22, width: `calc(${mk * 100}% + 8px)`, backgroundColor: `${emph === RED ? RED : TEAL}40`, borderRadius: 6, zIndex: -1 }} />}
            {t.w}
          </span>
        );
      })}
    </div>
  );
};

const Pill: React.FC<{ text: string; at: number; top: number; color?: string; size?: number }> = ({ text, at, top, color = RED, size = 30 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center" }}>
      <div style={{ padding: "8px 26px", borderRadius: 999, backgroundColor: color, fontFamily: theme.headlineFont, fontWeight: 800, fontSize: size, letterSpacing: 2, color: "#FFFFFF", transform: `scale(${pop(frame, at, fps, 10)})`, boxShadow: `0 8px 20px ${color}44` }}>{text}</div>
    </div>
  );
};

// ───────────── fix card, tracker, next teaser ─────────────
const FixCard: React.FC<{ text?: string; at: number }> = ({ text, at }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  if (!text || frame < at) return null;
  const kk = interpolate(frame - at, [0, 12], [0, 1], { ...clamp, easing: ease });
  const tick = interpolate(frame - at, [8, 20], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 1262, height: 150, borderRadius: 30, backgroundColor: "#FFFFFF", border: `5px solid ${TEAL}`, boxShadow: `0 18px 40px ${TEAL}40`, display: "flex", alignItems: "center", gap: 26, padding: "0 30px", transform: `translateY(${(1 - kk) * 120}px)`, opacity: kk }}>
      <div style={{ flexShrink: 0, width: 96, height: 96, borderRadius: 48, backgroundColor: TEAL, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width={56} height={56} viewBox="0 0 56 56"><path d="M12 29 L24 41 L45 16" stroke="#FFFFFF" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={60} strokeDashoffset={60 * (1 - tick)} /></svg>
      </div>
      <div>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 800, fontSize: 28, letterSpacing: 4, color: TEAL_D }}>FIX</div>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 52, lineHeight: 1.02, color: NAVY }}><EmphasisText text={text} emphasisColor={BLUE} /></div>
      </div>
    </div>
  );
};

const Tracker: React.FC<{ n: number; total: number; done?: boolean; hookLock?: boolean }> = ({ n, total, done }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  const W = 860;
  const step = W / (total - 1);
  return (
    <div style={{ position: "absolute", left: 110, width: W, top: 1460, height: 70 }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 31, height: 8, borderRadius: 4, backgroundColor: "#D5DEE8" }} />
      <div style={{ position: "absolute", left: 0, width: done ? W : Math.max(0, (n - 1) * step), top: 31, height: 8, borderRadius: 4, backgroundColor: done ? TEAL : RED }} />
      {Array.from({ length: total }, (_, i) => {
        const cur = !done && i + 1 === n;
        const past = done || i + 1 < n;
        const last = i === total - 1;
        const c = done ? TEAL : past || cur ? RED : "#FFFFFF";
        return (
          <div key={i} style={{ position: "absolute", left: i * step - 35, top: 0, width: 70, height: 70, borderRadius: 35, backgroundColor: c, border: `5px solid ${done ? TEAL : past || cur ? RED : last ? RED : "#B7C4D3"}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32, color: past || cur || done ? "#FFFFFF" : last ? RED : GREY, transform: `scale(${cur ? 1.12 + 0.06 * Math.sin(frame / 4) : 1})`, boxShadow: cur ? `0 0 0 10px ${RED}22` : undefined }}>
            {done ? "✓" : i + 1}
            {last && !done && <div style={{ position: "absolute", top: 76, whiteSpace: "nowrap", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 22, letterSpacing: 1, color: RED }}>SABSE MEHNGI</div>}
          </div>
        );
      })}
    </div>
  );
};

const Next: React.FC<{ text?: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: dur } = useVideoConfig();
  const theme = useTheme();
  const at = dur - 42;
  if (!text || frame < at) return null;
  return (
    <div style={{ position: "absolute", right: 46, top: 1180, zIndex: 8, padding: "12px 24px", borderRadius: 14, backgroundColor: NAVY, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32, color: "#FFFFFF", transform: `scale(${pop(frame, at, fps, 9)}) rotate(-3deg)`, transformOrigin: "right", boxShadow: "0 10px 24px #0B162255", whiteSpace: "nowrap" }}>
      AAGE: <EmphasisText text={text} emphasisColor={TEAL} />
    </div>
  );
};

// ───────────── shared phone frame ─────────────
const Phone: React.FC<{ top?: number; children: React.ReactNode; h?: number; red?: number; green?: number }> = ({ top = 440, children, h = 800, red = 0, green = 0 }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const W = 580;
  const k = pop(frame, 4, fps, 14);
  return (
    <div style={{ position: "absolute", left: 46, top, transform: `translateY(${(1 - k) * 300}px) rotate(${(1 - k) * -8}deg)`, width: W, height: h, borderRadius: 64, backgroundColor: "#11161D", padding: 16, boxShadow: `0 30px 60px #0B162240, 0 0 0 ${red * 10}px ${RED}55, 0 0 0 ${green * 10}px ${TEAL}66` }}>
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 50, backgroundColor: "#FFFFFF", overflow: "hidden", fontFamily: theme.bodyFont, color: NAVY }}>
        <div style={{ height: 54, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 38px", fontWeight: 700, fontSize: 22 }}>
          <span>9:41</span>
          <div style={{ width: 130, height: 30, borderRadius: 16, backgroundColor: "#11161D" }} />
          <span style={{ display: "flex", gap: 4 }}>{[10, 14, 18, 22].map((hh, i) => <span key={i} style={{ width: 5, height: hh, backgroundColor: NAVY, borderRadius: 2, alignSelf: "flex-end" }} />)}</span>
        </div>
        {children}
      </div>
    </div>
  );
};

const Avatar: React.FC<{ size: number; text?: string; color?: string }> = ({ size, text = "AB", color = BLUE }) => {
  const theme = useTheme();
  return (
    <div style={{ width: size, height: size, borderRadius: size / 2, padding: 4, background: `conic-gradient(${TEAL}, ${BLUE}, ${TEAL})`, flexShrink: 0 }}>
      <div style={{ width: "100%", height: "100%", borderRadius: "50%", border: "4px solid #FFFFFF", backgroundColor: color, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size * 0.34, color: "#FFFFFF" }}>{text}</div>
    </div>
  );
};

const ProfileHead: React.FC<{ handle: string; stats: [string, string][]; bio?: React.ReactNode }> = ({ handle, stats, bio }) => {
  const theme = useTheme();
  return (
    <div style={{ padding: "6px 30px 0" }}>
      <div style={{ fontFamily: theme.headlineFont, fontWeight: 800, fontSize: 30, marginBottom: 14 }}>{handle}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
        <Avatar size={118} />
        <div style={{ display: "flex", flex: 1, justifyContent: "space-around" }}>
          {stats.map(([v, l], i) => (
            <div key={i} style={{ textAlign: "center" }}>
              <div style={{ fontWeight: 800, fontSize: 30 }}>{v}</div>
              <div style={{ fontSize: 20, color: GREY }}>{l}</div>
            </div>
          ))}
        </div>
      </div>
      {bio}
    </div>
  );
};

// a drawn product card (same product every time = "only product photos")
const ProductTile: React.FC<{ hue?: string }> = ({ hue = "#F4D9E4" }) => {
  const theme = useTheme();
  return (
    <div style={{ position: "absolute", inset: 0, backgroundColor: hue, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "relative", width: 84, height: 70 }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 46, borderRadius: "8px 8px 14px 14px", backgroundColor: "#C2185B" }} />
        <div style={{ position: "absolute", left: 6, right: 6, bottom: 40, height: 22, borderRadius: 10, backgroundColor: "#FFF1F6" }} />
        <div style={{ position: "absolute", left: 36, bottom: 60, width: 10, height: 16, borderRadius: 4, backgroundColor: "#FFB300" }} />
      </div>
      <div style={{ position: "absolute", right: 8, bottom: 8, padding: "2px 8px", borderRadius: 8, backgroundColor: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 18, color: NAVY }}>₹499</div>
    </div>
  );
};

// varied "story" tiles that replace the product grid
const StoryTile: React.FC<{ kind: number }> = ({ kind }) => {
  const theme = useTheme();
  const label = (t: string, c = "#FFFFFF") => <div style={{ position: "absolute", left: 8, bottom: 8, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 18, color: c, letterSpacing: 1 }}>{t}</div>;
  const play = <div style={{ position: "absolute", right: 10, top: 10, width: 0, height: 0, borderLeft: "16px solid #FFFFFF", borderTop: "10px solid transparent", borderBottom: "10px solid transparent" }} />;
  switch (kind % 5) {
    case 0: // behind the scenes reel
      return (
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(160deg, ${NAVY}, #24425F)` }}>
          {play}
          <div style={{ position: "absolute", left: 30, top: 40, width: 60, height: 40, borderRadius: 10, border: "5px solid #FFFFFF" }} />
          <div style={{ position: "absolute", left: 50, top: 50, width: 20, height: 20, borderRadius: 10, backgroundColor: TEAL }} />
          {label("BTS")}
        </div>
      );
    case 1: // review
      return (
        <div style={{ position: "absolute", inset: 0, backgroundColor: "#FFF6D6", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 }}>
          <div style={{ display: "flex", gap: 3 }}>{[0, 1, 2, 3, 4].map((i) => <svg key={i} width={22} height={22} viewBox="0 0 24 24"><path d="M12 2l3 7 7 .6-5.3 4.7 1.6 7.2L12 17.8 5.7 21.5l1.6-7.2L2 9.6 9 9z" fill="#F5A623" /></svg>)}</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 20, color: NAVY, textAlign: "center", lineHeight: 1 }}>"BEST CAKE<br />EVER!"</div>
          {label("REVIEW", NAVY)}
        </div>
      );
    case 2: // team
      return (
        <div style={{ position: "absolute", inset: 0, backgroundColor: "#DDF5EF" }}>
          {[34, 84].map((x, i) => (
            <div key={i}>
              <div style={{ position: "absolute", left: x, top: 34, width: 34, height: 34, borderRadius: 17, backgroundColor: i ? BLUE : TEAL_D }} />
              <div style={{ position: "absolute", left: x - 10, top: 72, width: 54, height: 46, borderRadius: "26px 26px 6px 6px", backgroundColor: i ? BLUE : TEAL_D }} />
            </div>
          ))}
          {label("TEAM", NAVY)}
        </div>
      );
    case 3: // customer photo reel
      return (
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(160deg, ${BLUE}, ${TEAL})` }}>
          {play}
          <div style={{ position: "absolute", left: 52, top: 30, width: 44, height: 44, borderRadius: 22, backgroundColor: "#FFFFFF" }} />
          <div style={{ position: "absolute", left: 38, top: 78, width: 72, height: 50, borderRadius: "36px 36px 6px 6px", backgroundColor: "#FFFFFF" }} />
          {label("CUSTOMER")}
        </div>
      );
    default:
      return <ProductTile hue="#E8F1FB" />;
  }
};

// a real photo tile (feed grid), optional price tag or label chip
const PhotoTile: React.FC<{ src?: string; price?: string; label?: string; reel?: boolean }> = ({ src, price, label, reel }) => {
  const theme = useTheme();
  return (
    <div style={{ position: "absolute", inset: 0, backgroundColor: "#DDE3EA" }}>
      {src && <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
      {price && <div style={{ position: "absolute", right: 8, bottom: 8, padding: "2px 10px", borderRadius: 8, backgroundColor: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 20, color: NAVY }}>{price}</div>}
      {label && <div style={{ position: "absolute", left: 8, bottom: 8, padding: "2px 10px", borderRadius: 8, backgroundColor: TEAL, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 18, color: NAVY, letterSpacing: 1 }}>{label}</div>}
      {reel && <div style={{ position: "absolute", right: 10, top: 10, width: 0, height: 0, borderLeft: "18px solid #FFFFFF", borderTop: "11px solid transparent", borderBottom: "11px solid transparent", filter: "drop-shadow(0 1px 3px #0008)" }} />}
    </div>
  );
};

const Heart: React.FC<{ size: number; color: string; broken?: boolean }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path d="M12 21s-7-4.4-9.3-8.6C1 9 3 5 6.8 5c2.1 0 3.6 1.2 5.2 3 1.6-1.8 3.1-3 5.2-3C21 5 23 9 21.3 12.4 19 16.6 12 21 12 21z" fill={color} /></svg>
);

const XMark: React.FC<{ size: number; k?: number; color?: string }> = ({ size, k = 1, color = RED }) => (
  <svg width={size} height={size} viewBox="0 0 40 40"><path d="M10 10 L30 30 M30 10 L10 30" stroke={color} strokeWidth={7} strokeLinecap="round" strokeDasharray={30} strokeDashoffset={30 * (1 - k)} /></svg>
);
const Tick: React.FC<{ size: number; k?: number; color?: string }> = ({ size, k = 1, color = TEAL_D }) => (
  <svg width={size} height={size} viewBox="0 0 40 40"><path d="M8 21 L17 30 L33 11" stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={40} strokeDashoffset={40 * (1 - k)} /></svg>
);

const Stamp: React.FC<{ text: string; at: number; top: number; color?: string; rot?: number; size?: number; until?: number }> = ({ text, at, top, color = RED, rot = -8, size = 58, until }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  if (frame < at || (until !== undefined && frame >= until)) return null;
  const s = interpolate(frame - at, [0, 6], [2.4, 1], { ...clamp, easing: ease });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", zIndex: 6 }}>
      <div style={{ padding: "6px 30px", border: `7px solid ${color}`, borderRadius: 14, backgroundColor: "#FFFFFFEE", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, color, letterSpacing: 2, transform: `rotate(${rot}deg) scale(${s})`, opacity: interpolate(frame - at, [0, 3], [0, 1], clamp) }}>{text}</div>
    </div>
  );
};

// ───────────── scene shell ─────────────
const Shell: React.FC<{ mk: MkStep; titleAt: number; punches?: number[]; done?: boolean; children: React.ReactNode; fixAt?: number; hideTracker?: boolean; header?: React.ReactNode; person?: React.ReactNode; src?: (a?: string | null) => string | undefined }> = ({ mk, titleAt, punches = [], done, children, fixAt, hideTracker, header, person, src }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: dur } = useVideoConfig();
  const theme = useTheme();
  const n = mk.n ?? 1;
  const total = mk.total ?? 5;
  const punch = Math.max(0, ...punches.map((p) => (frame >= p && frame < p + 10 ? 1 - (frame - p) / 10 : 0)));
  const enter = interpolate(frame, [0, 10], [0, 1], { ...clamp, easing: ease });
  const exit = interpolate(frame, [dur - 6, dur], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Backdrop />
      <AbsoluteFill style={{ transform: `translateX(${(1 - enter) * 160 - exit * 120}px) scale(${1 + punch * 0.015})`, opacity: 1 - exit * 0.6 }}>
        {header ?? (
          <>
            {mk.n !== undefined && frame >= titleAt && (
              <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 92, lineHeight: 1, color: BLUE, transform: `scale(${interpolate(frame - titleAt, [0, 7], [1.8, 1], { ...clamp, easing: ease })})` }}>#{n}</div>
            )}
            <Slam text={mk.title ?? ""} at={titleAt + 4} size={96} top={168} />
            {mk.sub && <Slam text={mk.sub} at={titleAt + 14} size={46} top={292} weight={700} color={GREY} emph={RED} font={theme.bodyFont} stagger={2} />}
            {mk.n !== undefined && <Pill text={`GALTI ${pad2(n)} / ${pad2(total)}`} at={titleAt + 10} top={364} />}
          </>
        )}
        {children}
        {person ?? (src && <Person src={src(mk.person)} happy={src(mk.happy)} swapAt={fixAt} />)}
        {fixAt !== undefined && <FixCard text={mk.fix} at={fixAt} />}
        {fixAt !== undefined && <Burst at={fixAt + 6} x={150} y={1300} />}
        {!hideTracker && <Tracker n={n} total={total} done={done} />}
        <Next text={mk.next} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ───────────── HOOK ─────────────
const Hook: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, mk, cue, k, src, d } = useMk(props);
  const zeroAt = cue(k("zero", "zero"), 6, 30);
  const postAt = cue(k("post", "post"), zeroAt + 6, zeroAt + 30);
  const listAt = cue(k("list", "paanch"), zeroAt + 10, 90);
  const lastAt = cue(k("last", "mehngi"), listAt + 10, listAt + 40);
  const inList = frame >= listAt;
  const cards = (d.cards as string[]) ?? ["?", "?", "?", "?", "?"];
  const person = src(mk.person);
  // hearts / likes falling grey around him (engagement dying)
  const likes = Array.from({ length: 7 }, (_, i) => {
    const a = postAt + i * 5;
    const f = frame - a;
    if (f < 0 || f > 60 || inList) return null;
    const x = i % 2 ? 40 + random(`lx${i}`) * 180 : 820 + random(`lx${i}`) * 180;
    return <div key={i} style={{ position: "absolute", left: x, top: 560 + f * 7, opacity: interpolate(f, [0, 8, 45, 60], [0, 0.9, 0.9, 0], clamp), transform: `rotate(${(random(`lr${i}`) - 0.5) * 60}deg) scale(${0.8 + random(`ls${i}`) * 0.6})`, zIndex: 6 }}><Heart size={60} color="#B7C4D3" /></div>;
  });
  return (
    <Shell mk={{ ...mk, n: undefined }} titleAt={0} punches={[zeroAt, listAt, lastAt]} hideTracker={!inList} person={
      <Person src={person} left={inList ? 560 : 140} bottom={inList ? 1440 : 1300} w={inList ? 520 : 800} h={inList ? 560 : 860} at={inList ? listAt : 2} />
    } header={
      !inList ? (
        <>
          <Slam text={d.l1 ?? "Instagram page hai,"} at={2} size={90} top={110} />
          <Slam text={d.l2 ?? "par *customer zero?*"} at={zeroAt - 6} size={110} top={220} emph={RED} />
        </>
      ) : (
        <>
          <Slam text={d.l3 ?? "*5 GALTIYAN*"} at={listAt} size={150} top={120} emph={RED} />
          <Slam text={d.l4 ?? "jo aapka page *chupchap* kar raha hai"} at={listAt + 8} size={46} top={290} weight={700} font={theme.bodyFont} stagger={2} />
        </>
      )
    }>
      {!inList && frame >= zeroAt && (
        <div style={{ position: "absolute", right: 50, top: 420, zIndex: 7, padding: "18px 30px", borderRadius: 26, backgroundColor: "#FFFFFF", boxShadow: "0 16px 36px #0B162240", textAlign: "center", transform: `scale(${pop(frame, zeroAt, fps, 9)}) rotate(${4 + Math.sin(frame / 8) * 2}deg)` }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 28, letterSpacing: 3, color: GREY }}>CUSTOMERS</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 150, lineHeight: 0.9, color: RED }}>0</div>
        </div>
      )}
      {!inList && frame >= zeroAt + 14 && (
        <div style={{ position: "absolute", left: 50, top: 470, zIndex: 7, display: "flex", alignItems: "center", gap: 14, padding: "14px 24px", borderRadius: 22, backgroundColor: "#FFFFFFF2", boxShadow: "0 10px 24px #0B162233", transform: `translateX(${(1 - pop(frame, zeroAt + 14, fps, 12)) * -400}px) rotate(-3deg)`, fontFamily: theme.bodyFont }}>
          <Avatar size={56} />
          <div>
            <div style={{ fontWeight: 800, fontSize: 24, color: NAVY }}>{d.notifTitle ?? "Is hafte"}</div>
            <div style={{ fontWeight: 600, fontSize: 22, color: GREY }}>{d.notif ?? "0 orders · 0 DMs · 12 likes"}</div>
          </div>
        </div>
      )}
      {likes}
      {!inList && frame >= postAt && (
        <div style={{ position: "absolute", left: 60, top: 1190, zIndex: 7, padding: "10px 24px", borderRadius: 999, backgroundColor: NAVY, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 34, color: "#FFFFFF", transform: `scale(${pop(frame, postAt, fps, 9)}) rotate(-2deg)` }}>
          48 POSTS · <span style={{ color: RED }}>0 SALES</span>
        </div>
      )}
      {inList && (
        <div style={{ position: "absolute", left: 50, width: 600, top: 420, display: "flex", flexDirection: "column", gap: 20 }}>
          {cards.map((c, i) => {
            const at = listAt + 6 + i * 4;
            const last = i === cards.length - 1;
            const kk = pop(frame, at, fps, 12);
            const lit = last && frame >= lastAt;
            return (
              <div key={i} style={{ position: "relative", height: 132, borderRadius: 28, backgroundColor: lit ? RED : "#FFFFFF", border: `5px solid ${last ? RED : "#D5DEE8"}`, display: "flex", alignItems: "center", gap: 24, padding: "0 26px", opacity: frame >= at ? 1 : 0, transform: `translateX(${(1 - kk) * -300}px) scale(${lit ? 1.04 + 0.02 * Math.sin(frame / 4) : 1})`, boxShadow: lit ? `0 16px 40px ${RED}55` : "0 10px 24px #0B16221A" }}>
                <div style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: lit ? "#FFFFFF" : last ? RED : NAVY, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 46, color: lit ? RED : "#FFFFFF" }}>{i + 1}</div>
                <div style={{ flex: 1, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: lit ? "#FFFFFF" : "#B7C4D3", letterSpacing: 4 }}>{last ? "SABSE MEHNGI" : "? ? ?"}</div>
                <svg width={52} height={60} viewBox="0 0 56 64"><path d="M14 28 V20 a14 14 0 0 1 28 0 V28" stroke={lit ? "#FFFFFF" : GREY} strokeWidth={7} fill="none" /><rect x={6} y={28} width={44} height={32} rx={8} fill={lit ? "#FFFFFF" : GREY} /></svg>
              </div>
            );
          })}
        </div>
      )}
    </Shell>
  );
};

// ───────────── #1 CALENDAR ─────────────
const Calendar: React.FC<SceneProps> = (props) => {
  const { src, frame, fps, theme, mk, cue, k } = useMk(props);
  const tAt = cue(k("title", "pehli"), 0, 4);
  const onAt = cue(k("on", "teen"), tAt + 10, 50);
  const goneAt = cue(k("gone", "gayab"), onAt + 10, onAt + 50);
  const fixAt = cue(mk.fixCue ?? "fix", goneAt + 10, goneAt + 40);
  const planAt = cue(k("plan", "hafte"), fixAt + 4, fixAt + 20);
  const fixed = frame >= planAt;
  const days = 35;
  const startDow = 0; // month starts on a Monday
  return (
    <Shell src={src} mk={mk} titleAt={tAt} punches={[onAt, goneAt, fixAt, planAt]} fixAt={fixAt}>
      <div style={{ position: "absolute", left: 46, width: 640, top: 450, height: 780, borderRadius: 36, backgroundColor: "#FFFFFF", boxShadow: "0 30px 60px #0B162226", padding: "30px 28px", transform: `translateY(${(1 - pop(frame, tAt + 6, fps, 14)) * 200}px)` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 800, fontSize: 24, letterSpacing: 3, color: GREY }}>POSTING CALENDAR</div>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 48, color: NAVY }}>Is mahine</div>
          </div>
          {frame >= goneAt + 12 && (
            <div style={{ padding: "10px 22px", borderRadius: 16, backgroundColor: fixed ? TEAL : RED, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 26, color: "#FFFFFF", textAlign: "center", lineHeight: 1.05, transform: `scale(${pop(frame, fixed ? planAt : goneAt + 12, fps, 9)})` }}>{fixed ? <>12 POST<br />HAR HAFTE</> : <>27 DIN<br />GAYAB</>}</div>
          )}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 9, marginTop: 24 }}>
          {["S", "M", "T", "W", "T", "F", "S"].map((w, i) => <div key={i} style={{ textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 800, fontSize: 26, color: GREY }}>{w}</div>)}
          {Array.from({ length: days }, (_, i) => {
            const day = i - startDow + 1;
            const valid = day >= 1 && day <= 30;
            const dow = i % 7; // 0 = S
            const posted = !fixed && valid && day <= 3 && frame >= onAt + (day - 1) * 5;
            const missed = !fixed && valid && day > 3 && frame >= goneAt + (day - 4);
            const planned = fixed && valid && (dow === 1 || dow === 3 || dow === 5);
            const pk = posted ? interpolate(frame - (onAt + (day - 1) * 5), [0, 8], [0, 1], clamp) : planned ? interpolate(frame - (planAt + Math.floor(i / 7) * 3 + dow), [0, 8], [0, 1], clamp) : missed ? interpolate(frame - (goneAt + day - 4), [0, 6], [0, 1], clamp) : 0;
            return (
              <div key={i} style={{ position: "relative", height: 92, borderRadius: 14, backgroundColor: !valid ? "transparent" : posted ? "#2EAD6B" : planned && pk > 0 ? TEAL : missed ? "#FDECEC" : "#F1F4F8", border: missed ? `2px solid ${RED}55` : "2px solid transparent", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {valid && <div style={{ position: "absolute", left: 10, top: 6, fontFamily: theme.bodyFont, fontWeight: 700, fontSize: 18, color: posted || (planned && pk > 0) ? "#FFFFFF" : GREY }}>{day}</div>}
                {(posted || (planned && pk > 0)) && <Tick size={54} k={pk} color="#FFFFFF" />}
                {missed && <XMark size={44} k={pk} />}
              </div>
            );
          })}
        </div>
      </div>
    </Shell>
  );
};

// ───────────── #2 PRODUCT-ONLY GRID ─────────────
const Grid: React.FC<SceneProps> = (props) => {
  const { src, frame, fps, theme, mk, cue, k, d } = useMk(props);
  const tAt = cue(k("title", "doosri"), 0, 4);
  const sameAt = cue(k("same", "wahi"), tAt + 10, 70);
  const storyAt = cue(k("story", "kahaani"), sameAt + 10, sameAt + 40);
  const fixAt = cue(mk.fixCue ?? "behind", storyAt + 4, storyAt + 30);
  const flipAt = (i: number) => fixAt + 4 + i * 4;
  const allFlipped = frame >= flipAt(8) + 8;
  return (
    <Shell src={src} mk={mk} titleAt={tAt} punches={[sameAt, storyAt, fixAt]} fixAt={fixAt}>
      <Phone red={frame >= sameAt && frame < fixAt ? 1 : 0} green={allFlipped ? 1 : 0}>
        <ProfileHead handle={d.handle ?? "sweet.crumbs.bakery"} stats={[["48", "Posts"], ["1,240", "Followers"], ["310", "Following"]]} />
        <div style={{ display: "flex", justifyContent: "space-around", marginTop: 22, borderTop: "2px solid #E6EBF1", borderBottom: "2px solid #E6EBF1", padding: "10px 0" }}>
          {[0, 1, 2].map((i) => <div key={i} style={{ width: 34, height: 34, borderRadius: 6, border: `4px solid ${i ? "#C5CFDA" : NAVY}` }} />)}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 4, padding: 4 }}>
          {Array.from({ length: 9 }, (_, i) => {
            const fa = flipAt(i);
            const f = interpolate(frame, [fa, fa + 8], [0, 1], clamp);
            const showStory = f >= 0.5;
            return (
              <div key={i} style={{ position: "relative", height: 178, overflow: "hidden", transform: `rotateY(${(f < 0.5 ? f : 1 - f) * 180}deg)` }}>
                {showStory
                  ? mk.stories?.[i]?.asset
                    ? <PhotoTile src={src(mk.stories[i].asset)} label={mk.stories[i].label} reel={i % 3 === 0} />
                    : <StoryTile kind={mk.stories?.[i]?.kind === "team" ? 2 : mk.stories?.[i]?.kind === "review" ? 1 : i} />
                  : mk.products?.[i]
                    ? <PhotoTile src={src(mk.products[i])} price={d.price ?? "₹499"} />
                    : <ProductTile />}
              </div>
            );
          })}
        </div>
      </Phone>
      {frame >= sameAt && frame < fixAt && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1150, display: "flex", justifyContent: "center", zIndex: 6 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 28px", borderRadius: 999, backgroundColor: NAVY, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 34, color: "#FFFFFF", transform: `scale(${pop(frame, sameAt, fps, 9)})` }}>
            <Heart size={36} color={RED} /> BORING · 0 ENGAGEMENT
          </div>
        </div>
      )}
      {allFlipped && (
        <div style={{ position: "absolute", right: 90, top: 520, zIndex: 6, display: "flex", alignItems: "center", gap: 10, padding: "12px 22px", borderRadius: 22, backgroundColor: "#FFFFFF", boxShadow: "0 12px 30px #0B162233", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 36, color: NAVY, transform: `scale(${pop(frame, flipAt(8) + 8, fps, 9)})` }}>
          <Heart size={40} color={RED} /> +{Math.round(interpolate(frame, [flipAt(8) + 8, flipAt(8) + 40], [0, 248], clamp))}
        </div>
      )}
    </Shell>
  );
};

// ───────────── #3 WEAK BIO ─────────────
const Typed: React.FC<{ text: string; at: number; cps?: number; style?: React.CSSProperties }> = ({ text, at, cps = 1.6, style }) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const n = Math.floor((frame - at) * cps);
  return <div style={style}>{text.slice(0, n)}{n < text.length && <span style={{ color: BLUE }}>|</span>}</div>;
};

const Bio: React.FC<SceneProps> = (props) => {
  const { src, frame, fps, theme, mk, cue, k, d } = useMk(props);
  const tAt = cue(k("title", "teesri"), 0, 4);
  const welAt = cue(k("welcome", "welcome"), tAt + 6, 50);
  const nopeAt = cue(k("nope", "pata"), welAt + 6, welAt + 30);
  const fixAt = cue(mk.fixCue ?? "bio", nopeAt + 6, nopeAt + 30);
  const qs: { q: string; a: string; c: string }[] = d.qs ?? [
    { q: "Kya karte ho?", a: "Custom cakes · same-day delivery", c: "kya" },
    { q: "Kahan ho?", a: "Andheri West, Mumbai", c: "kahan" },
    { q: "Contact kaise?", a: "WhatsApp: neeche Message dabao", c: "contact" },
  ];
  const qAts: number[] = [];
  qs.forEach((q, i) => qAts.push(cue(q.c, i ? qAts[i - 1] + 4 : fixAt + 4, (i ? qAts[i - 1] : fixAt) + 24)));
  const rewriting = frame >= qAts[0];
  const weak = frame >= welAt && !rewriting;
  return (
    <Shell src={src} mk={mk} titleAt={tAt} punches={[welAt, nopeAt, ...qAts]} fixAt={fixAt}>
      <Phone h={700} top={430}>
        <ProfileHead handle={d.handle ?? "sweet.crumbs.bakery"} stats={[["48", "Posts"], ["1,240", "Followers"], ["310", "Following"]]} bio={
          <div style={{ position: "relative", marginTop: 18, padding: 14, borderRadius: 16, border: weak ? `4px dashed ${RED}` : rewriting ? `4px solid ${TEAL}` : "4px solid transparent", minHeight: 170 }}>
            <div style={{ fontWeight: 800, fontSize: 26 }}>{d.name ?? "Sweet Crumbs"}</div>
            {!rewriting ? (
              <>
                <div style={{ fontSize: 26, color: NAVY }}>Welcome to my page</div>
                <div style={{ fontSize: 26, color: NAVY }}>Follow for more!!</div>
              </>
            ) : (
              qs.map((q, i) => <Typed key={i} text={q.a} at={qAts[i]} style={{ fontSize: 25, fontWeight: 600, color: NAVY, lineHeight: 1.35 }} />)
            )}
          </div>
        } />
        <div style={{ display: "flex", gap: 10, padding: "16px 30px" }}>
          {["Follow", "Message"].map((b, i) => <div key={i} style={{ flex: 1, height: 58, borderRadius: 14, backgroundColor: i ? "#EEF2F6" : BLUE, color: i ? NAVY : "#FFFFFF", fontWeight: 800, fontSize: 24, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: rewriting && i && frame >= qAts[2] ? `0 0 0 5px ${TEAL}` : undefined }}>{b}</div>)}
        </div>
      </Phone>
      <Stamp text={d.nope ?? "KUCH PATA NAHI"} at={nopeAt} top={900} until={fixAt} />
      {/* the three questions */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 1150, display: "flex", gap: 14, justifyContent: "center", zIndex: 5 }}>
        {qs.map((q, i) => {
          const show = frame >= (rewriting ? qAts[i] : nopeAt + 8 + i * 5);
          if (!show) return null;
          const ok = frame >= qAts[i] + 10;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 16px 8px 10px", borderRadius: 999, backgroundColor: "#FFFFFF", border: `4px solid ${ok ? TEAL : RED}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: NAVY, whiteSpace: "nowrap", transform: `scale(${pop(frame, rewriting ? qAts[i] : nopeAt + 8 + i * 5, fps, 10)})`, boxShadow: "0 8px 18px #0B16221F" }}>
              {ok ? <Tick size={34} /> : <XMark size={34} />}{q.q}
            </div>
          );
        })}
      </div>
    </Shell>
  );
};

// ───────────── #4 LATE DM ─────────────
const Bubble: React.FC<{ me?: boolean; text: string; time?: string; at: number }> = ({ me, text, time, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const kk = pop(frame, at, fps, 12);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: me ? "flex-end" : "flex-start", padding: "6px 26px", transform: `scale(${kk})`, transformOrigin: me ? "right" : "left" }}>
      <div style={{ maxWidth: 420, padding: "16px 22px", borderRadius: 28, borderBottomRightRadius: me ? 8 : 28, borderBottomLeftRadius: me ? 28 : 8, background: me ? `linear-gradient(135deg, ${BLUE}, #5B5BF0)` : "#EEF1F5", color: me ? "#FFFFFF" : NAVY, fontWeight: 600, fontSize: 28, lineHeight: 1.25 }}>{text}</div>
      {time && <div style={{ fontSize: 19, color: GREY, marginTop: 4, fontWeight: 600 }}>{time}</div>}
    </div>
  );
};

const Dm: React.FC<SceneProps> = (props) => {
  const { src, frame, fps, theme, mk, cue, k, d } = useMk(props);
  const tAt = cue(k("title", "chauthi"), 0, 4);
  const askAt = cue(k("ask", "price"), tAt + 10, 60);
  const lateAt = cue(k("late", "agle"), askAt + 6, askAt + 40);
  const goneAt = cue(k("gone", "khareed"), lateAt + 10, lateAt + 50);
  const fixAt = cue(mk.fixCue ?? "fix", goneAt + 12, 9999);
  const clockK = interpolate(frame, [lateAt, lateAt + 30], [0, 1], { ...clamp, easing: ease });
  return (
    <Shell src={src} mk={mk} titleAt={tAt} punches={[askAt, lateAt, goneAt]} fixAt={fixAt < 9999 ? fixAt : undefined} person={<Person src={src(mk.person)} happy={src(mk.happy)} swapAt={fixAt < 9999 ? fixAt : undefined} left={440} bottom={1250} w={640} h={420} />}>
      <Phone h={720} top={430} red={frame >= goneAt ? 1 : 0}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "8px 26px 16px", borderBottom: "2px solid #E6EBF1" }}>
          <svg width={26} height={36} viewBox="0 0 26 36"><path d="M20 4 L6 18 L20 32" stroke={NAVY} strokeWidth={5} fill="none" strokeLinecap="round" /></svg>
          <Avatar size={64} text="PK" color="#E06A9B" />
          <div>
            <div style={{ fontWeight: 800, fontSize: 26 }}>{d.customer ?? "priya.k"}</div>
            <div style={{ fontSize: 20, color: GREY }}>Customer</div>
          </div>
        </div>
        <div style={{ paddingTop: 20 }}>
          <Bubble text={d.q ?? "Hi! Ye cake ka price kya hai? Aaj chahiye"} time="10:02 AM" at={askAt} />
          {frame >= askAt + 14 && <div style={{ padding: "0 30px", fontSize: 19, color: GREY, fontWeight: 600 }}>Seen</div>}
          <Bubble me text={d.a ?? "Hi! ₹899 hai"} time={d.aTime ?? "Agle din, 6:40 PM"} at={lateAt + 30} />
          <Bubble text={d.bye ?? "Thanks, kal hi kahin aur se le liya"} time="6:41 PM" at={goneAt} />
        </div>
      </Phone>
      {frame >= lateAt && frame < goneAt + 6 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1010, display: "flex", justifyContent: "center", zIndex: 6 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "12px 28px", borderRadius: 999, backgroundColor: NAVY, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 36, color: "#FFFFFF", transform: `scale(${pop(frame, lateAt, fps, 9)})` }}>
            <svg width={50} height={50} viewBox="0 0 50 50"><circle cx={25} cy={25} r={21} stroke="#FFFFFF" strokeWidth={5} fill="none" /><line x1={25} y1={25} x2={25 + 13 * Math.sin(clockK * Math.PI * 6)} y2={25 - 13 * Math.cos(clockK * Math.PI * 6)} stroke={TEAL} strokeWidth={5} strokeLinecap="round" /><line x1={25} y1={25} x2={25 + 9 * Math.sin(clockK * Math.PI)} y2={25 - 9 * Math.cos(clockK * Math.PI)} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" /></svg>
            {Math.round(clockK * 32)} GHANTE BAAD
          </div>
        </div>
      )}
      <Stamp text={d.stamp ?? "CUSTOMER GAYA"} at={goneAt + 10} top={1130} until={fixAt < 9999 ? fixAt : undefined} />
    </Shell>
  );
};

// ───────────── #5 BOOST WITHOUT STRATEGY ─────────────
const Boost: React.FC<SceneProps> = (props) => {
  const { src, frame, fps, theme, mk, cue, k, d } = useMk(props);
  const tAt = cue(k("title", "paanchvi"), 0, 4);
  const boostAt = cue(k("boost", "boost"), tAt + 6, 50);
  const audAt = cue(k("aud", "audience"), boostAt + 6, boostAt + 30);
  const goalAt = cue(k("goal", "goal"), audAt + 4, audAt + 20);
  const moneyAt = cue(k("money", "paisa"), goalAt + 6, goalAt + 30);
  const fixAt = cue(mk.fixCue ?? "pehle", moneyAt + 10, moneyAt + 50);
  const g2 = cue(k("goal2", "chuno"), fixAt, fixAt + 10);
  const a2 = cue(k("aud2", "local"), g2 + 4, g2 + 24);
  const ad2 = cue(k("ad2", "ad"), a2 + 4, a2 + 24);
  const spent = Math.round(interpolate(frame, [moneyAt, moneyAt + 36], [0, 3500], { ...clamp, easing: ease }) / 10) * 10;
  const rows: { label: string; bad: string; good: string; badAt: number; goodAt: number }[] = d.rows ?? [
    { label: "GOAL", bad: "Zyada likes", good: "Messages / orders", badAt: goalAt, goodAt: g2 },
    { label: "AUDIENCE", bad: "Poora India", good: "5 km, apna area", badAt: audAt, goodAt: a2 },
    { label: "AD", bad: "Koi bhi purani post", good: "Offer wala ad", badAt: boostAt + 10, goodAt: ad2 },
  ];
  return (
    <Shell src={src} mk={mk} titleAt={tAt} punches={[boostAt, audAt, goalAt, moneyAt, g2, a2, ad2]} fixAt={fixAt}>
      <div style={{ position: "absolute", left: 46, width: 660, top: 450, borderRadius: 36, backgroundColor: "#FFFFFF", boxShadow: "0 30px 60px #0B162226", padding: "28px 28px", transform: `translateY(${(1 - pop(frame, boostAt, fps, 14)) * 160}px)`, opacity: frame >= boostAt ? 1 : 0.3 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 42, color: NAVY }}>Boost post</div>
          <div style={{ padding: "10px 26px", borderRadius: 14, backgroundColor: BLUE, color: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, transform: `scale(${frame >= boostAt && frame < boostAt + 8 ? 0.9 : 1})` }}>BOOST</div>
        </div>
        {rows.map((r, i) => {
          const good = frame >= r.goodAt;
          const bad = frame >= r.badAt;
          const f = good ? interpolate(frame - r.goodAt, [0, 8], [0, 1], clamp) : 0;
          return (
            <div key={i} style={{ marginTop: 20, display: "flex", alignItems: "center", gap: 18, padding: "18px 22px", borderRadius: 20, backgroundColor: good ? "#E5F8F3" : bad ? "#FDECEC" : "#F1F4F8", border: `3px solid ${good ? TEAL : bad ? RED : "transparent"}`, transform: `rotateX(${(f < 0.5 ? f : 1 - f) * 120}deg)` }}>
              <div style={{ width: 130, fontFamily: theme.headlineFont, fontWeight: 800, fontSize: 20, letterSpacing: 2, color: GREY }}>{r.label}</div>
              <div style={{ flex: 1, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32, lineHeight: 1.05, color: NAVY }}>{good && f >= 0.5 ? r.good : r.bad}</div>
              {good && f >= 0.5 ? <Tick size={46} /> : bad ? <XMark size={42} /> : null}
            </div>
          );
        })}
        <div style={{ marginTop: 26, display: "flex", gap: 18 }}>
          {[["KHARCH", `₹${spent.toLocaleString("en-IN")}`, RED], ["CUSTOMERS", "0", NAVY]].map(([l, v, c], i) => (
            <div key={i} style={{ flex: 1, padding: "16px 20px", borderRadius: 20, backgroundColor: "#F6F8FB", opacity: frame >= moneyAt ? 1 : 0.35 }}>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 800, fontSize: 22, letterSpacing: 3, color: GREY }}>{l}</div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 64, lineHeight: 1, color: c }}>{v}</div>
            </div>
          ))}
        </div>
      </div>
      {frame >= moneyAt + 20 && frame < fixAt && <Stamp text={d.stamp ?? "PAISA GAYA"} at={moneyAt + 20} top={1120} rot={-5} />}
      {/* real banknotes fly out of the card and away */}
      {mk.note && Array.from({ length: 12 }, (_, i) => {
        const a = moneyAt + i * 3;
        const f = frame - a;
        if (f < 0 || f > 70) return null;
        const vx = (random(`nx${i}`) - 0.3) * 22;
        const vy = -18 - random(`ny${i}`) * 14;
        const x = 300 + random(`n0${i}`) * 300 + vx * f;
        const y = 1000 + vy * f + 0.35 * f * f;
        return <Img key={i} src={src(mk.note)!} style={{ position: "absolute", left: x, top: y, width: 230, zIndex: 7, borderRadius: 6, boxShadow: "0 10px 20px #0B162240", transform: `rotate(${(random(`nr${i}`) - 0.5) * 80 + f * (i % 2 ? 6 : -6)}deg) rotateY(${f * 9}deg)`, opacity: interpolate(f, [55, 70], [1, 0], clamp) }} />;
      })}
    </Shell>
  );
};

// ───────────── FINALE ─────────────
const Finale: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, mk, cue, k, src, d } = useMk(props);
  const numAt = cue(k("num", "number"), 10, 60);
  const dmAt = cue(k("dm", "dm"), numAt + 10, numAt + 70);
  const tagAt = cue(k("tag", "tag"), dmAt + 10, dmAt + 50);
  const logo = src(d.logo ?? "assets/aem-logo.png");
  const typed = d.typed ?? "Meri 3 galtiyan... ab fix karunga";
  const tn = Math.max(0, Math.floor((frame - numAt) * 1.4));
  return (
    <Shell mk={{ ...mk, n: undefined }} titleAt={0} done punches={[numAt, dmAt, tagAt]} person={<Person src={src(mk.person)} left={10} bottom={1240} w={620} h={400} at={dmAt + 10} />} header={
      <>
        <Slam text={mk.title ?? "Aap *kitni galtiyan* kar rahe ho?"} at={4} size={90} top={90} />
        <Slam text={mk.sub ?? "Comment mein *number* likho"} at={14} size={50} top={300} weight={700} font={theme.bodyFont} stagger={2} color={GREY} />
      </>
    }>
      {/* comment box */}
      <div style={{ position: "absolute", left: 80, right: 80, top: 400, padding: "22px 26px", borderRadius: 28, backgroundColor: "#FFFFFF", boxShadow: "0 20px 40px #0B16221F", display: "flex", alignItems: "center", gap: 18, transform: `scale(${pop(frame, 20, fps, 12)})` }}>
        <Avatar size={70} text="YOU" color={NAVY} />
        <div style={{ flex: 1, fontFamily: theme.bodyFont, fontWeight: 600, fontSize: 32, color: frame >= numAt ? NAVY : "#9AA8B6" }}>
          {frame >= numAt ? typed.slice(0, tn) : "Comment likho..."}{frame >= numAt && tn < typed.length && <span style={{ color: BLUE }}>|</span>}
        </div>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: tn >= typed.length ? BLUE : "#B7C4D3" }}>Post</div>
      </div>
      {/* DM card */}
      {frame >= dmAt - 20 && (
        <div style={{ position: "absolute", left: 80, right: 80, top: 560, padding: "34px 36px", borderRadius: 36, background: `linear-gradient(150deg, ${NAVY}, #13263A)`, boxShadow: "0 30px 60px #0B162255", transform: `translateY(${(1 - pop(frame, dmAt - 20, fps, 13)) * 200}px)` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
            {logo && <Img src={logo} style={{ width: 120, height: 120, borderRadius: 60, backgroundColor: "#FFFFFF", objectFit: "contain" }} />}
            <div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, letterSpacing: 3, color: TEAL }}>{d.dmKicker ?? "APNE PAGE KA"}</div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 64, lineHeight: 1, color: "#FFFFFF" }}>{d.dmTitle ?? "AUDIT CHAHIYE?"}</div>
            </div>
          </div>
          <div style={{ marginTop: 28, display: "flex", alignItems: "center", justifyContent: "center", gap: 16, height: 104, borderRadius: 26, backgroundColor: frame >= dmAt ? TEAL : "#FFFFFF22", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 44, color: frame >= dmAt ? NAVY : "#FFFFFF", transform: `scale(${frame >= dmAt ? pop(frame, dmAt, fps, 8) : 1})` }}>
            {/* paper plane */}
            <svg width={48} height={48} viewBox="0 0 48 48"><path d="M4 22 L44 4 L30 44 L22 28 Z" fill={frame >= dmAt ? NAVY : "#FFFFFF"} /><path d="M22 28 L44 4" stroke={frame >= dmAt ? TEAL : NAVY} strokeWidth={3} /></svg>
            DM KARO: ADS EASY MEDIA
          </div>
        </div>
      )}
      {/* tag a friend */}
      {frame >= tagAt - 6 && (
        <div style={{ position: "absolute", left: 540, right: 50, top: 930, zIndex: 5, padding: "22px 26px", borderRadius: 30, backgroundColor: "#FFFFFF", border: `5px solid ${BLUE}`, boxShadow: "0 20px 40px #1A88D933", transform: `scale(${pop(frame, tagAt - 6, fps, 11)})` }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 26, lineHeight: 1.1, letterSpacing: 1, color: GREY }}>{d.tagKicker ?? "JISKA PAGE CUSTOMER NAHI LA RAHA"}</div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 10, marginTop: 8 }}>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 48, color: BLUE }}>{(d.handle ?? "@dost_ka_naam").slice(0, Math.max(1, Math.floor((frame - tagAt) * 1.2)))}</div>
            <div style={{ padding: "10px 24px", borderRadius: 999, backgroundColor: RED, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32, color: "#FFFFFF" }}>TAG KARO</div>
          </div>
        </div>
      )}
      {/* save / share / follow row */}
      <div style={{ position: "absolute", left: 80, right: 80, top: 1250, display: "flex", gap: 16 }}>
        {["SAVE", "SHARE", "FOLLOW"].map((t, i) => (
          <div key={i} style={{ flex: 1, height: 84, borderRadius: 22, backgroundColor: i === 2 ? BLUE : "#FFFFFF", border: `4px solid ${BLUE}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 34, color: i === 2 ? "#FFFFFF" : BLUE, opacity: frame >= 30 + i * 5 ? 1 : 0, transform: `translateY(${(1 - pop(frame, 30 + i * 5, fps, 12)) * 60}px)` }}>{t}</div>
        ))}
      </div>
    </Shell>
  );
};

export const MistakesScene: React.FC<SceneProps> = (props) => {
  const mode = ((props.scene as any).mk as MkStep)?.mode ?? "hook";
  const M = { hook: Hook, calendar: Calendar, grid: Grid, bio: Bio, dm: Dm, boost: Boost, finale: Finale }[mode];
  return <M {...props} />;
};
