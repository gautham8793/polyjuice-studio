// "chat" scenes: the brand story told as a messaging-app chat between Ads Easy Media and "you" (the founder).
// A third look for the brand-story series (after the dark "bs" kit and the light "kt" kinetic kit).
// Retention devices: a pinned "end mein" message that unlocks in the last story scene, a poll halfway
// (votes fill, answer revealed), photo messages that open full screen as cutaways, a voice-note bubble.
// Messages land on cue words of the narration; earlier scenes' last messages carry over so the chat
// reads as one conversation. Captions are hidden on these scenes: the bubbles carry the words.
// No emojis, no sound effects.
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { ChatMsg, ChatStep, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter } from "./aida";

const NAVY = "#0B1622";
const MINT = "#32CEAD";
const BLUE = "#1A88D9";
const WALL = "#F3EADF";
const ME = "#DDF7EC";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const TOP = 330; // below header + pinned bar
const BOTTOM = 1560; // above the input bar / captions zone
const BW = 820; // bubble max width

const lines = (t: string, per = 27) => Math.max(1, Math.ceil(t.length / per));
const height = (m: ChatMsg) => {
  switch (m.type) {
    case "photo": return 600;
    case "voice": return 150;
    case "big": return 110 + lines(m.text ?? "", 8) * (((m.text ?? "").length > 8 ? 96 : 130) + 4);
    case "poll": return 170 + (m.options?.length ?? 2) * 112;
    case "lesson": return 190 + (m.points?.length ?? 0) * 110 + (m.assetName ? 170 : 0);
    default: return 70 + lines(m.text ?? "", m.from === "me" ? 24 : 27) * 60 + (m.from === "me" ? 0 : 40);
  }
};

