// "mg" scenes: every scene is the COVER of a glossy magazine issue. NOT the card layout and not the dashboard:
// the photo is full-bleed behind everything (whole photo, blurred fill), a huge "BRAND KAHANI" masthead sits on top,
// the story is told in cover lines over a dark bottom gradient, the marketing lesson is a round red seal sticker that
// slaps onto the cover, and the countdown is a column of index tabs on the left edge (tab 7 = TRICK).
// Entry: the cover page swings in. Exit: the page turns away. Teaser: a red "AGLE PANNE PAR" banner.
// All brand-story words (masthead, strip, KAHANI, SABAK, TRICK tab, teaser, hook kickers, TAG KARO) can be swapped via ot.cover.
// Tag asks get a "READERS' CORNER" comment strip with a typed @mention. No emojis, no SFX.
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { FullImg } from "../../components/FullImg";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { OtStep, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const HAND = loadCaveat("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;
const BLUE = "#E21F26";
const NAVY = "#111111";
const YEL = "#FFD23F";
const INK = "#111";
const RED = "#E21F26";
const GREEN = "#22B35E";
const AEM = "#1E7BE6";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const CH = 1540;
const LX = 96;
const LW = 900;
const BT = 1150;

const useMg = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const ot = props.scene.mg as OtStep;
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const words = props.words as Word[] | undefined;
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  return { frame, fps, dur: durationInFrames, theme, ot, src, cue, logo: props.scene.logo };
};

const seq = (items: { cue?: string }[] | undefined, cue: (c: string | undefined, a: number, f: number) => number, first = 6, gap = 30) => {
  const ats: number[] = [];
  (items ?? []).forEach((it, i) => ats.push(Math.max(i ? ats[i - 1] + 4 : first, cue(it.cue, i ? ats[i - 1] : 0, i ? ats[i - 1] + gap : first + 4))));
  return ats;
};

const Confetti: React.FC<{ at: number; n?: number }> = ({ at, n = 50 }) => {
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < 0 || f > 45) return null;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 9 }}>
      {Array.from({ length: n }, (_, i) => {
        const a = random(`ca${i}${at}`) * Math.PI * 2;
        const v = 14 + random(`cv${i}${at}`) * 22;
        const x = 540 + Math.cos(a) * v * f;
        const y = 760 + Math.sin(a) * v * f + 0.9 * f * f;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 18, height: 10, backgroundColor: [YEL, BLUE, "#FFFFFF", GREEN][i % 4], transform: `rotate(${f * 14 + i * 33}deg)`, opacity: interpolate(f, [30, 45], [1, 0], clamp) }} />;
      })}
    </div>
  );
};

