import { useEffect, useMemo, useState } from "react";
import { api, type ProjectSummary } from "./api";

// Motion toolkit (#/toolkit): six third-party video engines installed as Claude Code skills.
// The dashboard can't run them itself (they're agent skills); this page shows what's installed,
// what each is for, its licence, and builds the prompt to paste into Claude Code.

type Format = "9:16 reel" | "16:9 long-form" | "1:1 / 4:5 ad";
type Engine = {
  id: string;
  name: string;
  tagline: string;
  bestFor: Format[];
  tech: string;
  commercial: "ok" | "no" | "check";
  licence: string;
  repo: string;
  needs: string;
  ask: (brief: Brief) => string; // engine-specific instruction
};
type Brief = { topic: string; format: Format; seconds: number; slug: string | null; title: string | null; approved: boolean };

const ENGINES: Engine[] = [
  {
    id: "huashu-motion",
    name: "huashu-motion",
    tagline: "A film director: three directions as key frames, storyboard, code motion graphics, original score, then a click-a-frame editor.",
    bestFor: ["9:16 reel", "16:9 long-form", "1:1 / 4:5 ad"],
    tech: "HTML motion + CLI (om), runs in your Chrome",
    commercial: "ok",
    licence: "MIT",
    repo: "https://github.com/alchaincyf/huashu-motion",
    needs: "Node 22+, Chrome, FFmpeg. `om doctor` lists what's missing.",
    ask: () => "Show me three directions as key frames first and wait for my pick. Compose an original instrumental. Open the point-to-edit editor when the first cut is ready.",
  },
  {
    id: "hyperframes",
    name: "HyperFrames",
    tagline: "HeyGen's HTML-to-MP4 engine: HTML/CSS/GSAP/Three.js on a seekable timeline, deterministic renders, ~450 ready blocks.",
    bestFor: ["9:16 reel", "16:9 long-form", "1:1 / 4:5 ad"],
    tech: "HTML + GSAP / Three.js → MP4 (npx hyperframes)",
    commercial: "ok",
    licence: "Apache-2.0",
    repo: "https://github.com/heygen-com/hyperframes",
    needs: "Node, FFmpeg, Chrome. Paid HeyGen models are optional; stay on free local tools.",
    ask: () => "Use /hyperframes. Check hyperframes-registry for ready blocks (kinetic type, captions, charts, map overlays) before hand-building. Use only free local media tools, no paid HeyGen credits.",
  },
  {
    id: "onetake",
    name: "OneTake",
    tagline: "Continuous-camera launch films: real UI rebuilt in HTML, measured springs, 180° shutter motion blur, no hard cuts.",
    bestFor: ["9:16 reel", "1:1 / 4:5 ad"],
    tech: "Single HTML composition, Playwright frame render",
    commercial: "no",
    licence: "PolyForm Noncommercial: client or channel work needs onetake Pro",
    repo: "https://github.com/feitangyuan/onetake",
    needs: "python3 with playwright (chromium), numpy, scipy, Pillow, matplotlib.",
    ask: () => "Rebuild the UI from screenshots in HTML (no screen recording). One continuous camera, hard cuts only where they mean something. Turn off the synthesised foley.",
  },
  {
    id: "anything2explainer",
    name: "Anything2Explainer",
    tagline: "Any topic or article → black-canvas motion-graphics explainer with TTS voice, synced subtitles and a chapter progress bar.",
    bestFor: ["16:9 long-form", "9:16 reel"],
    tech: "Remotion template + edge-tts / Kokoro",
    commercial: "no",
    licence: "PolyForm Noncommercial: commercial use needs the author's OK",
    repo: "https://github.com/Vincentwei1021/anything2explainer",
    needs: "FFmpeg, Python venv with edge-tts 7.2.8, numpy, pillow, scipy (Kokoro for English).",
    ask: () => "Narrate in English with Kokoro. Use the dot-field backdrop and the chapter progress bar. Run its QC pass before calling it done.",
  },
  {
    id: "lemo-opuscar",
    name: "Lemo Opuscar",
    tagline: "99 code-built cinematic styles (watercolor, ukiyo-e, satellite briefing, exploded teardown…), no generative video models.",
    bestFor: ["9:16 reel", "16:9 long-form"],
    tech: "Code-only filmmaking, style library in ~/lemo-opuscar",
    commercial: "ok",
    licence: "Code MIT; films you make are yours (docs CC BY-NC)",
    repo: "https://github.com/lemomo-ai/lemo-opuscar",
    needs: "Run its `setup.sh deps` once before the first render (voice / music tiers optional).",
    ask: () => "If I haven't named a style, show me 3 styles from the library that suit this topic and wait for my pick.",
  },
  {
    id: "explainer-video",
    name: "explainer-video",
    tagline: "132 Three.js / Canvas templates recreating 100+ YouTube explainer looks (Vox, Kurzgesagt, Fern, 3Blue1Brown, Johnny Harris…) plus launch, CLI and Shorts styles.",
    bestFor: ["9:16 reel", "16:9 long-form"],
    tech: "Deterministic HTML + Three.js, rendered with your Chrome + FFmpeg",
    commercial: "ok",
    licence: "MIT",
    repo: "https://github.com/doorlessai/explainer-video",
    needs: "Chrome, FFmpeg, Node. Python Pillow only for its --poster / --webp previews.",
    ask: () =>
      "If I haven't named a style, show me 3 styles from styles/INDEX.md that suit this topic and wait for my pick. Leave every scene's events list empty (no Foley). Voice it with our own Kokoro / Sarvam pipeline and mux the wav with --audio; don't use its edge-tts, OpenSpeaker or Renoise. Run its readcheck QA in the chosen aspect before the final render.",
  },
];

