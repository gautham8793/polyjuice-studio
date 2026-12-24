// AnimStyleCompilation: the "10 Claude Animation styles" reel (1080x1920 @ 30 fps).
// Black background, title on top, a numbered list on the left and a 9:16 card on the right that
// plays each style's clip for ~1.2 s with a horizontal wipe, then a 3x2 grid of 6 clips.
// Clips are the owner's own image-to-video renders: library/animation-styles/clips/<id>.mp4.
// A missing clip becomes a coloured placeholder card, so the reel previews and renders without them.
// Music only (optional `music`); the clips are always muted. No sound effects.
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  type CalculateMetadataFunction,
} from "remotion";

const MONT = loadMontserrat("normal", { weights: ["600", "800", "900"], subsets: ["latin"] }).fontFamily;

export type AnimStyleItem = { id: string; name: string; clip: string | null; colors: [string, string] };
export type AnimStyleCompilationProps = {
  title: string;
  items: AnimStyleItem[] | null; // null = load library/animation-styles/styles.json + clips/<id>.mp4
  grid: string[]; // ids of the 6 clips in the end grid (falls back to the first 6)
  clipSeconds: number; // time each clip holds the card (~1.2 s)
  clipOffset: number; // seconds into each clip to start from (skip the still start frame)
  music: string | null;
  accent: string;
};

export const ANIM_COMP_DEFAULTS: AnimStyleCompilationProps = {
  title: "10 Claude Animation styles",
  items: null,
  grid: ["pixar-3d", "crayon", "needle-felt", "neon-lines", "tin-toy", "fairytale-anime"],
  clipSeconds: 1.2,
  clipOffset: 1,
  music: null,
  accent: "#00e5ff",
};

const FPS = 30;
const INTRO = 30; // title + list build
const GRID = 120; // end grid
const OUTRO_HOLD = 15;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const animSchedule = (p: AnimStyleCompilationProps) => {
  const seg = Math.round(p.clipSeconds * FPS);
  const n = p.items?.length ?? 10;
  const gridStart = INTRO + seg * n;
  return { seg, gridStart, total: gridStart + GRID + OUTRO_HOLD };
};

// Fill `items` from the library when the caller didn't pass them (Studio, plain renders).
export const calculateAnimStyleMetadata: CalculateMetadataFunction<AnimStyleCompilationProps> = async ({ props }) => {
  let items = props.items;
  if (!items) {
    const lib = await fetch(staticFile("library/animation-styles/styles.json")).then((r) => r.json());
    items = await Promise.all(
      (lib.styles as { id: string; name: string; colors: [string, string] }[]).map(async (s) => {
        const clip = `library/animation-styles/clips/${s.id}.mp4`;
        const ok = await fetch(staticFile(clip), { method: "HEAD" }).then((r) => r.ok && !(r.headers.get("content-type") ?? "").includes("html")).catch(() => false);
        return { id: s.id, name: s.name, colors: s.colors, clip: ok ? clip : null };
      }),
    );
  }
  const next = { ...props, items };
  return { props: next, durationInFrames: animSchedule(next).total };
};