const Tag: React.FC<{ text: string; at: number; x: number; y: number; size?: number; tilt?: number; bg?: string; fg?: string }> = ({ text, at, x, y, size = 52, tilt = 0, bg = YEL, fg = INK }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, padding: "10px 26px", borderRadius: 8, backgroundColor: bg, border: `4px solid ${NAVY}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, color: fg, textTransform: "uppercase", whiteSpace: "nowrap", boxShadow: `5px 5px 0 ${NAVY}`, transform: `rotate(${tilt}deg) scale(${pop(frame, at, fps, 10)})`, transformOrigin: "left" }}>
      <EmphasisText text={text} emphasisColor={bg === BLUE || bg === NAVY ? YEL : BLUE} />
    </div>
  );
};

const WordSlam: React.FC<{ text: string; from: number; size: number }> = ({ text, from, size }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 24px", padding: "0 30px", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1, textTransform: "uppercase" }}>
      {text.split(" ").map((w, i) => {
        const a = from + i * 7;
        if (frame < a) return <span key={i} style={{ opacity: 0 }}>{w}</span>;
        const k = interpolate(frame, [a, a + 6], [0, 1], { ...clamp, easing: ease });
        return <span key={i} style={{ display: "inline-block", color: YEL, textShadow: `0 6px 0 ${NAVY}`, transform: `scale(${2.4 - 1.4 * k}) rotate(${(1 - k) * (i % 2 ? 8 : -8)}deg)` }}>{w}</span>;
      })}
    </div>
  );
};



// full-bleed photo, new photo wipes in from the right like a turning glossy page
const Photos: React.FC<{ photos: { asset: string }[]; ats: number[]; src: (a?: string | null) => string | undefined }> = ({ photos, ats, src }) => {
  const frame = useCurrentFrame();
  if (!photos.length) return null;
  const idx = Math.max(0, ats.filter((a) => frame >= a).length - 1);
  const a = ats[idx] ?? 0;
  const k = idx > 0 ? interpolate(frame - a, [0, 14], [0, 1], { ...clamp, easing: ease }) : 1;
  return (
    <>
      {idx > 0 && k < 1 && <div style={{ position: "absolute", inset: 0 }}><FullImg src={src(photos[idx - 1].asset)!} from={ats[idx - 1] ?? 0} /></div>}
      <div key={idx} style={{ position: "absolute", inset: 0, clipPath: `inset(0 0 0 ${(1 - k) * 100}%)` }}>
        <FullImg src={src(photos[idx].asset)!} from={a} />
      </div>
      {idx > 0 && k < 1 && <div style={{ position: "absolute", top: 0, bottom: 0, left: `${(1 - k) * 100}%`, width: 60, background: "linear-gradient(90deg, #FFFFFF66, transparent)" }} />}
    </>
  );
};

const CoverLine: React.FC<{ text: string; at: number; top?: number; size?: number; align?: "left" | "center" }> = ({ text, at, top = BT, size = 76, align = "left" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  let open = false;
  const words = text.split(" ").map((raw) => {
    const st = raw.startsWith("*");
    const en = raw.replace(/[?!.,:]+$/, "").endsWith("*");
    const em = open || st;
    if (st) open = true;
    if (en) open = false;
    return { w: raw.replace(/\*/g, ""), em };
  });
  return (
    <div style={{ position: "absolute", left: LX, width: LW, top, textAlign: align, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, lineHeight: 1.0, textTransform: "uppercase", letterSpacing: -1 }}>
      {words.map(({ w, em }, i) => {
        const q = frame >= at + i * 3 ? pop(frame, at + i * 3, fps, 12) : 0;
        return <span key={i} style={{ display: "inline-block", marginRight: 18, color: em ? YEL : "#FFFFFF", textShadow: "0 4px 0 #000, 0 0 20px #000A", opacity: Math.min(1, q * 2), transform: `translateX(${(1 - q) * -40}px)` }}>{w}</span>;
      })}
    </div>
  );
};

const Kicker: React.FC<{ text: string; at: number; top: number; bg?: string; size?: number; left?: number }> = ({ text, at, top, bg = RED, size = 36, left = LX }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (frame < at) return null;
  return (
    <div style={{ position: "absolute", left, top, padding: "6px 18px", backgroundColor: bg, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, color: bg === YEL || bg === "#FFFFFF" ? INK : "#FFFFFF", textTransform: "uppercase", whiteSpace: "nowrap", transform: `scaleX(${pop(frame, at, fps, 10)})`, transformOrigin: "left" }}>
      <EmphasisText text={text} emphasisColor={bg === YEL || bg === "#FFFFFF" ? RED : YEL} />
    </div>
  );
};

const Seal: React.FC<{ text?: string; at?: number; n: number; label?: string }> = ({ text, at, n, label = "SABAK" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (!text || at === undefined || frame < at) return null;
  const k = pop(frame, at, fps, 9);
  const D = 330;
  return (
    <div style={{ position: "absolute", left: 1080 - D - 34, top: 262, width: D, height: D, transform: `rotate(${10 - (1 - k) * 30}deg) scale(${0.4 + 0.6 * k + (1 - Math.min(1, (frame - at) / 8)) * 0.4})` }}>
      <svg width={D} height={D} viewBox="0 0 100 100" style={{ position: "absolute", inset: 0 }}>
        <path d={Array.from({ length: 48 }, (_, i) => { const r = i % 2 ? 46 : 50; const a = (i / 48) * Math.PI * 2; return `${i ? "L" : "M"}${50 + Math.cos(a) * r} ${50 + Math.sin(a) * r}`; }).join(" ") + "Z"} fill={RED} stroke="#FFFFFF" strokeWidth="1.2" />
        <circle cx="50" cy="50" r="39" fill="none" stroke="#FFFFFF" strokeWidth="0.8" strokeDasharray="2 2" />
      </svg>
      <div style={{ position: "absolute", inset: 42, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 22, color: YEL, letterSpacing: 2 }}>{label} {n}</div>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 34, lineHeight: 1.02, color: "#FFFFFF", textTransform: "uppercase" }}><EmphasisText text={text} emphasisColor={YEL} /></div>
      </div>
    </div>
  );
};

type CoverProps = { ot: OtStep; photo: React.ReactNode; children?: React.ReactNode; label?: string; noteAt?: number; finale?: boolean; logoSrc?: string; punches?: number[] };

const Cover: React.FC<CoverProps> = ({ ot, photo, children, label, noteAt, finale, logoSrc, punches = [] }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: dur, fps } = useVideoConfig();
  const theme = useTheme();
  const n = ot.n ?? 1;
  const total = ot.total ?? 7;
  const punch = Math.max(0, ...punches.map((p) => (frame >= p && frame < p + 10 ? 1 - (frame - p) / 10 : 0)));
  const inK = interpolate(frame, [0, 14], [0, 1], { ...clamp, easing: ease });
  const outK = interpolate(frame, [dur - 12, dur], [0, 1], { ...clamp, easing: (t) => t * t });
  const rot = (1 - inK) * 75 - outK * 100;
  const nextAt = dur - 50;
  const cur = finale ? total : n;
  const C = ot.cover ?? {};
  return (
    <AbsoluteFill style={{ backgroundColor: "#0A0A0A", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: CH, perspective: 2400 }}>
        <div style={{ position: "absolute", inset: 0, transformOrigin: "0% 50%", transform: `rotateY(${rot}deg)`, overflow: "hidden", boxShadow: "0 0 40px #000" }}>
          <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + punch * 0.015})` }}>{photo}</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 330, background: "linear-gradient(180deg, #000000CC, transparent)" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: BT - 140, bottom: 0, background: "linear-gradient(180deg, transparent, #000000D0 30%, #000000EE)" }} />
          {/* top strip + masthead */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 46, backgroundColor: "#000", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 28px", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 22, color: "#FFFFFF", letterSpacing: 2 }}>
            <span>{C.strip ?? `ANK ${ot.issue ?? 26} · JANUARY 2027`}</span><span style={{ color: YEL }}>{C.stripRight ?? "30 DIN, 30 BRAND KAHANIYAN"}</span>
          </div>
          <div style={{ position: "absolute", left: 30, top: 50, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 132, lineHeight: 1, color: RED, letterSpacing: -4, textShadow: "0 5px 0 #FFFFFF, 0 10px 24px #000", transform: `translateY(${(1 - inK) * -40}px)` }}>{C.masthead ?? "BRAND KAHANI"}</div>
          {logoSrc && <div style={{ position: "absolute", right: 34, top: 196, width: 150, height: 58, borderRadius: 10, backgroundColor: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 6px 14px #0008" }}><Img src={logoSrc} style={{ maxWidth: 130, maxHeight: 44, objectFit: "contain" }} /></div>}
          <div style={{ position: "absolute", left: 36, top: 200, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: "#FFFFFF", letterSpacing: 3 }}>{finale ? (C.finale ?? "FOUNDER SPECIAL") : `${C.kicker ?? "KAHANI"} ${n} / ${total}`}</div>
          {/* index tabs (countdown) */}
          {Array.from({ length: total }, (_, i) => {
            const isCur = i + 1 === cur;
            const past = i + 1 < cur;
            const out = isCur ? interpolate(frame, [8, 22], [0, 1], { ...clamp, easing: ease }) : past ? 1 : 0;
            const bg = isCur ? (finale ? GREEN : YEL) : past ? RED : "#2A2A2A";
            return (
              <div key={i} style={{ position: "absolute", left: -40 + out * 28 + (isCur ? out * 22 : 0), top: 330 + i * 104, width: 96, height: 96, borderRadius: "0 14px 14px 0", backgroundColor: bg, border: "3px solid #000", display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 8 }}>
                <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: i === total - 1 ? 18 : 36, color: isCur ? INK : "#FFFFFF", transform: i === total - 1 ? "rotate(-90deg)" : undefined }}>{i === total - 1 ? (C.lastTab ?? "TRICK") : i + 1}</div>
              </div>
            );
          })}
          {label && <div style={{ position: "absolute", left: LX, top: BT - 64, padding: "4px 12px", backgroundColor: "#000000AA", borderLeft: `5px solid ${RED}`, fontFamily: HAND, fontWeight: 700, fontSize: 36, color: "#FFFFFF" }}>{label}</div>}
          {children}
          <Seal text={ot.note} at={noteAt} n={n} label={C.seal} />
          {ot.next && frame >= nextAt && (
            <div style={{ position: "absolute", left: 0, top: 262, padding: "10px 26px 10px 90px", backgroundColor: RED, boxShadow: "0 8px 18px #0009", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 34, color: "#FFFFFF", textTransform: "uppercase", whiteSpace: "nowrap", transform: `translateX(${(1 - pop(frame, nextAt, fps, 9)) * -700}px)` }}>
              {C.next ?? "AGLE PANNE PAR:"} <EmphasisText text={ot.next} emphasisColor={YEL} />
            </div>
          )}
          {/* page edge sheen while turning */}
          {(inK < 1 || outK > 0) && <div style={{ position: "absolute", inset: 0, background: `linear-gradient(90deg, #00000000, #000000${Math.round(Math.min(1, (1 - inK) + outK) * 160).toString(16).padStart(2, "0")})` }} />}
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: CH, height: 6, backgroundColor: RED }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: CH + 6, height: 4, backgroundColor: AEM }} />
    </AbsoluteFill>
  );
};

