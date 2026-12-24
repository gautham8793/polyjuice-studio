import { useEffect, useState } from "react";
import { api, type AnimStyle, type AnimStyleLibrary, type StyleReelInfo } from "./api";
import { claudeRewriteRequest, type Custom, customImagePrompt, customMotionPrompt, DEFAULT_CUSTOM, type Pronoun } from "./animPrompts";

// Animation styles (#/styles): the owner's "10 viral animation styles" guide. The studio only
// prepares prompts and edits the clips; image and video generation happen in the owner's own tools.

const FIELDS: { key: keyof Custom; label: string; rows?: number; hint?: string }[] = [
  { key: "who", label: "Who (short, used in every restyle)", hint: "e.g. young man (short curly black hair, mustard kurta, white sneakers)" },
  { key: "outfit", label: "Outfit / wardrobe", rows: 3 },
  { key: "hair", label: "Hair", rows: 2 },
  { key: "skin", label: "Skin tone (clay)" },
  { key: "prop", label: "Held at chest height (empty = arms swing)" },
  { key: "place", label: "Place", rows: 2 },
  { key: "set", label: "Props behind the walking path", rows: 2 },
  { key: "foreground", label: "Out-of-focus foreground (bottom-left)" },
  { key: "palette", label: "Palette" },
];

