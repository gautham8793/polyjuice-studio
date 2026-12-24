// "ec" scenes: an EYE TEST ROOM. Top: a tray of 7 trial lenses = countdown (lens 7 = TRICK). Below it a backlit
// Snellen chart: every headline is a chart line that comes into focus (blur -> sharp, letter-spacing tightens),
// with line numbers and 6/60-style fractions and a red pointer stick on the newest line. The photo is the view
// "through the lens": it focuses in each time it changes, with a dioptre readout. Bottom: an Rx prescription pad;
// each marketing lesson is written on it ("Rx SABAK n"). Entry: whole screen focuses in. Exit: eyelids blink shut.
// Teaser: "AGLI LINE" tag on the chart. No emojis / SFX.
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";
import { AbsoluteFill, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { FullImg } from "../../components/FullImg";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { OtStep, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const HAND = loadCaveat("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;
const NAVY = "#0D1650";
const TEAL = "#14B8C4";
const RED = "#E0312B";
const INK = "#16203A";
const YEL = "#FFE27A";
const GREEN = "#1FA855";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const CH = 1540;
// chart lightbox
const CX = 70;
const CW = 940;
const CT = 150;
const CB = 610;
// photo ("through the lens")
const PX = 70;
const PW = 940;
const PT = 640;
const PB = 1220;
// Rx pad
const RT = 1246;
const RB = 1514;

const useEc = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const ot = props.scene.ec as OtStep;
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const words = props.words as Word[] | undefined;
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  return { frame, fps, dur: durationInFrames, theme, ot, src, cue };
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
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 18, height: 10, backgroundColor: [YEL, TEAL, "#FFFFFF", NAVY][i % 4], transform: `rotate(${f * 14 + i * 33}deg)`, opacity: interpolate(f, [30, 45], [1, 0], clamp) }} />;
      })}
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
        return <span key={i} style={{ display: "inline-block", color: "#FFFFFF", textShadow: `0 6px 0 ${TEAL}`, transform: `scale(${2.4 - 1.4 * k}) rotate(${(1 - k) * (i % 2 ? 8 : -8)}deg)` }}>{w}</span>;
      })}
    </div>
  );
};

// one Snellen-chart line that focuses in
export type ChartLine = { text: string; at: number; size: number; color?: string };
const FRACS = ["6/60", "6/36", "6/24", "6/18", "6/12"];
const Chart: React.FC<{ lines: ChartLine[]; children?: React.ReactNode; next?: string; nextAt?: number }> = ({ lines, children, next, nextAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  const shown = lines.filter((l) => frame >= l.at).length;
  const cur = shown - 1;
  return (
    <>
      <div style={{ position: "absolute", left: CX, top: CT, width: CW, height: CB - CT, borderRadius: 18, backgroundColor: "#FCFDFE", border: "10px solid #DDE3EA", boxShadow: `0 0 60px #FFFFFFAA, 0 14px 30px #0B163044` }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 34, background: "linear-gradient(#EEF2F6, transparent)" }} />
      </div>
      <div style={{ position: "absolute", left: CX + 96, width: CW - 200, top: CT + 34, display: "flex", flexDirection: "column", gap: 22 }}>
        {lines.map((l, i) => {
          const on = frame >= l.at;
          const k = on ? interpolate(frame - l.at, [0, 16], [0, 1], { ...clamp, easing: ease }) : 0;
          return (
            <div key={i} style={{ position: "relative", display: "flex", justifyContent: "center", textAlign: "center", visibility: on ? "visible" : "hidden" }}>
              <div style={{ position: "absolute", left: -70, top: l.size * 0.28, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 26, color: "#9AA6B6" }}>{i + 1}</div>
              <div style={{ position: "absolute", right: -92, top: l.size * 0.3, fontFamily: theme.headlineFont, fontWeight: 700, fontSize: 22, color: "#9AA6B6" }}>{FRACS[i] ?? "6/9"}</div>
              {i === cur && <div style={{ position: "absolute", left: -106 + interpolate(frame - l.at, [0, 10], [-60, 0], clamp), top: l.size * 0.42, width: 92, height: 12, borderRadius: 6, background: `linear-gradient(90deg, #8A5A2B, ${RED} 70%)`, transform: "rotate(-8deg)", boxShadow: "0 4px 8px #0004" }} />}
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: l.size, lineHeight: 1.08, color: l.color ?? INK, textTransform: "uppercase", letterSpacing: `${0.02 + (1 - k) * 0.3}em`, filter: `blur(${(1 - k) * 14}px)`, opacity: 0.3 + 0.7 * k }}>
                <EmphasisText text={l.text} emphasisColor={RED} />
              </div>
            </div>
          );
        })}
      </div>
      {children}
      {next && nextAt !== undefined && frame >= nextAt && (
        <div style={{ position: "absolute", left: PX + 34, top: PT + 30, zIndex: 5, padding: "10px 22px", borderRadius: 10, backgroundColor: NAVY, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: "#FFFFFF", textTransform: "uppercase", whiteSpace: "nowrap", transform: `scale(${pop(frame, nextAt, fps, 9)}) rotate(-2deg)`, transformOrigin: "left", boxShadow: "0 8px 16px #0005" }}>
          AGLI LINE: <EmphasisText text={next} emphasisColor={TEAL} />
        </div>
      )}
    </>
  );
};