const curLabel = (photos: { label?: string }[], ats: number[], frame: number) => photos[Math.max(0, ats.filter((a) => frame >= a).length - 1)]?.label;

const Hook: React.FC<SceneProps> = (props) => {
  const { frame, ot, src, cue, logo } = useMg(props);
  const yaadAt = cue(ot.cue ?? "ye", 14, 50);
  const promAt = cue(ot.endCue ?? "trick", yaadAt + 6, yaadAt + 40);
  const chips = ot.chips ?? [];
  const cAts = seq(chips, cue, yaadAt + 6, 30);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, promAt + 6, 50);
  return (
    <Cover ot={ot} logoSrc={src(logo?.asset)} punches={[yaadAt, promAt, ...cAts, ...pAts]} label={frame >= pAts[0] ? curLabel(photos, pAts, frame) : undefined} photo={
      <>
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 50%, #B5121B, #2A0306)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <WordSlam text={ot.line ?? ""} from={16} size={190} />
        </div>
        {frame >= pAts[0] && <Photos photos={photos} ats={pAts} src={src} />}
      </>
    }>
      <Kicker text={ot.cover?.ask ?? "Ye line yaad hai?"} at={yaadAt} top={BT - 10} bg={YEL} size={52} />
      {chips.map((c, i) => <CoverLine key={i} text={c.text} at={cAts[i]} top={BT + 76} size={64} />)}
      <Kicker text={ot.cover?.promo ?? "Founder? *trick end mein*"} at={promAt} top={BT + 290} bg="#FFFFFF" size={42} />
    </Cover>
  );
};

