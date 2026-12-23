// "vf" scenes: a camcorder viewfinder, one take. Persistent HUD: REC light, running timecode (vf.t0), TAKE 01,
// battery, focus brackets, and a REPLIES meter that counts vf.r0 → vf.r1 across the reel (at 186 the founder
// trick is unlocked). Photos sit in focus frames, always whole (FullImg). Modes:
//   hook     the line as a subtitle typed in, "YE LINE YAAD HAI?", logo, the meter promise
//   photos   one or two photos in focus, optional sepia, lower-third tags + stamp on cue
//   take     a photo + clapperboard "TAKE 1 · NO CUT", location chips on cue, award chips
//   replies  comment cards pop, then a grid of reply tiles fills, counter + "DHAI DIN" clock
//   poll     two options, comment bait
//   gen      old photo (sepia) → arrow → new photo, handwritten-ish lines
//   lesson   points + brand asset + photo
// Brand-story words (TAKE 01, FOUNDER TRICK, READY, AEM CAM, YE LINE YAAD HAI?, promise, clapperboard, TRICK READY,
// BRAND ASSET) can be replaced via vf.take / meterLabel / doneLabel / cam / ask / askCue / promise / clap / title / assetLabel.
// No emojis, no sound effects.
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { FullImg } from "../../components/FullImg";
import { assetSrc } from "../../components/SceneVisual";
import { useTheme } from "../../theme";
import type { VfStep, Word } from "../../types";
import type { SceneProps } from "../listicle/scenes";
import { cueAfter, pop } from "./aida";

const MINT = "#32CEAD";
const BLUE = "#1A88D9";
const DARK = "#0B1014";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const CX = 70;
const CW = 940;
const SEPIA = "sepia(0.9) contrast(1.05) brightness(0.95)";

const useVf = (props: SceneProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const vf = props.scene.vf as VfStep;
  const color = vf.color ?? "#B71C1C";
  const cream = vf.cream ?? "#F5F0E6";
  const src = (a?: string | null) => (a ? staticFile(assetSrc(a, props.projectPath)) : undefined);
  const words = props.words as Word[] | undefined;
  const cue = (c: string | undefined, after: number, fb: number) => cueAfter(c, words, fps, after, fb);
  return { frame, fps, dur: durationInFrames, theme, vf, color, cream, src, cue };
};

const seq = (items: { cue?: string }[] | undefined, cue: (c: string | undefined, a: number, f: number) => number, first = 6, gap = 30) => {
  const ats: number[] = [];
  (items ?? []).forEach((it, i) => ats.push(Math.max(i ? ats[i - 1] + 4 : first, cue(it.cue, i ? ats[i - 1] : 0, i ? ats[i - 1] + gap : first + 4))));
  return ats;
};

