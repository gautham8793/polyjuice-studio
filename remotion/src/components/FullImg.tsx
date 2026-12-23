// Shows a whole photo, never cropped: the full image is fitted inside its box ("contain"), and the empty
// space around it is filled with a blurred, darkened copy of the same photo. A very gentle zoom keeps it
// alive without cutting anything off (max 3%). Use this for people and key photos (harsh: no half or cut
// pictures, the person must be clearly visible).
import { AbsoluteFill, Img, interpolate, useCurrentFrame } from "remotion";

export const FullImg: React.FC<{ src: string; from?: number; len?: number; filter?: string }> = ({ src, from = 0, len = 180, filter }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame - from, [0, len], [1, 1.03], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#000" }}>
      <Img src={src} style={{ position: "absolute", inset: -40, width: "calc(100% + 80px)", height: "calc(100% + 80px)", objectFit: "cover", filter: "blur(28px) brightness(0.55)" }} />
      <Img src={src} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", transform: `scale(${z})`, filter }} />
    </AbsoluteFill>
  );
};
