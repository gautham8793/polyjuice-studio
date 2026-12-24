// Trend Room API (served by trend-room/vite.config.ts). Formats: docs/playbooks/trend-room.md
async function call<T>(url: string, init?: RequestInit): Promise<T> {
  const r = await fetch(url, init);
  const body = await r.json();
  if (!r.ok) throw new Error(body?.error ?? `HTTP ${r.status}`);
  return body as T;
}

export const api = {
  trendDays: () => call<{ dates: string[]; today: string; config: TrendConfig | null }>("/api/trends"),
  trendDay: (date: string) => call<TrendDay>(`/api/trends/${date}`),
  trendApproval: (date: string, a: { id: string; decision: Decision; note: string; format?: string; language?: string; draft?: string | null }) =>
    call<Approvals>(`/api/trends/${date}/approval`, post(a)),
  runner: () => call<Runner>("/api/trends/runner"),
  research: (date: string, query: string) => call<{ date: string; job: Job }>(`/api/trends/${date}/research`, post({ query })),
  volume: (date: string) => call<{ job: Job }>(`/api/trends/${date}/volume`, post({})),
  drafts: (date: string, id: string, frameworks: string[]) => call<{ job: Job }>(`/api/trends/${date}/drafts`, post({ id, frameworks })),
  create: (date: string, id: string) => call<{ job: Job }>(`/api/trends/${date}/create`, post({ id })),
  log: (date: string, job: string) => call<{ log: string }>(`/api/trends/${date}/log/${job}`),
};
const post = (body: unknown): RequestInit => ({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

export type TrendTopic = {
  rank: number; topic: string; bucket?: Bucket; category: string; summary: string; signal: string; velocity: string;
  heat: number; ageHours?: number; formats?: string[]; hashtags?: string[]; sourceUrls?: string[];
};
export type Research = {
  agent: string; platform: string; date: string; generatedAt?: string; status: "done" | "partial" | "failed";
  notes?: string; sources?: { title: string; url: string }[]; topics: TrendTopic[]; error?: string;
};
export type AnalysedTopic = {
  id: string; topic: string; bucket?: Bucket; category: string; platforms: string[]; crossPlatform: number; score: number;
  heat: number; velocity: string; fit: number; competition: string; windowHours: number; safety: string;
  why: string; sourceUrls?: string[]; keyword?: string;
};
export type Analysis = {
  summary: string; generatedAt?: string; themes?: string[]; buckets?: { name: string; count: number }[]; categories?: { name: string; count: number }[];
  platformHealth?: { agent: string; status: string; count: number }[]; topics: AnalysedTopic[]; error?: string;
};
export type Idea = {
  id: string; rank: number; topicId: string; topic: string; bucket?: Bucket; title: string; angle: string; why: string;
  format: string; platforms: string[]; language: string; seconds?: number; hook: string; outline: string[];
  visuals?: string; hashtags?: string[]; urgency: string; effort: string; goal: string; risk?: string;
};
export type Strategy = { summary: string; generatedAt?: string; ideas: Idea[]; skip?: { topic: string; reason: string }[]; error?: string };
export type Decision = "approved" | "rejected" | "pending";
export type Approval = { decision: Decision; note: string; format?: string; language?: string; frameworks?: string[]; draft?: string; at: string; by: string | null };
export type Approvals = { ideas: Record<string, Approval> };
export type Created = { items: { ideaId: string; slug?: string; status: string; video?: string; at?: string; notes?: string }[] };
export type Bucket = "Ads" | "Organic" | "Marketing";
export type TrendConfig = { region: string; brand: string; content: string; audience: string; buckets?: Record<Bucket, string[]>; avoid: string[]; defaultLanguage: string };
export type TrendDay = {
  date: string;
  run: { startedAt?: string; stage?: string; finishedAt?: string } | null;
  research: Record<string, Research | null>;
  analysis: Analysis | null;
  strategy: Strategy | null;
  approvals: Approvals;
  created: Created;
  custom: Custom[];
  drafts: Record<string, Drafts | null>;
  volumes: Record<string, Volume>;
  jobs: Job[];
};
export type Volume = {
  keyword: string; source: "dataforseo" | "autocomplete"; monthly: number | null; level: "high" | "medium" | "low" | "none";
  cpcInr: number | null; competition: string | null; trend: number[] | null; related: string[]; checkedAt: string; note: string;
};
export type Custom = {
  id: string; query: string; status: "working" | "done" | "failed"; startedAt?: string; generatedAt?: string;
  bucket?: Bucket | null; keyword?: string; topic?: string; summary?: string; searchVolume?: Volume;
  findings?: { platform: string; point: string; heat?: number; sourceUrls?: string[] }[];
  sources?: { title: string; url: string }[]; ideas?: Idea[]; error?: string;
};
export type Draft = {
  framework: string; title: string; hook: string; beats: { step: string; narration: string; onScreen?: string; visual?: string }[];
  cta: string; words?: number; seconds?: number; caption?: string; hashtags?: string[];
};
export type Drafts = { ideaId: string; generatedAt?: string; drafts: Draft[]; error?: string };
export type Job = {
  id: string; kind: "research" | "drafts" | "create" | "volume"; input: Record<string, unknown>;
  status: "queued" | "running" | "done" | "failed"; mode: "cli" | "queue" | "local";
  createdAt: string; startedAt?: string; finishedAt?: string; error?: string;
};
export type Runner = { path: string | null; loggedIn: boolean };