const Finder: React.FC<{ vf: VfStep; color: string; cream: string; children: React.ReactNode }> = ({ vf, color, cream, children }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const r = Math.round(interpolate(frame, [0, durationInFrames], [vf.r0 ?? 0, vf.r1 ?? 0], clamp));
  const total = vf.total ?? 186;
  const done = r >= total;
  const tf = (vf.t0 ?? 0) * fps + frame;
  const tc = `00:${String(Math.floor(tf / fps / 60)).padStart(2, "0")}:${String(Math.floor(tf / fps) % 60).padStart(2, "0")}:${String(Math.floor(tf % fps)).padStart(2, "0")}`;
  const blink = Math.floor(frame / 15) % 2 === 0;
  const mono = "'Courier New', monospace";
  return (
    <AbsoluteFill style={{ backgroundColor: DARK, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #1F3640 0%, #0E1A20 60%, #070B0E 100%)" }} />
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, #FFFFFF06 0 2px, transparent 2px 5px)" }} />
      {children}
      {/* focus brackets */}
      {[[40, 180, 0], [1040, 180, 90], [1040, 1530, 180], [40, 1530, 270]].map(([x, y, rot], i) => (
        <svg key={i} width="70" height="70" style={{ position: "absolute", left: x - (rot === 90 || rot === 180 ? 70 : 0), top: y - (rot === 180 || rot === 270 ? 70 : 0) }}>
          <path d="M4 66 V4 H66" fill="none" stroke="#FFFFFFDD" strokeWidth="6" transform={`rotate(${rot} 35 35)`} />
        </svg>
      ))}
      <svg width="60" height="60" style={{ position: "absolute", left: 510, top: 830, opacity: 0.25 }}>
        <path d="M30 0 V22 M30 38 V60 M0 30 H22 M38 30 H60" stroke="#FFFFFF" strokeWidth="3" />
      </svg>
      {/* top HUD */}
      <div style={{ position: "absolute", left: 50, right: 50, top: 40, display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: mono, fontWeight: 900, fontSize: 38, color: "#FFFFFF" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: "#FF2D2D", opacity: blink ? 1 : 0.25, boxShadow: "0 0 14px #FF2D2D" }} />
          REC
        </div>
        <div>{vf.take ?? "TAKE 01 · NO CUT"}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <div style={{ width: 70, height: 32, border: "4px solid #FFFFFF", borderRadius: 5, padding: 3, display: "flex", gap: 3 }}>
            {[0, 1, 2].map((i) => <div key={i} style={{ flex: 1, backgroundColor: MINT }} />)}
          </div>
          <div style={{ width: 6, height: 14, backgroundColor: "#FFFFFF" }} />
        </div>
      </div>
      {/* replies meter */}
      <div style={{ position: "absolute", left: 50, right: 50, top: 100, display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 32, color: cream, whiteSpace: "nowrap" }}>{vf.meterLabel ?? "FOUNDER TRICK"}</div>
        <div style={{ flex: 1, height: 22, borderRadius: 11, backgroundColor: "#FFFFFF22", overflow: "hidden" }}>
          <div style={{ width: `${(r / total) * 100}%`, height: "100%", background: done ? MINT : `linear-gradient(90deg, ${color}, #E5533F)` }} />
        </div>
        <div style={{ fontFamily: mono, fontWeight: 900, fontSize: 36, color: done ? MINT : "#FFFFFF", whiteSpace: "nowrap" }}>{done ? (vf.doneLabel ?? "READY") : `${Math.round((r / total) * 100)}%`}</div>
      </div>
      {/* bottom HUD + caption strip */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, bottom: 0, background: "linear-gradient(180deg, #0B1014EE, #05080A)" }} />
      <div style={{ position: "absolute", left: 50, right: 50, top: 1494, display: "flex", justifyContent: "space-between", fontFamily: mono, fontWeight: 900, fontSize: 30, color: "#FFFFFFCC" }}>
        <div>{tc}</div>
        <div>{vf.cam ?? "AEM CAM · 1080p"}</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 14, display: "flex" }}>
        <div style={{ flex: 1, backgroundColor: color }} />
        <div style={{ flex: 1, backgroundColor: cream }} />
        <div style={{ flex: 1, background: `linear-gradient(90deg, ${BLUE}, ${MINT})` }} />
      </div>
    </AbsoluteFill>
  );
};

const Focus: React.FC<{ src: string; x: number; y: number; w: number; h: number; at?: number; filter?: string; label?: string }> = ({ src, x, y, w, h, at = 0, filter, label }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  if (frame < at) return null;
  const blur = interpolate(frame, [at, at + 10], [14, 0], clamp);
  const s = interpolate(frame, [at, at + 10], [1.06, 1], clamp);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: 6, filter: `blur(${blur}px)`, transform: `scale(${s})`, boxShadow: "0 20px 50px #00000080" }}>
        <FullImg src={src} from={at} filter={filter} />
      </div>
      <div style={{ position: "absolute", inset: -10, border: "3px solid #FFFFFF99", borderRadius: 10 }} />
      {label && (
        <div style={{ position: "absolute", left: 0, bottom: -52, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 28, letterSpacing: 3, color: "#FFFFFFCC" }}>{label}</div>
      )}
    </div>
  );
};

