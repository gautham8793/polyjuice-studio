import { useEffect, useState } from "react";
import { api, type ProjectSummary } from "./api";
import { STAGE_LABEL, stageOf, type Stage } from "./Sidebar";
import { ACTIVITY_TEXT, type Activity, type Member } from "./team";

// Home page: every video, the stage it's at, who has it, and what it needs next.
// Everything here is derived from /api/projects and /api/activity; nothing is stored.

const STAGES: Stage[] = ["draft", "approved", "voiced", "exported", "uploaded"];

type Next = { text: string; tone: "warn" | "todo" | "done"; who?: "owner" | "publisher" };

export const nextStep = (p: ProjectSummary): Next => {
  const r = p.review;
  const missing = p.assetsTotal - p.assetsFilled;
  if (p.uploadedAt) return { text: "Published", tone: "done" };
  if (r.state === "changes") return { text: `Fix ${r.changes} requested script change${r.changes > 1 ? "s" : ""}`, tone: "warn", who: "owner" };
  if (r.state === "stale") return { text: "Narration edited since approval: approve again", tone: "warn", who: "owner" };
  if (r.state !== "approved") {
    if (p.exportedAt) return { text: "Exported before script approval: approve before publishing", tone: "warn", who: "owner" };
    return { text: r.state === "in-progress" ? `Script review: ${r.approved}/${r.total} scenes OK, then approve` : "Review and approve the script", tone: "todo", who: "owner" };
  }
  if (p.exportedAt) return { text: "Ready to publish", tone: "todo", who: "publisher" };
  if (p.needsVoice > 0) {
    return { text: missing ? `Add ${missing} image${missing > 1 ? "s" : ""} and generate voice` : `Generate voice (${p.needsVoice} scene${p.needsVoice > 1 ? "s" : ""})`, tone: "todo" };
  }
  return { text: missing ? `Add ${missing} image${missing > 1 ? "s" : ""}, then export` : "Export the video", tone: "todo" };
};