export const AnimStyles: React.FC = () => {
  const [lib, setLib] = useState<AnimStyleLibrary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"original" | "custom">("original");
  const [custom, setCustom] = useState<Custom>(() => {
    try {
      return { ...DEFAULT_CUSTOM, ...JSON.parse(localStorage.getItem("animStyles.custom") ?? "{}") };
    } catch {
      return DEFAULT_CUSTOM;
    }
  });
  const [open, setOpen] = useState<string | null>(null);
  const [reels, setReels] = useState<StyleReelInfo[] | null>(null);
  const [reelText, setReelText] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    api.animationStyles().then(setLib).catch((e) => setError(String(e?.message ?? e)));
    api.styleReels().then((r) => setReels(r.reels)).catch(() => setReels([]));
  }, []);
  useEffect(() => localStorage.setItem("animStyles.custom", JSON.stringify(custom)), [custom]);

  const copy = async (key: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied((c) => (c === key ? null : c)), 1600);
  };
  const image = (s: AnimStyle) => (mode === "custom" ? customImagePrompt(s, custom) : s.imagePrompt);
  const motion = (s: AnimStyle) => (mode === "custom" ? customMotionPrompt(s, custom) : s.motionPrompt);

  if (error) return <div className="empty-state">Animation styles library missing: {error}</div>;
  if (!lib) return <div className="empty-state">Loading…</div>;

  return (
    <div className="overview toolkit anim">
      <div className="overview-head">
        <h1>Animation styles</h1>
        <p className="muted">
          {lib.title}: one Claymation base image, nine restyles, an 8-second motion prompt for each, and a Remotion compilation.
          The studio prepares the prompts and cuts the clips; you make the images and videos in your own tools.
        </p>
      </div>

      <div className="overview-grid">
        <div className="tk-main">
          <section className="card">
            <h3 className="as-h">How it works</h3>
            <ol className="as-steps">
              {lib.steps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ol>
            <p className="muted small">Tip: {lib.tip}</p>
          </section>

          {reels && reels.length > 0 && (
            <>
              <div className="as-modebar">
                <h2 className="tk-section">The 10 reels · 30 s each</h2>
                <span className="muted small">
                  {reels.filter((r) => r.video).length}/{reels.length} rendered · voice + music · not uploaded
                </span>
              </div>
              <div className="as-reels">
                {reels.map((r) => {
                  const shown = reelText === r.id;
                  return (
                    <section key={r.id} className="card as-reel">
                      {r.video ? (
                        <video className="as-video" src={`/${r.video}#t=1.5`} controls preload="metadata" playsInline />
                      ) : (
                        <div className="as-video empty">Not rendered yet</div>
                      )}
                      <div className="card-head">
                        <h2 className="tk-name">{String(r.n).padStart(2, "0")} · {r.name}</h2>
                        <span className={`chip ${r.animation === "AI clip" ? "ok" : ""}`} title="Code-drawn until your AI clip is in library/animation-styles/clips/">{r.animation}</span>
                      </div>
                      <p className="tk-tagline">{r.title}</p>
                      <div className="tk-actions">
                        <button className="btn small primary" onClick={() => copy(`${r.id}-t`, r.title)}>{copied === `${r.id}-t` ? "Copied ✓" : "Title"}</button>
                        <button className="btn small" onClick={() => copy(`${r.id}-d`, r.description)}>{copied === `${r.id}-d` ? "Copied ✓" : "YouTube text"}</button>
                        <button className="btn small" onClick={() => copy(`${r.id}-i`, r.instagram)}>{copied === `${r.id}-i` ? "Copied ✓" : "IG caption"}</button>
                        <button className="btn small" onClick={() => copy(`${r.id}-p`, r.pinned)}>{copied === `${r.id}-p` ? "Copied ✓" : "Pinned"}</button>
                        {r.video && <a className="btn small ghost" href={`/${r.video}`} download>Download</a>}
                        <button className="btn small ghost" onClick={() => setReelText(shown ? null : r.id)} aria-expanded={shown}>{shown ? "Hide" : "Script"}</button>
                      </div>
                      {shown && (
                        <>
                          <span className="as-label">Narration</span>
                          <pre className="tk-prompt">{r.narration}</pre>
                          <span className="as-label">Hashtags</span>
                          <pre className="tk-prompt">{r.hashtags}</pre>
                        </>
                      )}
                    </section>
                  );
                })}
              </div>
            </>
          )}

          <div className="as-modebar">
            <h2 className="tk-section">The 10 styles</h2>
            <div className="seg" role="tablist">
              <button className={mode === "original" ? "on" : ""} onClick={() => setMode("original")}>Original (verbatim)</button>
              <button className={mode === "custom" ? "on" : ""} onClick={() => setMode("custom")}>My character / place</button>
            </div>
          </div>
          {mode === "custom" && (
            <p className="tk-warn">
              Prompts below are rebuilt for your character and place (fields on the right). The side view and the centred
              full-body framing are kept word for word. For a hand-polished version, copy the Claude rewrite request.
            </p>
          )}

          <div className="tk-cards">
            {lib.styles.map((s) => {
              const img = image(s);
              const mot = motion(s);
              const expanded = open === s.id;
              return (
                <section key={s.id} className="card tk-card as-card">
                  <div className="as-swatch" style={{ background: `linear-gradient(135deg, ${s.colors[0]}, ${s.colors[1]})` }}>
                    <span>{String(s.n).padStart(2, "0")}</span>
                  </div>
                  <div className="card-head">
                    <h2 className="tk-name">{s.name}</h2>
                    <span className={`chip ${s.role === "base" ? "ok" : ""}`}>{s.role === "base" ? "Base image · step 1" : "Restyle · step 2"}</span>
                  </div>
                  <p className="tk-tagline">{s.role === "base" ? "Make this first, in any image model." : s.scene.look.replace(/^Turn this image into /, "").split(":")[0]}</p>
                  <div className="tk-actions">
                    <button className="btn small primary" onClick={() => copy(`${s.id}-img`, img)}>
                      {copied === `${s.id}-img` ? "Copied ✓" : "Copy image prompt"}
                    </button>
                    <button className="btn small" onClick={() => copy(`${s.id}-mot`, mot)}>
                      {copied === `${s.id}-mot` ? "Copied ✓" : "Copy motion prompt"}
                    </button>
                    <button className="btn small ghost" onClick={() => setOpen(expanded ? null : s.id)} aria-expanded={expanded}>
                      {expanded ? "Hide" : "Read"}
                    </button>
                  </div>
                  {expanded && (
                    <>
                      <span className="as-label">Image prompt</span>
                      <pre className="tk-prompt">{img}</pre>
                      <span className="as-label">Motion prompt (start frame, 9:16, 8 s)</span>
                      <pre className="tk-prompt">{mot}</pre>
                    </>
                  )}
                </section>
              );
            })}
          </div>
        </div>

        <aside className="overview-side">
          <section className="card tk-brief">
            <h3>My character / place</h3>
            <p className="muted small">
              Swap the character and the place; the strict 90° side view facing right, the mid-stride pose and the centred
              full-body framing (22% headroom, 20% floor) stay fixed so every style matches.
            </p>
            {FIELDS.map((f) => (
              <label key={f.key}>
                {f.label}
                {f.rows ? (
                  <textarea rows={f.rows} value={custom[f.key]} onChange={(e) => setCustom({ ...custom, [f.key]: e.target.value })} />
                ) : (
                  <input value={custom[f.key]} placeholder={f.hint} onChange={(e) => setCustom({ ...custom, [f.key]: e.target.value })} />
                )}
              </label>
            ))}
            <label>
              Pronoun
              <select value={custom.pronoun} onChange={(e) => setCustom({ ...custom, pronoun: e.target.value as Pronoun })}>
                <option value="she">she / her</option>
                <option value="he">he / his</option>
                <option value="they">they / their</option>
              </select>
            </label>
            <div className="tk-actions">
              <button className="btn primary small" onClick={() => { setMode("custom"); copy("base", customImagePrompt(lib.styles[0], custom)); }}>
                {copied === "base" ? "Copied ✓" : "Copy my base prompt"}
              </button>
              <button className="btn small" onClick={() => copy("claude", claudeRewriteRequest(lib, custom))}>
                {copied === "claude" ? "Copied ✓" : "Copy Claude rewrite request"}
              </button>
            </div>
            <button className="link small" onClick={() => setCustom(DEFAULT_CUSTOM)}>Reset to the example</button>
          </section>

          <section className="card tk-brief">
            <h3>Step 4 · Compilation</h3>
            <p className="muted small">
              Save each 8-second clip as <code>library/animation-styles/clips/&lt;id&gt;.mp4</code> (ids: {lib.styles.map((s) => s.id).join(", ")}).
              The <strong>AnimStyleCompilation</strong> composition picks them up; missing clips show a coloured placeholder card.
            </p>
            <pre className="tk-prompt">{`cd remotion\nnpx remotion render src/index.ts AnimStyleCompilation ../out/anim-styles.mp4`}</pre>
            <p className="muted small">
              Black background, “{lib.compilationTitle}”, numbered list left, card right (~1.2 s per clip, horizontal wipe), then a grid of 6. No
              sound effects; add a music bed with <code>--props='{`{"music":"library/music/<file>.mp3"}`}'</code>.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
};
