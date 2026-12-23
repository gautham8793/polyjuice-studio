// Motion toolkit: which third-party video engines (agent skills) are installed on this machine.
// Read-only; the dashboard's Toolkit page shows this next to each engine.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

export type ToolStatus = { id: string; installed: boolean; where: string | null; extra?: string };

// skill folder name(s) per engine; the first one found wins
const SKILLS: Record<string, string[]> = {
  "huashu-motion": ["huashu-motion"],
  hyperframes: ["hyperframes"],
  onetake: ["onetake"],
  anything2explainer: ["anything2explainer"],
  "lemo-opuscar": ["lemo-opuscar"],
  "explainer-video": ["explainer-video"],
};

const has = (cmd: string) => {
  try {
    execFileSync("/bin/zsh", ["-lc", `command -v ${cmd}`], { stdio: "pipe", timeout: 4000 });
    return true;
  } catch {
    return false;
  }
};

export function toolkitStatus(root: string) {
  const dirs = [
    { base: path.join(root, ".claude", "skills"), label: "project" },
    { base: path.join(homedir(), ".claude", "skills"), label: "user" },
  ];
  const tools: ToolStatus[] = Object.entries(SKILLS).map(([id, names]) => {
    for (const n of names)
      for (const d of dirs)
        if (existsSync(path.join(d.base, n, "SKILL.md"))) return { id, installed: true, where: `${d.label}: ${path.join(d.base, n)}` };
    return { id, installed: false, where: null };
  });
  const lemo = tools.find((t) => t.id === "lemo-opuscar");
  if (lemo?.installed) lemo.extra = existsSync(path.join(homedir(), "lemo-opuscar", "styles")) ? "style library in ~/lemo-opuscar" : "style library downloads on first use";
  const ev = tools.find((t) => t.id === "explainer-video");
  if (ev?.installed) {
    const engine = path.join(root, "third_party", "explainer-video");
    ev.extra = existsSync(path.join(engine, "node_modules", "three"))
      ? "engine ready in third_party/explainer-video"
      : existsSync(engine) ? "run npm install in third_party/explainer-video" : "engine clones to ~/.cache/doorlessai on first use";
  }
  const pkg = (name: string) => {
    for (const base of [path.join(root, "remotion", "node_modules"), path.join(root, "node_modules")]) {
      try {
        return JSON.parse(readFileSync(path.join(base, name, "package.json"), "utf8")).version as string;
      } catch {}
    }
    return null;
  };
  const app = (name: string) => [path.join(homedir(), "Applications", name), path.join("/Applications", name)].find((p) => existsSync(p)) ?? null;
  const remotion = pkg("remotion"), gsap = pkg("gsap"), openscreen = app("Openscreen.app");
  const apps: ToolStatus[] = [
    { id: "remotion", installed: !!remotion, where: remotion ? `v${remotion} in the remotion workspace` : null },
    { id: "gsap", installed: !!gsap, where: gsap ? `v${gsap} in the remotion workspace` : null },
    { id: "openscreen", installed: !!openscreen, where: openscreen },
    { id: "effectcraft", installed: !!app("EffectCraft.app"), where: app("EffectCraft.app") },
  ];
  const three = pkg("three");
  const blender = app("Blender.app");
  const addon = (() => {
    const base = path.join(homedir(), "Library", "Application Support", "Blender");
    try {
      return readdirSync(base).some((v) => ["addons", "extensions/user_default"].some((sub) => {
        try { return readdirSync(path.join(base, v, "scripts", sub)).some((f) => /blender_?mcp|mcp_for_blender|addon\.py/i.test(f)); } catch { return false; }
      }) || existsSync(path.join(base, v, "extensions", "user_default", "mcp_for_blender")));
    } catch { return false; }
  })();
  const mcp = (() => { try { return !!JSON.parse(readFileSync(path.join(root, ".mcp.json"), "utf8")).mcpServers?.blender; } catch { return false; } })();
  const comfy = app("Comfy Desktop.app") ?? app("ComfyUI.app");
  const od = app("Open Design.app") ?? app("OpenDesign.app");
  const skill = (n: string) => dirs.map((d) => path.join(d.base, n)).find((p) => existsSync(path.join(p, "SKILL.md"))) ?? null;
  apps.push(
    { id: "blender-mcp", installed: !!blender && mcp, where: blender, extra: `Blender ${blender ? "✓" : "✗"} · addon ${addon ? "✓" : "✗"} · .mcp.json ${mcp ? "✓" : "✗"}` },
    { id: "three", installed: !!three, where: three ? `v${three} in the remotion workspace (+ @remotion/three)` : null },
    { id: "comfyui", installed: !!comfy, where: comfy },
    { id: "open-design", installed: !!od, where: od },
    ...["impeccable", "design-taste-frontend", "hallmark"].map((n) => ({ id: n, installed: !!skill(n), where: skill(n) })),
  );
  const deps = { node: has("node"), ffmpeg: has("ffmpeg"), python3: has("python3"), whisper: has("whisper-cli") };
  return { tools, apps, deps };
}
