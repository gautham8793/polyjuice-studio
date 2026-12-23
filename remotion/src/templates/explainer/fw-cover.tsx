// Meta (Instagram / Facebook Reels) cover for an `fw` framework reel: 1080x1920, one frame.
// Everything that matters sits inside y 300–1620, so it survives the 4:5 feed crop (y 285–1635)
// and the 3:4 profile-grid crop (y 240–1680). Built from the project's own data: the hook's
// onScreenText, the framework letters and colours, the example photos and the "#5" tease.
import { AbsoluteFill, Img, staticFile } from "remotion";
import { EmphasisText } from "../../components/EmphasisText";
import { assetSrc } from "../../components/SceneVisual";
import { resolveTheme, ThemeProvider, useTheme } from "../../theme";
import type { Brand, FwStage, Project } from "../../types";
import { Backdrop } from "./aida";

export type FwCoverProps = { project?: Project; brand?: Brand; projectPath: string; presetId?: string; subline?: string; kicker?: string; heading?: string; hook?: string; badge?: string; benefit?: string };

const INK = "#0B1622";
const TEAL = "#1696A3";

export const FwCover: React.FC<FwCoverProps> = (props) => {
  if (!props.project || !props.brand) return null;
  return (
    <ThemeProvider value={resolveTheme(props.brand, props.presetId)}>
      <Cover {...props} project={props.project} />
    </ThemeProvider>
  );
};

