// "ch" scenes (group chat, Day 26; different from the older "chat" two-person chat.tsx): the story is a phone GROUP CHAT. NOT a card, dashboard or cover: messages from the "Brand Kahani" channel
// pop in at the bottom and push older ones up (text bubbles, photo messages with captions, date chips, a comparison
// card, a live counter). The marketing lesson arrives as a yellow PINNED message under the header; the countdown is a
// 7-segment chapter bar (7 = TRICK). Tag asks type an @mention in the message box, show suggestions, and send it as
// the viewer's own green bubble. Teaser: a "typing..." bubble with AAGE. Exit: the chat scrolls away. No emojis, no SFX.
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
const RED = "#D7141A";
const BLUE = "#1E7BE6";
const NAVY = "#10233F";
const YEL = "#FFD23F";
const INK = "#16202B";
const GREEN = "#1FA855";
const MINE = "#D9FDD3";
const AEM = "#1E7BE6";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const CH = 1540;
const HEAD = 150;
const BAR = 46;
const BODY_T = HEAD + BAR;
const INPUT_T = 1436;

const useCh = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const ot = props.scene.ch as OtStep;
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


type Msg = { at: number; side?: "in" | "me" | "sys"; node: React.ReactNode; wide?: boolean };

const Bubble: React.FC<{ m: Msg; time: string }> = ({ m, time }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = pop(frame, m.at, fps, 10);
  if (m.side === "sys") {
    return <div style={{ alignSelf: "center", transform: `scale(${k})` }}>{m.node}</div>;
  }
  const me = m.side === "me";
  return (
    <div style={{ alignSelf: me ? "flex-end" : "flex-start", maxWidth: m.wide ? 900 : 840, transformOrigin: me ? "100% 100%" : "0% 100%", transform: `scale(${k})`, opacity: Math.min(1, k * 1.5) }}>
      <div style={{ position: "relative", padding: "14px 20px 12px", borderRadius: me ? "26px 6px 26px 26px" : "6px 26px 26px 26px", backgroundColor: me ? MINE : "#FFFFFF", boxShadow: "0 3px 6px #0002" }}>
        {m.node}
        <div style={{ textAlign: "right", marginTop: 4, fontFamily: "Arial, sans-serif", fontSize: 20, color: "#7A8691" }}>
          {time}{me && <svg width={30} height={16} viewBox="0 0 30 16" style={{ marginLeft: 6 }}><path d="M2 8 L7 13 L16 3 M12 12 L14 13 L26 3" fill="none" stroke="#34B7F1" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>}
        </div>
      </div>
    </div>
  );
};

const Txt: React.FC<{ text: string; size?: number; color?: string; em?: string; upper?: boolean }> = ({ text, size = 50, color = INK, em = RED, upper }) => {
  const theme = useTheme();
  return <div style={{ fontFamily: upper ? theme.headlineFont : theme.bodyFont, fontWeight: upper ? 900 : 800, fontSize: size, lineHeight: 1.12, color, textTransform: upper ? "uppercase" : undefined }}><EmphasisText text={text} emphasisColor={em} /></div>;
};

const PhotoMsg: React.FC<{ src?: string; label?: string; at: number }> = ({ src, label, at }) => (
  <div style={{ width: 800 }}>
    <div style={{ position: "relative", width: 800, height: 520, borderRadius: 18, overflow: "hidden" }}>{src && <FullImg src={src} from={at} />}</div>
    {label && <div style={{ marginTop: 10, fontFamily: HAND, fontWeight: 700, fontSize: 40, color: INK }}>{label}</div>}
  </div>
);

const SysChip: React.FC<{ text: string; bg?: string; fg?: string; size?: number }> = ({ text, bg = "#FFF3C4", fg = INK, size = 30 }) => {
  const theme = useTheme();
  return <div style={{ padding: "8px 22px", borderRadius: 14, backgroundColor: bg, boxShadow: "0 2px 4px #0002", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, color: fg, textTransform: "uppercase", letterSpacing: 1 }}><EmphasisText text={text} emphasisColor={RED} /></div>;
};

