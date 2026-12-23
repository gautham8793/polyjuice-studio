import { useCallback, useEffect, useMemo, useState } from "react";
import { api, type AnalysedTopic, type Bucket, type Custom, type Decision, type Idea, type Job, type Research, type Runner, type TrendConfig, type TrendDay, type Volume } from "./api";
import { FRAMEWORKS, frameworkName } from "./frameworks";

// Trend Room app (localhost:3300): 6 researcher agents → analyst → strategist → owner approval → creator.
// Agents write the JSON files (docs/playbooks/trend-room.md); this page shows them and records approvals.

const AGENTS: { id: string; name: string; icon: string }[] = [
  { id: "trend-youtube", name: "YouTube", icon: "▶" },
  { id: "trend-instagram", name: "Instagram", icon: "◎" },
  { id: "trend-google", name: "Google", icon: "G" },
  { id: "trend-x", name: "X / Twitter", icon: "𝕏" },
  { id: "trend-community", name: "Reddit · LinkedIn", icon: "◉" },
  { id: "trend-news", name: "Marketing news", icon: "✎" },
];
const STUDIO = "http://localhost:3200"; // Video Studio dashboard, where made reels are reviewed
const agentName = (id: string) => AGENTS.find((a) => a.id === id)?.name ?? id;
const agentIcon = (id: string) => AGENTS.find((a) => a.id === id)?.icon ?? "•";

type View = "approval" | "social" | "analysis" | "researchers" | "created";
const VIEWS: { id: View; label: string; icon: string }[] = [
  { id: "approval", label: "Approval", icon: "✓" },
  { id: "social", label: "Social media", icon: "▤" },
  { id: "analysis", label: "Analysis", icon: "◆" },
  { id: "researchers", label: "Researchers", icon: "◎" },
  { id: "created", label: "Created reels", icon: "▶" },
];
const viewFromHash = (): View => {
  const h = location.hash.replace(/^#\/?/, "") as View;
  return VIEWS.some((v) => v.id === h) ? h : "approval";
};

const time = (iso?: string) => (iso ? new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "—");
const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };

const Heat: React.FC<{ value: number; label?: string }> = ({ value, label }) => (
  <span className="tr-heat" title={`${label ?? "heat"} ${value}/100`}>
    <span className="tr-heat-bar"><span style={{ width: `${Math.max(0, Math.min(100, value))}%` }} /></span>
    <span className="tr-heat-num">{value}</span>
  </span>
);

const BUCKETS: Bucket[] = ["Ads", "Organic", "Marketing"];
type Filter = Bucket | "All";
const inBucket = (f: Filter, b?: string) => f === "All" || b === f;
const BucketChip: React.FC<{ b?: string }> = ({ b }) => (b ? <span className={`chip bucket b-${b.toLowerCase()}`}>{b}</span> : null);

const Velocity: React.FC<{ v: string }> = ({ v }) => (
  <span className={`chip tr-vel ${v}`}>{v === "rising" ? "↗ rising" : v === "peak" ? "▲ peak" : v === "fading" ? "↘ fading" : v}</span>
);