// Apps and libraries: not agent skills, so they're not in the brief builder.
type AppInfo = { group: "Apps & libraries" | "3D, shaders & AI generation" | "Design skills (web & UI)"; id: string; name: string; tagline: string; use: string; licence: string; repo: string; blocked?: string; open?: string };
const APPS: AppInfo[] = [
  {
    group: "Apps & libraries",
    id: "remotion",
    name: "Remotion",
    tagline: "React framework for programmatic video. Every Polyjuice template already renders with it.",
    use: "Already the studio's render engine: `npm run studio` or the Export button.",
    licence: "Remotion License: free for individuals and companies of up to 3 people, otherwise a company licence",
    repo: "https://github.com/remotion-dev/remotion",
  },
  {
    group: "Apps & libraries",
    id: "gsap",
    name: "GSAP",
    tagline: "JavaScript animation library: timelines, easing, SVG morphing, text splitting.",
    use: "Installed in the remotion workspace. Drive a paused timeline from useCurrentFrame() (tl.seek(frame / fps)) so renders stay frame-exact.",
    licence: "Free, including commercial use (GreenSock standard licence)",
    repo: "https://github.com/greensock/GSAP",
  },
  {
    group: "Apps & libraries",
    id: "openscreen",
    name: "OpenScreen",
    tagline: "Screen recorder and demo studio: zoom-follow, motion blur, speed ramps, annotations, no watermark.",
    use: "Record app or website walkthroughs for ad and tutorial reels, then drop the MP4 into a scene as footage.",
    licence: "MIT",
    repo: "https://github.com/getopenscreen/openscreen",
    open: "~/Applications/Openscreen.app",
  },
  {
    group: "Apps & libraries",
    id: "effectcraft",
    name: "EffectCraft",
    tagline: "Claims to be an After Effects alternative written in Rust.",
    use: "Not installed on purpose.",
    licence: "Claims MIT / Apache-2.0",
    repo: "https://github.com/effectcraft-app/effectcraft",
    blocked:
      "Not installed: the repo has no source code and its only download is a Windows .7z archive, though the README promises a Mac app. It was created on 7 Nov 2026 and has 12 stars. That's a common malware pattern.",
  },
  {
    group: "3D, shaders & AI generation",
    id: "blender-mcp",
    name: "MCP for Blender",
    tagline: "Lets Claude drive Blender: write bpy scripts, look at renders from several angles, pull in 3D assets.",
    use: "Open Blender first (the addon starts its server), then ask Claude Code for a scene: product turntables, 3D map flyovers, title objects. Render to PNG/MP4 and use as footage.",
    licence: "GPL-3.0 (addon); Blender is GPL, renders are yours",
    repo: "https://github.com/ahujasid/mcp-for-blender",
  },
  {
    group: "3D, shaders & AI generation",
    id: "three",
    name: "Three.js",
    tagline: "WebGL/WebGPU 3D: meshes, lights, custom shaders, product showcases.",
    use: "Installed with @remotion/three, so a Remotion scene can be a <ThreeCanvas> whose camera and objects animate from useCurrentFrame().",
    licence: "MIT",
    repo: "https://github.com/mrdoob/three.js",
  },
  {
    group: "3D, shaders & AI generation",
    id: "comfyui",
    name: "ComfyUI",
    tagline: "Node-based local AI image, video and audio generation (Stable Diffusion, Flux, Wan and more).",
    use: "Comfy Desktop app. It downloads models on first run (several GB each). Generate scene images locally instead of paid tools, then drop them into a scene's image slot.",
    licence: "GPL-3.0 (each model has its own licence: check before commercial use)",
    repo: "https://github.com/Comfy-Org/ComfyUI",
  },
  {
    group: "Design skills (web & UI)",
    id: "open-design",
    name: "Open Design",
    tagline: "Local-first design workspace for people and agents: prototypes, sites, slides, motion, 151 DESIGN.md brand systems.",
    use: "Desktop app. Good for thumbnails, carousels and client landing pages next to the reels.",
    licence: "Apache-2.0",
    repo: "https://github.com/nexu-io/open-design",
  },
  {
    group: "Design skills (web & UI)",
    id: "impeccable",
    name: "Impeccable",
    tagline: "Design vocabulary and a 62-rule AI-slop detector: /impeccable critique, audit, polish, bolder.",
    use: "Installed in this project without its hooks, so it only runs when asked. Telemetry is off. Run /impeccable init once per web project.",
    licence: "Apache-2.0",
    repo: "https://github.com/pbakaus/impeccable",
  },
  {
    group: "Design skills (web & UI)",
    id: "design-taste-frontend",
    name: "Taste Skill",
    tagline: "Art direction for agents: editorial type, balanced layouts, vetted imagery, a live browser check.",
    use: "Kicks in when you ask Claude Code to build or restyle a landing page or website.",
    licence: "MIT",
    repo: "https://github.com/Leonxlnx/taste-skill",
  },
  {
    group: "Design skills (web & UI)",
    id: "hallmark",
    name: "Hallmark",
    tagline: "Anti-slop landing pages: 50 curated themes, subject-matched photos, multi-viewport visual linting.",
    use: "Installed for your whole user account. Say \"use Hallmark\" or /hallmark for a new page; it stays off existing designs unless named.",
    licence: "MIT",
    repo: "https://github.com/Nutlope/hallmark",
  },
];