// the photo, seen "through the lens": focuses in on every change
const Lens: React.FC<{ photos: { asset: string; label?: string }[]; ats: number[]; src: (a?: string | null) => string | undefined; over?: React.ReactNode }> = ({ photos, ats, src, over }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  const idx = Math.max(0, ats.filter((a) => frame >= a).length - 1);
  const a = idx ? ats[idx] : 0;
  const k = interpolate(frame - a, [0, 18], [0, 1], { ...clamp, easing: ease });
  const p = photos[idx];
  const d = (-2.5 * (1 - k)).toFixed(2);
  return (
    <div style={{ position: "absolute", left: PX, top: PT, width: PW, height: PB - PT, borderRadius: 28, backgroundColor: NAVY, padding: 14, boxShadow: "0 16px 30px #0B163055" }}>
      <div style={{ position: "relative", width: PW - 28, height: PB - PT - 28 - 62, borderRadius: 18, overflow: "hidden", backgroundColor: "#0A0F2A" }}>
        {p && <div style={{ position: "absolute", inset: 0, filter: `blur(${(1 - k) * 18}px)`, transform: `scale(${1 + (1 - k) * 0.05})` }}><FullImg src={src(p.asset)!} from={a} /></div>}
        {/* focus ring corners */}
        {[0, 1, 2, 3].map((c) => <div key={c} style={{ position: "absolute", [c % 2 ? "right" : "left"]: 18, [c < 2 ? "top" : "bottom"]: 18, width: 54, height: 54, borderColor: k < 1 ? "#FFFFFFAA" : TEAL, borderStyle: "solid", borderWidth: 0, [c < 2 ? "borderTopWidth" : "borderBottomWidth"]: 6, [c % 2 ? "borderRightWidth" : "borderLeftWidth"]: 6 } as React.CSSProperties} />)}
        <div style={{ position: "absolute", right: 26, top: 24, padding: "4px 14px", borderRadius: 8, backgroundColor: "#000000AA", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 26, color: k < 1 ? YEL : TEAL }}>{k < 1 ? `${d} D` : "0.00 D  CLEAR"}</div>
        {over}
      </div>
      <div style={{ height: 62, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 800, fontSize: 32, color: "#FFFFFF", whiteSpace: "nowrap", overflow: "hidden" }}>{p?.label ?? ""}</div>
    </div>
  );
};

