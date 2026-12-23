// Thumbnails for the "30 Din, 30 Brand Kahaniyan" series (Ads Easy Media), rendered as stills.
// BrandCover: 1080x1920 Instagram Reel cover; everything sits inside the 3:4 profile-grid crop
// (y 240..1680). BrandThumbYT: 1280x720 YouTube thumbnail.
// Design rules (harsh): white background in Ads Easy Media colours, Ads Easy Media logo on top,
// the featured brand's real logo (no brand-name text), its famous line as sub text, the photo
// shown whole (never cropped), a short hook, and a per-post "what you can learn" CTA.
import { AbsoluteFill, Img, staticFile } from "remotion";
import { loadFont as loadLeagueSpartan } from "@remotion/google-fonts/LeagueSpartan";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";

// Ads Easy Media brand palette (brand preset "main")
const NAVY = "#0B1622";
const BLUE = "#1A88D9";
const TEAL = "#32CEAD";
const INK2 = "#5B6B7C"; // secondary text on white

const HEAD = loadLeagueSpartan("normal", { weights: ["700", "800", "900"] }).fontFamily;
const BODY = loadMontserrat("normal", { weights: ["500", "600", "700", "800"] }).fontFamily;
const BODY_I = loadMontserrat("italic", { weights: ["600", "700"] }).fontFamily;

export type BrandThumbProps = {
  photo: string; // staticFile path inside the content root
  brand: string; // kept for file naming; not drawn
  hook: string; // "Ad nahi, *event* banaya!"  (*...* = accent)
  day: number; // not drawn
  color: string; // unused: thumbnails always use the Ads Easy Media palette
  logo: string; // Ads Easy Media round icon
  brandLogo?: string; // the featured brand's own logo
  tagline?: string; // famous ad line / tagline shown under the logo
  quote?: boolean; // wrap the tagline in quotes (true for real ad lines)
  logoZoom?: number; // enlarge logos whose files have wide empty margins (default 1)
  cta?: string; // per-post "what you can learn" line, 3-5 words
  photoWhite?: boolean; // product shot on white: plain white mat instead of the blurred fill
};

export const BRAND_THUMB_SAMPLE: BrandThumbProps = {
  photo: "projects/2027-01-day30-titan-brand-story/assets/edge.jpg",
  brand: "TITAN",
  hook: "Duniya ki *sabse patli* ghadi?",
  day: 30,
  color: TEAL,
  logo: "brand/logo/ads-easy-media-icon-round.png",
  brandLogo: "projects/2027-01-day30-titan-brand-story/assets/logo.png",
  tagline: "Titan Edge, sirf 3.5 mm",
  quote: false,
  logoZoom: 1.2,
  cta: "Product nahi, pal becho",
};

const balance = { textWrap: "balance" } as React.CSSProperties;
const plainLen = (t: string) => t.replace(/\*/g, "").length;

const Accent: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(/(\*[^*]+\*)/).map((part, i) =>
      part.startsWith("*") ? (
        <span key={i} style={{ color: BLUE }}>
          {part.slice(1, -1)}
        </span>
      ) : (
        <span key={i}>{part}</span>
      ),
    )}
  </>
);

// Soft white canvas: two faint brand glows, a fine dot grid, and a thin gradient rule top and bottom.
const Bg: React.FC = () => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 45% at 12% 8%, ${BLUE}1F 0%, transparent 70%), radial-gradient(ellipse 70% 45% at 92% 96%, ${TEAL}26 0%, transparent 70%), #FFFFFF` }}>
    <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(11,22,34,0.055) 1.6px, transparent 1.6px)", backgroundSize: "30px 30px" }} />
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 10, background: `linear-gradient(90deg, ${NAVY}, ${BLUE}, ${TEAL})` }} />
    <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 10, background: `linear-gradient(90deg, ${TEAL}, ${BLUE}, ${NAVY})` }} />
  </AbsoluteFill>
);

// Ads Easy Media header: round icon + wordmark, with hairlines either side.
const AemHeader: React.FC<{ size: number; logo: string; rules?: boolean }> = ({ size, logo, rules = true }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: size * 0.6 }}>
    {rules ? <div style={{ width: size * 2.6, height: 2, background: `linear-gradient(90deg, transparent, ${TEAL})` }} /> : null}
    <Img src={staticFile(logo)} style={{ width: size * 1.9, height: size * 1.9, borderRadius: "50%", background: "#fff", boxShadow: `0 0 0 2px ${BLUE}30, 0 4px 12px rgba(11,22,34,0.12)` }} />
    <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: size, letterSpacing: size * 0.16, color: NAVY, textTransform: "uppercase", whiteSpace: "nowrap" }}>
      Ads Easy <span style={{ color: BLUE }}>Media</span>
    </div>
    {rules ? <div style={{ width: size * 2.6, height: 2, background: `linear-gradient(90deg, ${TEAL}, transparent)` }} /> : null}
  </div>
);

// The featured brand's real logo on a white card with a hairline teal ring.
const LogoBadge: React.FC<{ src: string; w: number; h: number; zoom?: number }> = ({ src, w, h, zoom = 1 }) => (
  <div style={{ width: w, height: h, background: "#fff", borderRadius: h * 0.24, padding: h * 0.15, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", boxShadow: `0 0 0 2px ${TEAL}, 0 14px 32px rgba(11,22,34,0.12)` }}>
    <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "contain", transform: `scale(${zoom})` }} />
  </div>
);