type ChatProps = { ot: OtStep; msgs: Msg[]; noteAt?: number; finale?: boolean; logoSrc?: string; typing?: { text: string; at: number; sendAt: number; sugg?: string[] } };

const Chat: React.FC<ChatProps> = ({ ot, msgs, noteAt, finale, logoSrc, typing }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: dur, fps } = useVideoConfig();
  const theme = useTheme();
  const n = ot.n ?? 1;
  const total = ot.total ?? 7;
  const cur = finale ? total : n;
  const nextAt = dur - 50;
  const inK = interpolate(frame, [0, 12], [0, 1], { ...clamp, easing: ease });
  const outK = interpolate(frame, [dur - 10, dur], [0, 1], { ...clamp, easing: (t) => t * t });
  const shown = msgs.filter((m) => frame >= m.at);
  const all: Msg[] = [...shown];
  if (ot.next && frame >= nextAt) {
    const dots = frame < nextAt + 18;
    all.push({ at: nextAt, side: "in" as const, node: dots ? (
      <div style={{ display: "flex", gap: 10, padding: "8px 6px" }}>{[0, 1, 2].map((i) => <div key={i} style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: "#8896A2", transform: `translateY(${Math.sin((frame + i * 5) / 3) * 5}px)` }} />)}</div>
    ) : <Txt text={`Aage: ${ot.next}`} size={44} color="#5B6875" em={RED} upper /> });
  }
  const pinOn = noteAt !== undefined && frame >= noteAt && !!ot.note;
  const pinK = pinOn ? pop(frame, noteAt!, fps, 10) : 0;
  const t = typing;
  const typed = t && frame >= t.at ? t.text.slice(0, Math.max(0, Math.min(t.text.length, Math.floor((frame - t.at) / 3)))) : "";
  const sent = t && frame >= t.sendAt;
  if (t && sent) all.push({ at: t.sendAt, side: "me", node: <Txt text={t.text} size={48} color={AEM} /> });
  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0F14", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: CH, overflow: "hidden", backgroundColor: "#EFE7DD" }}>
        {/* wallpaper */}
        <svg width={1080} height={CH} style={{ position: "absolute", inset: 0, opacity: 0.35 }}>
          {Array.from({ length: 90 }, (_, i) => <circle key={i} cx={(i * 137) % 1080} cy={(i * 263) % CH} r={6 + (i % 4) * 3} fill="none" stroke="#C9BBA8" strokeWidth="3" />)}
        </svg>
        {/* body */}
        <div style={{ position: "absolute", left: 28, right: 28, top: BODY_T + (pinOn ? 96 : 0), bottom: CH - INPUT_T + 14, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, display: "flex", flexDirection: "column", gap: 18, transform: `translateY(${(1 - inK) * 120 - outK * 1300}px)`, opacity: inK }}>
            {all.map((m, i) => <Bubble key={i} m={m} time={`9:${String(10 + n * 4 + Math.floor(i / 2)).padStart(2, "0")}`} />)}
          </div>
        </div>
        {/* pinned lesson */}
        {pinOn && (
          <div style={{ position: "absolute", left: 0, right: 0, top: BODY_T, height: 92, backgroundColor: "#FFFFFF", borderBottom: `4px solid ${YEL}`, display: "flex", alignItems: "center", gap: 16, padding: "0 24px", transform: `translateY(${(1 - pinK) * -100}px)`, boxShadow: "0 4px 10px #0003" }}>
            <svg width={34} height={34} viewBox="0 0 24 24"><path d="M14 3 L21 10 L18 11 L13 16 L13 21 L11 21 L8 16 L3 21 L3 19 L8 14 L3 11 L3 9 L8 9 L13 4 Z" fill={RED} /></svg>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 22, color: "#FFFFFF", backgroundColor: RED, padding: "4px 10px", borderRadius: 6, whiteSpace: "nowrap" }}>SABAK {n}</div>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: INK, textTransform: "uppercase", whiteSpace: "nowrap" }}><EmphasisText text={ot.note ?? ""} emphasisColor={RED} /></div>
          </div>
        )}
        {/* header */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: HEAD, backgroundColor: NAVY, display: "flex", alignItems: "center", gap: 20, padding: "30px 28px 0" }}>
          <svg width={30} height={40} viewBox="0 0 30 40"><path d="M22 4 L6 20 L22 36" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <div style={{ width: 86, height: 86, borderRadius: 43, backgroundColor: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", border: `4px solid ${RED}` }}>{logoSrc && <Img src={logoSrc} style={{ maxWidth: 70, maxHeight: 50, objectFit: "contain" }} />}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: "#FFFFFF", lineHeight: 1.05 }}>Brand Kahani · Day 26</div>
            <div style={{ fontFamily: theme.bodyFont, fontWeight: 700, fontSize: 26, color: frame >= nextAt && ot.next ? "#7CF0A8" : "#B8C6D6" }}>{frame >= nextAt && ot.next ? "typing..." : finale ? "Founder trick unlocked" : `Kahani ${n} of ${total} · Ads Easy Media`}</div>
          </div>
          <svg width={14} height={46} viewBox="0 0 14 46">{[7, 23, 39].map((y) => <circle key={y} cx={7} cy={y} r={5} fill="#FFFFFF" />)}</svg>
        </div>
        {/* chapter bar countdown */}
        <div style={{ position: "absolute", left: 0, right: 0, top: HEAD, height: BAR, backgroundColor: "#0C1B31", display: "flex", alignItems: "center", gap: 8, padding: "0 24px" }}>
          {Array.from({ length: total }, (_, i) => {
            const isCur = i + 1 === cur;
            const past = i + 1 < cur;
            const fill = past ? 1 : isCur ? interpolate(frame, [6, dur - 12], [0.08, 1], clamp) : 0;
            const last = i === total - 1;
            return (
              <div key={i} style={{ flex: last ? 1.6 : 1, height: 26, borderRadius: 13, backgroundColor: "#FFFFFF22", overflow: "hidden", position: "relative" }}>
                <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${fill * 100}%`, backgroundColor: last ? GREEN : isCur ? YEL : RED }} />
                <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 18, color: fill > 0.5 ? INK : "#FFFFFFAA" }}>{last ? "TRICK" : i + 1}</div>
              </div>
            );
          })}
        </div>
        {/* input bar */}
        <div style={{ position: "absolute", left: 20, right: 20, top: INPUT_T, height: 90, display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ flex: 1, height: 82, borderRadius: 41, backgroundColor: "#FFFFFF", display: "flex", alignItems: "center", padding: "0 30px", boxShadow: "0 2px 6px #0002", fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 38, color: typed && !sent ? AEM : "#9AA5AF" }}>
            {typed && !sent ? <>{typed}<span style={{ opacity: Math.floor(frame / 8) % 2 ? 0 : 1, color: INK }}>|</span></> : "Message"}
          </div>
          <div style={{ width: 82, height: 82, borderRadius: 41, backgroundColor: typed && !sent ? RED : GREEN, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${t && frame >= t.sendAt - 6 && frame < t.sendAt + 4 ? 1.15 : 1})` }}>
            <svg width={40} height={40} viewBox="0 0 24 24"><path d="M3 20 L21 12 L3 4 L5 11 L14 12 L5 13 Z" fill="#FFFFFF" /></svg>
          </div>
        </div>
        {/* mention suggestions */}
        {t && t.sugg && frame >= t.at + 3 && !sent && (
          <div style={{ position: "absolute", left: 40, width: 620, top: INPUT_T - 30 - t.sugg.length * 78, borderRadius: 18, backgroundColor: "#FFFFFF", boxShadow: "0 6px 18px #0004", overflow: "hidden", transform: `scale(${pop(frame, t.at + 3, fps, 9)})`, transformOrigin: "0% 100%" }}>
            {t.sugg.map((sg, i) => (
              <div key={i} style={{ height: 78, display: "flex", alignItems: "center", gap: 16, padding: "0 20px", borderBottom: "2px solid #EEF1F4", backgroundColor: i === 0 ? "#EAF4FF" : "#FFFFFF" }}>
                <div style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: [AEM, RED, GREEN, "#8E44AD"][i % 4], color: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 24, display: "flex", alignItems: "center", justifyContent: "center" }}>{sg.replace("@", "").slice(0, 1).toUpperCase()}</div>
                <div style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 34, color: INK }}>{sg}</div>
              </div>
            ))}
          </div>
        )}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: CH, height: 6, backgroundColor: RED }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: CH + 6, height: 4, backgroundColor: AEM }} />
    </AbsoluteFill>
  );
};