// Rx prescription pad: lesson written in doctor's hand
const RxPad: React.FC<{ n: number; text?: string; at?: number; children?: React.ReactNode }> = ({ n, text, at, children }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  const on = text && at !== undefined && frame >= at;
  const k = on ? interpolate(frame - at!, [0, 22], [0, 1], clamp) : 0;
  return (
    <div style={{ position: "absolute", left: CX + 20, top: RT, width: CW - 40, height: RB - RT, backgroundColor: "#FFFFFF", borderRadius: 8, boxShadow: "0 12px 24px #0B163044", overflow: "hidden", transform: "rotate(-0.6deg)" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 16, backgroundColor: TEAL }} />
      {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 210, right: 30, top: 96 + i * 70, height: 2, backgroundColor: "#D7E1EA" }} />)}
      <div style={{ position: "absolute", left: 34, top: 34, fontFamily: "Georgia, serif", fontStyle: "italic", fontWeight: 700, fontSize: 112, color: NAVY, lineHeight: 1 }}>R<span style={{ fontSize: 70 }}>x</span></div>
      <div style={{ position: "absolute", left: 40, top: 160, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 28, letterSpacing: 2, color: on ? RED : "#B8C4D0" }}>SABAK {n}</div>
      {!on && !children && <div style={{ position: "absolute", left: 220, top: 50, fontFamily: HAND, fontWeight: 700, fontSize: 44, color: "#B8C4D0" }}>Nuskha likha ja raha hai...</div>}
      {on && (
        <div style={{ position: "absolute", left: 214, width: CW - 300, top: 34, fontFamily: HAND, fontWeight: 700, fontSize: 76, lineHeight: 1.0, color: NAVY, clipPath: `inset(-20% ${(1 - k) * 100}% -20% 0)` }}>
          <EmphasisText text={text!} emphasisColor={RED} />
        </div>
      )}
      {on && k >= 1 && <div style={{ position: "absolute", right: 30, bottom: 20, padding: "2px 14px", border: `4px solid ${GREEN}`, borderRadius: 8, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 24, color: GREEN, transform: `rotate(-6deg) scale(${interpolate(frame - at! - 22, [0, 6], [2, 1], clamp)})` }}>CLEAR</div>}
      {children}
    </div>
  );
};

type RoomProps = { ot: OtStep; children?: React.ReactNode; noteAt?: number; finale?: boolean; punches?: number[]; rx?: React.ReactNode };

const Room: React.FC<RoomProps> = ({ ot, children, noteAt, finale, punches = [], rx }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: dur } = useVideoConfig();
  const theme = useTheme();
  const n = ot.n ?? 1;
  const total = ot.total ?? 7;
  const cur = finale ? total : n;
  const punch = Math.max(0, ...punches.map((p) => (frame >= p && frame < p + 10 ? 1 - (frame - p) / 10 : 0)));
  const focusIn = interpolate(frame, [0, 14], [1, 0], { ...clamp, easing: ease });
  const lid = interpolate(frame, [dur - 12, dur - 2], [0, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ backgroundColor: "#0B1230", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: CH, overflow: "hidden", background: "linear-gradient(180deg, #E4EEF3, #C9DAE3)" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(#FFFFFF66 2px, transparent 2px), linear-gradient(90deg, #FFFFFF66 2px, transparent 2px)", backgroundSize: "90px 90px" }} />
        <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + punch * 0.012 + focusIn * 0.04})`, filter: `blur(${focusIn * 16}px)` }}>
          {/* trial-lens tray = countdown */}
          <div style={{ position: "absolute", left: 70, top: 26, width: 940, height: 104, borderRadius: 52, backgroundColor: NAVY, boxShadow: "0 8px 18px #0B163055" }} />
          {Array.from({ length: total }, (_, i) => {
            const x = 150 + i * (780 / (total - 1));
            const isCur = i + 1 === cur;
            const lit = i + 1 <= cur;
            const last = i === total - 1;
            const s = isCur ? 1 + 0.08 * Math.sin(frame / 4) : 1;
            const col = isCur ? (finale ? "#7DFFB0" : TEAL) : lit ? "#BFEFF3" : "#2A356E";
            return (
              <div key={i} style={{ position: "absolute", left: x - 38, top: 40, width: 76, height: 76, borderRadius: 38, border: `6px solid ${lit ? "#E8EEF5" : "#4A558C"}`, background: lit ? `radial-gradient(circle at 35% 30%, #FFFFFF, ${col} 60%)` : col, boxShadow: isCur ? `0 0 26px ${col}` : undefined, transform: `scale(${s})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: last ? 15 : 30, color: lit ? NAVY : "#8D97C6" }}>{last ? "TRICK" : i + 1}</div>
            );
          })}
          {children}
          {rx ?? <RxPad n={n} text={ot.note} at={noteAt} />}
        </div>
        {/* blink */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: (CH / 2) * lid, backgroundColor: "#0B1230", borderBottomLeftRadius: "50% 40px", borderBottomRightRadius: "50% 40px" }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: (CH / 2) * lid, backgroundColor: "#0B1230", borderTopLeftRadius: "50% 40px", borderTopRightRadius: "50% 40px" }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: CH, height: 6, backgroundColor: TEAL }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: CH + 6, height: 4, backgroundColor: RED }} />
    </AbsoluteFill>
  );
};