const Lower: React.FC<{ text: string; at: number; x: number; y: number; color: string; cream: string; size?: number }> = ({ text, at, x, y, color, cream, size = 50 }) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  if (frame < at) return null;
  const k = interpolate(frame, [at, at + 9], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  return (
    <div style={{ position: "absolute", left: x, top: y, display: "flex", clipPath: `inset(0 ${100 - k * 100}% 0 0)` }}>
      <div style={{ width: 14, backgroundColor: color }} />
      <div style={{ padding: "10px 22px", backgroundColor: cream, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: size, color: DARK, textTransform: "uppercase", whiteSpace: "nowrap" }}>
        <EmphasisText text={text} emphasisColor={color} />
      </div>
    </div>
  );
};

// ── modes ──
const Hook: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, vf, color, cream, src, cue, dur } = useVf(props);
  const line = vf.line ?? "";
  const n = Math.round(interpolate(frame, [0, 26], [0, line.length], clamp));
  const yaadAt = cue(vf.askCue ?? "ye", 20, 60);
  const logoAt = cue(vf.cue ?? "dadaji", yaadAt + 8, yaadAt + 60);
  const promAt = cue(vf.endCue ?? "trick", yaadAt + 6, dur - 40);
  const logo = props.scene.logo;
  return (
    <Finder vf={vf} color={color} cream={cream}>
      {src(vf.photo) && <Focus src={src(vf.photo)!} x={CX + 170} y={220} w={600} h={600} at={0} />}
      <div style={{ position: "absolute", left: CX, top: 880, width: CW, textAlign: "center" }}>
        <span style={{ backgroundColor: "#000000CC", padding: "6px 18px", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 70, lineHeight: 1.35, color: "#FFFFFF", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>
          {line.slice(0, n)}
        </span>
      </div>
      {frame >= yaadAt && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1100, display: "flex", justifyContent: "center" }}>
          <div style={{ padding: "12px 34px", backgroundColor: color, borderRadius: 999, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, color: "#FFFFFF", transform: `scale(${pop(frame, yaadAt, fps, 9)})` }}>{vf.ask ?? "YE LINE YAAD HAI?"}</div>
        </div>
      )}
      {logo && frame >= logoAt && (
        <div style={{ position: "absolute", left: CX + 230, top: 1210, width: 480, padding: "14px 20px", backgroundColor: cream, borderRadius: 14, transform: `scale(${pop(frame, logoAt, fps, 10)})` }}>
          <Img src={src(logo.asset)!} style={{ width: "100%" }} />
        </div>
      )}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1380, display: "flex", justifyContent: "center", opacity: interpolate(frame, [promAt, promAt + 8], [0, 1], clamp) }}>
        <div style={{ padding: "10px 24px", border: `4px solid ${MINT}`, borderRadius: 12, backgroundColor: "#000000AA", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, color: "#FFFFFF" }}>
          {vf.promise ? <EmphasisText text={vf.promise} emphasisColor={MINT} /> : <>100% PE: <span style={{ color: MINT }}>AAPKI TRICK</span></>}
        </div>
      </div>
    </Finder>
  );
};

const Photos: React.FC<SceneProps> = (props) => {
  const { frame, fps, vf, color, cream, src, cue, theme } = useVf(props);
  const ph = vf.photos ?? [];
  const ats = seq(ph, cue, 0, 20);
  const tags = vf.tags ?? [];
  const tagAts = seq(tags, cue, 10, 30);
  const stampAt = cue(vf.stampCue, (tagAts[tagAts.length - 1] ?? 20) + 4, 90);
  const two = ph.length > 1;
  return (
    <Finder vf={vf} color={color} cream={cream}>
      {ph.map((p, i) => (
        <Focus key={i} src={src(p.asset)!} x={two ? CX + i * 490 : CX + 120} y={230} w={two ? 450 : 700} h={two ? 800 : 860} at={ats[i]} filter={vf.sepia ? SEPIA : undefined} label={p.label} />
      ))}
      {tags.map((t, i) => <Lower key={i} text={t.text} at={tagAts[i]} x={CX} y={1150 + i * 110} color={color} cream={cream} />)}
      {vf.stamp && frame >= stampAt && (
        <div style={{ position: "absolute", left: CX + 380, top: 1300, padding: "12px 28px", border: `8px solid ${color}`, color, backgroundColor: "#FFFFFFEE", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 64, transform: `rotate(-6deg) scale(${interpolate(pop(frame, stampAt, fps, 8), [0, 1], [2, 1])})`, whiteSpace: "nowrap" }}>{vf.stamp}</div>
      )}
    </Finder>
  );
};