const Cover: React.FC<FwCoverProps & { project: Project }> = ({ project, projectPath, subline, hook: hookText, badge, benefit }) => {
  const theme = useTheme();
  const hook = project.scenes.find((s) => s.fw?.stages) ?? project.scenes[0];
  const stages: FwStage[] = hook.fw?.stages ?? [];
  const name = hook.fw?.name ?? stages.map((s) => s.letter).join("");
  const exs = project.scenes.filter((s) => s.fw?.mode === "example");
  const photo = (i: number) => {
    const v = exs[i]?.visual;
    return v?.asset ? assetSrc(v.asset, projectPath) : null;
  };
  const n = Math.max(1, stages.length);
  const tileGap = n > 4 ? 12 : 18;
  const tileW = (960 - tileGap * (n - 1)) / n;
  const picks = [0, 2, 4].filter((i) => i < exs.length);
  const first = stages[0]?.color ?? TEAL;

  return (
    <AbsoluteFill style={{ backgroundColor: "#FFFFFF", overflow: "hidden" }}>
      <Backdrop badge={String(exs.length || 5)} />

      {/* heading: "<NAME> FRAMEWORK" */}
      <div style={{ position: "absolute", top: 290, left: 40, right: 40, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: Math.min(76, Math.round(1500 / (name.length + 10))), lineHeight: 1, letterSpacing: 2, color: INK, whiteSpace: "nowrap" }}>
          <span style={{ color: first }}>{name}</span> FRAMEWORK
        </div>
        <div style={{ marginTop: 10, width: 260, height: 10, borderRadius: 5, background: `linear-gradient(90deg, ${stages.map((s) => s.color).join(", ")})` }} />
      </div>

      {/* hook */}
      <div style={{ position: "absolute", top: 412, left: 50, right: 50, textAlign: "center", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 98, lineHeight: 1.0, color: INK, textTransform: "uppercase", letterSpacing: -1 }}>
        <EmphasisText text={hookText ?? hook.onScreenText} emphasisColor={first} />
      </div>

      {/* benefit */}
      {benefit && (
        <div style={{ position: "absolute", top: 622, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 26px", borderRadius: 999, backgroundColor: "#E2F6F1", border: "4px solid #0FA88A", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 34, color: "#08594A", whiteSpace: "nowrap" }}>
            <span style={{ fontSize: 34 }}>✅</span> {benefit}
          </div>
        </div>
      )}

      {/* framework letters */}
      <div style={{ position: "absolute", top: benefit ? 718 : 650, left: 60, right: 60, display: "flex", gap: tileGap }}>
        {stages.map((s, i) => (
          <div key={i} style={{ width: tileW, height: benefit ? 176 : 200, borderRadius: 28, backgroundColor: s.color, border: "6px solid #FFFFFF", boxShadow: `0 16px 32px ${s.color}66`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `rotate(${(i % 2 ? 1 : -1) * 3}deg) translateY(${i % 2 ? 10 : 0}px)` }}>
            <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: (n > 4 ? 96 : 120) * (benefit ? 0.88 : 1), lineHeight: 1, color: "#FFFFFF" }}>{s.letter}</div>
            <div style={{ marginTop: 6, fontFamily: theme.bodyFont, fontWeight: 900, fontSize: n > 5 ? 17 : n > 4 ? 19 : 24, color: "#FFFFFFEE", whiteSpace: "nowrap", letterSpacing: 0.5 }}>{(s.short ?? s.word).toUpperCase()}</div>
          </div>
        ))}
      </div>

      {/* fanned example photos */}
      {picks.map((idx, k) => {
        const src = photo(idx);
        const ex = exs[idx]?.fw?.example;
        const rot = [-9, 0, 9][k];
        const x = [95, 330, 565][k];
        const y = (benefit ? [985, 950, 985] : [960, 925, 960])[k];
        return (
          <div key={idx} style={{ position: "absolute", left: x, top: y, width: 420, height: benefit ? 440 : 470, borderRadius: 30, overflow: "hidden", border: "8px solid #FFFFFF", boxShadow: "0 24px 50px #0B162240", transform: `rotate(${rot}deg)`, zIndex: k === 1 ? 2 : 1, backgroundColor: "#E6ECF1" }}>
            {src && <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "50px 18px 16px", background: "linear-gradient(180deg, transparent, #000000CC)" }}>
              <div style={{ fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 24, color: "#FFFFFF", letterSpacing: 1 }}>{ex?.emoji} {(ex?.short ?? ex?.industry ?? "").toUpperCase()}</div>
            </div>
          </div>
        );
      })}

      {/* sticker: examples count */}
      <div style={{ position: "absolute", left: 40, top: benefit ? 925 : 900, zIndex: 3, transform: "rotate(-10deg)", padding: "14px 26px", borderRadius: 20, backgroundColor: "#FFD23F", border: "5px solid #FFFFFF", boxShadow: "0 12px 26px #0B162233", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 44, lineHeight: 1, color: INK, textAlign: "center" }}>
        {exs.length || 5} INDUSTRY
        <br />
        EXAMPLES
      </div>

      {/* "#5" tease */}
      {(badge ?? hook.fw?.badge) && (
        <div style={{ position: "absolute", top: benefit ? 1395 : 1405, left: 0, right: 0, display: "flex", justifyContent: "center", zIndex: 4 }}>
          <div style={{ padding: "14px 30px", borderRadius: 18, backgroundColor: "#E5383B", border: "5px solid #FFFFFF", boxShadow: "0 14px 30px #E5383B66", fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 44, color: "#FFFFFF", transform: "rotate(-2deg)", whiteSpace: "nowrap" }}>{badge ?? hook.fw?.badge}</div>
        </div>
      )}

      {/* brand row */}
      <div style={{ position: "absolute", top: benefit ? 1505 : 1515, left: 60, right: 60, display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ width: 92, height: 92, minWidth: 92, borderRadius: 46, backgroundColor: "#FFFFFF", border: `4px solid ${TEAL}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 8px 20px ${TEAL}44` }}>
          <Img src={staticFile(theme.logo)} style={{ width: 76, height: 76 }} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: theme.headlineFont, fontWeight: 900, fontSize: 40, lineHeight: 1, color: INK }}>{theme.channelName}</div>
          <div style={{ marginTop: 4, fontFamily: theme.bodyFont, fontWeight: 800, fontSize: 27, color: TEAL, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{subline ?? "5 industries · one formula"}</div>
        </div>
        <div style={{ padding: "14px 24px", borderRadius: 999, backgroundColor: INK, color: "#FFFFFF", fontFamily: theme.bodyFont, fontWeight: 900, fontSize: 30, whiteSpace: "nowrap" }}>SAVE 🔖</div>
      </div>
    </AbsoluteFill>
  );
};
