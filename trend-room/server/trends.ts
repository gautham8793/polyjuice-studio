// Trend Room data: daily Ads / Organic / Marketing research → analyst → strategist → owner approval → creator.
// Files live in <content root>/trends/<YYYY-MM-DD>/ (docs/playbooks/trend-room.md). Agents write them; this
// server only writes approvals.json (and jobs.json, via jobs.ts).
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { contentRoot } from "../../dashboard/server/paths";
import { FRAMEWORK_IDS } from "../src/frameworks";
import { readJobs } from "./jobs";

export const RESEARCHERS = ["trend-youtube", "trend-instagram", "trend-google", "trend-x", "trend-community", "trend-news"] as const;
export const DATE = /^\d{4}-\d{2}-\d{2}$/;
export const IDEA = /^(i\d{2,3}|c\d{2,3}[a-z])$/; // strategist ideas i01…, custom-topic ideas c01a…
const DECISIONS = new Set(["approved", "rejected", "pending"]);
const FORMATS = new Set(["reel", "long-form", "carousel", "post"]);
const LANGS = new Set(["Hinglish", "English", "Hindi"]);

export const today = () => new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10); // IST
const dir = (root: string) => path.join(contentRoot(root), "trends");

const readJson = async (file: string) => {
  if (!existsSync(file)) return null;
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch (e) {
    return { error: `couldn't read ${path.basename(file)}: ${e instanceof Error ? e.message : e}` };
  }
};

const readFolder = async (folder: string) => {
  const out: Record<string, unknown> = {};
  if (!existsSync(folder)) return out;
  for (const f of (await readdir(folder)).filter((x) => x.endsWith(".json")).sort())
    out[f.replace(/\.json$/, "")] = await readJson(path.join(folder, f));
  return out;
};

export async function listTrendDays(root: string) {
  const base = dir(root);
  const dates = existsSync(base) ? (await readdir(base)).filter((d) => DATE.test(d)).sort().reverse() : [];
  return { dates, today: today(), config: await readJson(path.join(base, "config.json")) };
}

export async function loadTrendDay(root: string, date: string) {
  if (!DATE.test(date)) throw new Error("bad date");
  const d = path.join(dir(root), date);
  const research: Record<string, unknown> = {};
  for (const a of RESEARCHERS) research[a] = await readJson(path.join(d, "research", `${a}.json`));
  return {
    date,
    run: await readJson(path.join(d, "run.json")),
    research,
    analysis: await readJson(path.join(d, "analysis.json")),
    strategy: await readJson(path.join(d, "strategy.json")),
    custom: Object.values(await readFolder(path.join(d, "custom"))),
    drafts: await readFolder(path.join(d, "drafts")),
    volumes: (await readJson(path.join(d, "volumes.json"))) ?? {},
    approvals: (await readJson(path.join(d, "approvals.json"))) ?? { ideas: {} },
    created: (await readJson(path.join(d, "created.json"))) ?? { items: [] },
    jobs: await readJobs(root, date),
  };
}

export async function saveApproval(
  root: string,
  date: string,
  body: { id?: unknown; decision?: unknown; note?: unknown; format?: unknown; language?: unknown; frameworks?: unknown; draft?: unknown },
  by: string | null,
) {
  if (!DATE.test(date)) throw new Error("bad date");
  const id = String(body.id ?? "");
  const decision = String(body.decision ?? "");
  if (!IDEA.test(id)) throw new Error("bad idea id");
  if (!DECISIONS.has(decision)) throw new Error("decision must be approved, rejected or pending");
  const d = path.join(dir(root), date);
  const file = path.join(d, "approvals.json");
  const current = ((await readJson(file)) as { ideas?: Record<string, Record<string, unknown>> } | null) ?? {};
  const ideas = { ...(current.ideas ?? {}) };
  const prev = ideas[id] ?? {};
  const frameworks = Array.isArray(body.frameworks)
    ? body.frameworks.map(String).filter((f) => FRAMEWORK_IDS.has(f)).slice(0, 4)
    : (prev.frameworks as string[] | undefined);
  const draft = body.draft === null ? undefined : typeof body.draft === "string" && FRAMEWORK_IDS.has(body.draft) ? body.draft : (prev.draft as string | undefined);
  ideas[id] = {
    decision,
    note: String(body.note ?? prev.note ?? "").slice(0, 4000),
    format: FORMATS.has(String(body.format)) ? String(body.format) : prev.format,
    language: LANGS.has(String(body.language)) ? String(body.language) : prev.language,
    frameworks,
    draft, // the framework whose draft the owner picked: the creator scripts from drafts/<id>.json → that draft
    at: new Date().toISOString(),
    by: by ?? (prev.by as string | null | undefined) ?? null,
  };
  await mkdir(d, { recursive: true });
  await writeFile(file, JSON.stringify({ ideas }, null, 2) + "\n");
  return { ideas };
}

// Next free custom-topic id for a day: c01, c02…
export async function nextCustomId(root: string, date: string) {
  const folder = path.join(dir(root), date, "custom");
  const used = existsSync(folder) ? (await readdir(folder)).map((f) => Number(/^c(\d+)\.json$/.exec(f)?.[1] ?? 0)) : [];
  const jobs = await readJobs(root, date);
  const queued = jobs.filter((j) => j.kind === "research").map((j) => Number(String(j.input.customId ?? "c0").slice(1)));
  const n = Math.max(0, ...used, ...queued) + 1;
  return `c${String(n).padStart(2, "0")}`;
}