const Take: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, vf, color, cream, src, cue } = useVf(props);
  const chips = vf.chips ?? [];
  const ats = seq(chips, cue, 10, 20);
  const aw = vf.awards ?? [];
  const awAts = seq(aw, cue, (ats[ats.length - 1] ?? 30) + 6, 20);
  const clapAt = cue(vf.cue, 4, 10);
  const clap = interpolate(frame, [clapAt, clapAt + 6], [-24, 0], clamp);
  return (
    <Finder vf={vf} color={color} cream={cream}>
      {src(vf.photo) && <Focus src={src(vf.photo)!} x={CX} y={230} w={460} h={800} at={0} label={vf.photoLabel} />}
      {/* clapperboard */}
      <div style={{ position: "absolute", left: CX + 510, top: 250, width: 420, transform: `scale(${pop(frame, 2, fps, 10)})` }}>
        <div style={{ height: 60, background: `repeating-linear-gradient(135deg, #FFFFFF 0 30px, #111 30px 60px)`, transform: `rotate(${clap}deg)`, transformOrigin: "0 100%", border: "3px solid #111" }} />
        <div style={{ backgroundColor: "#111", border: "3px solid #FFFFFF", padding: "20px 24px", fontFamily: "'Courier New', monospace", fontWeight: 900, color: "#FFFFFF" }}>
          <div style={{ fontSize: 30, opacity: 0.8 }}>{vf.clap?.[0] ?? vf.year ?? "2010"}</div>
          <div style={{ fontSize: vf.clap ? 50 : 64 }}>{vf.clap?.[1] ?? "TAKE 1"}</div>
          <div style={{ fontSize: 40, color: MINT }}>{vf.clap?.[2] ?? "NO CUT"}</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: CX + 510, top: 660, width: 420, display: "flex", flexDirection: "column", gap: 14 }}>
        {chips.map((c, i) => {
          if (frame < ats[i]) return null;
          const q = pop(frame, ats[i], fps, 11);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, transform: `translateX(${(1 - q) * 200}px)`, opacity: Math.min(1, q * 2) }}>
              <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 30, color: MINT }}>{i ? "→" : "●"}</div>
              <div style={{ padding: "10px 20px", backgroundColor: cream, borderRadius: 10, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 44, color: DARK, textTransform: "uppercase" }}>{c.text}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: CX, top: 1170, width: CW, display: "flex", gap: 20, justifyContent: "center" }}>
        {aw.map((a, i) => frame >= awAts[i] ? (
          <div key={i} style={{ padding: "16px 24px", backgroundColor: color, borderRadius: 14, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 46, color: "#FFFFFF", transform: `rotate(${i ? 2 : -2}deg) scale(${pop(frame, awAts[i], fps, 10)})`, textAlign: "center", whiteSpace: "nowrap" }}>
            <EmphasisText text={a.text} emphasisColor={cream} />
          </div>
        ) : null)}
      </div>
    </Finder>
  );
};

