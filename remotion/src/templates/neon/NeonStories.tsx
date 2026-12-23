// The Neon Stack stories (1080x1920, 6 s loops). Plan rule: neon sign in the top half, the interactive
// sticker (quiz / poll / Add Yours / countdown / link) in the lower third, added in the Instagram app.
// So the lower third (about y 1220-1640) is left clear on purpose, and the top 220 px and bottom 260 px
// stay clear of Instagram's own UI. Frame 2 of each story is the follow-up.
import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { BRAND, BrandMark, BrandWordmark, BrickWall, clamp, flickerOn, Haze, LogoContext, mix, NEON, NeonText, pulse, SANS, TUBE } from "./NeonBrand";
import { Finish } from "./NeonParts";
import { QuoteSign } from "./NeonQuoteReel";
import { NamedIcon } from "./NeonShowIcons";

export type NeonStoryProps = {
  story: "s1" | "s2" | "s3" | "s4" | "s5" | "s6" | "s7" | "s8" | "s9";
  frame: 1 | 2;
  variant?: string;
  logoWordmark: string;
  logoMark: string;
  data: Record<string, unknown>;
};

export const STORY_FRAMES = 180;

const Kicker: React.FC<{ text: string; color: string; top?: number }> = ({ text, color, top = 280 }) => (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ padding: "12px 30px", borderRadius: 999, border: `2px solid ${color}99`, background: "rgba(0,0,0,0.45)", boxShadow: `0 0 20px ${color}44`, fontFamily: SANS, fontWeight: 700, fontSize: 34, letterSpacing: 8, color: mix("#ffffff", color, 0.3) }}>{text}</div>
  </div>
);

const Line: React.FC<{ text: string; top: number; size?: number; color?: string; opacity?: number }> = ({ text, top, size = 46, color = "#ffffffe6", opacity = 1 }) => (
  <div style={{ position: "absolute", top, left: 80, right: 80, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: size, lineHeight: 1.3, color, opacity }}>{text}</div>
);

// small brand lockup above Instagram's reply bar
const StoryBrand: React.FC = () => (
  <div style={{ position: "absolute", bottom: 270, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 12, opacity: 0.9 }}>
    <BrandMark height={52} glowK={0.4} />
    <BrandWordmark width={210} glowK={0.4} />
  </div>
);

const BlurBg: React.FC<{ src: string; pos?: string; tint: string }> = ({ src, pos = "50% 30%", tint }) => (
  <AbsoluteFill style={{ backgroundColor: "#05050a", overflow: "hidden" }}>
    <Img src={staticFile(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: "scale(1.2)", filter: "blur(22px) brightness(0.4) saturate(0.7)" }} />
    <AbsoluteFill style={{ background: tint, mixBlendMode: "color", opacity: 0.35 }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 60% at 50% 35%, transparent 35%, rgba(0,0,0,0.8) 100%)" }} />
  </AbsoluteFill>
);