// One clip, or its placeholder, filling its box.
const Clip: React.FC<{ item: AnimStyleItem; n: number; offset: number; small?: boolean }> = ({ item, n, offset, small }) => {
  const f = useCurrentFrame();
  if (item.clip)
    return (
      <OffthreadVideo
        src={staticFile(item.clip)}
        muted
        startFrom={Math.round(offset * FPS)}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
    );
  const drift = f * 0.6;
  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(${150 + drift * 0.3}deg, ${item.colors[0]}, ${item.colors[1]})`,
        alignItems: "center",
        justifyContent: "center",
        fontFamily: MONT,
        color: "#fff",
        textShadow: "0 2px 18px rgba(0,0,0,0.45)",
      }}
    >
      <AbsoluteFill
        style={{
          backgroundImage: "repeating-linear-gradient(115deg, rgba(255,255,255,0.10) 0 18px, transparent 18px 46px)",
          backgroundPosition: `${drift}px 0`,
        }}
      />
      <div style={{ fontSize: small ? 90 : 170, fontWeight: 900, lineHeight: 1 }}>{String(n).padStart(2, "0")}</div>
      <div style={{ fontSize: small ? 30 : 52, fontWeight: 800, marginTop: 12, textAlign: "center", padding: "0 20px" }}>{item.name}</div>
      <div style={{ fontSize: small ? 18 : 24, fontWeight: 600, marginTop: 14, opacity: 0.8, letterSpacing: 2 }}>CLIP PLACEHOLDER</div>
    </AbsoluteFill>
  );
};

// The card's current clip, revealed by a left-to-right wipe with a bright edge.
const WipeIn: React.FC<{ children: React.ReactNode; accent: string; first: boolean }> = ({ children, accent, first }) => {
  const f = useCurrentFrame();
  const p = first ? 1 : interpolate(f, [0, 8], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill style={{ clipPath: `inset(0 ${(1 - p) * 100}% 0 0)` }}>
      {children}
      {p < 1 && <div style={{ position: "absolute", top: 0, bottom: 0, left: `calc(${p * 100}% - 6px)`, width: 6, background: accent, boxShadow: `0 0 24px ${accent}` }} />}
    </AbsoluteFill>
  );
};

const CARD = { x: 500, y: 560, w: 520, h: Math.round((520 * 16) / 9) };
const LIST = { x: 60, y: 580, row: 92 };

export const AnimStyleCompilation: React.FC<AnimStyleCompilationProps> = (props) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const items = props.items ?? [];
  const { seg, gridStart } = animSchedule(props);
  // the highlight moves once the wipe is half way across
  const active = f < INTRO ? -1 : Math.min(items.length - 1, Math.max(0, Math.floor((f - INTRO - 4) / seg)));
  const inGrid = f >= gridStart;
  const titleIn = spring({ frame: f, fps, config: { damping: 16, stiffness: 140 } });
  const listOut = interpolate(f, [gridStart - 6, gridStart + 8], [1, 0], clamp);
  const gridIds = props.grid.filter((id) => items.some((i) => i.id === id));
  const grid = (gridIds.length === 6 ? gridIds.map((id) => items.find((i) => i.id === id)!) : items.slice(0, 6));
  const fadeOut = interpolate(f, [gridStart + GRID, gridStart + GRID + OUTRO_HOLD], [0, 0.9], clamp);
  const [title1, ...rest] = props.title.split(" ");

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", fontFamily: MONT, color: "#fff" }}>
      {props.music && <Audio src={staticFile(props.music)} volume={(t) => interpolate(t, [0, 15, gridStart + GRID - 10, gridStart + GRID + OUTRO_HOLD], [0, 0.8, 0.8, 0], clamp)} />}

      {/* Title */}
      <div
        style={{
          position: "absolute",
          top: 230,
          left: 60,
          right: 60,
          textAlign: "center",
          fontWeight: 900,
          fontSize: 92,
          lineHeight: 1.02,
          letterSpacing: -1,
          opacity: titleIn,
          transform: `translateY(${(1 - titleIn) * -40}px)`,
        }}
      >
        <span style={{ color: props.accent }}>{title1}</span> {rest.join(" ")}
      </div>

      {/* Numbered list */}
      {!inGrid || listOut > 0 ? (
        <div style={{ opacity: listOut }}>
          {items.map((it, i) => {
            const rowIn = spring({ frame: f - 4 - i * 2, fps, config: { damping: 18, stiffness: 160 } });
            const on = i === active;
            const done = i < active;
            return (
              <div
                key={it.id}
                style={{
                  position: "absolute",
                  left: LIST.x,
                  top: LIST.y + i * LIST.row,
                  width: CARD.x - LIST.x - 30,
                  height: LIST.row - 14,
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  paddingLeft: 14,
                  borderRadius: 14,
                  background: on ? "rgba(255,255,255,0.10)" : "transparent",
                  borderLeft: `6px solid ${on ? props.accent : "transparent"}`,
                  opacity: rowIn * (on ? 1 : done ? 0.55 : 0.35),
                  transform: `translateX(${(1 - rowIn) * -60}px) scale(${on ? 1.04 : 1})`,
                  transformOrigin: "left center",
                }}
              >
                <span style={{ fontSize: 34, fontWeight: 900, color: on ? props.accent : "#fff", width: 52 }}>{i + 1}.</span>
                <span style={{ fontSize: 31, fontWeight: on ? 800 : 600, whiteSpace: "nowrap" }}>{it.name}</span>
              </div>
            );
          })}
        </div>
      ) : null}

      {/* Card: one clip per segment, horizontal wipe between them */}
      {!inGrid && f >= INTRO - 10 && (
        <div
          style={{
            position: "absolute",
            left: CARD.x,
            top: CARD.y,
            width: CARD.w,
            height: CARD.h,
            borderRadius: 36,
            overflow: "hidden",
            background: "#111",
            boxShadow: `0 0 0 3px rgba(255,255,255,0.12), 0 30px 80px rgba(0,0,0,0.6)`,
            opacity: interpolate(f, [INTRO - 10, INTRO], [0, 1], clamp),
            transform: `scale(${interpolate(f, [INTRO - 10, INTRO], [0.92, 1], { ...clamp, easing: Easing.out(Easing.cubic) })})`,
          }}
        >
          {items.map((it, i) => (
            <Sequence key={it.id} from={INTRO + i * seg} durationInFrames={i === items.length - 1 ? seg : seg + 8} layout="none">
              <AbsoluteFill style={{ zIndex: i }}>
                <WipeIn accent={props.accent} first={i === 0}>
                  <Clip item={it} n={i + 1} offset={props.clipOffset} />
                </WipeIn>
              </AbsoluteFill>
            </Sequence>
          ))}
        </div>
      )}
      {!inGrid && active >= 0 && (
        <div style={{ position: "absolute", left: CARD.x, width: CARD.w, top: CARD.y + CARD.h + 26, textAlign: "center", fontSize: 38, fontWeight: 800 }}>
          <span style={{ color: props.accent }}>{active + 1}.</span> {items[active].name}
        </div>
      )}

      {/* End grid: 3 x 2 */}
      {inGrid && (
        <Sequence from={gridStart} layout="none">
          {grid.map((it, k) => {
            const col = k % 3;
            const row = Math.floor(k / 3);
            const w = 310;
            const h = Math.round((w * 16) / 9);
            const pop = spring({ frame: f - gridStart - k * 4, fps, config: { damping: 15, stiffness: 150 } });
            return (
              <div
                key={it.id}
                style={{
                  position: "absolute",
                  left: 45 + col * (w + 30),
                  top: 520 + row * (h + 40),
                  width: w,
                  height: h,
                  borderRadius: 24,
                  overflow: "hidden",
                  opacity: pop,
                  transform: `scale(${interpolate(pop, [0, 1], [0.8, 1])})`,
                  boxShadow: "0 0 0 2px rgba(255,255,255,0.14)",
                }}
              >
                <Clip item={it} n={items.indexOf(it) + 1} offset={props.clipOffset} small />
                <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "34px 14px 14px", fontSize: 24, fontWeight: 800, background: "linear-gradient(transparent, rgba(0,0,0,0.75))" }}>
                  {items.indexOf(it) + 1}. {it.name}
                </div>
              </div>
            );
          })}
        </Sequence>
      )}

      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fadeOut, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