const Replies: React.FC<SceneProps> = (props) => {
  const { frame, fps, dur, theme, vf, color, cream, cue } = useVf(props);
  const cm = vf.comments ?? [];
  const cAts = seq(cm, cue, 4, 12);
  const gridAt = cue(vf.cue, (cAts[cAts.length - 1] ?? 20) + 6, 60);
  const total = vf.total ?? 186;
  const COLS = 12;
  const shown = Math.round(interpolate(frame, [gridAt, dur - 12], [0, total], { ...clamp, easing: (t) => t * t * (3 - 2 * t) }));
  const clockAt = cue(vf.endCue, gridAt, gridAt + 20);
  return (
    <Finder vf={vf} color={color} cream={cream}>
      <div style={{ position: "absolute", left: CX, top: 210, width: CW, display: "flex", flexDirection: "column", gap: 12 }}>
        {cm.map((c, i) => frame >= cAts[i] ? (
          <div key={i} style={{ alignSelf: i % 2 ? "flex-end" : "flex-start", maxWidth: 760, padding: "14px 20px", backgroundColor: "#FFFFFF", borderRadius: 18, boxShadow: "0 8px 20px #00000055", transform: `scale(${pop(frame, cAts[i], fps, 10)})`, transformOrigin: i % 2 ? "right" : "left" }}>
            <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 26, color: BLUE }}>@{c.user}</div>
            <div style={{ fontFamily: theme.bodyFont, fontWeight: 700, fontSize: 38, color: DARK }}>{c.text}</div>
          </div>
        ) : null)}
      </div>
      {frame >= gridAt && (
        <div style={{ position: "absolute", left: CX, top: 640, width: CW, display: "grid", gridTemplateColumns: `repeat(${COLS}, 1fr)`, gap: 6 }}>
          {Array.from({ length: total }, (_, i) => (
            <div key={i} style={{ height: 44, borderRadius: 4, backgroundColor: i < shown ? (random(`t${i}`) < 0.5 ? color : "#7A1212") : "#FFFFFF14", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {i < shown && <svg width="14" height="16" viewBox="0 0 14 16"><path d="M0 0 L14 8 L0 16 Z" fill={cream} /></svg>}
            </div>
          ))}
        </div>
      )}
      {frame >= gridAt && (
        <div style={{ position: "absolute", left: CX, top: 1300, width: CW, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 92, color: "#FFFFFF" }}>{shown} <span style={{ fontSize: 48, color: cream }}>REPLY VIDEOS</span></div>
          {frame >= clockAt && (
            <div style={{ padding: "12px 22px", backgroundColor: MINT, borderRadius: 12, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 46, color: DARK, transform: `scale(${pop(frame, clockAt, fps, 10)})` }}>DHAI DIN</div>
          )}
        </div>
      )}
      <div style={{ position: "absolute", left: CX, top: 1420, width: CW, textAlign: "right", fontFamily: theme.bodyFont, fontWeight: 700, fontSize: 24, color: "#FFFFFF88" }}>(comments: example)</div>
    </Finder>
  );
};

const Poll: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, vf, color, cream, cue } = useVf(props);
  const opts = vf.options ?? [];
  const ats = opts.map((o, i) => cue(o.cue, 10, 30 + i * 20));
  const cAt = cue(vf.endCue, (ats[ats.length - 1] ?? 30) + 6, 100);
  return (
    <Finder vf={vf} color={color} cream={cream}>
      <div style={{ position: "absolute", left: CX, top: 260, width: CW, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 84, lineHeight: 1.04, color: "#FFFFFF", textTransform: "uppercase", transform: `scale(${pop(frame, 2, fps, 10)})` }}>
        <EmphasisText text={vf.question ?? ""} emphasisColor={MINT} />
      </div>
      {opts.map((o, i) => frame >= ats[i] ? (
        <div key={i} style={{ position: "absolute", left: CX + 60, top: 720 + i * 220, width: CW - 120, padding: "26px 34px", borderRadius: 20, backgroundColor: i ? cream : color, display: "flex", alignItems: "center", gap: 24, transform: `scale(${pop(frame, ats[i], fps, 10)})` }}>
          <div style={{ width: 90, height: 90, borderRadius: 45, backgroundColor: i ? color : cream, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, color: i ? "#FFFFFF" : color }}>{String.fromCharCode(65 + i)}</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 70, color: i ? DARK : "#FFFFFF", textTransform: "uppercase" }}>{o.text}</div>
        </div>
      ) : null)}
      {frame >= cAt && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1240, display: "flex", justifyContent: "center" }}>
          <div style={{ padding: "16px 40px", backgroundColor: MINT, borderRadius: 999, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 56, color: DARK, transform: `scale(${pop(frame, cAt, fps, 9)})` }}>COMMENT: A YA B?</div>
        </div>
      )}
    </Finder>
  );
};