const photoMsgs = (photos: { asset: string; label?: string }[], ats: number[], src: (a?: string | null) => string | undefined): Msg[] =>
  photos.map((p, i) => ({ at: ats[i], side: "in", wide: true, node: <PhotoMsg src={src(p.asset)} label={p.label} at={ats[i]} /> }));

const Hook: React.FC<SceneProps> = (props) => {
  const { ot, src, cue, logo } = useCh(props);
  const yaadAt = cue("ye", 14, 50);
  const chips = ot.chips ?? [];
  const cAts = seq(chips, cue, yaadAt + 6, 30);
  const promAt = cue(ot.endCue ?? "trick", (cAts[cAts.length - 1] ?? yaadAt) + 6, yaadAt + 40);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, promAt + 6, 50);
  const msgs: Msg[] = [
    { at: 4, side: "in" as const, node: <Txt text={ot.line ?? ""} size={120} color={RED} upper /> },
    { at: yaadAt, side: "in" as const, node: <Txt text="Ye line *yaad hai?*" size={56} /> },
    ...chips.map((c, i): Msg => ({ at: cAts[i], side: "in" as const, node: <Txt text={c.text} size={64} upper em={RED} /> })),
    { at: promAt, side: "sys" as const, node: <SysChip text="Founder? *Trick end mein*" size={34} /> },
    ...photoMsgs(photos, pAts, src),
  ];
  return <Chat ot={ot} msgs={msgs} logoSrc={src(logo?.asset)} />;
};

