import type { PlayerRef } from "@remotion/player";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { sceneStarts } from "../../remotion/src/templates/SceneVideo";
import type { Brand, Project, Scene } from "../../remotion/src/types";
import { CharactersPanel } from "./CharactersPanel";
import { scenePrompt } from "./prompts";
import { api, type AnimStyleLibrary, type CharacterLibrary, type SfxEntry, type LoadedProject, type ProjectSummary, type RenderJob, type SyncReport, type SyncStatus, type TeamUpdate, type Workspace } from "./api";
import { summarize, SyncButton } from "./SyncButton";
import { Overview } from "./Overview";
import { Toolkit } from "./Toolkit";
import { AnimStyles } from "./AnimStyles";
import { SfxLibrary } from "./SfxLibrary";
import { Preview } from "./Preview";
import { SceneCard } from "./SceneCard";
import { SearchModal } from "./SearchModal";
import { PublishCard } from "./PublishCard";
import { PublishPanel } from "./PublishPanel";
import { SoundPanel } from "./SoundPanel";
import { ChannelPanel } from "./ChannelPanel";
import { ThemePanel } from "./ThemePanel";
import { previewTimeline } from "./timeline";
import { ScriptPanel } from "./ScriptPanel";
import { Sidebar, STAGE_LABEL, stageOf } from "./Sidebar";
import { hasRole, type Member } from "./team";
import { TeamPanel, WhoAreYou } from "./TeamPanel";

type SaveState = "saved" | "unsaved" | "saving" | "error";
type Log = { title: string; text: string; ok: boolean } | null;

