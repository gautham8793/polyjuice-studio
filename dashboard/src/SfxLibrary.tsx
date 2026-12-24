import { useEffect, useRef, useState } from "react";
import { api, type SfxEntry, type SfxResult } from "./api";

// #/sfx: search real recorded sound effects on Openverse (mostly Freesound), preview them, save the
// ones you want into library/sfx/, then pick them per scene (scene card → Sound effects).
// Nothing plays in a video unless a scene lists it: no-SFX stays the default.
type Props = { library: SfxEntry[] | null; onLibrary: (l: SfxEntry[]) => void };

const QUICK = ["whoosh", "swoosh", "click", "pop", "camera shutter", "typing", "notification", "cash register", "door", "crowd cheer", "applause", "rain", "thunder", "heartbeat"];

export const SfxLibrary: React.FC<Props> = ({ library, onLibrary }) => {
  const [query, setQuery] = useState("whoosh");
  const [results, setResults] = useState<SfxResult[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "openverse" | "own">("all");
  const [playing, setPlaying] = useState<string | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    api.sfxLibrary().then(onLibrary).catch(() => {});
    search();
    return () => audio.current?.pause();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const play = (key: string, src: string) => {
    audio.current?.pause();
    if (playing === key) return setPlaying(null);
    const a = new Audio(src);
    audio.current = a;
    a.onended = () => setPlaying((p) => (p === key ? null : p));
    a.play().catch(() => setPlaying(null));
    setPlaying(key);
  };

  const search = async (q = query) => {
    if (!q.trim()) return;
    setQuery(q);
    setStatus("loading");
    try {
      setResults(await api.sfxSearch(q));
      setStatus("idle");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setStatus("error");
    }
  };

  const save = async (r: SfxResult) => {
    setBusy(r.openverseId);
    try {
      await api.sfxAdd(r.openverseId);
      onLibrary(await api.sfxLibrary());
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setStatus("error");
    } finally {
      setBusy(null);
    }
  };

  const remove = async (s: SfxEntry) => {
    if (!confirm(`Remove “${s.title}” from the library? Scenes that use ${s.id} will stop validating.`)) return;
    setBusy(s.id);
    try {
      await api.sfxRemove(s.id);
      onLibrary(await api.sfxLibrary());
    } finally {
      setBusy(null);
    }
  };

  const saved = new Set((library ?? []).map((s) => s.source));
  const shown = (library ?? []).filter((s) => filter === "all" || s.origin === filter);

  return (
    <div className="overview toolkit sfx">
      <div className="overview-head">
        <h1>Sound effects</h1>
        <p className="muted">
          Real recorded sound effects from Openverse (Freesound, Wikimedia and more), only licences that allow commercial use and
          edits: CC0, Public Domain, CC BY, CC BY-SA. Save one to the library, then add it to a scene from the scene card. Videos
          stay voice-only unless a scene lists a sound.
        </p>
      </div>

      <div className="overview-grid">
        <div className="tk-main">
          <section className="card">
            <h3 className="as-h">Find on Openverse</h3>
            <form className="sfx-search" onSubmit={(e) => { e.preventDefault(); search(); }}>
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="whoosh, click, applause…" aria-label="Search sound effects" />
              <button className="btn primary" type="submit">Search</button>
            </form>
            <div className="sfx-quick">
              {QUICK.map((q) => (
                <button key={q} className="chip" onClick={() => search(q)}>{q}</button>
              ))}
            </div>
            {status === "loading" && <p className="muted">Searching…</p>}
            {status === "error" && <div className="notice error">{error}</div>}
            {status === "idle" && results.length === 0 && <p className="muted small">Search, or tap a quick word.</p>}
            <ul className="sfx-list">
              {results.map((r) => (
                <li key={r.openverseId} className="sfx-row">
                  <button className="btn small" onClick={() => play(r.openverseId, r.preview)} aria-label={`Play ${r.title}`}>
                    {playing === r.openverseId ? "■" : "▶"}
                  </button>
                  <div className="sfx-info">
                    <strong>{r.title}</strong>
                    <span className="muted small">
                      {r.duration != null ? `${r.duration} s · ` : ""}{r.license} · {r.credit} · <a href={r.source} target="_blank" rel="noreferrer">source</a>
                    </span>
                  </div>
                  {saved.has(r.source) ? (
                    <span className="chip ok">In library</span>
                  ) : (
                    <button className="btn small primary" disabled={!!busy} onClick={() => save(r)}>
                      {busy === r.openverseId ? "Saving…" : "Add to library"}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="tk-side">
          <section className="card">
            <div className="card-head">
              <h3 className="as-h">Library ({library?.length ?? 0})</h3>
              <select value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} aria-label="Filter library">
                <option value="all">All</option>
                <option value="openverse">Real (Openverse)</option>
                <option value="own">Synthesized</option>
              </select>
            </div>
            <ul className="sfx-list">
              {shown.map((s) => (
                <li key={s.id} className="sfx-row">
                  <button className="btn small" onClick={() => play(s.id, `/library/sfx/${s.id}.wav`)} aria-label={`Play ${s.title}`}>
                    {playing === s.id ? "■" : "▶"}
                  </button>
                  <div className="sfx-info">
                    <strong>{s.title}</strong>
                    <span className="muted small">
                      <code>{s.id}</code>{s.duration != null ? ` · ${s.duration} s` : ""} · {s.license}
                      {s.credit ? ` · ${s.credit}` : ""}
                    </span>
                  </div>
                  {s.origin === "openverse" && (
                    <button className="btn small ghost" disabled={!!busy} onClick={() => remove(s)} aria-label={`Remove ${s.title}`}>✕</button>
                  )}
                </li>
              ))}
            </ul>
            <p className="muted small">
              CC BY / BY-SA sounds need the credit in the video description. Sounds are saved as short mono WAV (max 20 s) in
              <code>library/sfx/</code>.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
};
