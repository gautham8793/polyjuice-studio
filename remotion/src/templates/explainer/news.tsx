// "nw" scenes: the brand story as a TV news bulletin ("AEM NEWS"). A fourth look for the brand-story series
// (after the dark "bs" kit, the light "kt" kinetic kit and the "chat" story).
// Retention devices: a "BREAKING NEWS" stinger, an "AAGE: FOUNDER TRICK" box with a live countdown to the
// lesson scene, a live poll, a scrolling ticker, lower-third headlines wiping in on cue words.
// Modes:
//   stinger  BREAKING NEWS wipe, then the desk with a phone exhibit and the opening line
//   desk     main screen photo + headline
//   rename   old name struck out, new name typed in, logo pops
//   exhibit  big phone on the main screen, notifications pop in on cues (crossed-out = the boring one)
//   poll     LIVE POLL: question + two options, "comment karo"
//   lesson   founder trick checklist on the main screen, the AAGE box turns into "AB"
// No emojis, no sound effects.
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { NwNote, NwStep, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const NAVY = "#0B1622";
const MINT = "#32CEAD";
const BLUE = "#1A88D9";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SCREEN = { top: 230, left: 50, width: 980, height: 900 };

const useNw = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const nw = props.scene.nw as NwStep;
  const color = nw.color ?? theme.accent;
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const words = props.words as Word[] | undefined;
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  return { frame, fps, dur: durationInFrames, theme, nw, color, src, cue };
};

// ── chrome ──
const Studio: React.FC<{ color: string }> = ({ color }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 20% 10%, ${color}55 0%, transparent 45%), radial-gradient(circle at 90% 80%, ${BLUE}44 0%, transparent 45%), linear-gradient(180deg, #1A0B10 0%, ${NAVY} 70%)` }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: "absolute", top: -200, left: ((frame * (1.2 + i * 0.4) + i * 400) % 1600) - 300, width: 140, height: 2400, transform: "rotate(18deg)", background: "linear-gradient(90deg, transparent, #FFFFFF0D, transparent)" }} />
      ))}
    </AbsoluteFill>
  );
};

const TopBar: React.FC<{ color: string; logo?: string }> = ({ color }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  const logo = theme.logo;
  const live = 0.55 + 0.45 * Math.abs(Math.sin(frame / 10));
  return (
    <div style={{ position: "absolute", top: 70, left: 50, right: 50, height: 120, display: "flex", alignItems: "center", gap: 18 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, height: 100, padding: "0 26px 0 14px", borderRadius: 18, backgroundColor: "#FFFFFF" }}>
        {logo && <Img src={staticFile(logo)} style={{ width: 76, height: 76 }} />}
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 46, color: NAVY, letterSpacing: 1 }}>AEM <span style={{ color: BLUE }}>NEWS</span></div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, height: 70, padding: "0 24px", borderRadius: 12, backgroundColor: color, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: "#FFFFFF" }}>
        <div style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: "#FFFFFF", opacity: live }} />
        LIVE
      </div>
      <div style={{ marginLeft: "auto", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 40, color: "#FFFFFFCC" }}>{`9:${String(41 + Math.floor(frame / fps / 60)).padStart(2, "0")} PM`}</div>
    </div>
  );
};