const noteOf = (at: number) => (at < 9999 ? at : undefined);

const Hook: React.FC<SceneProps> = (props) => {
  const { ot, src, cue, dur } = useEc(props);
  const yaadAt = cue("ye", 14, 40);
  const promAt = cue(ot.endCue ?? "trick", yaadAt + 6, yaadAt + 40);
  const chips = ot.chips ?? [];
  const cAts = seq(chips, cue, promAt + 6, 30);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 50);
  const lines: ChartLine[] = [{ text: ot.line ?? "", at: 4, size: 120, color: NAVY }, { text: "Ye naam *yaad hai?*", at: yaadAt, size: 64 }, { text: "Founder? *Trick end mein*", at: promAt, size: 48 }, ...chips.map((c, i) => ({ text: c.text, at: cAts[i], size: 40 }))];
  return (
    <Room ot={ot} punches={[yaadAt, promAt, ...cAts, ...pAts.slice(1)]}>
      <Chart lines={lines} next={ot.next} nextAt={dur - 50} />
      <Lens photos={photos} ats={pAts} src={src} />
    </Room>
  );
};

const PhotosMode: React.FC<SceneProps> = (props) => {
  const { ot, src, cue, dur } = useEc(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const tAt = cue(ot.cue, 4, 16);
  const chips = ot.chips ?? [];
  const ats = seq(chips, cue, 6, 30);
  const noteAt = cue(ot.noteCue, Math.max(tAt, ats[ats.length - 1] ?? 0) + 10, 9999);
  const lines: ChartLine[] = [{ text: ot.title ?? "", at: tAt, size: 78, color: NAVY }, ...chips.map((c, i) => ({ text: c.text, at: ats[i], size: [52, 44, 40][i] ?? 40 }))];
  return (
    <Room ot={ot} punches={[tAt, ...ats, ...pAts.slice(1), noteAt]} noteAt={noteOf(noteAt)}>
      <Chart lines={lines} next={ot.next} nextAt={dur - 50} />
      <Lens photos={photos} ats={pAts} src={src} />
    </Room>
  );
};

const Duel: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ot, src, cue, dur } = useEc(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const cards = ot.cards ?? [];
  const ats = seq(cards, cue, 30, 50);
  const noteAt = cue(ot.noteCue, (ats[ats.length - 1] ?? 30) + 10, 9999);
  return (
    <Room ot={ot} punches={[...ats, ...ats.map((a) => a + 16), noteAt]} noteAt={noteOf(noteAt)}>
      <Chart lines={[]} next={ot.next} nextAt={dur - 50}>
        <div style={{ position: "absolute", left: CX + 40, width: CW - 80, top: CT + 50, display: "flex", gap: 34 }}>
          {cards.map((c, i) => {
            const on = frame >= ats[i];
            const stampAt = ats[i] + 16;
            const blur = c.good ? interpolate(frame - ats[i], [0, 16], [14, 0], clamp) : 7;
            return (
              <div key={i} style={{ position: "relative", flex: 1, height: 330, borderRadius: 18, border: `6px solid ${c.good ? TEAL : "#C5CDD8"}`, backgroundColor: c.good ? "#E6FAFB" : "#F1F3F6", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: on ? 1 : 0.15, transform: `scale(${on ? pop(frame, ats[i], fps, 10) : 0.9})` }}>
                <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 24, letterSpacing: 2, color: c.good ? NAVY : "#7A8494" }}>{c.label}</div>
                <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 70, lineHeight: 1.05, color: c.good ? NAVY : "#6D7787", textAlign: "center", filter: `blur(${on ? blur : 0}px)` }}>{c.big}</div>
                <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 40, color: INK }}>{c.note}</div>
                {c.stamp && frame >= stampAt && <div style={{ position: "absolute", top: -26, right: -12, padding: "2px 16px", border: `5px solid ${c.good ? GREEN : RED}`, backgroundColor: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: c.good ? GREEN : RED, transform: `rotate(${c.good ? 8 : -8}deg) scale(${interpolate(frame - stampAt, [0, 6], [2.2, 1], clamp)})` }}>{c.stamp}</div>}
              </div>
            );
          })}
        </div>
      </Chart>
      <Lens photos={photos} ats={pAts} src={src} />
    </Room>
  );
};

