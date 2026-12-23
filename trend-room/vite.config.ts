// Trend Room — its own dashboard (default http://localhost:3300), separate from Video Studio.
// Reads and writes <content root>/trends/<date>/ (docs/playbooks/trend-room.md).
import path from "node:path";
import type { IncomingMessage, ServerResponse } from "node:http";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { readMe } from "../dashboard/server/team";
import { findCli, jobLog, startJob } from "./server/jobs";
import { DATE, IDEA, listTrendDays, loadTrendDay, nextCustomId, saveApproval, today } from "./server/trends";
import { FRAMEWORK_IDS } from "./src/frameworks";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");

const json = (res: ServerResponse, code: number, body: unknown) => {
  res.statusCode = code;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(body));
};
const readBody = (req: IncomingMessage) =>
  new Promise<string>((ok, fail) => {
    let s = "";
    req.on("data", (c) => { s += c; if (s.length > 100_000) req.destroy(); });
    req.on("end", () => ok(s));
    req.on("error", fail);
  });

const approvalOf = async (date: string, id: string) =>
  ((await loadTrendDay(ROOT, date)).approvals as { ideas: Record<string, Record<string, unknown>> }).ideas[id] as Record<string, unknown> | undefined;

const trendsApi = (): Plugin => ({
  name: "trend-room-api",
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const url = new URL(req.url ?? "/", "http://localhost");
      if (!url.pathname.startsWith("/api/trends")) return next();
      const parts = url.pathname.split("/").filter(Boolean).slice(2); // drop "api", "trends"
      try {
        const body = async () => JSON.parse((await readBody(req)) || "{}");
        if (parts[0] === "runner" && req.method === "GET") return json(res, 200, await findCli());
        if (parts.length === 0 && req.method === "GET") return json(res, 200, await listTrendDays(ROOT));
        const date = parts[0];
        if (!DATE.test(date) && !(date === "today" && parts[1] === "research")) return json(res, 400, { error: "bad date" });
        if (parts.length === 1 && req.method === "GET") return json(res, 200, await loadTrendDay(ROOT, date));
        if (parts.length === 2 && req.method === "POST") {
          const b = await body();
          if (parts[1] === "approval") {
            const by = (await readMe(ROOT).catch(() => null))?.name ?? null;
            return json(res, 200, await saveApproval(ROOT, date, b, by));
          }
          // 2) type any topic → research it (always into today's folder)
          if (parts[1] === "research") {
            const query = String(b.query ?? "").trim().slice(0, 300);
            if (query.length < 3) return json(res, 400, { error: "type a topic first" });
            const d = today();
            return json(res, 200, { date: d, job: await startJob(ROOT, d, "research", { query, customId: await nextCustomId(ROOT, d) }) });
          }
          // 1) search volume for every topic of the day
          if (parts[1] === "volume") return json(res, 200, { job: await startJob(ROOT, date, "volume", {}) });
          // 4) framework drafts for an approved idea
          if (parts[1] === "drafts") {
            const ideaId = String(b.id ?? "");
            const frameworks = Array.isArray(b.frameworks) ? b.frameworks.map(String).filter((f: string) => FRAMEWORK_IDS.has(f)).slice(0, 4) : [];
            const a = await approvalOf(date, ideaId);
            if (!IDEA.test(ideaId) || !frameworks.length) return json(res, 400, { error: "pick an idea and at least one framework" });
            if (a?.decision !== "approved") return json(res, 400, { error: "approve the idea first" });
            await saveApproval(ROOT, date, { ...a, id: ideaId, frameworks }, null);
            return json(res, 200, { job: await startJob(ROOT, date, "drafts", { ideaId, frameworks }) });
          }
          // 3) create the reel for an approved idea
          if (parts[1] === "create") {
            const ideaId = String(b.id ?? "");
            const a = await approvalOf(date, ideaId);
            if (!IDEA.test(ideaId) || a?.decision !== "approved") return json(res, 400, { error: "approve the idea first" });
            return json(res, 200, { job: await startJob(ROOT, date, "create", { ideaId }) });
          }
        }
        if (parts.length === 3 && parts[1] === "log" && req.method === "GET") return json(res, 200, { log: await jobLog(ROOT, date, parts[2]) });
        json(res, 404, { error: "not found" });
      } catch (e) {
        json(res, 400, { error: e instanceof Error ? e.message : String(e) });
      }
    });
  },
});

export default defineConfig({
  root: HERE,
  plugins: [react(), trendsApi()],
  server: { port: Number(process.env.PORT) || 3300 },
});