const PhotosMode: React.FC<SceneProps> = (props) => {
  const { ot, src, cue } = useCh(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 2, 60);
  const tAt = cue(ot.cue, 8, 20);
  const chips = ot.chips ?? [];
  const ats = seq(chips, cue, 4, 30);
  const noteAt = cue(ot.noteCue, Math.max(tAt, ats[ats.length - 1] ?? 0) + 10, 9999);
  const msgs: Msg[] = [
    ...chips.slice(0, 1).map((c, i): Msg => ({ at: ats[i], side: "sys" as const, node: <SysChip text={c.text} size={34} /> })),
    ...photoMsgs(photos, pAts, src),
    { at: tAt, side: "in" as const, node: <Txt text={ot.title ?? ""} size={60} upper /> },
    ...chips.slice(1).map((c, i): Msg => ({ at: ats[i + 1], side: "in" as const, node: <Txt text={c.text} size={52} /> })),
  ].sort((a, b) => a.at - b.at);
  return <Chat ot={ot} msgs={msgs} noteAt={noteAt < 9999 ? noteAt : undefined} logoSrc={src(props.scene.logo?.asset)} />;
};

const Duel: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, ot, src, cue } = useCh(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 2, 60);
  const cards = ot.cards ?? [];
  const ats = seq(cards, cue, 30, 50);
  const noteAt = cue(ot.noteCue, (ats[ats.length - 1] ?? 30) + 10, 9999);
  const card = (
    <div style={{ width: 840 }}>
      <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: RED, letterSpacing: 2, marginBottom: 12 }}><EmphasisText text={(ot.title ?? "Comparison").toUpperCase()} emphasisColor={INK} /></div>
      <div style={{ display: "flex", gap: 20 }}>
        {cards.map((c, i) => {
          const on = frame >= ats[i];
          const stampAt = ats[i] + 16;
          return (
            <div key={i} style={{ position: "relative", flex: 1, height: 250, borderRadius: 18, backgroundColor: c.good ? "#E9F9EE" : "#F1F1F1", border: `4px solid ${c.good ? GREEN : "#C9C9C9"}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: on ? 1 : 0.15, transform: `scale(${on ? pop(frame, ats[i], fps, 10) : 0.92})` }}>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 22, letterSpacing: 2, color: "#6B7785" }}>{c.label}</div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 80, lineHeight: 1, color: c.good ? GREEN : "#9AA0A6" }}>{c.big}</div>
              <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 38, color: INK }}>{c.note}</div>
              {c.stamp && frame >= stampAt && <div style={{ position: "absolute", top: -22, right: -10, padding: "2px 14px", border: `5px solid ${c.good ? GREEN : RED}`, backgroundColor: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: c.good ? GREEN : RED, transform: `rotate(${c.good ? 8 : -8}deg) scale(${interpolate(frame - stampAt, [0, 6], [2.2, 1], clamp)})` }}>{c.stamp}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
  const msgs: Msg[] = [...photoMsgs(photos, pAts, src), { at: Math.max(12, (ats[0] ?? 30) - 14), side: "in" as const, wide: true, node: card }];
  return <Chat ot={ot} msgs={msgs} noteAt={noteAt < 9999 ? noteAt : undefined} logoSrc={src(props.scene.logo?.asset)} />;
};

const Meter: React.FC<SceneProps> = (props) => {
  const { frame, theme, ot, src, cue } = useCh(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 2, 60);
  const m = ot.meter ?? { value: 1, label: "" };
  const from = m.from ?? 0;
  const tAt = cue(ot.cue, 6, 16);
  const mAt = cue(m.cue, tAt + 10, 50);
  const k = interpolate(frame, [mAt, mAt + 45], [0, 1], { ...clamp, easing: ease });
  const v = Math.round(from + (m.value - from) * k);
  const noteAt = cue(ot.noteCue, mAt + 50, 9999);
  const counter = (
    <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
      <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 150, lineHeight: 0.95, color: k >= 1 ? RED : INK, fontVariantNumeric: "tabular-nums" }}>{v}{m.unit ?? ""}</div>
      <div style={{ maxWidth: 400 }}>
        <div style={{ display: "inline-block", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 22, letterSpacing: 2, color: "#FFFFFF", backgroundColor: NAVY, padding: "2px 10px", borderRadius: 6 }}>{m.sub ?? "COUNTER"}</div>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 38, lineHeight: 1.04, color: INK, textTransform: "uppercase", marginTop: 8, opacity: k >= 1 ? 1 : 0.15 }}><EmphasisText text={m.label} emphasisColor={RED} /></div>
      </div>
    </div>
  );
  const msgs: Msg[] = [
    { at: tAt, side: "in" as const, node: <Txt text={ot.title ?? ""} size={60} upper /> },
    ...photoMsgs(photos, pAts.map((a, i) => (i === 0 ? Math.max(a, tAt + 8) : a)), src),
    { at: mAt, side: "in" as const, node: counter },
  ].sort((a, b) => a.at - b.at);
  return <Chat ot={ot} msgs={msgs} noteAt={noteAt < 9999 ? noteAt : undefined} logoSrc={src(props.scene.logo?.asset)} />;
};

const TagAsk: React.FC<SceneProps> = (props) => {
  const { ot, src, cue, dur } = useCh(props);
  const chips = ot.chips ?? [];
  const cAts = seq(chips, cue, 40, 40);
  const tAt = cue(ot.endCue ?? "tag", (cAts[cAts.length - 1] ?? 40) + 10, dur - 60);
  const photos = ot.photos ?? [];
  const msgs: Msg[] = [
    ...photoMsgs(photos.map((p) => ({ asset: p.asset })), [2], src),
    { at: 10, side: "in" as const, node: <Txt text={ot.question ?? ""} size={58} upper /> },
    ...chips.map((c, i): Msg => ({ at: cAts[i], side: "in" as const, node: <Txt text={c.text} size={52} /> })),
  ];
  const handle = ot.line ?? "@dost_ka_naam";
  return <Chat ot={ot} msgs={msgs} logoSrc={src(props.scene.logo?.asset)} typing={{ text: handle, at: Math.max(cAts[cAts.length - 1] ?? 40, tAt - handle.length * 3 - 4), sendAt: Math.min(dur - 56, tAt + 14), sugg: ["@school_ka_dost", "@college_wala_bhai", "@papa"] }} />;
};

const Heart: React.FC<SceneProps> = (props) => {
  const { ot, src, cue, dur } = useCh(props);
  const photos = ot.photos ?? [];
  const pAts = seq(photos, cue, 2, 60);
  const qAt = cue(ot.quoteCue, 10, 40);
  const stampAt = cue(ot.stampCue, qAt + 10, dur - 80);
  const noteAt = cue(ot.noteCue, stampAt + 10, 9999);
  const msgs: Msg[] = [
    ...photoMsgs(photos, pAts, src),
    ...(ot.quote ? [{ at: qAt, side: "in" as const, node: <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 76, lineHeight: 1, color: INK }}><EmphasisText text={ot.quote} emphasisColor={RED} /></div> }] : []),
    ...(ot.stamp ? [{ at: stampAt, side: "sys" as const, node: <SysChip text={ot.stamp} bg={NAVY} fg={YEL} size={40} /> }] : []),
  ].sort((a, b) => a.at - b.at);
  return (
    <>
      <Chat ot={ot} msgs={msgs} noteAt={noteAt < 9999 ? noteAt : undefined} logoSrc={src(props.scene.logo?.asset)} />
      <Confetti at={stampAt} />
    </>
  );
};

const Lesson: React.FC<SceneProps> = (props) => {
  const { theme, ot, src, cue, dur } = useCh(props);
  const pts = ot.points ?? [];
  const ats = seq(pts, cue, 24, 34);
  const assetAt = cue(ot.assetCue, (ats[ats.length - 1] ?? 30) + 8, dur - 50);
  const photos = ot.photos ?? [];
  const msgs: Msg[] = [
    ...photoMsgs(photos.map((p) => ({ asset: p.asset })), [2], src),
    { at: 6, side: "in" as const, node: <Txt text="Founder *trick*" size={96} upper color={INK} /> },
    ...pts.map((p, i): Msg => ({ at: ats[i], side: "in" as const, node: <div style={{ display: "flex", alignItems: "center", gap: 18 }}><div style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: RED, color: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 36, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{i + 1}</div><Txt text={p.text} size={52} upper /></div> })),
    { at: assetAt, side: "sys" as const, node: <div style={{ padding: "14px 30px", borderRadius: 18, background: `linear-gradient(90deg, ${YEL}, #FFB000)`, textAlign: "center", boxShadow: "0 4px 10px #0003" }}><div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 24, letterSpacing: 2, color: RED }}>BRAND ASSET: {ot.assetType?.toUpperCase()}</div><div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 50, color: INK, textTransform: "uppercase" }}>{ot.assetName}</div></div> },
  ];
  return <Chat ot={ot} finale msgs={msgs} logoSrc={src(props.scene.logo?.asset)} />;
};

export const GroupChatScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.ch?.mode ?? "hook";
  const M = { hook: Hook, photos: PhotosMode, duel: Duel, meter: Meter, poll: TagAsk, tag: TagAsk, heart: Heart, lesson: Lesson }[mode];
  return <M {...props} />;
};