// ── shared helpers ────────────────────────────────────────────────────────
const fmtNum = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(n >= 1e4 ? 0 : 1)}K` : String(n));
const VolumeBadge: React.FC<{ v?: Volume | null; keyword?: string }> = ({ v, keyword }) => {
  if (!v) return keyword ? <span className="chip vol none" title="Search volume not checked yet">🔍 {keyword} · not checked</span> : null;
  const title = `${v.keyword}: ${v.note}${v.related.length ? `\nRelated: ${v.related.join(", ")}` : ""}`;
  return v.source === "dataforseo" && v.monthly != null ? (
    <span className={`chip vol ${v.level}`} title={title}>🔍 {fmtNum(v.monthly)}/mo{v.cpcInr != null ? ` · CPC ₹${v.cpcInr}` : ""}</span>
  ) : (
    <span className={`chip vol ${v.level}`} title={title}>🔍 {v.level} demand <span className="vol-est">est.</span></span>
  );
};
const allIdeas = (day: TrendDay): Idea[] => [...(day.strategy?.ideas ?? []), ...day.custom.flatMap((c) => c.ideas ?? [])];
const volumeForIdea = (day: TrendDay, idea: Idea) => {
  const c = day.custom.find((x) => x.id === idea.topicId);
  if (c) return { v: c.searchVolume ?? (c.keyword ? day.volumes[c.keyword] : undefined), keyword: c.keyword };
  const t = day.analysis?.topics?.find((x) => x.id === idea.topicId);
  return { v: t?.keyword ? day.volumes[t.keyword] : undefined, keyword: t?.keyword };
};
const latestJob = (day: TrendDay, kind: Job["kind"], match: (j: Job) => boolean = () => true) =>
  [...day.jobs].reverse().find((j) => j.kind === kind && match(j));
const JOB_LABEL: Record<Job["status"], string> = { queued: "queued", running: "working…", done: "done", failed: "failed" };
const JobNote: React.FC<{ job?: Job }> = ({ job }) =>
  !job ? null : job.status === "queued" && job.mode === "queue" ? (
    <p className="small tr-queue">⏳ Queued. The Claude Code CLI isn't signed in on this Mac, so run <code>/trend-queue</code> in Claude Code to start it.</p>
  ) : job.status === "failed" ? <p className="small tr-bad">Job failed{job.error ? `: ${job.error}` : ""}</p>
  : job.status !== "done" ? <p className="small muted">⟳ {JOB_LABEL[job.status]} (started {time(job.startedAt ?? job.createdAt)})</p> : null;

export const App: React.FC = () => {
  const [dates, setDates] = useState<string[] | null>(null);
  const [config, setConfig] = useState<TrendConfig | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [day, setDay] = useState<TrendDay | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<View>(viewFromHash());
  const [runner, setRunner] = useState<Runner | null>(null);
  useEffect(() => { api.runner().then(setRunner).catch(() => {}); }, []);
  const [filter, setFilter] = useState<Filter>(() => { try { return (localStorage.getItem("trends.bucket") as Filter) || "All"; } catch { return "All"; } });
  useEffect(() => { try { localStorage.setItem("trends.bucket", filter); } catch {} }, [filter]);
  useEffect(() => {
    const f = () => setView(viewFromHash());
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);

  const loadDays = useCallback(() => api.trendDays().then((r) => {
    setError(null);
    setDates(r.dates);
    setConfig(r.config);
    setDate((d) => (d && r.dates.includes(d) ? d : r.dates[0] ?? null));
  }).catch((e) => setError(String(e))), []);
  const loadDay = useCallback(() => { if (date) api.trendDay(date).then(setDay).catch((e) => setError(String(e))); }, [date]);
  useEffect(() => { loadDays(); }, [loadDays]);
  useEffect(() => { loadDay(); }, [loadDay]);
  // agents write files in the background: refresh on focus, every 15 s, every 4 s while a job runs
  const busyJobs = day?.jobs.some((j) => j.status === "running" || j.status === "queued") ?? false;
  useEffect(() => {
    const f = () => { loadDays(); loadDay(); };
    const t = window.setInterval(f, busyJobs ? 4000 : 15000);
    window.addEventListener("focus", f);
    return () => { window.clearInterval(t); window.removeEventListener("focus", f); };
  }, [loadDays, loadDay, busyJobs]);

  const research = useMemo(() => AGENTS.map((a) => ({ ...a, data: day?.research[a.id] ?? null })), [day]);
  const done = research.filter((r) => r.data && !r.data.error && r.data.status !== "failed").length;
  const ideas = day ? allIdeas(day) : [];
  const decisions = day?.approvals.ideas ?? {};
  const approved = ideas.filter((i) => decisions[i.id]?.decision === "approved").length;
  const waiting = ideas.filter((i) => !decisions[i.id] || decisions[i.id].decision === "pending").length;
  const createdItems = day?.created.items ?? [];
  const made = createdItems.filter((c) => c.status === "rendered" || c.status === "script").length;
  const topicCount = research.reduce((n, r) => n + (r.data?.topics?.length ?? 0), 0);

  const steps = [
    { label: "Research", detail: `${done}/6 agents · ${topicCount} topics`, state: done === 6 ? "done" : done > 0 || day?.run?.stage === "research" ? "active" : "todo" },
    { label: "Analysis", detail: day?.analysis?.topics ? `top ${day.analysis.topics.length}` : day?.run?.stage === "analysis" ? "working…" : "waiting", state: day?.analysis?.topics ? "done" : day?.run?.stage === "analysis" ? "active" : "todo" },
    { label: "Strategy", detail: ideas.length ? `${ideas.length} ideas` : day?.run?.stage === "strategy" ? "working…" : "waiting", state: ideas.length ? "done" : day?.run?.stage === "strategy" ? "active" : "todo" },
    { label: "Your approval", detail: ideas.length ? `${approved} approved · ${waiting} waiting` : "—", state: ideas.length && !waiting ? "done" : ideas.length ? "active" : "todo" },
    { label: "Created", detail: `${made} made`, state: approved && made >= approved ? "done" : approved ? "active" : "todo" },
  ];
  const badge: Partial<Record<View, number>> = { approval: waiting, created: made };

  return (
    <div className="app">
      <aside className="side">
        <div className="brand"><span className="dot" /> Trend Room</div>
        <p className="muted small side-sub">{config?.content ?? "Daily marketing tips"}{config?.brand ? ` · ${config.brand}` : ""}</p>
        <nav className="nav">
          {VIEWS.map((v) => (
            <a key={v.id} href={`#/${v.id}`} className={`nav-link ${view === v.id ? "active" : ""}`}>
              <span className="nav-icon" aria-hidden>{v.icon}</span>{v.label}
              {!!badge[v.id] && <span className={`tr-badge ${v.id === "created" ? "ok" : ""}`}>{badge[v.id]}</span>}
            </a>
          ))}
        </nav>
        <div className="days">
          <span className="muted small">Days</span>
          {(dates ?? []).map((d) => (
            <button key={d} className={`day ${d === date ? "active" : ""}`} onClick={() => { setDay(null); setDate(d); }}>
              {new Date(d + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}
            </button>
          ))}
        </div>
        <div className="side-foot muted small">
          Runs daily at 7:00. By hand in Claude Code:<br /><code>/daily-trends</code> research → ideas<br /><code>/trend-queue</code> run queued jobs<br />
          <span className={runner?.loggedIn ? "ok-text" : ""}>{runner == null ? "" : runner.loggedIn ? "● Buttons start agents directly" : "○ Buttons queue jobs (CLI not signed in)"}</span>
        </div>
      </aside>

      <main className="main">
        {error && <div className="card tr-bad">Couldn't load: {error}</div>}
        {dates && !dates.length ? (
          <div className="card">
            <h3>No runs yet</h3>
            <p>Ask Claude Code <code>/daily-trends</code> to run the six researchers, the analyst and the strategist.</p>
          </div>
        ) : (
          <>
            <header className="tr-head">
              <h1>{VIEWS.find((v) => v.id === view)?.label}</h1>
              <span className="muted">{date}{day?.run?.finishedAt ? ` · run finished ${time(day.run.finishedAt)}` : day?.run?.stage ? ` · now: ${day.run.stage}` : ""}</span>
            </header>
            <ResearchBox runner={runner} onStarted={(d) => { if (d !== date) { setDay(null); setDate(d); } else loadDay(); loadDays(); location.hash = "#/approval"; }} />
            <ol className="tr-steps">
              {steps.map((s, i) => (
                <li key={s.label} className={`tr-step ${s.state}`}>
                  <span className="tr-step-n">{s.state === "done" ? "✓" : i + 1}</span>
                  <span><b>{s.label}</b><span className="muted small">{s.detail}</span></span>
                </li>
              ))}
            </ol>
            {view !== "researchers" && view !== "created" && (
              <div className="bucket-bar" role="group" aria-label="Filter by bucket">
                {(["All", ...BUCKETS] as Filter[]).map((b) => (
                  <button key={b} className={`bucket-btn ${b === "All" ? "" : `b-${b.toLowerCase()}`} ${filter === b ? "on" : ""}`} aria-pressed={filter === b} onClick={() => setFilter(b)}>
                    {b}
                  </button>
                ))}
              </div>
            )}
            {!day ? <p className="muted">Loading…</p>
              : view === "social" ? <SocialView research={research} filter={filter} />
              : view === "researchers" ? <ResearchersView research={research} day={day} />
              : view === "analysis" ? <AnalysisView day={day} filter={filter} onJob={loadDay} />
              : view === "created" ? <CreatedView day={day} />
              : <StrategyView day={day} onSaved={loadDay} filter={filter} />}
          </>
        )}
      </main>
    </div>
  );
};

