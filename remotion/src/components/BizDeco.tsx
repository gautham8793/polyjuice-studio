// Business elements drawn behind a cut-out subject (harsh, Dec 22 2026: "background should relevant business
// elements"). Line icons in Ads Easy Media colours (no emojis), set around the edges so the person's face stays clear,
// each drifting gently. Themes: resume / editing / photo.
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export type DecoTheme = "resume" | "editing" | "photo" | "wedding" | "website" | "assistant" | "automation" | "ledger";

const ICONS: Record<string, (c: string, a: string) => React.ReactElement> = {
  doc: (c, a) => (<g><rect x="14" y="6" width="72" height="88" rx="8" fill="none" stroke={c} strokeWidth="5" /><circle cx="34" cy="28" r="8" fill={a} /><path d="M48 24h26M48 34h18M26 52h48M26 64h48M26 76h32" stroke={c} strokeWidth="5" strokeLinecap="round" /></g>),
  pen: (c, a) => (<g><path d="M22 78 L70 30 L80 40 L32 88 L18 92 Z" fill="none" stroke={c} strokeWidth="5" strokeLinejoin="round" /><path d="M64 36 L74 46" stroke={a} strokeWidth="6" /></g>),
  laptop: (c, a) => (<g><rect x="18" y="20" width="64" height="44" rx="5" fill="none" stroke={c} strokeWidth="5" /><path d="M8 74h84l-6 8H14z" fill={c} /><path d="M30 46l10-10 8 8 12-14" fill="none" stroke={a} strokeWidth="5" strokeLinecap="round" /></g>),
  case: (c, a) => (<g><rect x="12" y="30" width="76" height="54" rx="8" fill="none" stroke={c} strokeWidth="5" /><path d="M36 30v-8a6 6 0 0 1 6-6h16a6 6 0 0 1 6 6v8" fill="none" stroke={c} strokeWidth="5" /><rect x="44" y="50" width="12" height="10" rx="2" fill={a} /></g>),
  coin: (c, a) => (<g><circle cx="50" cy="50" r="38" fill="none" stroke={a} strokeWidth="6" /><path d="M36 32h28M36 44h28M44 32c18 0 18 24 0 24h-6l22 22" fill="none" stroke={c} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></g>),
  check: (c, a) => (<g><circle cx="50" cy="50" r="38" fill="none" stroke={c} strokeWidth="5" /><path d="M32 52l12 12 24-28" fill="none" stroke={a} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /></g>),
  phone: (c, a) => (<g><rect x="28" y="6" width="44" height="88" rx="9" fill="none" stroke={c} strokeWidth="5" /><path d="M44 50 L60 40 L60 60 Z" transform="translate(-8 0)" fill={a} /><path d="M44 84h12" stroke={c} strokeWidth="5" strokeLinecap="round" /></g>),
  film: (c, a) => (<g><rect x="10" y="22" width="80" height="56" rx="6" fill="none" stroke={c} strokeWidth="5" />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={16 + i * 15} y="27" width="8" height="7" rx="1.5" fill={c} />)}{[0, 1, 2, 3, 4].map((i) => <rect key={`b${i}`} x={16 + i * 15} y="66" width="8" height="7" rx="1.5" fill={c} />)}<path d="M44 40 L60 50 L44 60 Z" fill={a} /></g>),
  play: (c, a) => (<g><circle cx="50" cy="50" r="38" fill="none" stroke={c} strokeWidth="5" /><path d="M42 34 L68 50 L42 66 Z" fill={a} /></g>),
  timeline: (c, a) => (<g><rect x="8" y="26" width="34" height="14" rx="4" fill={a} /><rect x="46" y="26" width="46" height="14" rx="4" fill="none" stroke={c} strokeWidth="4" /><rect x="8" y="48" width="52" height="14" rx="4" fill="none" stroke={c} strokeWidth="4" /><rect x="64" y="48" width="28" height="14" rx="4" fill={a} /><path d="M54 16v74" stroke={c} strokeWidth="4" /><path d="M8 76h84" stroke={c} strokeWidth="4" strokeDasharray="4 6" /></g>),
  mic: (c, a) => (<g><rect x="36" y="8" width="28" height="48" rx="14" fill="none" stroke={c} strokeWidth="5" /><path d="M24 46a26 26 0 0 0 52 0M50 72v18M36 90h28" fill="none" stroke={c} strokeWidth="5" strokeLinecap="round" /><path d="M44 24h12M44 34h12" stroke={a} strokeWidth="4" strokeLinecap="round" /></g>),
  scissors: (c, a) => (<g><circle cx="26" cy="72" r="12" fill="none" stroke={c} strokeWidth="5" /><circle cx="74" cy="72" r="12" fill="none" stroke={c} strokeWidth="5" /><path d="M34 62 L72 12 M66 62 L28 12" stroke={c} strokeWidth="5" strokeLinecap="round" /><circle cx="50" cy="40" r="4" fill={a} /></g>),
  camera: (c, a) => (<g><rect x="8" y="28" width="84" height="56" rx="10" fill="none" stroke={c} strokeWidth="5" /><path d="M34 28l6-12h20l6 12" fill="none" stroke={c} strokeWidth="5" strokeLinejoin="round" /><circle cx="50" cy="56" r="17" fill="none" stroke={a} strokeWidth="6" /><circle cx="78" cy="40" r="3.5" fill={c} /></g>),
  aperture: (c, a) => (<g><circle cx="50" cy="50" r="38" fill="none" stroke={c} strokeWidth="5" />{[0, 60, 120, 180, 240, 300].map((d) => <path key={d} d="M50 12 L66 44" stroke={d % 120 ? c : a} strokeWidth="5" strokeLinecap="round" transform={`rotate(${d} 50 50)`} />)}</g>),
  softbox: (c, a) => (<g><path d="M14 14h52l20 30-20 30H14z" fill="none" stroke={c} strokeWidth="5" strokeLinejoin="round" /><path d="M30 30h26M30 44h34M30 58h26" stroke={a} strokeWidth="4" strokeLinecap="round" /><path d="M40 74v20M28 94h24" stroke={c} strokeWidth="5" strokeLinecap="round" /></g>),
  box: (c, a) => (<g><path d="M50 10 L86 28 L86 70 L50 90 L14 70 L14 28 Z" fill="none" stroke={c} strokeWidth="5" strokeLinejoin="round" /><path d="M14 28 L50 46 L86 28 M50 46 V90" fill="none" stroke={c} strokeWidth="5" /><path d="M32 19 L68 37" stroke={a} strokeWidth="6" /></g>),
  ring: (c, a) => (<g><circle cx="50" cy="60" r="28" fill="none" stroke={c} strokeWidth="6" /><path d="M38 30 L50 12 L62 30 L50 40 Z" fill={a} /></g>),
  tripod: (c, a) => (<g><rect x="30" y="8" width="40" height="22" rx="5" fill="none" stroke={c} strokeWidth="5" /><circle cx="50" cy="19" r="5" fill={a} /><path d="M50 30v20M50 50 L22 92M50 50 L78 92M50 50v42" stroke={c} strokeWidth="5" strokeLinecap="round" /></g>),
  envelope: (c, a) => (<g><rect x="10" y="24" width="80" height="56" rx="6" fill="none" stroke={c} strokeWidth="5" /><path d="M10 28 L50 56 L90 28" fill="none" stroke={c} strokeWidth="5" strokeLinejoin="round" /><circle cx="50" cy="58" r="8" fill={a} /></g>),
  calendar: (c, a) => (<g><rect x="14" y="20" width="72" height="66" rx="8" fill="none" stroke={c} strokeWidth="5" /><path d="M14 40h72M34 12v16M66 12v16" stroke={c} strokeWidth="5" strokeLinecap="round" /><path d="M50 74 C34 62 38 50 46 52 C50 53 50 57 50 57 C50 57 50 53 54 52 C62 50 66 62 50 74 Z" fill={a} /></g>),
  pin: (c, a) => (<g><path d="M50 92 C30 64 22 52 22 38 A28 28 0 0 1 78 38 C78 52 70 64 50 92 Z" fill="none" stroke={c} strokeWidth="5" /><circle cx="50" cy="38" r="10" fill={a} /></g>),
  music: (c, a) => (<g><path d="M36 74 V22 L78 14 V64" fill="none" stroke={c} strokeWidth="5" strokeLinejoin="round" /><circle cx="28" cy="76" r="10" fill={a} /><circle cx="70" cy="66" r="10" fill={a} /></g>),
  diya: (c, a) => (<g><path d="M14 58 Q50 90 86 58 Z" fill="none" stroke={c} strokeWidth="5" strokeLinejoin="round" /><path d="M50 52 C40 40 46 26 50 16 C54 26 60 40 50 52 Z" fill={a} /></g>),
  browser: (c, a) => (<g><rect x="8" y="16" width="84" height="68" rx="8" fill="none" stroke={c} strokeWidth="5" /><path d="M8 34h84" stroke={c} strokeWidth="5" /><circle cx="20" cy="25" r="3.5" fill={a} /><circle cx="31" cy="25" r="3.5" fill={c} /><rect x="20" y="46" width="34" height="24" rx="3" fill={a} /><path d="M62 50h20M62 60h14" stroke={c} strokeWidth="5" strokeLinecap="round" /></g>),
  cursor: (c, a) => (<g><path d="M26 12 L26 78 L42 62 L54 88 L64 84 L52 58 L74 58 Z" fill="none" stroke={c} strokeWidth="5" strokeLinejoin="round" /><circle cx="76" cy="20" r="7" fill={a} /></g>),
  code: (c, a) => (<g><path d="M34 26 L12 50 L34 74 M66 26 L88 50 L66 74" fill="none" stroke={c} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /><path d="M56 20 L44 80" stroke={a} strokeWidth="6" strokeLinecap="round" /></g>),
  clock: (c, a) => (<g><circle cx="50" cy="50" r="38" fill="none" stroke={c} strokeWidth="5" /><path d="M50 26 V50 L66 60" fill="none" stroke={a} strokeWidth="6" strokeLinecap="round" /></g>),
  headset: (c, a) => (<g><path d="M18 60 V48 a32 32 0 0 1 64 0 V60" fill="none" stroke={c} strokeWidth="5" /><rect x="12" y="54" width="16" height="26" rx="6" fill={a} /><rect x="72" y="54" width="16" height="26" rx="6" fill={a} /><path d="M80 80 Q80 92 58 92" fill="none" stroke={c} strokeWidth="5" strokeLinecap="round" /></g>),
  sheet: (c, a) => (<g><rect x="12" y="12" width="76" height="76" rx="8" fill="none" stroke={c} strokeWidth="5" /><path d="M12 36h76M12 60h76M40 12v76" stroke={c} strokeWidth="4" /><path d="M18 24l5 5 9-10" fill="none" stroke={a} strokeWidth="5" strokeLinecap="round" /><path d="M18 48l5 5 9-10" fill="none" stroke={a} strokeWidth="5" strokeLinecap="round" /></g>),
  chat: (c, a) => (<g><path d="M12 20 h62 a8 8 0 0 1 8 8 v30 a8 8 0 0 1 -8 8 H40 L24 80 V66 H20 a8 8 0 0 1 -8 -8 V28 a8 8 0 0 1 8 -8 Z" fill="none" stroke={c} strokeWidth="5" strokeLinejoin="round" /><circle cx="34" cy="43" r="5" fill={a} /><circle cx="48" cy="43" r="5" fill={a} /><circle cx="62" cy="43" r="5" fill={a} /></g>),
  flow: (c, a) => (<g><rect x="34" y="6" width="32" height="20" rx="6" fill={a} /><rect x="8" y="70" width="32" height="20" rx="6" fill="none" stroke={c} strokeWidth="5" /><rect x="60" y="70" width="32" height="20" rx="6" fill="none" stroke={c} strokeWidth="5" /><path d="M50 26 V46 M24 70 V48 H76 V70" fill="none" stroke={c} strokeWidth="5" strokeLinejoin="round" /></g>),
  calc: (c, a) => (<g><rect x="20" y="8" width="60" height="84" rx="9" fill="none" stroke={c} strokeWidth="5" /><rect x="30" y="18" width="40" height="18" rx="3" fill={a} />{[0, 1, 2].map((r) => [0, 1, 2].map((q) => <rect key={`${r}${q}`} x={30 + q * 14} y={46 + r * 14} width="10" height="9" rx="2" fill={c} />))}</g>),
  receipt: (c, a) => (<g><path d="M22 8 H78 V92 L70 86 L62 92 L54 86 L46 92 L38 86 L30 92 L22 86 Z" fill="none" stroke={c} strokeWidth="5" strokeLinejoin="round" /><path d="M34 28h32M34 42h32M34 56h20" stroke={c} strokeWidth="5" strokeLinecap="round" /><circle cx="62" cy="68" r="7" fill={a} /></g>),
  chart: (c, a) => (<g><path d="M12 86 H90 M12 86 V12" stroke={c} strokeWidth="5" strokeLinecap="round" /><rect x="24" y="56" width="12" height="24" rx="2" fill={c} /><rect x="44" y="40" width="12" height="40" rx="2" fill={c} /><rect x="64" y="22" width="12" height="58" rx="2" fill={a} /></g>),
  frame: (c, a) => (<g><rect x="10" y="16" width="80" height="68" rx="6" fill="none" stroke={c} strokeWidth="5" /><path d="M16 74 L40 48 L56 64 L66 54 L84 74" fill="none" stroke={c} strokeWidth="5" strokeLinejoin="round" /><circle cx="68" cy="34" r="7" fill={a} /></g>),
};

