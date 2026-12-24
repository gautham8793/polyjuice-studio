// A cut-out subject (transparent PNG made with tools/subject_cutout.js) on a clean Ads Easy Media backdrop:
// soft brand glow, a faint dot grid and a ground shadow. The subject is shown whole and sharp (never blurred,
// never cropped): fitted inside the box, standing on the bottom edge. harsh (Dec 22 2026): "no blur images",
// "proper cutout". Use <PhotoOrCutout> to pick this for .png assets and FullImg for ordinary photos.
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BizDeco, DecoTheme } from "./BizDeco";
import { FullImg } from "./FullImg";

export const CutoutImg: React.FC<{ src: string; tone?: "dark" | "light"; fill?: number; band?: number; deco?: DecoTheme; card?: boolean }> = ({ src, tone = "dark", fill = 0.9, band = 0, deco, card }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = spring({ frame: frame - 3, fps, config: { damping: 14, mass: 0.8 } });
  const float = Math.sin(frame / 22) * 4;
  const dark = tone === "dark";
  return (
    <AbsoluteFill style={{ overflow: "hidden", zIndex: 0, background: dark ? "radial-gradient(120% 90% at 50% 100%, #1B3A57 0%, #102338 45%, #0B1622 100%)" : "linear-gradient(160deg, #EEF6FD 0%, #E3F7F1 100%)" }}>
      <AbsoluteFill style={{ backgroundImage: `radial-gradient(${dark ? "#FFFFFF14" : "#0B162214"} 2px, transparent 2px)`, backgroundSize: "28px 28px" }} />
      <div style={{ position: "absolute", left: "50%", top: `${(1 - band) * 52}%`, width: band ? "58%" : "78%", aspectRatio: "1", transform: `translate(-50%, -50%) rotate(${frame * 0.15}deg)`, borderRadius: "50%", background: `conic-gradient(from 0deg, #1A88D9${dark ? "55" : "40"}, #32CEAD${dark ? "55" : "40"}, #1A88D9${dark ? "10" : "08"}, #32CEAD${dark ? "55" : "40"}, #1A88D9${dark ? "55" : "40"})`, opacity: 0.9 * Math.min(1, k * 1.4) }} />
      <div style={{ position: "absolute", left: "50%", top: `${(1 - band) * 52}%`, width: band ? "44%" : "60%", aspectRatio: "1", transform: "translate(-50%, -50%)", borderRadius: "50%", background: dark ? "radial-gradient(circle, #16314A 0%, #102338 70%)" : "radial-gradient(circle, #FFFFFF 0%, #F2F8FD 70%)" }} />
      {deco && <BizDeco theme={deco} dark={dark} maxY={1 - band} size={band ? 110 : 96} />}
      {band > 0 && <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${band * 100}%`, background: dark ? "linear-gradient(180deg, #0B162200 0%, #0B1622E6 22%, #0B1622 100%)" : "linear-gradient(180deg, #FFFFFF00 0%, #FFFFFFEE 22%)", zIndex: 1 }} />}
      <div style={{ position: "absolute", left: "18%", right: "18%", bottom: band ? undefined : 6, top: band ? `calc(${(1 - band) * 100}% - 30px)` : undefined, height: 40, borderRadius: "50%", background: `radial-gradient(ellipse, ${dark ? "#000000AA" : "#0B162244"} 0%, transparent 70%)` }} />
      {card ? (
        // owner-supplied small photo (harsh, Dec 22 2026: AEM 90-day visual pack): shown whole and near native size as a
        // framed print so it stays sharp, never stretched; two sibling prints of the same business fan out behind it
        <>
          {[-1, 1].map((side, i) => {
            const m = src.match(/pack-0(\d)\.jpg/);
            if (!m) return null;
            const sib = src.replace(/pack-0\d\.jpg/, `pack-0${((Number(m[1]) - 1 + (side < 0 ? 4 : 1)) % 5) + 1}.jpg`);
            const ks = spring({ frame: frame - 10 - i * 4, fps, config: { damping: 15, mass: 0.8 } });
            return <Img key={side} src={sib} style={{ position: "absolute", left: "50%", top: band ? "9%" : "12%", height: band ? `${(1 - band) * 100 - 14}%` : "74%", width: "auto", borderRadius: 14, border: "5px solid #FFFFFF", boxShadow: `0 12px 24px ${dark ? "#00000099" : "#0B162233"}`, transform: `translateX(calc(-50% + ${side * ks * (band ? 230 : 210)}px)) rotate(${side * ks * 9 + Math.sin(frame / 30 + i) * 1.2}deg)`, opacity: Math.min(1, ks * 1.4) * 0.92, filter: dark ? "brightness(0.8)" : "brightness(0.96)", zIndex: 1 }} />;
          })}
          <div style={{ position: "absolute", left: "50%", top: band ? "4%" : "6%", height: band ? `${(1 - band) * 100 - 3}%` : "88%", transform: `translateX(-50%) translateY(${(1 - k) * 60 + float}px) rotate(${(1 - k) * -6 + Math.sin(frame / 45) * 0.6}deg) scale(${0.9 + 0.1 * k})`, opacity: Math.min(1, k * 1.6), zIndex: 2 }}>
            <Img src={src} style={{ height: "100%", width: "auto", display: "block", borderRadius: 18, border: "7px solid #FFFFFF", boxShadow: `0 22px 44px ${dark ? "#000000BB" : "#0B162244"}` }} />
            <div style={{ position: "absolute", inset: 7, borderRadius: 12, overflow: "hidden", pointerEvents: "none" }}>
              <div style={{ position: "absolute", top: "-20%", bottom: "-20%", width: "40%", left: `${interpolate(frame, [14, 40], [-60, 160], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}%`, background: "linear-gradient(90deg, transparent, #FFFFFF88, transparent)", transform: "skewX(-18deg)" }} />
            </div>
            <div style={{ position: "absolute", left: "50%", top: -14, width: 90, height: 26, transform: "translateX(-50%) rotate(-3deg)", background: "linear-gradient(90deg, #32CEADCC, #1A88D9CC)", borderRadius: 4, boxShadow: "0 4px 8px #00000033" }} />
          </div>
        </>
      ) : <Img src={src} style={{ position: "absolute", left: `${(1 - fill) * 50}%`, width: `${fill * 100}%`, bottom: band ? `${band * 100 - 6}%` : 14, height: `${fill * (1 - band) * 100 + (band ? 4 : 0)}%`, WebkitMaskImage: band ? "linear-gradient(180deg, #000 82%, transparent 100%)" : undefined, objectFit: "contain", objectPosition: "50% 100%", transform: `translateY(${(1 - k) * 60 + float}px) scale(${0.92 + 0.08 * k})`, transformOrigin: "50% 100%", opacity: Math.min(1, k * 1.6), filter: `drop-shadow(0 14px 18px ${dark ? "#00000088" : "#0B162233"})` }} />}
    </AbsoluteFill>
  );
};

export const PhotoOrCutout: React.FC<{ src: string; tone?: "dark" | "light"; fill?: number; band?: number; deco?: DecoTheme }> = ({ src, tone, fill, band, deco }) =>
  /\.png(\?|$)/i.test(src) ? <CutoutImg src={src} tone={tone} fill={fill} band={band} deco={deco} />
  : deco ? <CutoutImg src={src} tone={tone} band={band} deco={deco} card /> : <FullImg src={src} />;