const Gen: React.FC<SceneProps> = (props) => {
  const { frame, fps, theme, vf, color, cream, src, cue } = useVf(props);
  const ph = vf.photos ?? [];
  const bAt = cue(ph[1]?.cue, 10, 50);
  const lines = vf.lines ?? [];
  const ats = seq(lines, cue, 6, 30);
  const arrow = interpolate(frame, [bAt - 10, bAt], [0, 1], clamp);
  return (
    <Finder vf={vf} color={color} cream={cream}>
      {ph[0] && <Focus src={src(ph[0].asset)!} x={CX} y={230} w={400} h={640} at={0} filter={SEPIA} label={ph[0].label} />}
      <svg width="140" height="80" style={{ position: "absolute", left: CX + 400, top: 500 }}>
        <path d="M10 40 H110 M90 18 L120 40 L90 62" pathLength={1} fill="none" stroke={MINT} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - arrow} />
      </svg>
      {ph[1] && <Focus src={src(ph[1].asset)!} x={CX + 540} y={230} w={400} h={640} at={bAt} label={ph[1].label} />}
      <div style={{ position: "absolute", left: CX, top: 990, width: CW, display: "flex", flexDirection: "column", gap: 14 }}>
        {lines.map((l, i) => {
          if (frame < ats[i]) return null;
          const q = pop(frame, ats[i], fps, 14);
          const last = i === lines.length - 1;
          return (
            <div key={i} style={{ textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: last ? 88 : 62, lineHeight: 1.03, color: last ? cream : "#FFFFFF", textTransform: "uppercase", opacity: Math.min(1, q * 2), transform: `translateY(${(1 - q) * 30}px)` }}>
              <EmphasisText text={l.text} emphasisColor={last ? MINT : "#E5533F"} />
            </div>
          );
        })}
      </div>
    </Finder>
  );
};

const Lesson: React.FC<SceneProps> = (props) => {
  const { frame, fps, dur, theme, vf, color, cream, src, cue } = useVf(props);
  const pts = vf.points ?? [];
  const ats = seq(pts, cue, 12, 30);
  const assetAt = cue(vf.assetCue, ats[ats.length - 1] ?? 20, dur - 40);
  return (
    <Finder vf={vf} color={color} cream={cream}>
      <div style={{ position: "absolute", left: CX, top: 200, width: CW, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 92, lineHeight: 1, color: "#FFFFFF", transform: `scale(${interpolate(pop(frame, 2, fps, 9), [0, 1], [1.3, 1])})`, transformOrigin: "left" }}>
        {vf.title ? <EmphasisText text={vf.title} emphasisColor={MINT} /> : <>100%. <span style={{ color: MINT }}>TRICK READY</span></>}
      </div>
      <div style={{ position: "absolute", left: CX, top: 340, width: 560, display: "flex", flexDirection: "column", gap: 22 }}>
        {pts.map((p, i) => {
          const q = pop(frame, ats[i], fps, 12);
          return (
            <div key={i} style={{ padding: "18px 22px", borderRadius: 16, backgroundColor: cream, borderLeft: `12px solid ${color}`, fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 48, lineHeight: 1.05, color: DARK, textTransform: "uppercase", opacity: Math.min(1, q * 2), transform: `translateX(${(1 - q) * -200}px)` }}>
              <EmphasisText text={p.text} emphasisColor={color} />
            </div>
          );
        })}
      </div>
      {src(vf.photo) && <Focus src={src(vf.photo)!} x={CX + 600} y={360} w={340} h={560} at={cue(vf.cue, 10, 40)} label={vf.photoLabel} />}
      {vf.assetName && (
        <div style={{ position: "absolute", left: CX, top: 1110, width: CW, padding: "24px 30px", borderRadius: 22, backgroundColor: color, border: `5px solid ${cream}`, transform: `scale(${pop(frame, assetAt, fps, 10)})` }}>
          <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 28, letterSpacing: 4, color: cream }}>{vf.assetLabel ?? `BRAND ASSET: ${(vf.assetType ?? "").toUpperCase()}`}</div>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 66, color: "#FFFFFF", textTransform: "uppercase" }}>{vf.assetName}</div>
        </div>
      )}
    </Finder>
  );
};

export const ViewfinderScene: React.FC<SceneProps> = (props) => {
  const mode = props.scene.vf?.mode ?? "hook";
  const M = { hook: Hook, photos: Photos, take: Take, replies: Replies, poll: Poll, gen: Gen, lesson: Lesson }[mode];
  return <M {...props} />;
};