const LowerThird: React.FC<{ nw: NwStep; at: number; color: string }> = ({ nw, at, color }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  const w = interpolate(frame, [at, at + 10], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  const sub = interpolate(frame, [at + 8, at + 18], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", top: 1170, left: 50, right: 50 }}>
      <div style={{ display: "flex", height: 120, clipPath: `inset(0 ${100 - w * 100}% 0 0)` }}>
        <div style={{ display: "flex", alignItems: "center", padding: "0 26px", backgroundColor: color, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 38, color: "#FFFFFF", letterSpacing: 2 }}>{nw.tag ?? "BREAKING"}</div>
        <div style={{ flex: 1, display: "flex", alignItems: "center", padding: "0 26px", backgroundColor: "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 52, color: NAVY, textTransform: "uppercase", whiteSpace: "nowrap", overflow: "hidden" }}>
          {(nw.headline ?? "").split(" ").map((w, i) => (
            <span key={i} style={{ marginRight: 16 }}>
              <EmphasisText text={w} emphasisColor={color} />
            </span>
          ))}
        </div>
      </div>
      {nw.sub && (
        <div style={{ display: "inline-block", marginTop: 0, padding: "12px 26px", backgroundColor: NAVY, fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 36, color: "#FFFFFF", opacity: sub, transform: `translateY(${(1 - sub) * -20}px)` }}>{nw.sub}</div>
      )}
    </div>
  );
};

// "AAGE: FOUNDER TRICK" with a live countdown to the lesson scene (nw.until = seconds at scene start).
const ComingUp: React.FC<{ nw: NwStep; now?: boolean }> = ({ nw, now }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  if (nw.until === undefined && !now) return null;
  const left = Math.max(0, Math.ceil((nw.until ?? 0) - frame / fps));
  return (
    <div style={{ position: "absolute", top: 1430, right: 50, display: "flex", alignItems: "center", gap: 0, borderRadius: 14, overflow: "hidden", boxShadow: "0 10px 26px #00000066" }}>
      <div style={{ padding: "14px 22px", backgroundColor: now ? MINT : "#FFFFFF", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32, color: NAVY }}>{now ? "AB" : "AAGE"}: FOUNDER TRICK</div>
      {!now && <div style={{ padding: "14px 20px", background: `linear-gradient(90deg, ${BLUE}, ${MINT})`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32, color: "#FFFFFF", minWidth: 110, textAlign: "center" }}>{`0:${String(left).padStart(2, "0")}`}</div>}
    </div>
  );
};

const Ticker: React.FC<{ text: string; color: string }> = ({ text, color }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  const t = `${text}   •   `.repeat(4);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 84, height: 76, display: "flex", backgroundColor: "#FFFFFF", overflow: "hidden" }}>
      <div style={{ zIndex: 2, display: "flex", alignItems: "center", padding: "0 24px", backgroundColor: color, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32, color: "#FFFFFF" }}>TAAZA</div>
      <div style={{ whiteSpace: "nowrap", display: "flex", alignItems: "center", fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 34, color: NAVY, transform: `translateX(${-((frame * 5) % 1400)}px)`, paddingLeft: 30 }}>{t.toUpperCase()}</div>
    </div>
  );
};

const Screen: React.FC<{ children: React.ReactNode; label?: string; color: string; at?: number }> = ({ children, label, color, at = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  const q = pop(frame, at, fps, 14);
  return (
    <div style={{ position: "absolute", ...SCREEN, borderRadius: 26, overflow: "hidden", border: "6px solid #FFFFFF22", boxShadow: "0 30px 60px #00000088", transform: `scale(${0.9 + 0.1 * q})`, opacity: Math.min(1, q * 2), backgroundColor: "#111" }}>
      {children}
      {label && <div style={{ position: "absolute", top: 24, left: 24, padding: "8px 18px", borderRadius: 10, backgroundColor: color, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 28, color: "#FFFFFF", letterSpacing: 2 }}>{label}</div>}
    </div>
  );
};

const PhotoFill: React.FC<{ src?: string; pos?: string }> = ({ src, pos }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return src ? <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos ?? "50% 50%", transform: `scale(${interpolate(frame, [0, durationInFrames], [1.05, 1.18])})` }} /> : null;
};