const Tick: React.FC = () => (
  <svg width="40" height="22" viewBox="0 0 40 22"><path d="M2 12 l6 6 L20 4 M16 16 l2 2 L32 4" fill="none" stroke={BLUE} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

const Lock: React.FC<{ open: number; size?: number; color?: string }> = ({ open, size = 34, color = NAVY }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <path d={`M12 18 V12 a8 8 0 0 1 16 0 V${18 - open * 8}`} fill="none" stroke={color} strokeWidth="4.5" strokeLinecap="round" transform={`translate(${open * 6} ${-open * 4})`} />
    <rect x="7" y="18" width="26" height="19" rx="4" fill={color} />
  </svg>
);

const Bubble: React.FC<{ m: ChatMsg; at: number; color: string; accent: string; src: (a?: string) => string | undefined; ans: number }> = ({ m, at, color, accent, src, ans }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  const me = m.from === "me";
  const q = spring({ frame: frame - at, fps, config: { damping: 12, mass: 0.5 } });
  const base: React.CSSProperties = { alignSelf: me ? "flex-end" : "flex-start", maxWidth: BW, backgroundColor: me ? ME : "#FFFFFF", borderRadius: 30, borderTopRightRadius: me ? 6 : 30, borderTopLeftRadius: me ? 30 : 6, padding: "18px 26px 14px", boxShadow: "0 3px 6px #0B16221F", transform: `scale(${interpolate(q, [0, 1], [0.6, 1])})`, transformOrigin: me ? "100% 100%" : "0% 100%", opacity: Math.min(1, q * 2) };
  const name = !me && m.type !== "big" ? <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 30, color: BLUE, marginBottom: 4 }}>Ads Easy Media</div> : null;
  const meta = <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 6, fontFamily: theme.bodyFont, fontSize: 24, color: "#7A8794", marginTop: 2 }}>{m.time ?? "9:41"}{me && <Tick />}</div>;
  if (m.type === "big")
    return (
      <div style={{ ...base, backgroundColor: color, padding: "26px 44px" }}>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: (m.text ?? "").length > 8 ? 96 : 130, lineHeight: 1, color: "#FFFFFF" }}>{m.text}</div>
        {m.sub && <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 34, color: accent, letterSpacing: 2, marginTop: 6 }}>{m.sub}</div>}
      </div>
    );
  if (m.type === "photo")
    return (
      <div style={{ ...base, padding: 10, width: 640 }}>
        {src(m.asset) && <Img src={src(m.asset)!} style={{ width: 620, height: 500, objectFit: "cover", objectPosition: m.pos ?? "50% 50%", borderRadius: 22, display: "block" }} />}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 14px 2px" }}>
          <div style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 32, color: NAVY }}>{m.text}</div>
          <div style={{ fontFamily: theme.bodyFont, fontSize: 24, color: "#7A8794" }}>{m.time ?? "9:41"}</div>
        </div>
      </div>
    );
  if (m.type === "voice") {
    const playing = frame >= at && frame < at + (m.len ?? 45);
    const prog = interpolate(frame, [at, at + (m.len ?? 45)], [0, 1], clamp);
    return (
      <div style={{ ...base, display: "flex", alignItems: "center", gap: 22, width: 640 }}>
        <div style={{ width: 84, height: 84, minWidth: 84, borderRadius: 42, backgroundColor: color, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {playing ? <div style={{ display: "flex", gap: 9 }}><div style={{ width: 11, height: 34, backgroundColor: "#FFF", borderRadius: 3 }} /><div style={{ width: 11, height: 34, backgroundColor: "#FFF", borderRadius: 3 }} /></div> : <div style={{ width: 0, height: 0, borderTop: "20px solid transparent", borderBottom: "20px solid transparent", borderLeft: "32px solid #FFF", marginLeft: 8 }} />}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, height: 60 }}>
            {Array.from({ length: 28 }, (_, i) => {
              const h = 14 + 40 * Math.abs(Math.sin(i * 1.7 + (playing ? frame / 3 : 0)));
              return <div key={i} style={{ width: 9, height: h, borderRadius: 4, backgroundColor: i / 28 < prog ? color : "#C4CCD4" }} />;
            })}
          </div>
          <div style={{ fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 28, color: NAVY }}>{m.text}</div>
        </div>
      </div>
    );
  }
  if (m.type === "poll") {
    const opts = m.options ?? [];
    const reveal = frame >= ans;
    return (
      <div style={{ ...base, width: BW }}>
        {name}
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 48, color: NAVY, marginBottom: 14 }}>{m.text}</div>
        {opts.map((o, i) => {
          const right = i === (m.answer ?? 0);
          const fill = interpolate(frame, [at + 10, ans], [0, (m.votes?.[i] ?? 30) / 100], clamp);
          return (
            <div key={i} style={{ position: "relative", height: 92, borderRadius: 18, border: `4px solid ${reveal && right ? color : "#D5DBE1"}`, marginBottom: 16, overflow: "hidden", backgroundColor: "#F6F8FA" }}>
              <div style={{ position: "absolute", inset: 0, width: `${(reveal && right ? 1 : fill) * 100}%`, backgroundColor: reveal && right ? color : "#CFE6F7", transition: "none" }} />
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 18, paddingLeft: 22, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 46, color: reveal && right ? "#FFFFFF" : NAVY }}>
                <div style={{ width: 44, height: 44, borderRadius: 22, border: `4px solid ${reveal && right ? "#FFF" : "#9AA7B3"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>{reveal && right ? "✓" : ""}</div>
                {o}
              </div>
            </div>
          );
        })}
      </div>
    );
  }
  if (m.type === "lesson")
    return (
      <div style={{ ...base, width: BW, border: `5px solid ${color}` }}>
        {name}
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 72, color: NAVY, marginBottom: 12 }}><EmphasisText text={m.text ?? ""} emphasisColor={color} /></div>
        {(m.points ?? []).map((p, i) => {
          const pq = spring({ frame: frame - (m.pointAts?.[i] ?? at + 20 + i * 20), fps, config: { damping: 12, mass: 0.5 } });
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, height: 96, marginBottom: 14, opacity: Math.min(1, pq * 2), transform: `translateX(${(1 - pq) * 60}px)` }}>
              <div style={{ width: 60, height: 60, minWidth: 60, borderRadius: 30, backgroundColor: MINT, color: NAVY, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 34 }}>{i + 1}</div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 52, color: NAVY }}>{p.text}</div>
            </div>
          );
        })}
        {m.assetName && (
          <div style={{ marginTop: 8, padding: "16px 22px", borderRadius: 18, backgroundColor: color, transform: `scale(${spring({ frame: frame - (m.assetAt ?? at + 80), fps, config: { damping: 10 } })})` }}>
            <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 28, letterSpacing: 4, color: accent }}>BRAND ASSET: {(m.assetType ?? "").toUpperCase()}</div>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, color: "#FFFFFF" }}>{m.assetName}</div>
          </div>
        )}
      </div>
    );
  return (
    <div style={base}>
      {name}
      <div style={{ fontFamily: theme.bodyFont, fontWeight: 700, fontSize: 46, lineHeight: 1.3, color: NAVY }}><EmphasisText text={m.text ?? ""} emphasisColor={color} /></div>
      {meta}
    </div>
  );
};

export const ChatScene: React.FC<SceneProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: dur } = useVideoConfig();
  const theme = useTheme();
  const chat = props.scene.chat as ChatStep;
  const color = chat.color ?? theme.accent;
  const accent = chat.accent ?? "#FFB703";
  const words = props.words as Word[] | undefined;
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  const src = (a?: string) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);

  // message times: each after the one before
  const msgs = chat.messages ?? [];
  const ats: number[] = [];
  msgs.forEach((m, i) => ats.push(m.cue === "start" ? 0 : cue(m.cue, i === 0 ? 0 : ats[i - 1] + 3, (i === 0 ? 2 : ats[i - 1]) + 25)));
  // poll answer / lesson point cues
  const ansOf = (m: ChatMsg, i: number) => cue(m.answerCue, ats[i] + 20, ats[i] + 60);
  const withAts = msgs.map((m, i) => {
    if (m.type !== "lesson") return m;
    const pa: number[] = [];
    (m.points ?? []).forEach((p, k) => pa.push(cue(p.cue, k === 0 ? ats[i] + 6 : pa[k - 1] + 4, (k === 0 ? ats[i] + 20 : pa[k - 1] + 25))));
    return { ...m, pointAts: pa, assetAt: cue(m.assetCue, pa[pa.length - 1] ?? ats[i], dur - 30) };
  });

  // stack from the bottom: carried messages first, then this scene's as they arrive
  const items = [...(chat.carry ?? []).map((m) => ({ m, at: -100, ans: -100 })), ...withAts.map((m, i) => ({ m, at: ats[i], ans: m.type === "poll" ? ansOf(m, i) : 0 })).filter((x) => frame >= x.at)];
  let y = BOTTOM;
  const placed = items
    .slice()
    .reverse()
    .map((it) => {
      const h = height(it.m);
      const grow = it.at < 0 ? 1 : spring({ frame: frame - it.at, fps, config: { damping: 14, mass: 0.6 } });
      y -= (h + 26) * Math.min(1, grow);
      return { ...it, top: y };
    })
    .filter((p) => p.top + height(p.m) > TOP - 200);

  // full-screen cutaway for photo messages marked "open"
  const od = (m: ChatMsg) => m.openDelay ?? 14;
  const openIdx = msgs.findIndex((m, i) => m.type === "photo" && m.open && frame >= ats[i] + od(m) && frame < ats[i] + od(m) + (m.openFor ?? 45));
  const pinnedOpen = chat.unlock ? interpolate(frame, [cue(chat.unlock, 0, 10), cue(chat.unlock, 0, 10) + 10], [0, 1], clamp) : chat.unlocked ? 1 : 0;
  const typing = words?.some((w) => frame >= w.start * fps && frame <= w.end * fps + 8);

  return (
    <AbsoluteFill style={{ backgroundColor: WALL, overflow: "hidden" }}>
      {/* wallpaper doodle: soft dots */}
      <AbsoluteFill style={{ backgroundImage: `radial-gradient(${color}1A 4px, transparent 4px), radial-gradient(${BLUE}14 3px, transparent 3px)`, backgroundSize: "70px 70px, 110px 110px", backgroundPosition: "0 0, 35px 50px" }} />
      {/* messages */}
      <div style={{ position: "absolute", left: 40, right: 40, top: 0, bottom: 0 }}>
        {placed.map((p, i) => (
          <div key={i} style={{ position: "absolute", left: 0, right: 0, top: p.top, display: "flex", flexDirection: "column" }}>
            <Bubble m={p.m} at={p.at} color={color} accent={accent} src={src} ans={p.ans} />
          </div>
        ))}
      </div>
      {/* header */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 230, backgroundColor: color, display: "flex", alignItems: "flex-end", padding: "0 36px 26px", gap: 22, boxShadow: "0 4px 14px #0B162233" }}>
        <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 60, color: "#FFFFFF", marginBottom: 14 }}>‹</div>
        <div style={{ width: 110, height: 110, borderRadius: 55, backgroundColor: "#FFFFFF", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", border: `4px solid ${accent}` }}>
          {chat.avatar && <Img src={src(chat.avatar)!} style={{ width: 96, height: 96, objectFit: "contain" }} />}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 50, color: "#FFFFFF", lineHeight: 1.05 }}>{chat.title ?? "Brand Story"}</div>
          <div style={{ fontFamily: theme.bodyFont, fontWeight: 700, fontSize: 30, color: typing ? accent : "#FFFFFFCC" }}>{typing ? "Ads Easy Media is typing..." : chat.subtitle ?? "online"}</div>
        </div>
      </div>
      {/* pinned open loop */}
      <div style={{ position: "absolute", top: 230, left: 0, right: 0, height: 86, backgroundColor: "#FFFFFF", display: "flex", alignItems: "center", gap: 18, padding: "0 36px", borderBottom: `4px solid ${pinnedOpen > 0.5 ? MINT : accent}` }}>
        <Lock open={pinnedOpen} size={40} color={pinnedOpen > 0.5 ? MINT : NAVY} />
        <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 32, color: NAVY }}>
          <span style={{ color: "#7A8794" }}>Pinned: </span>
          {pinnedOpen > 0.5 ? "Founder trick UNLOCKED" : chat.pinned ?? "End mein: 1 founder trick"}
        </div>
      </div>
      {/* input bar */}
      <div style={{ position: "absolute", left: 30, right: 30, bottom: 40, height: 110, display: "flex", gap: 18, alignItems: "center" }}>
        <div style={{ flex: 1, height: 110, borderRadius: 55, backgroundColor: "#FFFFFF", display: "flex", alignItems: "center", paddingLeft: 40, fontFamily: theme.bodyFont, fontWeight: 700, fontSize: 38, color: "#9AA7B3", boxShadow: "0 3px 8px #0B16221A" }}>Message</div>
        <div style={{ width: 110, height: 110, borderRadius: 55, background: `linear-gradient(135deg, ${BLUE}, ${MINT})` }} />
      </div>
      {/* photo cutaway */}
      {openIdx >= 0 && (() => {
        const m = msgs[openIdx];
        const a = ats[openIdx] + od(m);
        const len = m.openFor ?? 45;
        const q = interpolate(frame, [a, a + (od(m) ? 6 : 0.01), a + len - 6, a + len], [od(m) ? 0 : 1, 1, 1, 0], clamp);
        return (
          <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${q})` }}>
            <AbsoluteFill style={{ transform: `scale(${interpolate(q, [0, 1], [0.55, 1])})`, opacity: q }}>
              {src(m.asset) && <Img src={src(m.asset)!} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: m.pos ?? "50% 50%", transform: `scale(${interpolate(frame, [a, a + len], [1.05, 1.18])})` }} />}
              {m.big && <div style={{ position: "absolute", left: 60, right: 60, bottom: 420, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 120, lineHeight: 1, color: "#FFFFFF", textTransform: "uppercase", textShadow: "0 8px 30px #000000CC" }}><EmphasisText text={m.big} emphasisColor={accent} /></div>}
            </AbsoluteFill>
          </AbsoluteFill>
        );
      })()}
      {/* bottom strip: brand | AEM */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 14, display: "flex" }}>
        <div style={{ flex: 1, backgroundColor: color }} />
        <div style={{ flex: 1, background: `linear-gradient(90deg, ${BLUE}, ${MINT})` }} />
      </div>
    </AbsoluteFill>
  );
};