const PhotosMode: React.FC<SceneProps> = (props) => {
  const { frame, ot, src, cue } = useMg(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(ot.cue, 4, 16);
  const chips = ot.chips ?? [];
  const ats = seq(chips, cue, tAt + 18, 30);
  const noteAt = cue(ot.noteCue, (ats[ats.length - 1] ?? tAt) + 10, 9999);
  return (
    <Cover ot={ot} logoSrc={src(props.scene.logo?.asset)} punches={[tAt, ...ats, ...pAts.slice(1), noteAt]} noteAt={noteAt < 9999 ? noteAt : undefined} label={curLabel(photos, pAts, frame)} photo={<Photos photos={photos} ats={pAts} src={src} />}>
      <CoverLine text={ot.title ?? ""} at={tAt} top={BT} size={84} />
      {chips.map((c, i) => <Kicker key={i} text={c.text} at={ats[i]} top={BT + 200 + i * 74} bg={i % 2 ? "#FFFFFF" : YEL} size={40} />)}
    </Cover>
  );
};

const Duel: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ot, src, cue } = useMg(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const cards = ot.cards ?? [];
  const ats = seq(cards, cue, 30, 50);
  const noteAt = cue(ot.noteCue, (ats[ats.length - 1] ?? 30) + 10, 9999);
  return (
    <Cover ot={ot} logoSrc={src(props.scene.logo?.asset)} punches={[...ats, ...ats.map((a) => a + 16), noteAt]} noteAt={noteAt < 9999 ? noteAt : undefined} label={curLabel(photos, pAts, frame)} photo={<Photos photos={photos} ats={pAts} src={src} />}>
      <Kicker text={ot.title ?? "Comparison *test*"} at={6} top={BT - 6} bg={RED} size={40} />
      <div style={{ position: "absolute", left: LX, width: LW, top: BT + 70, display: "flex", gap: 26 }}>
        {cards.map((c, i) => {
          const on = frame >= ats[i];
          const stampAt = ats[i] + 16;
          return (
            <div key={i} style={{ position: "relative", flex: 1, height: 270, backgroundColor: c.good ? "#FFFFFF" : "#1C1C1C", border: `5px solid ${c.good ? YEL : "#555"}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: on ? 1 : 0.15, transform: `scale(${on ? pop(frame, ats[i], fps, 10) : 0.9}) rotate(${i ? 1.5 : -1.5}deg)` }}>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 24, letterSpacing: 2, color: c.good ? RED : "#AAAAAA" }}>{c.label}</div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 92, lineHeight: 1, color: c.good ? INK : "#DDDDDD" }}>{c.big}</div>
              <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 40, color: c.good ? INK : "#FFFFFF" }}>{c.note}</div>
              {c.stamp && frame >= stampAt && <div style={{ position: "absolute", top: -26, right: -12, padding: "4px 16px", border: `5px solid ${c.good ? GREEN : RED}`, backgroundColor: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32, color: c.good ? GREEN : RED, transform: `rotate(${c.good ? 8 : -8}deg) scale(${interpolate(frame - stampAt, [0, 6], [2.2, 1], clamp)})` }}>{c.stamp}</div>}
            </div>
          );
        })}
      </div>
    </Cover>
  );
};

const Meter: React.FC<SceneProps> = (props) => {
  const { frame, theme, ot, src, cue } = useMg(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const m = ot.meter ?? { value: 1, label: "" };
  const from = m.from ?? 0;
  const tAt = cue(ot.cue, 4, 16);
  const mAt = cue(m.cue, tAt + 10, 50);
  const k = interpolate(frame, [mAt, mAt + 45], [0, 1], { ...clamp, easing: ease });
  const v = Math.round(from + (m.value - from) * k);
  const chips = ot.chips ?? [];
  const cAts = seq(chips, cue, mAt + 40, 30);
  const noteAt = cue(ot.noteCue, (cAts[cAts.length - 1] ?? mAt + 40) + 10, 9999);
  return (
    <Cover ot={ot} logoSrc={src(props.scene.logo?.asset)} punches={[tAt, mAt, mAt + 45, ...cAts, noteAt]} noteAt={noteAt < 9999 ? noteAt : undefined} label={curLabel(photos, pAts, frame)} photo={<Photos photos={photos} ats={pAts} src={src} />}>
      <CoverLine text={ot.title ?? ""} at={tAt} top={BT - 4} size={70} />
      {frame >= mAt && (
        <div style={{ position: "absolute", left: LX, top: BT + 86, display: "flex", alignItems: "center", gap: 26 }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 200, lineHeight: 0.9, color: k >= 1 ? YEL : "#FFFFFF", textShadow: "0 6px 0 #000", fontVariantNumeric: "tabular-nums" }}>{v}{m.unit ?? ""}</div>
          <div style={{ maxWidth: 380 }}>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 24, letterSpacing: 2, color: RED, backgroundColor: "#FFFFFF", padding: "2px 10px", display: "inline-block" }}>{m.sub ?? "ROAD TEST"}</div>
            {k >= 1 && <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, lineHeight: 1.02, color: "#FFFFFF", textTransform: "uppercase", marginTop: 8 }}><EmphasisText text={m.label} emphasisColor={YEL} /></div>}
          </div>
        </div>
      )}
      {chips.map((c, i) => <Kicker key={i} text={c.text} at={cAts[i]} top={BT + 300} bg={YEL} size={38} />)}
    </Cover>
  );
};

const TagAsk: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ot, src, cue, dur } = useMg(props);
  const chips = ot.chips ?? [];
  const cAts = seq(chips, cue, 30, 40);
  const tAt = cue(ot.endCue ?? "tag", (cAts[cAts.length - 1] ?? 30) + 10, dur - 50);
  const handle = ot.line ?? "@dost_ka_naam";
  const typed = handle.slice(0, Math.max(0, Math.min(handle.length, Math.floor((frame - 16) / 3))));
  const on = frame >= tAt;
  const photos = ot.photos ?? [];
  return (
    <Cover ot={ot} logoSrc={src(props.scene.logo?.asset)} punches={[...cAts, tAt]} photo={<Photos photos={photos} ats={[0]} src={src} />}>
      <Kicker text={ot.cover?.corner ?? "Readers' *corner*"} at={4} top={BT - 10} bg={RED} size={36} />
      <CoverLine text={ot.question ?? ""} at={6} top={BT + 50} size={70} />
      {chips.map((c, i) => <Kicker key={i} text={c.text} at={cAts[i]} top={BT + 200} bg={YEL} size={38} />)}
      <div style={{ position: "absolute", left: LX, width: LW, top: BT + 276, display: "flex", alignItems: "center", gap: 14, padding: "12px 14px 12px 24px", borderRadius: 999, backgroundColor: "#FFFFFF" }}>
        <div style={{ flex: 1, fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 38, color: AEM, whiteSpace: "nowrap", overflow: "hidden" }}>{typed}<span style={{ opacity: Math.floor(frame / 10) % 2 ? 0 : 1, color: INK }}>|</span></div>
        <div style={{ padding: "10px 30px", borderRadius: 999, backgroundColor: on ? RED : "#999", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32, color: "#FFFFFF", transform: `scale(${on ? pop(frame, tAt, fps, 9) : 1})`, boxShadow: on ? `0 0 24px ${RED}` : undefined }}>{ot.cover?.tagBtn ?? "TAG KARO"}</div>
      </div>
    </Cover>
  );
};

const Poll = TagAsk;

const Heart: React.FC<SceneProps> = (props) => {
  const { frame, theme, ot, src, cue, dur } = useMg(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const qAt = cue(ot.quoteCue, 10, 40);
  const stampAt = cue(ot.stampCue, qAt + 10, dur - 80);
  const noteAt = cue(ot.noteCue, stampAt + 10, 9999);
  return (
    <Cover ot={ot} logoSrc={src(props.scene.logo?.asset)} punches={[qAt, stampAt, ...pAts.slice(1), noteAt]} noteAt={noteAt < 9999 ? noteAt : undefined} label={curLabel(photos, pAts, frame)} photo={<Photos photos={photos} ats={pAts} src={src} />}>
      {ot.quote && frame >= qAt && <div style={{ position: "absolute", left: LX, width: LW, top: BT - 6, fontFamily: HAND, fontWeight: 700, fontSize: 96, lineHeight: 1, color: "#FFFFFF", textShadow: "0 4px 0 #000", clipPath: `inset(-20% ${(1 - interpolate(frame, [qAt, qAt + 26], [0, 1], clamp)) * 100}% -20% 0)` }}><EmphasisText text={ot.quote} emphasisColor={YEL} /></div>}
      {ot.stamp && frame >= stampAt && <div style={{ position: "absolute", left: LX, top: BT + 210, padding: "6px 24px", border: `6px solid ${YEL}`, backgroundColor: "#000000AA", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 52, color: YEL, transform: `rotate(-3deg) scale(${interpolate(frame - stampAt, [0, 6], [2.2, 1], clamp)})`, transformOrigin: "left" }}>{ot.stamp}</div>}
      <Confetti at={stampAt} />
    </Cover>
  );
};

const Lesson: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ot, src, cue, dur } = useMg(props);
  const pts = ot.points ?? [];
  const ats = seq(pts, cue, 24, 34);
  const assetAt = cue(ot.assetCue, (ats[ats.length - 1] ?? 30) + 8, dur - 50);
  const photos = ot.photos ?? [];
  return (
    <Cover ot={ot} finale logoSrc={src(props.scene.logo?.asset)} punches={[...ats, assetAt]} photo={
      <>
        <Photos photos={photos} ats={[0]} src={src} />
        <div style={{ position: "absolute", inset: 0, backgroundColor: "#00000088", display: "flex", alignItems: "center", justifyContent: "center", paddingBottom: 380 }}>
          <WordSlam text="Founder trick" from={4} size={140} />
        </div>
      </>
    }>
      <div style={{ position: "absolute", left: LX, width: LW, top: BT - 60, display: "flex", flexDirection: "column", gap: 14 }}>
        {pts.map((p, i) => frame >= ats[i] && (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, padding: "10px 20px", backgroundColor: "#FFFFFF", borderLeft: `12px solid ${RED}`, transform: `translateX(${(1 - pop(frame, ats[i], fps, 10)) * -900}px)` }}>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 48, color: RED }}>{i + 1}</div>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 44, lineHeight: 1.02, color: INK, textTransform: "uppercase" }}><EmphasisText text={p.text} emphasisColor={RED} /></div>
          </div>
        ))}
      </div>
      {frame >= assetAt && (
        <div style={{ position: "absolute", left: LX, width: LW, top: BT + 210, padding: "16px 24px", background: `linear-gradient(90deg, ${YEL}, #FFB000)`, textAlign: "center", transform: `scale(${pop(frame, assetAt, fps, 9)})`, boxShadow: "0 10px 24px #000A" }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 26, letterSpacing: 2, color: RED }}>BRAND ASSET: {ot.assetType?.toUpperCase()}</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 54, lineHeight: 1.02, color: INK, textTransform: "uppercase" }}>{ot.assetName}</div>
        </div>
      )}
    </Cover>
  );
};

export const MagazineScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.mg?.mode ?? "hook";
  const M = { hook: Hook, photos: PhotosMode, duel: Duel, meter: Meter, poll: Poll, tag: TagAsk, heart: Heart, lesson: Lesson }[mode];
  return <M {...props} />;
};