// A drawn phone with notifications popping in.
const Phone: React.FC<{ notes: NwNote[]; ats: number[]; color: string; logo?: string }> = ({ notes, ats, color, logo }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  const shown = notes.map((n, i) => ({ n, at: ats[i] })).filter((x) => frame >= x.at).slice(-3);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(160deg, ${color} 0%, #5A0F18 100%)`, alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "relative", width: 560, height: 840, marginTop: 120, borderRadius: 70, backgroundColor: NAVY, border: "14px solid #1E2A36", overflow: "hidden", boxShadow: "0 30px 60px #00000099" }}>
        <div style={{ position: "absolute", top: 70, left: 0, right: 0, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 120, color: "#FFFFFF" }}>9:41</div>
        <div style={{ position: "absolute", top: 220, left: 0, right: 0, textAlign: "center", fontFamily: theme.bodyFont, fontWeight: 700, fontSize: 28, color: "#FFFFFFAA" }}>Shukravar, raat</div>
        <div style={{ position: "absolute", top: 300, left: 22, right: 22, display: "flex", flexDirection: "column", gap: 16 }}>
          {shown.map(({ n, at }, i) => {
            const q = spring({ frame: frame - at, fps, config: { damping: 12, mass: 0.5 } });
            return (
              <div key={at} style={{ padding: "18px 20px", borderRadius: 26, backgroundColor: n.boring ? "#FFFFFFB0" : "#FFFFFFF2", transform: `translateY(${(1 - q) * -120}px) scale(${0.8 + 0.2 * q})`, opacity: Math.min(1, q * 2) * (n.boring && frame > at + 20 ? 0.55 : 1), position: "relative" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 22, color: "#5B6B7B" }}>
                  {logo && <Img src={staticFile(logo)} style={{ width: 34, height: 34, borderRadius: 8 }} />}
                  {n.app ?? "FOOD APP"} <span style={{ marginLeft: "auto" }}>abhi</span>
                </div>
                <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32, color: NAVY, marginTop: 6, lineHeight: 1.1 }}>{n.title}</div>
                {n.body && <div style={{ fontFamily: theme.bodyFont, fontWeight: 600, fontSize: 26, color: "#334", marginTop: 4, lineHeight: 1.2 }}>{n.body}</div>}
                {n.boring && frame > at + 16 && <div style={{ position: "absolute", left: 14, right: 14, top: "50%", height: 8, borderRadius: 4, backgroundColor: color, transform: `scaleX(${interpolate(frame, [at + 16, at + 24], [0, 1], clamp)}) rotate(-4deg)`, transformOrigin: "0 50%" }} />}
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ── modes ──
const Stinger: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, nw, color, src, cue } = useNw(props);
  const ST = 26;
  if (frame < ST) {
    const a = interpolate(frame, [0, 8], [-1200, 0], clamp);
    const b = interpolate(frame, [4, 12], [1200, 0], clamp);
    const out = interpolate(frame, [ST - 5, ST], [1, 0], clamp);
    return (
      <AbsoluteFill style={{ backgroundColor: NAVY, overflow: "hidden", opacity: out }}>
        <div style={{ position: "absolute", top: 640, left: -100, right: -100, height: 260, backgroundColor: color, transform: `translateX(${a}px) rotate(-6deg)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 170, color: "#FFFFFF" }}>BREAKING</div>
        <div style={{ position: "absolute", top: 930, left: -100, right: -100, height: 200, backgroundColor: "#FFFFFF", transform: `translateX(${b}px) rotate(-6deg)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 140, color: NAVY }}>NEWS</div>
      </AbsoluteFill>
    );
  }
  const notes = nw.notes ?? [];
  const ats: number[] = [];
  notes.forEach((n, i) => ats.push(Math.max(ST, cue(n.cue, i === 0 ? ST : ats[i - 1] + 4, (i === 0 ? ST + 4 : ats[i - 1]) + 30))));
  const logo = props.scene.logo ? assetSrc(props.scene.logo.asset, props.projectPath) : undefined;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Studio color={color} />
      <Screen label={nw.label ?? "EXCLUSIVE"} color={color} at={ST}>
        <Phone notes={notes} ats={ats} color={color} logo={logo} />
      </Screen>
      <TopBar color={color} logo={nw.channelLogo} />
      <LowerThird nw={nw} at={cue(nw.cue, ST, ST + 6)} color={color} />
      <ComingUp nw={nw} />
      <Ticker text={nw.ticker ?? ""} color={color} />
    </AbsoluteFill>
  );
};

const Desk: React.FC<SceneProps> = (props) => {
  const { frame, theme, nw, color, src, cue } = useNw(props);
  const photos = nw.photos ?? [{ asset: props.scene.visual?.asset ?? "" }];
  const pAts: number[] = [];
  photos.forEach((p, i) => pAts.push(i === 0 ? 0 : cue(p.cue, pAts[i - 1] + 6, pAts[i - 1] + 60)));
  const cur = Math.max(0, pAts.filter((a) => frame >= a).length - 1);
  const flash = pAts.slice(1).some((a) => frame >= a && frame < a + 3);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Studio color={color} />
      <Screen label={photos[cur].label ?? nw.label} color={color}>
        <PhotoFill src={src(photos[cur].asset)} pos={photos[cur].pos} />
        {nw.big && (
          <div style={{ position: "absolute", left: 40, right: 40, bottom: 60, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 110, lineHeight: 1, color: "#FFFFFF", textTransform: "uppercase", textShadow: "0 8px 30px #000000CC", opacity: interpolate(frame, [cue(nw.bigCue, 0, 20), cue(nw.bigCue, 0, 20) + 8], [0, 1], clamp) }}>
            <EmphasisText text={nw.big} emphasisColor={MINT} />
          </div>
        )}
        {flash && <AbsoluteFill style={{ backgroundColor: "#FFFFFFAA" }} />}
      </Screen>
      <TopBar color={color} logo={nw.channelLogo} />
      <LowerThird nw={nw} at={cue(nw.cue, 0, 6)} color={color} />
      <ComingUp nw={nw} />
      <Ticker text={nw.ticker ?? ""} color={color} />
    </AbsoluteFill>
  );
};

