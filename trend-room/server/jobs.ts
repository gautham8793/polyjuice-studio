// Jobs the Trend Room buttons start: research a typed topic, write framework drafts, create a reel.
// With a signed-in Claude Code CLI the job runs at once (`claude -p`, in the background); without one it is
// queued in jobs.json and `/trend-queue` in Claude Code runs it. Logs: trends/<date>/logs/<job>.log
import { execFile, spawn } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { mkdir, readFile, writeFile, appendFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { contentRoot } from "../../dashboard/server/paths";

export type JobKind = "research" | "drafts" | "create" | "volume";
export type Job = {
  id: string;
  kind: JobKind;
  input: Record<string, unknown>;
  status: "queued" | "running" | "done" | "failed";
  mode: "cli" | "queue" | "local";
  createdAt: string;
  startedAt?: string;
  finishedAt?: string;
  error?: string;
};

const dayDir = (root: string, date: string) => path.join(contentRoot(root), "trends", date);
const jobsFile = (root: string, date: string) => path.join(dayDir(root, date), "jobs.json");

// one writer at a time per file (jobs.json is shared by the server and finished child processes)
let lock: Promise<unknown> = Promise.resolve();
const serial = <T>(fn: () => Promise<T>) => {
  const p = lock.then(fn, fn);
  lock = p.catch(() => {});
  return p;
};

export async function readJobs(root: string, date: string): Promise<Job[]> {
  try {
    return JSON.parse(await readFile(jobsFile(root, date), "utf8")).jobs ?? [];
  } catch {
    return [];
  }
}
const writeJobs = async (root: string, date: string, jobs: Job[]) => {
  await mkdir(dayDir(root, date), { recursive: true });
  await writeFile(jobsFile(root, date), JSON.stringify({ jobs }, null, 2) + "\n");
};
const patchJob = (root: string, date: string, id: string, patch: Partial<Job>) =>
  serial(async () => {
    const jobs = await readJobs(root, date);
    const j = jobs.find((x) => x.id === id);
    if (j) Object.assign(j, patch);
    await writeJobs(root, date, jobs);
  });

// ── Claude Code CLI ───────────────────────────────────────────────────────
const run = (cmd: string, args: string[], timeout = 8000) =>
  new Promise<string>((ok, fail) => execFile(cmd, args, { timeout }, (e, out) => (e ? fail(e) : ok(out))));

let cliCache: { at: number; value: { path: string | null; loggedIn: boolean } } | null = null;
export async function findCli() {
  if (cliCache && Date.now() - cliCache.at < 60_000) return cliCache.value;
  const candidates: string[] = [];
  if (process.env.CLAUDE_BIN) candidates.push(process.env.CLAUDE_BIN);
  try {
    candidates.push((await run("/bin/zsh", ["-lc", "command -v claude"])).trim());
  } catch {}
  // the copy bundled with the Claude desktop app (newest version first)
  const bundled = path.join(homedir(), "Library", "Application Support", "Claude", "claude-code");
  try {
    for (const v of readdirSync(bundled).sort((a, b) => b.localeCompare(a, undefined, { numeric: true })))
      for (const h of readdirSync(path.join(bundled, v)))
        candidates.push(path.join(bundled, v, h, "claude.app", "Contents", "MacOS", "claude"));
  } catch {}
  let value: { path: string | null; loggedIn: boolean } = { path: null, loggedIn: false };
  for (const c of candidates.filter(Boolean)) {
    if (!existsSync(c)) continue;
    try {
      const s = JSON.parse(await run(c, ["auth", "status"]));
      if (s.loggedIn) { value = { path: c, loggedIn: true }; break; }
    } catch {}
    if (!value.path) value = { path: c, loggedIn: false }; // newest copy, even when signed out
  }
  cliCache = { at: Date.now(), value };
  return value;
}

// What each job may do when it runs unattended. Research and drafts only read the web and write trend files;
// creating a reel also runs the studio's voice and render tools.
const READ_WRITE = ["Read", "Write", "Edit", "Glob", "Grep", "WebSearch", "WebFetch", "Bash(python3:*)", "Bash(tools/.venv/bin/python:*)", "Bash(mkdir:*)", "Bash(ls:*)", "Bash(TZ=Asia/Kolkata date:*)"];
const CREATE = [...READ_WRITE, "Bash(curl:*)", "Bash(npx:*)", "Bash(node:*)", "Bash(npm:*)", "Bash(ffmpeg:*)", "Bash(ffprobe:*)", "Bash(export PATH=*)", "Bash(PATH=*)", "Bash(cd:*)", "Bash(cp:*)", "Bash(mv:*)", "Bash(file:*)", "Bash(sips:*)", "Agent"];

export function jobPrompt(date: string, job: Job) {
  const base = `Working directory: the polyjuice-studio repo. Date folder: workspace/trends/${date}/. Job id: ${job.id}.`;
  switch (job.kind) {
    case "research":
      return `${base}\nFollow .claude/agents/trend-custom.md exactly for this topic the owner typed: ${JSON.stringify(job.input.query)}. Custom id: ${job.input.customId}.`;
    case "drafts":
      return `${base}\nFollow .claude/agents/trend-writer.md exactly. Idea: ${job.input.ideaId}. Frameworks: ${(job.input.frameworks as string[]).join(", ")}.`;
    case "create":
      return `${base}\nFollow .claude/agents/trend-creator.md exactly, for ONE idea only: ${job.input.ideaId} (date ${date}). It is approved; use the owner's note and chosen draft in approvals.json.`;
    default:
      return base;
  }
}

async function startCli(root: string, date: string, job: Job, cli: string) {
  const logs = path.join(dayDir(root, date), "logs");
  await mkdir(logs, { recursive: true });
  const log = path.join(logs, `${job.id}.log`);
  const allowed = job.kind === "create" ? CREATE : READ_WRITE;
  const child = spawn(cli, ["-p", jobPrompt(date, job), "--permission-mode", "acceptEdits", "--allowedTools", allowed.join(","), "--output-format", "text"], {
    cwd: root,
    env: { ...process.env, PATH: `${path.join(homedir(), ".local", "node", "bin")}:${process.env.PATH ?? ""}` },
    stdio: ["ignore", "pipe", "pipe"],
  });
  await patchJob(root, date, job.id, { status: "running", startedAt: new Date().toISOString() });
  child.stdout.on("data", (d) => appendFile(log, d).catch(() => {}));
  child.stderr.on("data", (d) => appendFile(log, d).catch(() => {}));
  child.on("close", (code) =>
    patchJob(root, date, job.id, {
      status: code === 0 ? "done" : "failed",
      finishedAt: new Date().toISOString(),
      error: code === 0 ? undefined : `exit ${code} — see logs/${job.id}.log`,
    }),
  );
}

// Search volume needs no Claude: run the Python tool directly.
async function startVolume(root: string, date: string, job: Job) {
  await patchJob(root, date, job.id, { status: "running", startedAt: new Date().toISOString() });
  const py = path.join(root, "tools", ".venv", "bin", "python");
  execFile(py, [path.join(root, "tools", "search_volume.py"), date], { cwd: root, timeout: 300_000 }, (e, _out, err) =>
    patchJob(root, date, job.id, { status: e ? "failed" : "done", finishedAt: new Date().toISOString(), error: e ? String(err || e.message).slice(-500) : undefined }),
  );
}

export async function startJob(root: string, date: string, kind: JobKind, input: Record<string, unknown>) {
  const jobs = await readJobs(root, date);
  // don't double-start the same thing
  const same = jobs.find((j) => j.kind === kind && JSON.stringify(j.input) === JSON.stringify(input) && (j.status === "queued" || j.status === "running"));
  if (same) return same;
  const cli = kind === "volume" ? null : await findCli();
  const job: Job = {
    id: `${kind}-${Date.now().toString(36)}`,
    kind,
    input,
    status: "queued",
    mode: kind === "volume" ? "local" : cli?.loggedIn ? "cli" : "queue",
    createdAt: new Date().toISOString(),
  };
  await serial(async () => writeJobs(root, date, [...(await readJobs(root, date)), job]));
  if (kind === "volume") await startVolume(root, date, job);
  else if (cli?.loggedIn && cli.path) await startCli(root, date, job, cli.path);
  return job;
}

export async function jobLog(root: string, date: string, id: string) {
  if (!/^[a-z]+-[a-z0-9]+$/.test(id)) throw new Error("bad job id");
  try {
    const s = await readFile(path.join(dayDir(root, date), "logs", `${id}.log`), "utf8");
    return s.slice(-6000);
  } catch {
    return "";
  }
}