const GROUPS = ["Apps & libraries", "3D, shaders & AI generation", "Design skills (web & UI)"] as const;

const FORMATS: Format[] =["9:16 reel", "16:9 long-form", "1:1 / 4:5 ad"];

const buildPrompt = (e: Engine, b: Brief) => {
  const out = `out/${b.slug ?? "toolkit"}-${e.id}`;
  const lines = [
    `Using the ${e.id} skill, make a ${b.seconds}-second ${b.format} video${b.topic ? ` about: ${b.topic}` : ""}.`,
    b.slug
      ? `Base it on the script in projects/${b.slug}/project.json ("${b.title}"): keep its narration and on-screen text, don't change the project file.` +
        (b.approved ? "" : " The script isn't approved yet: storyboard only, no voice or render until I approve it.")
      : "",
    e.ask(b),
    "House rules: voice + music only, no sound effects. Indian English or Hinglish narration where it fits.",
    `Save everything under ${out}/ and give me the MP4 path. Don't upload or publish anything.`,
  ];
  return lines.filter(Boolean).join("\n");
};

type Status = Awaited<ReturnType<typeof api.toolkit>>;

export const Toolkit: React.FC<{ projects: ProjectSummary[] }> = ({ projects }) => {
  const [status, setStatus] = useState<Status | null>(null);
  const [engine, setEngine] = useState(ENGINES[0].id);
  const [topic, setTopic] = useState("");
  const [format, setFormat] = useState<Format>("9:16 reel");
  const [seconds, setSeconds] = useState(30);
  const [slug, setSlug] = useState<string>("");
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    api.toolkit().then(setStatus).catch(() => setStatus({ tools: [], apps: [], deps: {} }));
  }, []);

  const e = ENGINES.find((x) => x.id === engine)!;
  const project = projects.find((p) => p.slug === slug) ?? null;
  const prompt = useMemo(
    () => buildPrompt(e, { topic, format, seconds, slug: project?.slug ?? null, title: project?.title ?? null, approved: project?.review.state === "approved" }),
    [e, topic, format, seconds, project],
  );

  const copy = async (key: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied((c) => (c === key ? null : c)), 1600);
  };
  const st = (id: string) => status?.tools.find((t) => t.id === id);

  return (
    <div className="overview toolkit">
      <div className="overview-head">
        <h1>Motion toolkit</h1>
        <p className="muted">
          Six code-based video engines, installed as Claude Code skills. Pick one, fill the brief, copy the prompt into Claude Code.
        </p>
      </div>

      {status && (
        <div className="tk-deps">
          {Object.entries(status.deps).map(([k, ok]) => (
            <span key={k} className={`chip ${ok ? "ok" : "warn"}`}>
              {ok ? "✓" : "✗"} {k === "whisper" ? "whisper-cli" : k}
            </span>
          ))}
        </div>
      )}

      <div className="overview-grid">
        <div className="tk-main">
        <h2 className="tk-section">Agent skills</h2>
        <div className="tk-cards">
          {ENGINES.map((x) => {
            const s = st(x.id);
            return (
              <section key={x.id} className={`card tk-card ${engine === x.id ? "selected" : ""}`}>
                <div className="card-head">
                  <h2 className="tk-name">{x.name}</h2>
                  <span className={`chip ${!status ? "" : s?.installed ? "ok" : "warn"}`} title={s?.where ?? undefined}>
                    {!status ? "checking…" : s?.installed ? "Installed" : "Not installed"}
                  </span>
                </div>
                <p className="tk-tagline">{x.tagline}</p>
                <div className="tk-chips">
                  {x.bestFor.map((f) => (
                    <span key={f} className="chip">{f}</span>
                  ))}
                  <span className={`chip ${x.commercial === "ok" ? "ok" : "warn"}`} title={x.licence}>
                    {x.commercial === "ok" ? "Commercial use OK" : "Noncommercial only"}
                  </span>
                </div>
                <dl className="tk-meta">
                  <dt>Engine</dt><dd>{x.tech}</dd>
                  <dt>Licence</dt><dd>{x.licence}</dd>
                  <dt>Needs</dt><dd>{x.needs}{s?.extra ? ` (${s.extra})` : ""}</dd>
                </dl>
                <div className="tk-actions">
                  <button className={`btn small ${engine === x.id ? "primary" : ""}`} onClick={() => setEngine(x.id)}>
                    {engine === x.id ? "Selected" : "Use in brief"}
                  </button>
                  <a className="btn small ghost" href={x.repo} target="_blank" rel="noreferrer">Repo ↗</a>
                </div>
              </section>
            );
          })}
        </div>

          {GROUPS.map((g) => (
          <div key={g} className="tk-main">
          <h2 className="tk-section">{g}</h2>
          <div className="tk-cards">
          {APPS.filter((x) => x.group === g).map((x) => {
            const s = status?.apps?.find((a) => a.id === x.id);
            return (
              <section key={x.id} className={`card tk-card ${x.blocked ? "blocked" : ""}`}>
                <div className="card-head">
                  <h2 className="tk-name">{x.name}</h2>
                  <span className={`chip ${!status ? "" : s?.installed ? "ok" : "warn"}`} title={s?.where ?? undefined}>
                    {!status ? "checking…" : s?.installed ? "Installed" : x.blocked ? "Skipped" : "Not installed"}
                  </span>
                </div>
                <p className="tk-tagline">{x.tagline}</p>
                {x.blocked && <p className="tk-warn">{x.blocked}</p>}
                <dl className="tk-meta">
                  <dt>Use</dt><dd>{x.use}</dd>
                  <dt>Licence</dt><dd>{x.licence}</dd>
                  {s?.where && (<><dt>Where</dt><dd>{s.where}</dd></>)}
                  {s?.extra && (<><dt>Setup</dt><dd>{s.extra}</dd></>)}
                </dl>
                <div className="tk-actions">
                  <a className="btn small ghost" href={x.repo} target="_blank" rel="noreferrer">Repo ↗</a>
                </div>
              </section>
            );
          })}
          </div>
          </div>
          ))}
        </div>

        <aside className="overview-side">
          <section className="card tk-brief">
            <h3>Brief → Claude Code prompt</h3>
            <label>
              Engine
              <select value={engine} onChange={(ev) => setEngine(ev.target.value)}>
                {ENGINES.map((x) => (
                  <option key={x.id} value={x.id}>{x.name}</option>
                ))}
              </select>
            </label>
            <label>
              From a project (optional)
              <select value={slug} onChange={(ev) => setSlug(ev.target.value)}>
                <option value="">— none, new topic —</option>
                {projects.map((p) => (
                  <option key={p.slug} value={p.slug}>{p.title}</option>
                ))}
              </select>
            </label>
            {project && project.review.state !== "approved" && (
              <p className="tk-warn">This script isn't approved yet. Approve it in the Script tab before rendering.</p>
            )}
            <label>
              Topic / brief
              <textarea rows={3} value={topic} onChange={(ev) => setTopic(ev.target.value)} placeholder="e.g. 3 Goa beaches locals actually go to" />
            </label>
            <div className="tk-row">
              <label>
                Format
                <select value={format} onChange={(ev) => setFormat(ev.target.value as Format)}>
                  {FORMATS.map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
              </label>
              <label>
                Seconds
                <input type="number" min={5} max={900} value={seconds} onChange={(ev) => setSeconds(Math.max(5, Number(ev.target.value) || 30))} />
              </label>
            </div>
            {e.commercial === "no" && (
              <p className="tk-warn">{e.name} is noncommercial-only. Monetised channel or client videos need a commercial licence.</p>
            )}
            {status && !st(e.id)?.installed && <p className="tk-warn">{e.name} isn't installed on this machine.</p>}
            <pre className="tk-prompt">{prompt}</pre>
            <button className="btn primary" onClick={() => copy("prompt", prompt)}>
              {copied === "prompt" ? "Copied ✓" : "Copy prompt"}
            </button>
          </section>
        </aside>
      </div>
    </div>
  );
};