const Rename: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, nw, color, src, cue } = useNw(props);
  const oldAt = cue(nw.oldCue, 0, 10);
  const strike = cue(nw.cue2, oldAt + 10, oldAt + 50);
  const newName = nw.newName ?? "";
  const typed = newName.slice(0, Math.round(interpolate(frame, [strike + 6, strike + 20], [0, newName.length], clamp)));
  const logo = props.scene.logo;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Studio color={color} />
      <Screen label={nw.label} color={color}>
        <AbsoluteFill style={{ backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center", gap: 40, flexDirection: "column" }}>
          <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 40, color: "#7A8794", letterSpacing: 4, opacity: frame >= oldAt ? 1 : 0 }}>{nw.oldYear}</div>
          <div style={{ position: "relative", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 130, color: NAVY, opacity: frame >= oldAt ? (frame > strike + 4 ? 0.35 : 1) : 0, transform: `scale(${pop(frame, oldAt, fps, 10)})` }}>
            {nw.oldName}
            <div style={{ position: "absolute", left: -10, right: -10, top: "52%", height: 16, borderRadius: 8, backgroundColor: color, transform: `scaleX(${interpolate(frame, [strike, strike + 8], [0, 1], clamp)}) rotate(-3deg)`, transformOrigin: "0 50%" }} />
          </div>
          <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 40, color: "#7A8794", letterSpacing: 4, opacity: frame >= strike + 4 ? 1 : 0 }}>{nw.newYear}</div>
          <div style={{ height: 160, display: "flex", alignItems: "center", gap: 30 }}>
            {logo && frame >= strike + 20 && <Img src={src(logo.asset)!} style={{ width: 150, height: 150, borderRadius: 30, transform: `scale(${pop(frame, strike + 20, fps, 9)})` }} />}
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 140, color }}>{typed}</div>
          </div>
        </AbsoluteFill>
      </Screen>
      <TopBar color={color} logo={nw.channelLogo} />
      <LowerThird nw={nw} at={cue(nw.cue, 0, 6)} color={color} />
      <ComingUp nw={nw} />
      <Ticker text={nw.ticker ?? ""} color={color} />
    </AbsoluteFill>
  );
};

const Exhibit: React.FC<SceneProps> = (props) => {
  const { nw, color, cue } = useNw(props);
  const notes = nw.notes ?? [];
  const ats: number[] = [];
  notes.forEach((n, i) => ats.push(cue(n.cue, i === 0 ? 0 : ats[i - 1] + 4, (i === 0 ? 4 : ats[i - 1]) + 30)));
  const logo = props.scene.logo ? assetSrc(props.scene.logo.asset, props.projectPath) : undefined;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Studio color={color} />
      <Screen label={nw.label} color={color}>
        <Phone notes={notes} ats={ats} color={color} logo={logo} />
      </Screen>
      <TopBar color={color} logo={nw.channelLogo} />
      <LowerThird nw={nw} at={cue(nw.cue, 0, 6)} color={color} />
      <ComingUp nw={nw} />
      <Ticker text={nw.ticker ?? ""} color={color} />
    </AbsoluteFill>
  );
};