const Tagline: React.FC<{ text?: string; quote?: boolean; size: number; align: "center" | "left" }> = ({ text, quote, size, align }) =>
  text ? (
    <div style={{ fontFamily: quote ? BODY_I : BODY, fontWeight: 600, fontStyle: quote ? "italic" : "normal", fontSize: size, lineHeight: 1.25, color: INK2, textAlign: align, ...balance }}>
      {quote ? `“${text}”` : text}
    </div>
  ) : null;

// The photo, shown whole: contain over a blurred copy, inside a white mat with a teal hairline.
const Photo: React.FC<{ src: string; radius: number; white?: boolean }> = ({ src, radius, white }) => (
  <div style={{ position: "absolute", inset: 0, borderRadius: radius, padding: 10, background: "#fff", boxShadow: `0 0 0 2px ${TEAL}88, 0 24px 48px rgba(11,22,34,0.18)` }}>
    <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: radius - 8, overflow: "hidden", backgroundColor: white ? "#fff" : NAVY }}>
      {white ? null : <Img src={staticFile(src)} style={{ position: "absolute", inset: -40, width: "calc(100% + 80px)", height: "calc(100% + 80px)", objectFit: "cover", filter: "blur(26px) brightness(0.55)" }} />}
      <Img src={staticFile(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain" }} />
    </div>
  </div>
);

// Per-post CTA: teal "SEEKHO" chip with a drawn play mark, then the lesson in white on navy.
const LearnCta: React.FC<{ text: string; size: number }> = ({ text, size }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: size * 0.6, background: NAVY, borderRadius: size * 2, padding: `${size * 0.42}px ${size * 1.0}px ${size * 0.42}px ${size * 0.42}px`, boxShadow: "0 12px 28px rgba(11,22,34,0.25)" }}>
    <div style={{ display: "flex", alignItems: "center", gap: size * 0.3, background: TEAL, borderRadius: size * 2, padding: `${size * 0.32}px ${size * 0.65}px ${size * 0.32}px ${size * 0.45}px` }}>
      <svg width={size * 0.9} height={size * 0.9} viewBox="0 0 20 20">
        <path d="M5 3 L17 10 L5 17 Z" fill={NAVY} />
      </svg>
      <span style={{ fontFamily: HEAD, fontWeight: 900, fontSize: size * 0.8, letterSpacing: 2, color: NAVY, textTransform: "uppercase", lineHeight: 1 }}>Seekho</span>
    </div>
    <span style={{ fontFamily: HEAD, fontWeight: 800, fontSize: size, letterSpacing: 0.5, color: "#fff", textTransform: "uppercase", whiteSpace: "nowrap", lineHeight: 1 }}>{text}</span>
  </div>
);

export const BrandCover: React.FC<BrandThumbProps> = ({ photo, hook, logo, brandLogo, tagline, quote, logoZoom, cta, photoWhite }) => (
  <AbsoluteFill>
    <Bg />
    <div style={{ position: "absolute", top: 262, left: 0, right: 0 }}>
      <AemHeader size={30} logo={logo} />
    </div>
    <div style={{ position: "absolute", top: 352, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      {brandLogo ? <LogoBadge src={brandLogo} w={440} h={156} zoom={logoZoom} /> : null}
    </div>
    <div style={{ position: "absolute", top: 528, left: 110, right: 110, height: 100, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Tagline text={tagline} quote={quote} size={40} align="center" />
    </div>
    <div style={{ position: "absolute", top: 650, left: 80, width: 920, height: 590 }}>
      <Photo src={photo} radius={34} white={photoWhite} />
    </div>
    <div style={{ position: "absolute", top: 1272, left: 70, right: 70, height: 200, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: HEAD, fontWeight: 900, fontSize: plainLen(hook) > 26 ? 80 : 92, lineHeight: 1.05, letterSpacing: 0.5, color: NAVY, textTransform: "uppercase", ...balance }}>
      <div>
        <Accent text={hook} />
      </div>
    </div>
    <div style={{ position: "absolute", top: 1512, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <LearnCta text={cta ?? ""} size={cta && cta.length > 22 ? 32 : 36} />
    </div>
  </AbsoluteFill>
);

export const BrandThumbYT: React.FC<BrandThumbProps> = ({ photo, hook, logo, brandLogo, tagline, quote, logoZoom, cta, photoWhite }) => (
  <AbsoluteFill>
    <Bg />
    <div style={{ position: "absolute", top: 46, left: 44, width: 540, height: 628 }}>
      <Photo src={photo} radius={28} white={photoWhite} />
    </div>
    <div style={{ position: "absolute", top: 50, left: 632, right: 48, bottom: 52, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <div>
        <div style={{ display: "flex" }}>
          <AemHeader size={18} logo={logo} rules={false} />
        </div>
        <div style={{ marginTop: 26 }}>{brandLogo ? <LogoBadge src={brandLogo} w={320} h={112} zoom={logoZoom} /> : null}</div>
        <div style={{ marginTop: 16 }}>
          <Tagline text={tagline} quote={quote} size={26} align="left" />
        </div>
      </div>
      <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: plainLen(hook) > 26 ? 50 : 58, lineHeight: 1.05, letterSpacing: 0.4, color: NAVY, textTransform: "uppercase", ...balance }}>
        <Accent text={hook} />
      </div>
      <div>
        <LearnCta text={cta ?? ""} size={cta && cta.length > 22 ? 22 : 25} />
      </div>
    </div>
  </AbsoluteFill>
);