const ago = (t: number | string) => {
  const s = (Date.now() - (typeof t === "number" ? t : Date.parse(t))) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)} d ago`;
  return new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "short" });
};

type Props = { projects: ProjectSummary[]; members: Member[]; me: Member | null };

export const Overview: React.FC<Props> = ({ projects, members, me }) => {
  const [filter, setFilter] = useState<Stage | null>(null);
  const [activity, setActivity] = useState<Activity[] | null>(null);
  useEffect(() => {
    api.activity(undefined, 15).then(setActivity).catch(() => setActivity([]));
  }, [projects]);

  const name = (id: string | null | undefined) => members.find((m) => m.id === id)?.name ?? id ?? "—";
  const title = (slug?: string) => projects.find((p) => p.slug === slug)?.title ?? slug;
  const counts = Object.fromEntries(STAGES.map((s) => [s, projects.filter((p) => stageOf(p) === s).length])) as Record<Stage, number>;
  const inProgress = projects.length - counts.uploaded;
  const shown = filter ? projects.filter((p) => stageOf(p) === filter) : projects;

  // What's waiting: warnings first, then what's waiting on me, then the rest of the open work.
  const open = projects
    .filter((p) => !p.uploadedAt)
    .map((p) => ({ p, next: nextStep(p) }))
    .map((x) => ({ ...x, mine: !!me && ((x.next.who === "owner" && x.p.owner === me.id) || (x.next.who === "publisher" && me.roles.some((r) => r === "publisher" || r === "admin"))) }))
    .sort((a, b) => Number(b.next.tone === "warn") - Number(a.next.tone === "warn") || Number(b.mine) - Number(a.mine) || b.p.modified - a.p.modified);

  if (!projects.length) return <div className="empty-state">No projects yet. Run <code>/new-video &lt;topic&gt;</code> in Claude Code.</div>;

  return (
    <div className="overview">
      <header className="overview-head">
        <h1>Overview</h1>
        <p className="muted">
          {projects.length} video{projects.length > 1 ? "s" : ""} · {inProgress} in progress · {counts.uploaded} published
        </p>
      </header>

      <div className="pipeline" role="group" aria-label="Filter by stage">
        {STAGES.map((s, i) => (
          <button
            key={s}
            className={`pipeline-step ${filter === s ? "active" : ""}`}
            aria-pressed={filter === s}
            onClick={() => setFilter((f) => (f === s ? null : s))}
          >
            <span className={`pipeline-count stage ${s}`}>{counts[s]}</span>
            <span className="pipeline-label">{STAGE_LABEL[s]}</span>
            {i < STAGES.length - 1 && <span className="pipeline-arrow" aria-hidden>→</span>}
          </button>
        ))}
      </div>

      <div className="overview-grid">
        <section className="card overview-table-card">
          <div className="card-head">
            <h3>{filter ? STAGE_LABEL[filter] : "All videos"}</h3>
            {filter && <button className="link small" onClick={() => setFilter(null)}>Show all</button>}
          </div>
          {!shown.length ? (
            <p className="muted small">No videos at this stage.</p>
          ) : (
            <div className="overview-table-wrap">
              <table className="overview-table">
                <thead>
                  <tr>
                    <th>Video</th>
                    <th>Stage</th>
                    <th>Images</th>
                    <th>Owner</th>
                    <th>Next step</th>
                    <th>Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((p) => {
                    const stage = stageOf(p);
                    const next = nextStep(p);
                    return (
                      <tr key={p.slug}>
                        <td className="ov-title">
                          <a href={`#/${p.slug}`}>{p.title}</a>
                          <span className="muted small">
                            {p.format === "long-16x9" ? "16:9" : "9:16"} · {p.scenes} scenes{p.series ? ` · ${p.series}` : ""}
                          </span>
                        </td>
                        <td>
                          <div className="stage-dots" title={STAGE_LABEL[stage]} aria-label={STAGE_LABEL[stage]}>
                            {STAGES.map((s, i) => (
                              <span key={s} className={`stage-dot ${i <= STAGES.indexOf(stage) ? `on ${stage}` : ""}`} />
                            ))}
                          </div>
                          <span className={`stage ${stage}`}>{STAGE_LABEL[stage]}</span>
                        </td>
                        <td className={p.assetsFilled < p.assetsTotal ? "" : "ok-text"}>
                          {p.assetsFilled}/{p.assetsTotal}
                        </td>
                        <td>
                          {name(p.owner)}
                          {p.lock && <span className="muted small ov-lock" title={`Since ${new Date(p.lock.at).toLocaleString()}`}>🔒 {name(p.lock.by)} editing</span>}
                        </td>
                        <td className={`ov-next ${next.tone}`}>
                          {next.text}
                          {(p.links.youtube || p.links.instagram) && (
                            <span className="ov-links">
                              {p.links.youtube && <a href={p.links.youtube} target="_blank" rel="noreferrer">YouTube</a>}
                              {p.links.instagram && <a href={p.links.instagram} target="_blank" rel="noreferrer">Instagram</a>}
                            </span>
                          )}
                        </td>
                        <td className="muted small nowrap">{ago(p.modified)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="overview-side">
          <section className="card">
            <h3>Up next</h3>
            {!open.length ? (
              <p className="muted small">Everything is published.</p>
            ) : (
              <ul className="todo-list">
                {open.slice(0, 8).map(({ p, next, mine }) => (
                  <li key={p.slug} className={next.tone}>
                    <a href={`#/${p.slug}`}>{p.title}</a>
                    <span>
                      {next.text}
                      {mine && <span className="you-chip">you</span>}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card">
            <h3>Recent activity</h3>
            {!activity ? (
              <p className="muted small">Loading…</p>
            ) : !activity.length ? (
              <p className="muted small">No activity yet.</p>
            ) : (
              <ul className="ov-activity">
                {activity.map((a, i) => (
                  <li key={i}>
                    <span><strong>{name(a.by)}</strong> {ACTIVITY_TEXT[a.type] ?? a.type}{a.project && <> · <a href={`#/${a.project}`}>{title(a.project)}</a></>}</span>
                    <span className="muted small nowrap">{ago(a.at)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