// ── Social media: every platform's 20 topics side by side ──────────────────
const SocialView: React.FC<{ research: { id: string; name: string; icon: string; data: Research | null }[]; filter: Filter }> = ({ research, filter }) => {
  const [focus, setFocus] = useState<string>("all");
  const shown = focus === "all" ? research : research.filter((r) => r.id === focus);
  return (
    <>
      <div className="tr-filter">
        <button className={`chip as-button ${focus === "all" ? "on" : ""}`} onClick={() => setFocus("all")}>All platforms</button>
        {research.map((r) => (
          <button key={r.id} className={`chip as-button ${focus === r.id ? "on" : ""}`} onClick={() => setFocus(r.id)}>
            {r.icon} {r.name}
          </button>
        ))}
      </div>
      {filter !== "All" && !research.some((r) => r.data?.topics?.some((t) => t.bucket)) && (
        <p className="muted small">This day's research was collected before topics were tagged by bucket — switch to All, or see the {filter} topics in Analysis.</p>
      )}
      <div className={`tr-platforms ${focus === "all" ? "" : "single"}`}>
        {shown.map((r) => (
          <section key={r.id} className="card tr-platform">
            <div className="card-head">
              <h3><span className="tr-icon">{r.icon}</span> {r.name}</h3>
              <span className="muted small">{r.data?.topics?.filter((t) => inBucket(filter, t.bucket)).length ?? 0} topics</span>
            </div>
            {!r.data ? <p className="muted small">Researcher hasn't reported yet.</p>
              : r.data.error ? <p className="tr-bad small">{r.data.error}</p>
              : (
                <ol className="tr-topics">
                  {r.data.topics.filter((t) => inBucket(filter, t.bucket)).map((t) => (
                    <li key={t.rank}>
                      <span className="tr-rank">{t.rank}</span>
                      <div className="tr-topic">
                        <div className="tr-topic-head"><b>{t.topic}</b><Heat value={t.heat} /></div>
                        <p className="small">{t.summary}</p>
                        <div className="tr-meta">
                          <BucketChip b={t.bucket} />
                          <span className="chip">{t.category}</span>
                          <Velocity v={t.velocity} />
                          <span className="muted small">{t.signal}</span>
                          {t.sourceUrls?.slice(0, 2).map((u) => <a key={u} className="small" href={u} target="_blank" rel="noreferrer">{host(u)} ↗</a>)}
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
          </section>
        ))}
      </div>
    </>
  );
};

// ── Researchers: each agent's status, notes and sources ────────────────────
const ResearchersView: React.FC<{ research: { id: string; name: string; icon: string; data: Research | null }[]; day: TrendDay }> = ({ research, day }) => (
  <>
    <p className="muted small">Run started {time(day.run?.startedAt)}{day.run?.finishedAt ? ` · finished ${time(day.run.finishedAt)}` : day.run?.stage ? ` · now: ${day.run.stage}` : ""}</p>
    <div className="tr-agents">
      {research.map((r) => {
        const status = !r.data ? "running" : r.data.error ? "failed" : r.data.status;
        const cats = r.data?.topics ? Object.entries(r.data.topics.reduce<Record<string, number>>((m, t) => ({ ...m, [t.category]: (m[t.category] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]) : [];
        const avg = r.data?.topics?.length ? Math.round(r.data.topics.reduce((s, t) => s + (t.heat ?? 0), 0) / r.data.topics.length) : 0;
        return (
          <section key={r.id} className="card tr-agent">
            <div className="card-head">
              <h3><span className="tr-icon">{r.icon}</span> {r.name}</h3>
              <span className={`chip ${status === "done" ? "ok" : status === "running" ? "" : "warn"}`}>{status === "running" ? "working…" : status}</span>
            </div>
            <div className="tr-agent-stats">
              <div><b>{r.data?.topics?.length ?? 0}</b><span className="muted small">topics</span></div>
              <div><b>{avg}</b><span className="muted small">avg heat</span></div>
              <div><b>{r.data?.sources?.length ?? 0}</b><span className="muted small">sources</span></div>
            </div>
            <p className="muted small"><code>{r.id}</code> · {time(r.data?.generatedAt)}</p>
            {r.data?.notes && <p className="small">{r.data.notes}</p>}
            {cats.length > 0 && <div className="tr-meta">{cats.map(([c, n]) => <span key={c} className="chip">{c} · {n}</span>)}</div>}
            {r.data?.sources && r.data.sources.length > 0 && (
              <details>
                <summary className="small">Sources</summary>
                <ul className="tr-sources">{r.data.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.title || host(s.url)}</a></li>)}</ul>
              </details>
            )}
          </section>
        );
      })}
    </div>
  </>
);

// ── Analysis: merged top 20 with scores ───────────────────────────────────
const AnalysisView: React.FC<{ day: TrendDay; filter: Filter; onJob: () => void }> = ({ day, filter, onJob }) => {
  const volJob = latestJob(day, "volume");
  const [err, setErr] = useState<string | null>(null);
  const a = day.analysis;
  if (!a) return <div className="card"><p className="muted">The analyst runs once all six researchers are done.</p></div>;
  if (a.error) return <div className="card tr-bad">{a.error}</div>;
  const maxCat = Math.max(1, ...(a.categories ?? []).map((c) => c.count));
  return (
    <div className="tr-analysis">
      <section className="card">
        <h3>Analyst's read · {time(a.generatedAt)}</h3>
        <p>{a.summary}</p>
        {a.themes && <ul className="tr-themes">{a.themes.map((t) => <li key={t}>{t}</li>)}</ul>}
      </section>
      <div className="tr-analysis-grid">
        <section className="card tr-table-card">
          <div className="card-head">
            <h3>Top topics{filter === "All" ? "" : ` · ${filter}`}</h3>
            <button className="btn small" disabled={volJob?.status === "running"} onClick={() => api.volume(day.date).then(onJob).catch((e) => setErr(String(e)))}>
              {volJob?.status === "running" ? "Checking search volume…" : Object.keys(day.volumes).length ? "Re-check search volume" : "Check search volume"}
            </button>
          </div>
          {err && <p className="small tr-bad">{err}</p>}
          {Object.values(day.volumes).some((v) => v.source === "autocomplete") && (
            <p className="small muted">Search demand is an <b>estimate</b> from Google India autocomplete. Add a DataForSEO key in <code>secrets/dataforseo.json</code> for real monthly searches and CPC.</p>
          )}
          <div className="tr-table-wrap">
            <table className="tr-table">
              <thead><tr><th>#</th><th>Topic</th><th>Score</th><th>Searches</th><th>Platforms</th><th>Fit</th><th>Compet.</th><th>Window</th></tr></thead>
              <tbody>
                {a.topics.filter((t) => inBucket(filter, t.bucket)).map((t: AnalysedTopic, i) => (
                  <tr key={t.id} className={t.safety === "avoid" ? "tr-avoid" : ""}>
                    <td className="muted">{i + 1}</td>
                    <td>
                      <b>{t.topic}</b>
                      <div className="tr-meta"><BucketChip b={t.bucket} /><span className="chip">{t.category}</span><Velocity v={t.velocity} />{t.safety !== "ok" && <span className="chip warn">{t.safety}</span>}</div>
                      <p className="small muted">{t.why}</p>
                    </td>
                    <td><Heat value={t.score} label="score" /></td>
                    <td><VolumeBadge v={t.keyword ? day.volumes[t.keyword] : undefined} keyword={t.keyword} /></td>
                    <td><span className="tr-plats" title={t.platforms.map(agentName).join(", ")}>{t.platforms.map((p) => <span key={p}>{agentIcon(p)}</span>)}</span></td>
                    <td>{t.fit}</td>
                    <td><span className={`chip ${t.competition === "low" ? "ok" : t.competition === "high" ? "warn" : ""}`}>{t.competition}</span></td>
                    <td className="muted small">{t.windowHours} h</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <aside className="tr-side">
          {a.buckets && a.buckets.length > 0 && (
            <section className="card">
              <h3>Buckets</h3>
              {a.buckets.map((c) => (
                <div key={c.name} className="tr-cat"><BucketChip b={c.name} /><span className="tr-heat-bar"><span className={`b-fill b-${c.name.toLowerCase()}`} style={{ width: `${(c.count / Math.max(1, ...a.buckets!.map((x) => x.count))) * 100}%` }} /></span><span className="small muted">{c.count}</span></div>
              ))}
            </section>
          )}
          <section className="card">
            <h3>Categories</h3>
            {(a.categories ?? []).map((c) => (
              <div key={c.name} className="tr-cat"><span className="small">{c.name}</span><span className="tr-heat-bar"><span style={{ width: `${(c.count / maxCat) * 100}%` }} /></span><span className="small muted">{c.count}</span></div>
            ))}
          </section>
          <section className="card">
            <h3>Platform health</h3>
            {(a.platformHealth ?? []).map((p) => (
              <div key={p.agent} className="tr-cat"><span className="small">{agentIcon(p.agent)} {agentName(p.agent)}</span><span className={`chip ${p.status === "done" ? "ok" : "warn"}`}>{p.status}</span><span className="small muted">{p.count}</span></div>
            ))}
          </section>
        </aside>
      </div>
    </div>
  );
};

// ── Strategy & approval ───────────────────────────────────────────────────
const StrategyView: React.FC<{ day: TrendDay; onSaved: () => void; filter: Filter }> = ({ day, onSaved, filter }) => {
  const s = day.strategy;
  const custom = <CustomSection day={day} onSaved={onSaved} filter={filter} />;
  if (!s) return <div className="tr-strategy">{custom}<div className="card"><p className="muted">The strategist proposes ideas after the analysis. They'll appear here for your approval.</p></div></div>;
  if (s.error) return <div className="tr-strategy">{custom}<div className="card tr-bad">{s.error}</div></div>;
  return (
    <div className="tr-strategy">
      {custom}
      <section className="card">
        <h3>Strategist's plan · {time(s.generatedAt)}</h3>
        <p>{s.summary}</p>
        <p className="muted small">Approve what to make and add your own input. Then pick writing frameworks to get script drafts, choose one, and press <b>Create reel</b>.</p>
      </section>
      <div className="tr-ideas">
        {s.ideas.filter((i) => inBucket(filter, i.bucket)).map((i) => <IdeaCard key={i.id} idea={i} day={day} onSaved={onSaved} />)}
      </div>
      {s.skip && s.skip.length > 0 && (
        <section className="card">
          <h3>Skipped on purpose</h3>
          <ul className="tr-skip">{s.skip.map((k) => <li key={k.topic}><b>{k.topic}</b> <span className="muted">— {k.reason}</span></li>)}</ul>
        </section>
      )}
    </div>
  );
};

const IdeaCard: React.FC<{ idea: Idea; day: TrendDay; onSaved: () => void }> = ({ idea, day, onSaved }) => {
  const saved = day.approvals.ideas[idea.id];
  const made = day.created.items.find((c) => c.ideaId === idea.id);
  const [note, setNote] = useState(saved?.note ?? "");
  const [format, setFormat] = useState(saved?.format ?? idea.format);
  const [language, setLanguage] = useState(saved?.language ?? idea.language);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const decision: Decision = saved?.decision ?? "pending";
  const dirty = note !== (saved?.note ?? "") || format !== (saved?.format ?? idea.format) || language !== (saved?.language ?? idea.language);

  const decide = async (d: Decision) => {
    setBusy(true); setErr(null);
    try { await api.trendApproval(day.date, { id: idea.id, decision: d, note, format, language }); onSaved(); }
    catch (e) { setErr(String(e)); }
    finally { setBusy(false); }
  };

  return (
    <article className={`card tr-idea ${decision}`}>
      <div className="card-head">
        <span className="tr-idea-rank">{idea.rank != null ? `#${idea.rank}` : "Your topic"} <BucketChip b={idea.bucket} /></span>
        <div className="tr-meta">
          <span className={`chip ${idea.urgency === "post today" ? "warn" : ""}`}>{idea.urgency}</span>
          <span className="chip">{idea.effort} effort</span>
          <span className="chip">{idea.goal}</span>
          {decision !== "pending" && <span className={`chip ${decision === "approved" ? "ok" : "warn"}`}>{decision}{saved?.by ? ` by ${saved.by}` : ""}</span>}
          {made && <span className={`chip ${made.status === "failed" ? "warn" : "ok"}`}>{made.status === "working" ? "creator working…" : made.status}</span>}
        </div>
      </div>
      <h2 className="tr-idea-title">{idea.title}</h2>
      <div className="tr-meta"><span className="muted small">Trend: {idea.topic}</span><VolumeBadge {...volumeForIdea(day, idea)} /></div>
      <div className="tr-hook"><span className="muted small">Hook</span>“{idea.hook}”</div>
      <p><b>Angle:</b> {idea.angle}</p>
      <p className="small muted"><b>Why now:</b> {idea.why}</p>
      <ol className="tr-outline">{idea.outline.map((b, n) => <li key={n}>{b}</li>)}</ol>
      <div className="tr-meta">
        {idea.platforms.map((p) => <span key={p} className="chip">{p}</span>)}
        {idea.seconds && <span className="chip">{idea.seconds}s</span>}
        {idea.hashtags?.slice(0, 6).map((h) => <span key={h} className="muted small">{h}</span>)}
      </div>
      {idea.visuals && <p className="small muted"><b>Visuals:</b> {idea.visuals}</p>}
      {idea.risk && <p className="small tr-risk">⚠ {idea.risk}</p>}

      <div className="tr-input">
        <div className="tr-selects">
          <label><span className="muted small">Format</span>
            <select value={format} onChange={(e) => setFormat(e.target.value)}>
              {["reel", "carousel", "post", "long-form"].map((f) => <option key={f}>{f}</option>)}
            </select>
          </label>
          <label><span className="muted small">Language</span>
            <select value={language} onChange={(e) => setLanguage(e.target.value)}>
              {["Hinglish", "English", "Hindi"].map((f) => <option key={f}>{f}</option>)}
            </select>
          </label>
        </div>
        <label className="tr-note">
          <span className="muted small">Your input for the creator</span>
          <textarea rows={3} value={note} placeholder="e.g. Use a salon owner as the example, end with our free audit offer, keep it under 40 s" onChange={(e) => setNote(e.target.value)} />
        </label>
        <div className="tr-actions">
          <button className="btn primary" disabled={busy || (decision === "approved" && !dirty)} onClick={() => decide("approved")}>
            {decision === "approved" ? (dirty ? "Save & keep approved" : "Approved ✓") : "Approve"}
          </button>
          <button className="btn" disabled={busy || decision === "rejected"} onClick={() => decide("rejected")}>Reject</button>
          {decision !== "pending" && <button className="btn ghost small" disabled={busy} onClick={() => decide("pending")}>Undo</button>}
        </div>
        {err && <p className="tr-bad small">{err}</p>}
        {made?.slug && <p className="small">Made: <a href={`${STUDIO}/#/${made.slug}`} target="_blank" rel="noreferrer">{made.slug} ↗</a>{made.notes ? <span className="muted"> — {made.notes}</span> : null}</p>}
      </div>
      {decision === "approved" && <AfterApproval idea={idea} day={day} onSaved={onSaved} dirty={dirty} />}
    </article>
  );
};

// ── Created reels ─────────────────────────────────────────────────────────
const CreatedView: React.FC<{ day: TrendDay }> = ({ day }) => {
  const ideas = allIdeas(day);
  const approvedIds = Object.entries(day.approvals.ideas).filter(([, a]) => a.decision === "approved").map(([id]) => id);
  const rows = approvedIds.map((id) => ({ id, idea: ideas.find((i) => i.id === id), approval: day.approvals.ideas[id], made: day.created.items.find((c) => c.ideaId === id) }));
  if (!rows.length) return <><div className="card"><p className="muted">Nothing approved yet for this day. Approve ideas in <a href="#/approval">Approval</a>, then press <b>Create reel</b> on them.</p></div><JobsList day={day} /></>;
  return (
    <>
    <div className="tr-created">
      {rows.map(({ id, idea, approval, made }) => (
        <section key={id} className="card tr-made">
          <div className="card-head">
            <h3>#{idea?.rank ?? "?"} · {approval.format ?? idea?.format} · {approval.language ?? idea?.language}</h3>
            <span className={`chip ${!made ? "" : made.status === "failed" ? "warn" : made.status === "working" ? "" : "ok"}`}>
              {!made ? "waiting for creator" : made.status === "working" ? "creator working…" : made.status}
            </span>
          </div>
          <h2 className="tr-idea-title">{idea?.title ?? id}</h2>
          {approval.note && <p className="small"><b>Your input:</b> {approval.note}</p>}
          {made?.video && <video className="tr-video" src={`${STUDIO}/${made.video}`} controls preload="metadata" />}
          {made?.slug && <p className="small">Project: <a href={`${STUDIO}/#/${made.slug}`} target="_blank" rel="noreferrer">{made.slug} ↗</a> (review &amp; publish in Video Studio)</p>}
          {made?.notes && <p className="small muted">{made.notes}</p>}
          {approval.draft && <p className="small">Script: <b>{frameworkName(approval.draft)}</b> draft</p>}
          <JobNote job={latestJob(day, "create", (j) => j.input.ideaId === id)} />
          <p className="muted small">Approved {time(approval.at)}{approval.by ? ` by ${approval.by}` : ""}{made?.at ? ` · updated ${time(made.at)}` : ""}</p>
        </section>
      ))}
    </div>
    <JobsList day={day} />
    </>
  );
};

// ── 2) Research any topic ─────────────────────────────────────────────────
const ResearchBox: React.FC<{ runner: Runner | null; onStarted: (date: string) => void }> = ({ runner, onStarted }) => {
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const go = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setMsg(null);
    try {
      const r = await api.research("today", q);
      setQ("");
      setMsg(r.job.mode === "queue" ? "Queued. Run /trend-queue in Claude Code to start the research." : "Researching… results appear under Your topics in Approval.");
      onStarted(r.date);
    } catch (err) { setMsg(String(err)); }
    finally { setBusy(false); }
  };
  return (
    <form className="research-box" onSubmit={go}>
      <span className="research-icon" aria-hidden>⌕</span>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Research any topic: e.g. WhatsApp marketing for restaurants, Meta Advantage+ in 2027…" aria-label="Research any topic" maxLength={300} />
      <button className="btn primary" disabled={busy || q.trim().length < 3}>{busy ? "Starting…" : "Research"}</button>
      {msg && <span className="small muted research-msg">{msg}{runner && !runner.loggedIn ? "" : ""}</span>}
    </form>
  );
};

const CustomSection: React.FC<{ day: TrendDay; onSaved: () => void; filter: Filter }> = ({ day, onSaved, filter }) => {
  const pending = day.jobs.filter((j) => j.kind === "research" && j.status !== "done" && !day.custom.some((c) => c.id === j.input.customId));
  if (!day.custom.length && !pending.length) return null;
  return (
    <section className="tr-custom">
      <h2 className="tr-section-title">Your topics</h2>
      {pending.map((j) => (
        <div key={j.id} className="card"><div className="card-head"><b>“{String(j.input.query)}”</b><span className="chip">{JOB_LABEL[j.status]}</span></div><JobNote job={j} /></div>
      ))}
      {day.custom.map((c: Custom) => (
        <div key={c.id} className="card tr-custom-card">
          <div className="card-head">
            <span className="tr-meta"><b>“{c.query}”</b><BucketChip b={c.bucket ?? undefined} />{!c.bucket && c.status === "done" && <span className="chip warn">outside Ads / Organic / Marketing</span>}</span>
            <span className={`chip ${c.status === "done" ? "ok" : c.status === "failed" ? "warn" : ""}`}>{c.status === "working" ? "researching…" : c.status}</span>
          </div>
          {c.topic && <h2 className="tr-idea-title">{c.topic}</h2>}
          <div className="tr-meta"><VolumeBadge v={c.searchVolume ?? (c.keyword ? day.volumes[c.keyword] : undefined)} keyword={c.keyword} /></div>
          {c.summary && <p>{c.summary}</p>}
          {c.findings && c.findings.length > 0 && (
            <details>
              <summary className="small">What each platform shows ({c.findings.length})</summary>
              <ul className="tr-findings">
                {c.findings.map((f, n) => (
                  <li key={n}><b>{f.platform}:</b> {f.point} {f.sourceUrls?.slice(0, 2).map((u) => <a key={u} className="small" href={u} target="_blank" rel="noreferrer">{host(u)} ↗</a>)}</li>
                ))}
              </ul>
            </details>
          )}
          {c.error && <p className="small tr-bad">{c.error}</p>}
          {c.ideas && c.ideas.length > 0 && (
            <div className="tr-ideas">{c.ideas.filter((i) => inBucket(filter, i.bucket)).map((i) => <IdeaCard key={i.id} idea={i} day={day} onSaved={onSaved} />)}</div>
          )}
        </div>
      ))}
    </section>
  );
};

// ── 3) + 4) after approval: writing frameworks → drafts → Create reel ───────
const AfterApproval: React.FC<{ idea: Idea; day: TrendDay; onSaved: () => void; dirty: boolean }> = ({ idea, day, onSaved, dirty }) => {
  const saved = day.approvals.ideas[idea.id];
  const drafts = day.drafts[idea.id]?.drafts ?? [];
  const [picked, setPicked] = useState<string[]>(saved?.frameworks ?? []);
  const [tab, setTab] = useState<string | null>(saved?.draft ?? null);
  const [err, setErr] = useState<string | null>(null);
  const draftJob = latestJob(day, "drafts", (j) => j.input.ideaId === idea.id);
  const createJob = latestJob(day, "create", (j) => j.input.ideaId === idea.id);
  const made = day.created.items.find((c) => c.ideaId === idea.id);
  const shown = drafts.find((d) => d.framework === tab) ?? drafts[0];
  const drafting = draftJob && (draftJob.status === "running" || draftJob.status === "queued");
  const creating = (createJob && (createJob.status === "running" || createJob.status === "queued")) || made?.status === "working";
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= 4 ? p : [...p, id]));
  const act = (p: Promise<unknown>) => { setErr(null); p.then(onSaved).catch((e) => setErr(String(e))); };
  const useDraft = (fw: string | null) =>
    act(api.trendApproval(day.date, { id: idea.id, decision: "approved", note: saved?.note ?? "", format: saved?.format, language: saved?.language, draft: fw }));

  return (
    <div className="after">
      <div className="after-step">
        <span className="after-n">1</span>
        <div className="after-body">
          <b>Writing frameworks</b>
          <span className="muted small">Pick up to 4. The writer agent drafts the script in each, and you choose one.</span>
          <div className="fw-chips">
            {FRAMEWORKS.map((f) => (
              <button key={f.id} type="button" className={`fw-chip ${picked.includes(f.id) ? "on" : ""} ${drafts.some((d) => d.framework === f.id) ? "has" : ""}`} aria-pressed={picked.includes(f.id)} title={`${f.steps.join(" → ")}\nBest for: ${f.best}`} onClick={() => toggle(f.id)}>
                {f.name}
              </button>
            ))}
          </div>
          {picked.length > 0 && <p className="small muted">{picked.map((id) => `${frameworkName(id)}: ${FRAMEWORKS.find((f) => f.id === id)!.steps.join(" → ")}`).join(" · ")}</p>}
          <div className="tr-actions">
            <button className="btn" disabled={!picked.length || !!drafting} onClick={() => act(api.drafts(day.date, idea.id, picked))}>
              {drafting ? "Writing drafts…" : drafts.length ? "Write drafts again" : `Write ${picked.length || ""} draft${picked.length === 1 ? "" : "s"}`}
            </button>
          </div>
          <JobNote job={draftJob} />
        </div>
      </div>

      {drafts.length > 0 && (
        <div className="after-step">
          <span className="after-n">2</span>
          <div className="after-body">
            <b>Drafts</b>
            <div className="tabs-row">
              {drafts.map((d) => (
                <button key={d.framework} className={`tab ${shown?.framework === d.framework ? "active" : ""}`} onClick={() => setTab(d.framework)}>
                  {frameworkName(d.framework)}{saved?.draft === d.framework ? " ✓" : ""}
                </button>
              ))}
            </div>
            {shown && (
              <div className="draft">
                <div className="tr-hook"><span className="muted small">Hook</span>“{shown.hook}”</div>
                <ol className="draft-beats">
                  {shown.beats.map((b, n) => (
                    <li key={n}>
                      <span className="beat-step">{b.step}</span>
                      <div><p>{b.narration}</p>{b.onScreen && <p className="small muted">On screen: {b.onScreen}</p>}</div>
                    </li>
                  ))}
                </ol>
                <p className="small"><b>CTA:</b> {shown.cta}</p>
                <p className="small muted">{shown.words ?? "?"} words · ~{shown.seconds ?? "?"} s</p>
                <div className="tr-actions">
                  {saved?.draft === shown.framework
                    ? <><span className="chip ok">This draft will be used ✓</span><button className="btn ghost small" onClick={() => useDraft(null)}>Unpick</button></>
                    : <button className="btn" onClick={() => useDraft(shown.framework)}>Use this draft</button>}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="after-step">
        <span className="after-n">{drafts.length ? 3 : 2}</span>
        <div className="after-body">
          <b>Create the reel</b>
          <span className="muted small">
            {saved?.format ?? idea.format} · {saved?.language ?? idea.language} · script from {saved?.draft ? `the ${frameworkName(saved.draft)} draft` : "the idea's outline"}
            {saved?.note ? " · with your input" : ""}
          </span>
          <div className="tr-actions">
            <button className="btn primary create-btn" disabled={!!creating || dirty} title={dirty ? "Save your changes first" : ""} onClick={() => act(api.create(day.date, idea.id))}>
              {createJob?.status === "queued" ? "Queued" : creating ? "Creating…" : made?.status === "rendered" ? "Create again" : "▶ Create reel"}
            </button>
            {made?.slug && <a className="small" href={`${STUDIO}/#/${made.slug}`} target="_blank" rel="noreferrer">Open in Video Studio ↗</a>}
          </div>
          <JobNote job={createJob} />
          {err && <p className="small tr-bad">{err}</p>}
        </div>
      </div>
    </div>
  );
};

// ── jobs list (Created reels view) ─────────────────────────────────────────
const JobsList: React.FC<{ day: TrendDay }> = ({ day }) => {
  const [open, setOpen] = useState<string | null>(null);
  const [log, setLog] = useState("");
  useEffect(() => { if (open) api.log(day.date, open).then((r) => setLog(r.log)).catch(() => setLog("")); }, [open, day]);
  if (!day.jobs.length) return null;
  const what = (j: Job) => j.kind === "research" ? `Research “${String(j.input.query)}”` : j.kind === "drafts" ? `Drafts for ${String(j.input.ideaId)} (${(j.input.frameworks as string[]).map(frameworkName).join(", ")})` : j.kind === "create" ? `Create reel for ${String(j.input.ideaId)}` : "Search volume";
  return (
    <section className="card">
      <h3>Jobs</h3>
      <ul className="jobs">
        {[...day.jobs].reverse().map((j) => (
          <li key={j.id}>
            <span className={`chip ${j.status === "done" ? "ok" : j.status === "failed" ? "warn" : ""}`}>{JOB_LABEL[j.status]}</span>
            <span className="small">{what(j)}</span>
            <span className="muted small">{time(j.createdAt)}{j.mode === "queue" && j.status === "queued" ? " · waiting for /trend-queue" : ""}</span>
            {j.mode === "cli" && <button className="btn ghost small" onClick={() => setOpen(open === j.id ? null : j.id)}>{open === j.id ? "Hide log" : "Log"}</button>}
            {open === j.id && <pre className="job-log">{log || "(no output yet)"}</pre>}
          </li>
        ))}
      </ul>
    </section>
  );
};