const SETS: Record<DecoTheme, string[]> = {
  resume: ["doc", "pen", "laptop", "case", "coin", "check"],
  editing: ["phone", "film", "play", "timeline", "mic", "scissors"],
  photo: ["camera", "aperture", "softbox", "box", "ring", "tripod", "frame"],
  website: ["browser", "phone", "cursor", "code", "check", "laptop", "coin"],
  ledger: ["receipt", "calc", "chart", "sheet", "coin", "check", "calendar"],
  automation: ["chat", "flow", "phone", "calendar", "clock", "check", "coin"],
  assistant: ["envelope", "calendar", "headset", "sheet", "clock", "chat", "check", "laptop"],
  wedding: ["envelope", "ring", "calendar", "phone", "pin", "music", "diya"],
};

// slots around the subject (fractions of the box): left and right columns + top corners, never the centre
const SLOTS = [
  { x: 0.04, y: 0.16, s: 1.0, r: -10 }, { x: 0.82, y: 0.12, s: 0.9, r: 8 },
  { x: 0.06, y: 0.5, s: 0.8, r: 6 }, { x: 0.84, y: 0.46, s: 1.05, r: -6 },
  { x: 0.2, y: 0.04, s: 0.62, r: 12 }, { x: 0.68, y: 0.03, s: 0.62, r: -12 },
  { x: 0.16, y: 0.33, s: 0.55, r: -4 },
];

export const BizDeco: React.FC<{ theme: DecoTheme; dark?: boolean; size?: number; maxY?: number; seed?: number }> = ({ theme, dark = true, size = 120, maxY = 1, seed = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const icons = SETS[theme];
  const c = dark ? "#FFFFFF59" : "#0B162240";
  const a = dark ? "#32CEADCC" : "#1A88D9AA";
  return (
    <>
      {SLOTS.map((sl, i) => {
        const name = icons[(i + seed) % icons.length];
        const k = spring({ frame: frame - 6 - i * 4, fps, config: { damping: 16, mass: 0.7 } });
        const dy = Math.sin(frame / 26 + i * 1.7) * 8;
        const sz = size * sl.s;
        return (
          <svg key={i} viewBox="0 0 100 100" width={sz} height={sz} style={{ position: "absolute", left: `${sl.x * 100}%`, top: `${sl.y * maxY * 100}%`, transform: `translateY(${dy + (1 - k) * 30}px) rotate(${sl.r + Math.sin(frame / 40 + i) * 3}deg) scale(${interpolate(k, [0, 1], [0.6, 1])})`, opacity: Math.min(1, k * 1.3) }}>
            {ICONS[name](c, a)}
          </svg>
        );
      })}
    </>
  );
};