// #/toolkit (Motion toolkit) and #/styles (Animation styles) are pages, not projects
const TOOLKIT = "toolkit";
const STYLES = "styles";
const SFX = "sfx";
const routeFromHash = () => decodeURIComponent(location.hash.replace(/^#\/?/, "")) || null;
const slugFromHash = () => { const r = routeFromHash(); return r === TOOLKIT || r === STYLES || r === SFX ? null : r; };

export const App: React.FC = () => {
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [slug, setSlug] = useState<string | null>(slugFromHash());
  const [page, setPage] = useState<string | null>(routeFromHash());
  const [loaded, setLoaded] = useState<LoadedProject | null>(null);
  const [project, setProject] = useState<Project | null>(null);
  const [brand, setBrand] = useState<Brand | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [activeScene, setActiveScene] = useState<string | null>(null);
  const [searchFor, setSearchFor] = useState<Scene | null>(null);
  const [busy, setBusy] = useState<"validate" | "voice" | null>(null);
  const [render, setRender] = useState<RenderJob>(null);
  const [log, setLog] = useState<Log>(null);
  const [tab, setTab] = useState<"scenes" | "script" | "publish">("scenes");
  const [workspace, setWorkspace] = useState<Workspace>({ folders: [], projects: {} });
  const [me, setMe] = useState<Member | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [teamOpen, setTeamOpen] = useState(false);
  const loadMe = useCallback(() => api.me().then((r) => { setMe(r.me); setMembers(r.members); }).catch(() => {}), []);
  const [sync, setSync] = useState<SyncStatus | null>(null);
  const loadSync = useCallback((fetchRemote = false) => api.syncStatus(fetchRemote).then(setSync).catch(() => {}), []);
  useEffect(() => {
    loadSync();
    loadSync(true); // then ask the shared repo what's new, which can take a moment
  }, [loadSync]);
  const [characterLib, setCharacterLib] = useState<CharacterLibrary | null>(null);
  const [animLib, setAnimLib] = useState<AnimStyleLibrary | null>(null);
  const [sfxLib, setSfxLib] = useState<SfxEntry[] | null>(null);
  useEffect(() => {
    api.characters().then(setCharacterLib).catch(() => setCharacterLib(null));
    api.animationStyles().then(setAnimLib).catch(() => setAnimLib(null));
    api.sfxLibrary().then(setSfxLib).catch(() => setSfxLib(null));
    api.getBrand().then(setBrand).catch(() => setBrand(null));
  }, []);
  const player = useRef<PlayerRef>(null);
  const canEditRef = useRef(true);
  const saveTimer = useRef<number>(undefined);

  const refreshList = useCallback(() => api.listProjects().then(setProjects), []);
  useEffect(() => {
    refreshList();
    loadMe();
    api.getWorkspace().then(setWorkspace).catch(() => {});
  }, [refreshList, loadMe]);

  const updateWorkspace = async (update: (ws: Workspace) => Workspace) => {
    setWorkspace((w) => ({ ...w, ...update(w) }));
    try {
      // Apply the change to the file's latest state: another tab or dashboard may have changed it.
      setWorkspace(await api.saveWorkspace(update(await api.getWorkspace())));
    } catch (e) {
      setLog({ title: "Folders", text: `Couldn't save workspace.json: ${e}`, ok: false });
      api.getWorkspace().then(setWorkspace).catch(() => {});
    }
  };

  useEffect(() => {
    const onHash = () => { setSlug(slugFromHash()); setPage(routeFromHash()); };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // No project in the URL (#/) shows the Overview home page.

  // mtime of project.json when we last loaded/saved it — saves are refused if the file moved on.
  const version = useRef(0);

  const reload = useCallback(async (s: string) => {
    const p = await api.loadProject(s);
    version.current = p.version;
    setLoaded(p);
    setProject(p.project);
    setSaveState("saved");
  }, []);

  // Pick up edits made outside the dashboard (e.g. Claude Code) when the window regains focus.
  useEffect(() => {
    const onFocus = async () => {
      refreshList();
      loadSync();
      api.getWorkspace().then(setWorkspace).catch(() => {});
      loadMe();
      if (!slug || saveState !== "saved") return;
      // Reload even when project.json is unchanged: a sync may have changed its team or review files.
      reload(slug);
      api.getBrand().then(setBrand).catch(() => {});
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [slug, saveState, reload, refreshList, loadSync, loadMe]);

  useEffect(() => {
    if (!slug) {
      refreshList(); // the Overview shows everyone's latest status
      return;
    }
    setLoaded(null);
    setProject(null);
    setLog(null);
    setRender(null);
    reload(slug);
    api.renderStatus(slug).then(setRender);
  }, [slug, reload]);

  const save = useCallback(async (s: string, p: Project) => {
    setSaveState("saving");
    try {
      version.current = (await api.saveProject(s, p, version.current)).version;
      setSaveState("saved");
      refreshList(); // sidebar status and review badges
    } catch (e) {
      if (e instanceof Error && e.message === "changed-on-disk") {
        await reload(s);
        setLog({
          title: "Reloaded",
          text: "This project was changed outside the dashboard (e.g. by Claude Code), so the latest version was loaded. Re-do your last edit if it's missing.",
          ok: false,
        });
      } else {
        setSaveState("error");
        setLog({ title: "Not saved", text: e instanceof Error ? e.message : String(e), ok: false });
      }
    }
  }, [reload]);

  const updateProject = (next: Project) => {
    if (!canEditRef.current) return; // someone else has the video checked out
    setProject(next);
    setSaveState("unsaved");
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => slug && save(slug, next), 700);
  };

  const flushSave = async () => {
    window.clearTimeout(saveTimer.current);
    if (slug && project && saveState !== "saved") await save(slug, project);
  };

  const updateScene = (scene: Scene) =>
    project && updateProject({ ...project, scenes: project.scenes.map((s) => (s.id === scene.id ? scene : s)) });

  const preview = useMemo(
    () => (project && loaded ? previewTimeline(project, loaded.timeline) : null),
    [project, loaded],
  );
  const starts = useMemo(() => (preview ? sceneStarts(preview.timeline) : {}), [preview]);

  const focusScene = (id: string) => {
    if (id === activeScene) return;
    setActiveScene(id);
    player.current?.pause();
    // ~0.7s in, so the scene's title and badge have finished animating in
    player.current?.seekTo((starts[id] ?? 0) + 20);
  };

  const runValidate = async () => {
    if (!slug) return;
    await flushSave();
    setBusy("validate");
    try {
      const r = await api.validate(slug);
      setLog({ title: "Check", text: r.log, ok: r.ok });
    } finally {
      setBusy(null);
    }
  };

  const runVoice = async () => {
    if (!slug) return;
    await flushSave();
    setBusy("voice");
    try {
      const r = await api.generateVoice(slug);
      setLog({ title: "Voice + captions", text: r.log, ok: r.ok });
      await reload(slug);
    } catch (e) {
      setLog({ title: "Voice + captions", text: String(e), ok: false });
    } finally {
      setBusy(null);
    }
  };

  const runRender = async () => {
    if (!slug) return;
    await flushSave();
    try {
      setRender(await api.startRender(slug));
    } catch (e) {
      setLog({ title: "Render", text: String(e), ok: false });
    }
  };

  // Poll while a render is running.
  useEffect(() => {
    if (!slug || render?.status !== "running") return;
    const t = window.setInterval(async () => {
      const job = await api.renderStatus(slug);
      setRender(job);
      if (job?.status === "error") setLog({ title: "Render failed", text: job.log, ok: false });
      if (job?.status === "done") refreshList();
    }, 1000);
    return () => window.clearInterval(t);
  }, [slug, render?.status]);

  const assetUpdated = (p: Project, v: number) => {
    version.current = v;
    setProject(p);
    setLoaded((l) => (l ? { ...l, project: p } : l));
    refreshList();
  };

  const stale = new Set(preview?.stale ?? []);
  const filled = project?.scenes.filter((s) => s.kind !== "outro" && s.visual.asset).length ?? 0;
  const total = project?.scenes.filter((s) => s.kind !== "outro").length ?? 0;
  const summary = projects.find((p) => p.slug === slug);
  const stage = summary ? stageOf(summary) : null;
  const uploadedAt = summary?.uploadedAt;

  // Review, approval and team changes go through their own endpoints (one concern per file).
  const teamAction = async (action: Promise<TeamUpdate>) => {
    try {
      const { review, team } = await action;
      setLoaded((l) => (l ? { ...l, review, team } : l));
      refreshList();
    } catch (e) {
      setLog({ title: "Team", text: String(e instanceof Error ? e.message : e), ok: false });
    }
  };
  const owner = members.find((m) => m.id === loaded?.team.owner);
  const canHandOver = !!me && (hasRole(me, "admin") || !loaded?.team.owner || loaded.team.owner === me.id);

  // Team mode: with a shared content repo and several members, editing a video needs its check-out.
  const teamMode = !!sync?.configured && members.length > 1;
  const lock = loaded?.team.lock ?? null;
  const canEdit = !teamMode || (!!me && lock?.by === me.id);
  canEditRef.current = canEdit;
  const lockAction = async (take: boolean) => {
    if (!slug) return;
    await flushSave();
    try {
      const { team } = await api.lock(slug, take);
      await reload(slug); // the check-out synced first, so pick up everyone's latest
      setLoaded((l) => (l ? { ...l, team } : l));
      refreshList();
    } catch (e) {
      setLog({ title: take ? "Couldn't check out" : "Couldn't hand back", text: e instanceof Error ? e.message : String(e), ok: false });
    } finally {
      loadSync();
    }
  };
  const afterSync = (r: SyncReport | null, error?: string) => {
    if (error || !r) setLog({ title: "Sync failed", text: error ?? "unknown error", ok: false });
    else {
      const extra = [
        ...r.conflicts.map((c) => `Someone else's version of ${c} was kept; yours is saved next to it as *.conflict-${me?.id}.*`),
        ...r.log,
      ];
      setLog({ title: "Synced", text: [summarize(r), ...extra].join("\n"), ok: r.conflicts.length === 0 });
    }
    refreshList();
    loadMe();
    api.getWorkspace().then(setWorkspace).catch(() => {});
    if (slug) reload(slug);
    loadSync();
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand-mark">
          <span className="dot" /> Video Studio
        </div>
        <a href="#/" className={`overview-link ${slug || page === TOOLKIT || page === STYLES || page === SFX ? "" : "active"}`}>
          <span aria-hidden>▦</span> Overview
        </a>
        {/* separate app: npm run trends (trend-room/) */}
        <a href="http://localhost:3300" target="_blank" rel="noreferrer" className="overview-link">
          <span aria-hidden>↗</span> Trend Room
        </a>
        <a href="#/toolkit" className={`overview-link ${page === TOOLKIT ? "active" : ""}`}>
          <span aria-hidden>✦</span> Motion toolkit
        </a>
        <a href="#/styles" className={`overview-link ${page === STYLES ? "active" : ""}`}>
          <span aria-hidden>◐</span> Animation styles
        </a>
        <a href="#/sfx" className={`overview-link ${page === SFX ? "active" : ""}`}>
          <span aria-hidden>♪</span> Sound effects
        </a>
        <Sidebar
          projects={projects}
          workspace={workspace}
          active={slug}
          members={members}
          onUploaded={(s, on) => teamAction(api.setUploaded(s, on))}
          onWorkspace={updateWorkspace}
        />
        <SyncButton status={sync} onStart={flushSave} onDone={afterSync} />
        <button className="team-button" onClick={() => setTeamOpen(true)}>
          <span className="avatar">{me?.name.slice(0, 1) ?? "?"}</span>
          <span>{me ? me.name : "Who are you?"}</span>
          <span className="muted small">Team &amp; activity</span>
        </button>
        <div className="sidebar-hint">
          New video: ask Claude Code <code>/new-video &lt;topic&gt;</code>
        </div>
      </aside>

      <main className="main">
        {page === TOOLKIT ? (
          <Toolkit projects={projects} />
        ) : page === STYLES ? (
          <AnimStyles />
        ) : page === SFX ? (
          <SfxLibrary library={sfxLib} onLibrary={setSfxLib} />
        ) : !slug ? (
          <Overview projects={projects} members={members} me={me} />
        ) : !project || !loaded || !preview ? (
          <div className="empty-state">{projects.length ? "Loading…" : "No projects yet. Run /new-video in Claude Code."}</div>
        ) : (
          <>
            <header className="topbar">
              <div className="title-block">
                <input
                  className="title-input"
                  readOnly={!canEdit}
                  value={project.title}
                  onChange={(e) => updateProject({ ...project, title: e.target.value })}
                  aria-label="Video title"
                />
                <div className="meta-row">
                  {stage && <span className={`chip stage ${stage}`}>{STAGE_LABEL[stage]}</span>}
                  {summary?.review.state === "approved" && <span className="chip ok">Script approved</span>}
                  {summary?.review.state === "stale" && <span className="chip warn">Script edited since approval</span>}
                  {summary?.review.state === "changes" && (
                    <button className="chip warn as-button" onClick={() => setTab("script")}>
                      {summary.review.changes} script change{summary.review.changes > 1 ? "s" : ""} requested
                    </button>
                  )}
                  {canHandOver && members.length > 1 ? (
                    <label className="chip owner-select">
                      Owner
                      <select
                        value={loaded.team.owner ?? ""}
                        onChange={(e) => teamAction(api.setOwner(slug!, e.target.value))}
                        aria-label="Video owner"
                      >
                        {!loaded.team.owner && <option value="">No owner</option>}
                        {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                      </select>
                    </label>
                  ) : (
                    <span className="chip">Owner: {owner?.name ?? "none"}</span>
                  )}
                  {teamMode && (lock?.by === me?.id ? (
                    <span className="chip ok lock-chip">
                      ✏️ You're editing
                      <button className="link inline small" onClick={() => lockAction(false)}>Done editing</button>
                    </span>
                  ) : lock ? (
                    <span className="chip warn" title={`Since ${new Date(lock.at).toLocaleString()}`}>
                      🔒 {members.find((m) => m.id === lock.by)?.name ?? lock.by} is editing
                      {hasRole(me, "admin") && Date.now() - Date.parse(lock.at) > 48 * 3600e3 && (
                        <button className="link inline small" onClick={() => lockAction(true)}> Take over</button>
                      )}
                    </span>
                  ) : (
                    <button className="btn small" onClick={() => lockAction(true)}>✏️ Edit (check out)</button>
                  ))}
                  <span className="chip">{project.template}</span>
                  <span className="chip">{project.style}</span>
                  <span className="chip">{filled}/{total} images</span>
                  {stale.size > 0 && <span className="chip warn">{stale.size} scene{stale.size > 1 ? "s" : ""} need voice</span>}
                  {(stage === "exported" || stage === "uploaded") && (
                    <button
                      className="link inline small"
                      onClick={() => teamAction(api.setUploaded(slug!, !uploadedAt))}
                      title={uploadedAt ? `Marked uploaded ${new Date(uploadedAt).toLocaleDateString()}` : undefined}
                    >
                      {uploadedAt ? "Unmark uploaded" : "Mark as uploaded"}
                    </button>
                  )}
                  <span className={`save-state ${saveState}`}>
                    {{ saved: "Saved", unsaved: "Editing…", saving: "Saving…", error: "Save failed" }[saveState]}
                  </span>
                </div>
              </div>
              <div className="actions">
                <button className="btn" onClick={runValidate} disabled={!!busy}>
                  {busy === "validate" ? "Checking…" : "Check"}
                </button>
                <button className={`btn ${stale.size ? "primary" : ""}`} onClick={runVoice} disabled={!!busy}>
                  {busy === "voice" ? "Generating voice…" : "Generate voice"}
                </button>
                <button
                  className={`btn ${stale.size ? "" : "primary"}`}
                  onClick={runRender}
                  disabled={!!busy || render?.status === "running"}
                >
                  {render?.status === "running"
                    ? render.stage === "Rendering video" ? `Rendering ${Math.round(render.progress * 100)}%` : `${render.stage}…`
                    : "Export"}
                </button>
              </div>
            </header>

            {render?.status === "done" && render.output && (
              <div className="banner ok">
                Exported — <a href={render.output} target="_blank" rel="noreferrer">open MP4</a>
                {" · "}
                <button className="link inline" onClick={() => setTab("publish")}>titles &amp; captions</button>
                {" · "}
                <button className="link inline" onClick={() => api.reveal(slug!)}>open folder</button>
                <span className="muted"> · {render.folder}/</span>
              </div>
            )}
            {log && (
              <div className={`banner ${log.ok ? "ok" : "error"}`}>
                <div className="banner-head">
                  <strong>{log.title}</strong>
                  <button className="btn ghost small" onClick={() => setLog(null)} aria-label="Dismiss">✕</button>
                </div>
                <pre>{log.text}</pre>
              </div>
            )}

            <div className="tabs view-tabs" role="tablist">
              <button role="tab" aria-selected={tab === "scenes"} className={`tab ${tab === "scenes" ? "active" : ""}`} onClick={() => setTab("scenes")}>
                Scenes
              </button>
              <button role="tab" aria-selected={tab === "script"} className={`tab ${tab === "script" ? "active" : ""}`} onClick={() => setTab("script")}>
                Script
              </button>
              <button role="tab" aria-selected={tab === "publish"} className={`tab ${tab === "publish" ? "active" : ""}`} onClick={() => setTab("publish")}>
                Publish
              </button>
            </div>

            {!canEdit && tab !== "script" && (
              <div className="banner">
                <strong>Read-only.</strong> {lock ? "Someone else is editing this video." : "Check the video out to edit it."} You can still review the script in the Script tab.
              </div>
            )}
            <div className={`workspace ${tab === "script" ? "reading" : ""}`}>
              {tab === "publish" ? (
                <div className="publish-tab">
                  {/* Publishing isn't editing: it doesn't need the check-out, only the publisher role. */}
                  <section className="card">
                    <h3>Publish</h3>
                    <PublishCard slug={slug!} render={render} onPublished={() => { refreshList(); reload(slug!); loadSync(); }} />
                  </section>
                  <fieldset className="edit-scope" disabled={!canEdit}>
                    <PublishPanel project={project} research={loaded.research} slug={slug!} job={render} onChange={updateProject} onPublished={() => { refreshList(); reload(slug!); }} />
                  </fieldset>
                </div>
              ) : tab === "script" ? (
                <ScriptPanel
                  project={project}
                  timeline={preview.timeline}
                  stale={stale}
                  review={loaded.review}
                  team={loaded.team}
                  me={me}
                  members={members}
                  onReview={(scene, status, comment) => teamAction(api.reviewScene(slug!, scene, status, comment))}
                  onApprove={(approve) => teamAction(api.approveScript(slug!, approve))}
                />
              ) : (
              <fieldset className="edit-scope" disabled={!canEdit}>
              <section className="scenes" aria-label="Scenes">
                {brand && (
                  <ThemePanel
                    brand={brand}
                    project={project}
                    onBrandChange={setBrand}
                    onProjectChange={updateProject}
                  />
                )}
                {brand && (
                  <ChannelPanel brand={brand} project={project} onBrandChange={setBrand} onProjectChange={updateProject} />
                )}
                <SoundPanel project={project} onChange={updateProject} />
                {project.style === "illustrated" && characterLib && (
                  <CharactersPanel project={project} library={characterLib} onLibrary={setCharacterLib} />
                )}
                {project.scenes.map((scene) => (
                  <SceneCard
                    key={scene.id}
                    scene={scene}
                    projectPath={loaded.projectPath}
                    stale={stale.has(scene.id)}
                    active={scene.id === activeScene}
                    onChange={updateScene}
                    onFocus={() => focusScene(scene.id)}
                    onSearch={() => setSearchFor(scene)}
                    onUpload={async (file) => {
                      await flushSave();
                      const r = await api.uploadAsset(slug!, scene.id, file);
                      assetUpdated(r.project, r.version);
                    }}
                    onUploadRecording={async (file) => {
                      await flushSave();
                      const r = await api.uploadRecording(slug!, scene.id, file);
                      assetUpdated(r.project, r.version);
                    }}
                    onClearRecording={async () => {
                      await flushSave();
                      const r = await api.clearRecording(slug!, scene.id);
                      assetUpdated(r.project, r.version);
                    }}
                    prompt={scenePrompt(project, scene, characterLib)}
                    character={characterLib?.characters.find((c) => c.id === scene.character)}
                    illustrated={project.style === "illustrated"}
                    animStyles={animLib}
                    sfxLibrary={sfxLib}
                  />
                ))}
              </section>
              </fieldset>
              )}
              {tab !== "script" && <aside className="preview-col">
                <div className="preview-sticky">
                  {brand ? <Preview ref={player} project={project} timeline={preview.timeline} projectPath={loaded.projectPath} brand={brand} /> : <div className="empty-state">Loading brand…</div>}
                  <p className="muted small">
                    Click a scene to jump to it. Scenes marked “Needs voice” play silent at an estimated length.
                  </p>
                </div>
              </aside>}
            </div>
          </>
        )}
      </main>

      {teamOpen && (
        <TeamPanel
          sync={sync}
          onSyncChanged={() => { loadSync(); refreshList(); loadMe(); }}
          me={me}
          members={members}
          onMembers={setMembers}
          onSwitch={async (id) => { await api.setMe(id); loadMe(); }}
          onOpenProject={(s) => { setTeamOpen(false); location.hash = `/${s}`; }}
          onClose={() => setTeamOpen(false)}
          titles={Object.fromEntries(projects.map((p) => [p.slug, p.title]))}
        />
      )}
      {!me && members.length > 0 && <WhoAreYou members={members} onPick={async (id) => { await api.setMe(id); loadMe(); }} />}

      {searchFor && slug && (
        <SearchModal
          initialQuery={searchFor.visual.searchTerms?.[0] ?? searchFor.name ?? project?.title ?? ""}
          sceneLabel={searchFor.kind === "item" ? `#${searchFor.rank} ${searchFor.name}` : "the hook"}
          onClose={() => setSearchFor(null)}
          onPick={async (result) => {
            await flushSave();
            const r = await api.assetFromUrl(slug, searchFor.id, result);
            assetUpdated(r.project, r.version);
            setSearchFor(null);
          }}
        />
      )}
    </div>
  );
};