// ---------- S1: 7 titles quiz (F1) ----------
const S1: React.FC<{ frame: 1 | 2; d: Record<string, string> }> = ({ frame, d }) => {
  const f = useCurrentFrame();
  if (frame === 1) {
    return (
      <AbsoluteFill>
        <BrickWall spill={NEON.lime} light={0.9} spillY={30} />
        <Haze f={f} tint={NEON.lime} amount={0.5} />
        <Kicker text={d.kicker} color={NEON.lime} />
        <div style={{ position: "absolute", top: 330, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <NeonText color={NEON.lime} size={680} on={flickerOn(f, 6) * pulse(f, 30, 0.3)}>
            7
          </NeonText>
        </div>
        <Line text={d.sub} top={1060} size={56} />
        <StoryBrand />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <BlurBg src={d.photo} tint={NEON.blue} />
      <Kicker text={d.kicker2} color={NEON.blue} />
      <div style={{ position: "absolute", top: 520, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <NeonText color={NEON.blue} size={170} on={flickerOn(f, 10)}>
          {d.answer}
        </NeonText>
      </div>
      <Line text={d.fact} top={760} size={50} />
      <Line text={d.link} top={1090} size={44} color={mix("#ffffff", BRAND.mint, 0.4)} opacity={interpolate(f, [24, 36], [0, 1], clamp)} />
      <StoryBrand />
    </AbsoluteFill>
  );
};

// ---------- S2: comfort show poll ----------
const S2: React.FC<{ frame: 1 | 2; d: Record<string, string>; variant?: string }> = ({ frame, d, variant }) => {
  const f = useCurrentFrame();
  const swap = [NEON.pink, NEON.blue, BRAND.violet, BRAND.mint];
  if (frame === 1) {
    const k = Math.floor(f / 14);
    const a = f < 70 ? swap[k % 4] : NEON.pink; // E4 colour swap, then each settles on its own colour
    const b = f < 70 ? swap[(k + 2) % 4] : NEON.blue;
    return (
      <AbsoluteFill>
        <BrickWall spill={BRAND.violet} light={0.8} spillY={34} />
        <Haze f={f} tint={BRAND.violet} amount={0.4} />
        <Kicker text={d.kicker} color={BRAND.violet} />
        <div style={{ position: "absolute", top: 420, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          <NeonText color={a} size={180} on={flickerOn(f, 4)}>
            {d.a}
          </NeonText>
          <NeonText color="#ffffff" size={80} on={flickerOn(f, 10)} glowK={0.5}>
            VS
          </NeonText>
          <NeonText color={b} size={150} on={flickerOn(f, 8)}>
            {d.b}
          </NeonText>
        </div>
        <StoryBrand />
      </AbsoluteFill>
    );
  }
  const win = variant === "b" ? d.b : d.a;
  const col = variant === "b" ? NEON.blue : NEON.pink;
  return (
    <AbsoluteFill>
      <BrickWall spill={col} light={0.9} spillY={34} />
      <Haze f={f} tint={col} amount={0.5} />
      <Kicker text={d.kicker2} color={col} />
      <div style={{ position: "absolute", top: 400, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <NamedIcon name="crownSmall" size={150} color={col} on={flickerOn(f, 4)} />
      </div>
      <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <NeonText color={col} size={win.length > 8 ? 150 : 190} on={flickerOn(f, 8) * pulse(f, 30, 0.25)}>
          {win}
        </NeonText>
      </div>
      <Line text={d.cta} top={900} size={52} />
      <StoryBrand />
    </AbsoluteFill>
  );
};

// ---------- S3: This is your sign (Add Yours) ----------
const S3: React.FC<{ frame: 1 | 2; d: Record<string, string> }> = ({ frame, d }) => {
  const f = useCurrentFrame();
  if (frame === 1) {
    return (
      <AbsoluteFill>
        <BrickWall spill={NEON.pink} light={0.9} spillY={34} />
        <Haze f={f} tint={NEON.pink} amount={0.5} />
        <Kicker text={d.kicker} color={NEON.pink} />
        <div style={{ position: "absolute", top: 430, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <QuoteSign text={d.sign} color={NEON.pink} on={flickerOn(f, 6)} width={920} f={f} cable={false} />
        </div>
        <Line text={d.sub} top={1020} size={48} />
        <StoryBrand />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <BrickWall spill={BRAND.mint} light={0.85} spillY={34} />
      <Haze f={f} tint={BRAND.mint} amount={0.4} />
      <Kicker text={d.kicker2} color={BRAND.mint} />
      <div style={{ position: "absolute", top: 420, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <QuoteSign text={d.reply} color={BRAND.mint} on={flickerOn(f, 6)} width={920} f={f} cable={false} />
      </div>
      <Line text={d.byline} top={1030} size={44} color="#ffffffb0" />
      <Line text={d.cta} top={1100} size={48} />
      <StoryBrand />
    </AbsoluteFill>
  );
};

// ---------- S4: New Year countdown ----------
const S4: React.FC<{ frame: 1 | 2; d: Record<string, string> }> = ({ frame, d }) => {
  const f = useCurrentFrame();
  const W = NEON.white;
  const confetti = Array.from({ length: 36 }).map((_, i) => {
    const x = (i * 197) % 1080;
    const y = ((i * 311 + f * (1.5 + (i % 4))) % 2100) - 100;
    const c = [NEON.pink, BRAND.mint, "#FFD34D", BRAND.violet][i % 4];
    return <div key={i} style={{ position: "absolute", left: x, top: y, width: 10, height: 18, borderRadius: 3, background: c, opacity: 0.55, transform: `rotate(${(f * 4 + i * 40) % 360}deg)`, boxShadow: `0 0 10px ${c}` }} />;
  });
  if (frame === 1) {
    return (
      <AbsoluteFill>
        <BrickWall spill="#FFD9A0" light={0.85} spillY={32} />
        <AbsoluteFill>{confetti}</AbsoluteFill>
        <Kicker text={d.kicker} color="#FFD34D" />
        <div style={{ position: "absolute", top: 420, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <NeonText color={W} size={330} on={flickerOn(f, 6) * pulse(f, 34, 0.18)} style={{ textShadow: `0 0 6px #fff, 0 0 20px #FFD9A0, 0 0 50px #FFB86B, 0 0 110px #FFB86B99`, letterSpacing: 6 }}>
            {d.year}
          </NeonText>
        </div>
        <Line text={d.sub} top={860} size={48} />
        <StoryBrand />
      </AbsoluteFill>
    );
  }
  const signs = (d.signs ?? "").split("/");
  const cols = [NEON.pink, "#FFD34D", BRAND.mint];
  return (
    <AbsoluteFill>
      <BrickWall spill={BRAND.violet} light={0.8} spillY={40} />
      <AbsoluteFill>{confetti}</AbsoluteFill>
      <Kicker text={d.kicker2} color={BRAND.violet} />
      <div style={{ position: "absolute", top: 360, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
        {signs.map((s, i) => (
          <QuoteSign key={i} text={s} color={cols[i % 3]} on={flickerOn(f, 4 + i * 8)} width={760} size={78} f={f + i * 11} cable={false} />
        ))}
      </div>
      <Line text={d.cta} top={1120} size={48} />
      <StoryBrand />
    </AbsoluteFill>
  );
};

// ---------- S5: cooker quiz (Indian TV) ----------
const S5: React.FC<{ frame: 1 | 2; d: Record<string, string> }> = ({ frame, d }) => {
  const f = useCurrentFrame();
  if (frame === 1) {
    const draw = interpolate(f, [8, 60], [0, 1], clamp);
    return (
      <AbsoluteFill>
        <BrickWall spill={NEON.pink} light={0.85} spillY={32} />
        <Haze f={f} tint={NEON.pink} amount={0.4} />
        <Kicker text={d.kicker} color={NEON.pink} />
        <div style={{ position: "absolute", top: 400, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <NamedIcon name="cooker" size={560} color={NEON.pink} draw={draw} on={draw > 0 ? 1 : 0} />
        </div>
        <Line text={d.sub} top={1040} size={52} />
        <StoryBrand />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <BrickWall spill={NEON.pink} light={0.9} spillY={34} />
      <Haze f={f} tint={NEON.pink} amount={0.5} />
      <Kicker text={d.kicker2} color={NEON.blue} />
      <div style={{ position: "absolute", top: 420, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <QuoteSign text={d.line} color={NEON.pink} on={flickerOn(f, 6)} width={940} f={f} cable={false} />
      </div>
      <div style={{ position: "absolute", top: 860, left: 60, right: 60, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, opacity: interpolate(f, [26, 38], [0, 1], clamp) }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: 10, color: mix("#ffffff", NEON.blue, 0.4) }}>ANSWER</div>
        <div style={{ fontFamily: TUBE, fontSize: 66, lineHeight: 1.1, textAlign: "center", color: mix("#ffffff", NEON.blue, 0.4), textShadow: `0 0 12px ${NEON.blue}, 0 0 30px ${NEON.blue}` }}>{d.answer}</div>
      </div>
      <Line text={d.link} top={1150} size={44} color={mix("#ffffff", BRAND.mint, 0.4)} opacity={interpolate(f, [34, 46], [0, 1], clamp)} />
      <StoryBrand />
    </AbsoluteFill>
  );
};

// ---------- S6–S9 shared: a neon line that "draws in" left to right (E2-style wipe) ----------
const Wipe: React.FC<{ f: number; start: number; len?: number; children: React.ReactNode }> = ({ f, start, len = 40, children }) => {
  const p = interpolate(f, [start, start + len], [0, 100], clamp);
  return <div style={{ clipPath: p >= 100 ? "none" : `inset(-60% ${(100 - p) * 1.25 - 25}% -60% -25%)` }}>{children}</div>;
};

// ---------- S6: next episode? (question box) ----------
const S6: React.FC<{ frame: 1 | 2; d: Record<string, string> }> = ({ frame, d }) => {
  const f = useCurrentFrame();
  if (frame === 1) {
    return (
      <AbsoluteFill>
        <BlurBg src={d.photo} tint={NEON.pink} />
        <Kicker text={d.kicker} color={NEON.pink} />
        <div style={{ position: "absolute", top: 470, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
          {d.title.split("|").map((l, i) => (
            <NeonText key={i} color={NEON.pink} size={i === 0 ? 190 : 170} on={flickerOn(f, 4 + i * 6) * pulse(f, 30, 0.3)}>
              {l}
            </NeonText>
          ))}
        </div>
        <Line text={d.sub} top={1000} size={52} />
        <StoryBrand />
      </AbsoluteFill>
    );
  }
  const picks = d.top3.split("~");
  const cols = [NEON.pink, NEON.blue, NEON.lime];
  return (
    <AbsoluteFill>
      <BlurBg src={d.photo} tint={BRAND.violet} />
      <Kicker text={d.kicker2} color={BRAND.mint} />
      <div style={{ position: "absolute", top: 360, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
        {picks.map((t, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 26 }}>
            <div style={{ fontFamily: TUBE, fontSize: 80, color: "#fff", textShadow: `0 0 14px ${cols[i]}`, width: 70 }}>{i + 1}</div>
            <QuoteSign text={t} color={cols[i]} on={flickerOn(f, 6 + i * 8)} width={800} size={64} f={f + i * 9} cable={false} />
          </div>
        ))}
      </div>
      <Line text={d.cta} top={1250} size={50} color={mix("#ffffff", BRAND.mint, 0.4)} opacity={interpolate(f, [30, 42], [0, 1], clamp)} />
      <StoryBrand />
    </AbsoluteFill>
  );
};

// ---------- S7: satisfaction slider (sign drawn in, then switched on) ----------
const S7: React.FC<{ frame: 1 | 2; d: Record<string, string> }> = ({ frame, d }) => {
  const f = useCurrentFrame();
  const col = NEON.pink;
  if (frame === 1) {
    const p = interpolate(f, [10, 120], [0, 100], clamp);
    const on = f >= 126 ? flickerOn(f, 126) : 0.12;
    return (
      <AbsoluteFill>
        <BlurBg src={d.photo} tint={col} />
        <Kicker text={d.kicker} color={col} />
        <div style={{ position: "absolute", top: 500, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <div style={{ position: "relative" }}>
            <div style={{ clipPath: p >= 100 ? "none" : `inset(-60% ${(100 - p) * 1.25 - 25}% -60% -25%)` }}>
              <QuoteSign text={d.sign} color={col} on={on} width={920} f={f} cable={false} />
            </div>
            {p > 0 && p < 100 ? (
              <div style={{ position: "absolute", top: 40, bottom: 40, left: `${p}%`, width: 10, marginLeft: -5, borderRadius: 5, background: "#fff", boxShadow: "0 0 20px #FFB070, 0 0 50px #FF7A2E" }} />
            ) : null}
          </div>
        </div>
        <Line text={d.sub} top={1000} size={52} />
        <StoryBrand />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <BlurBg src={d.photo2} tint={col} />
      <Kicker text={d.kicker2} color={BRAND.mint} />
      <div style={{ position: "absolute", top: 480, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <QuoteSign text={d.sign} color={col} on={flickerOn(f, 4) * pulse(f, 40, 0.1)} width={920} f={f} cable={false} />
      </div>
      <Line text={d.link} top={1000} size={46} color={mix("#ffffff", BRAND.mint, 0.4)} opacity={interpolate(f, [20, 32], [0, 1], clamp)} />
      <StoryBrand />
    </AbsoluteFill>
  );
};

// ---------- S8: Blue Ribbon quiz ----------
const S8: React.FC<{ frame: 1 | 2; d: Record<string, string> }> = ({ frame, d }) => {
  const f = useCurrentFrame();
  if (frame === 1) {
    return (
      <AbsoluteFill>
        <BlurBg src={d.photo} tint={NEON.lime} />
        <Kicker text={d.kicker} color={NEON.lime} />
        <div style={{ position: "absolute", top: 470, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
          {d.title.split("|").map((l, i) => (
            <Wipe key={i} f={f} start={8 + i * 34} len={34}>
              <NeonText color={NEON.lime} size={145} on={1}>
                {l}
              </NeonText>
            </Wipe>
          ))}
        </div>
        <Line text={d.sub} top={980} size={50} />
        <StoryBrand />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <BlurBg src={d.photo2} tint={NEON.pink} />
      <Kicker text={d.kicker2} color={NEON.pink} />
      <div style={{ position: "absolute", top: 440, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <NeonText color={NEON.pink} size={300} on={flickerOn(f, 6) * pulse(f, 34, 0.2)}>
          {d.answer}
        </NeonText>
      </div>
      <Line text={d.fact} top={820} size={48} />
      <Line text={d.link} top={1080} size={44} color={mix("#ffffff", BRAND.mint, 0.4)} opacity={interpolate(f, [26, 38], [0, 1], clamp)} />
      <StoryBrand />
    </AbsoluteFill>
  );
};

// ---------- S9: dip or no dip? (poll, E4 colour swap) ----------
const S9: React.FC<{ frame: 1 | 2; d: Record<string, string>; variant?: string }> = ({ frame, d, variant }) => {
  const f = useCurrentFrame();
  if (frame === 1) {
    const swap = f < 80 && Math.floor(f / 16) % 2 === 1;
    const a = swap ? NEON.blue : NEON.pink;
    const b = swap ? NEON.pink : NEON.blue;
    return (
      <AbsoluteFill>
        <BlurBg src={d.photo} tint={NEON.pink} />
        <Kicker text={d.kicker} color={NEON.pink} />
        <div style={{ position: "absolute", top: 450, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 0 }}>
          <NeonText color={a} size={230} on={flickerOn(f, 4)}>
            {d.a}
          </NeonText>
          <NeonText color="#ffffff" size={80} on={flickerOn(f, 10)} glowK={0.5}>
            YA
          </NeonText>
          <NeonText color={b} size={200} on={flickerOn(f, 8)}>
            {d.b}
          </NeonText>
        </div>
        <Line text={d.sub} top={1060} size={52} />
        <StoryBrand />
      </AbsoluteFill>
    );
  }
  const win = variant === "b" ? d.b : d.a;
  const col = variant === "b" ? NEON.blue : NEON.pink;
  return (
    <AbsoluteFill>
      <BlurBg src={d.photo} tint={col} />
      <Kicker text={d.kicker2} color={col} />
      <div style={{ position: "absolute", top: 400, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <NamedIcon name="crownSmall" size={150} color={col} on={flickerOn(f, 4)} />
      </div>
      <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <NeonText color={col} size={220} on={flickerOn(f, 8) * pulse(f, 30, 0.25)}>
          {win}
        </NeonText>
      </div>
      <Line text={variant === "b" ? d.resB : d.resA} top={860} size={50} />
      <Line text={d.link} top={1080} size={44} color={mix("#ffffff", BRAND.mint, 0.4)} opacity={interpolate(f, [26, 38], [0, 1], clamp)} />
      <StoryBrand />
    </AbsoluteFill>
  );
};

export const NeonStory: React.FC<NeonStoryProps> = ({ story, frame, variant, logoWordmark, logoMark, data }) => {
  const d = data as Record<string, string>;
  return (
    <LogoContext.Provider value={{ wordmark: logoWordmark, mark: logoMark }}>
      <AbsoluteFill style={{ backgroundColor: NEON.night }}>
        {story === "s1" ? <S1 frame={frame} d={d} /> : null}
        {story === "s2" ? <S2 frame={frame} d={d} variant={variant} /> : null}
        {story === "s3" ? <S3 frame={frame} d={d} /> : null}
        {story === "s4" ? <S4 frame={frame} d={d} /> : null}
        {story === "s5" ? <S5 frame={frame} d={d} /> : null}
        {story === "s6" ? <S6 frame={frame} d={d} /> : null}
        {story === "s7" ? <S7 frame={frame} d={d} /> : null}
        {story === "s8" ? <S8 frame={frame} d={d} /> : null}
        {story === "s9" ? <S9 frame={frame} d={d} variant={variant} /> : null}
        <Finish />
      </AbsoluteFill>
    </LogoContext.Provider>
  );
};