const Meter: React.FC<SceneProps> = (props) => {
  const { frame, theme, ot, src, cue, dur } = useEc(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const m = ot.meter ?? { value: 1, label: "" };
  const from = m.from ?? 0;
  const tAt = cue(ot.cue, 4, 16);
  const mAt = cue(m.cue, tAt + 10, 50);
  const k = interpolate(frame, [mAt, mAt + 45], [0, 1], { ...clamp, easing: ease });
  const v = Math.round(from + (m.value - from) * k);
  const noteAt = cue(ot.noteCue, mAt + 50, 9999);
  return (
    <Room ot={ot} punches={[tAt, mAt, mAt + 45, noteAt]} noteAt={noteOf(noteAt)}>
      <Chart lines={[{ text: ot.title ?? "", at: tAt, size: 72, color: NAVY }]} next={ot.next} nextAt={dur - 50}>
        {frame >= mAt && <div style={{ position: "absolute", left: CX + 60, width: CW - 120, top: CT + 170, display: "flex", alignItems: "center", justifyContent: "center", gap: 24 }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 160, color: RED, lineHeight: 0.95 }}>{v}{m.unit ?? ""}</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 38, color: INK, textTransform: "uppercase", maxWidth: 420, opacity: k >= 1 ? 1 : 0.2 }}><EmphasisText text={m.label} emphasisColor={RED} /></div>
        </div>}
      </Chart>
      <Lens photos={photos} ats={pAts} src={src} />
    </Room>
  );
};

const TagAsk: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ot, src, cue, dur } = useEc(props);
  const chips = ot.chips ?? [];
  const cAts = seq(chips, cue, 30, 40);
  const tAt = cue(ot.endCue ?? "tag", (cAts[cAts.length - 1] ?? 30) + 10, dur - 50);
  const handle = ot.line ?? "@dost_ka_naam";
  const hAt = Math.max(40, tAt - 30);
  const photos = ot.photos ?? [];
  const lines: ChartLine[] = [{ text: ot.question ?? "", at: 6, size: 70, color: NAVY }, ...chips.map((c, i) => ({ text: c.text, at: cAts[i], size: 46 })), { text: handle, at: hAt, size: 74, color: TEAL }];
  return (
    <Room ot={ot} punches={[...cAts, hAt, tAt]}>
      <Chart lines={lines} next={ot.next} nextAt={dur - 50}>
        {frame >= tAt && <div style={{ position: "absolute", left: 540 - 130, top: CB - 82, padding: "12px 30px", borderRadius: 999, backgroundColor: RED, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 36, color: "#FFFFFF", boxShadow: `0 0 24px ${RED}88`, transform: `scale(${pop(frame, tAt, fps, 9)}) rotate(-3deg)` }}>TAG KARO</div>}
      </Chart>
      <Lens photos={photos} ats={[0]} src={src} />
    </Room>
  );
};