const Poll: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, nw, color, cue } = useNw(props);
  const opts = nw.options ?? ["A", "B"];
  const ats: number[] = [];
  opts.forEach((_, i) => ats.push(cue(nw.optionCues?.[i], i === 0 ? 4 : ats[i - 1] + 4, (i === 0 ? 20 : ats[i - 1] + 20))));
  const cta = cue(nw.ctaCue, ats[ats.length - 1] + 6, ats[ats.length - 1] + 30);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Studio color={color} />
      <Screen label="LIVE POLL" color={color}>
        <AbsoluteFill style={{ backgroundColor: "#FFFFFF", padding: "120px 60px 0", display: "flex", flexDirection: "column", gap: 34 }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 76, lineHeight: 1.05, color: NAVY, textTransform: "uppercase" }}><EmphasisText text={nw.question ?? ""} emphasisColor={color} /></div>
          {opts.map((o, i) => {
            const q = pop(frame, ats[i], fps, 11);
            const pulse = frame >= cta ? 1 + 0.03 * Math.sin((frame - cta) / 4 + i * 2) : 1;
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 28, padding: "26px 30px", borderRadius: 26, border: `6px solid ${i ? BLUE : color}`, transform: `translateX(${(1 - q) * (i ? 1000 : -1000)}px) scale(${pulse})` }}>
                <div style={{ width: 100, height: 100, borderRadius: 50, backgroundColor: i ? BLUE : color, color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 60 }}>{String.fromCharCode(65 + i)}</div>
                <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 70, color: NAVY }}>{o}</div>
              </div>
            );
          })}
          <div style={{ alignSelf: "center", marginTop: 10, padding: "18px 36px", borderRadius: 999, backgroundColor: MINT, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 52, color: NAVY, transform: `scale(${pop(frame, cta, fps, 9)})` }}>COMMENT: A YA B?</div>
        </AbsoluteFill>
      </Screen>
      <TopBar color={color} logo={nw.channelLogo} />
      <LowerThird nw={nw} at={cue(nw.cue, 0, 6)} color={color} />
      <ComingUp nw={nw} />
      <Ticker text={nw.ticker ?? ""} color={color} />
    </AbsoluteFill>
  );
};

const Lesson: React.FC<SceneProps> = (props) => {
  const { frame, fps, dur, theme, nw, color, cue } = useNw(props);
  const pts = nw.points ?? [];
  const ats: number[] = [];
  pts.forEach((p, i) => ats.push(cue(p.cue, i === 0 ? 6 : ats[i - 1] + 4, (i === 0 ? 30 : ats[i - 1] + 30))));
  const assetAt = cue(nw.assetCue, ats[ats.length - 1] ?? 10, dur - 40);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Studio color={color} />
      <Screen label="FOUNDER TRICK" color={MINT}>
        <AbsoluteFill style={{ background: `linear-gradient(160deg, ${NAVY}, #13263A)`, padding: "110px 50px 0", display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 96, color: "#FFFFFF", textTransform: "uppercase" }}><EmphasisText text={nw.title ?? "Founder *trick*"} emphasisColor={MINT} /></div>
          {pts.map((p, i) => {
            const q = pop(frame, ats[i], fps, 11);
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 22, padding: "20px 26px", borderRadius: 22, backgroundColor: "#FFFFFF", opacity: Math.min(1, q * 2), transform: `translateX(${(1 - q) * -200}px)` }}>
                <div style={{ width: 70, height: 70, minWidth: 70, borderRadius: 35, backgroundColor: color, color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40 }}>{i + 1}</div>
                <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 52, color: NAVY }}>{p.text}</div>
              </div>
            );
          })}
          {nw.assetName && (
            <div style={{ marginTop: 10, padding: "18px 26px", borderRadius: 22, border: `5px dashed ${MINT}`, transform: `scale(${pop(frame, assetAt, fps, 10)})` }}>
              <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 28, letterSpacing: 4, color: MINT }}>BRAND ASSET: {(nw.assetType ?? "").toUpperCase()}</div>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 60, color: "#FFFFFF" }}>{nw.assetName}</div>
            </div>
          )}
        </AbsoluteFill>
      </Screen>
      <TopBar color={color} logo={nw.channelLogo} />
      <LowerThird nw={nw} at={cue(nw.cue, 0, 6)} color={color} />
      <ComingUp nw={nw} now />
      <Ticker text={nw.ticker ?? ""} color={color} />
    </AbsoluteFill>
  );
};

export const NewsScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.nw?.mode ?? "desk";
  const M = { stinger: Stinger, desk: Desk, rename: Rename, exhibit: Exhibit, poll: Poll, lesson: Lesson }[mode];
  return (
    <AbsoluteFill>
      <M {...props} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 14, display: "flex" }}>
        <div style={{ flex: 1, backgroundColor: props.scene.nw?.color ?? "#E23744" }} />
        <div style={{ flex: 1, background: `linear-gradient(90deg, ${BLUE}, ${MINT})` }} />
      </div>
    </AbsoluteFill>
  );
};