const Heart: React.FC<SceneProps> = (props) => {
  const { frame, theme, ot, src, cue, dur } = useEc(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 0, 60);
  const qAt = cue(ot.quoteCue, 10, 40);
  const stampAt = cue(ot.stampCue, qAt + 10, dur - 80);
  const noteAt = cue(ot.noteCue, stampAt + 10, 9999);
  return (
    <Room ot={ot} punches={[qAt, stampAt, ...pAts.slice(1), noteAt]} noteAt={noteOf(noteAt)}>
      <Chart lines={[{ text: ot.quote ?? "", at: qAt, size: 80, color: NAVY }]} next={ot.next} nextAt={dur - 50}>
        {ot.stamp && frame >= stampAt && <div style={{ position: "absolute", left: 0, right: 0, top: CB - 200, display: "flex", justifyContent: "center" }}><div style={{ padding: "8px 30px", borderRadius: 14, border: `7px solid ${RED}`, backgroundColor: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 70, color: RED, transform: `rotate(-4deg) scale(${interpolate(frame - stampAt, [0, 6], [2.2, 1], clamp)})` }}>{ot.stamp}</div></div>}
      </Chart>
      <Lens photos={photos} ats={pAts} src={src} />
      <Confetti at={stampAt} />
    </Room>
  );
};

const Lesson: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ot, src, cue, dur } = useEc(props);
  const pts = ot.points ?? [];
  const ats = seq(pts, cue, 24, 30);
  const assetAt = cue(ot.assetCue, (ats[ats.length - 1] ?? 30) + 8, dur - 50);
  const photos = ot.photos ?? [];
  const lines: ChartLine[] = pts.map((p, i) => ({ text: p.text, at: ats[i], size: [70, 62, 56][i] ?? 56, color: i ? INK : NAVY }));
  const rx = (
    <RxPad n={ot.n ?? 7} at={undefined}>
      {frame >= assetAt ? (
        <div style={{ position: "absolute", left: 214, right: 30, top: 40, transform: `scale(${pop(frame, assetAt, fps, 9)})`, transformOrigin: "left" }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 28, letterSpacing: 2, color: RED }}>BRAND ASSET: {ot.assetType?.toUpperCase()}</div>
          <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 84, lineHeight: 1.0, color: NAVY }}>{ot.assetName}</div>
        </div>
      ) : <div style={{ position: "absolute", left: 220, top: 50, fontFamily: HAND, fontWeight: 700, fontSize: 44, color: "#B8C4D0" }}>Founder ka nuskha...</div>}
    </RxPad>
  );
  return (
    <Room ot={ot} finale punches={[...ats, assetAt]} rx={rx}>
      <Chart lines={lines} />
      <Lens photos={photos.map((p) => ({ asset: p.asset, label: p.label ?? "Founder trick" }))} ats={[0]} src={src} over={<div style={{ position: "absolute", inset: 0, backgroundColor: "#00000077", display: "flex", alignItems: "center", justifyContent: "center" }}><WordSlam text="Founder trick" from={4} size={130} /></div>} />
    </Room>
  );
};

export const EyeChartScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.ec?.mode ?? "hook";
  const M = { hook: Hook, photos: PhotosMode, duel: Duel, meter: Meter, poll: TagAsk, tag: TagAsk, heart: Heart, lesson: Lesson }[mode];
  return <M {...props} />;
};
