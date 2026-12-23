// Sound-effects library: library/sfx/<id>.wav (+ library/sfx/sfx.json for titles, licences, credits).
// The synthesized effects from tools/make_sfx.py are "own" audio; real recorded effects come from
// Openverse audio (mostly Freesound), limited to CC0 / Public Domain / CC BY / CC BY-SA, and are
// converted to short mono .wav so every template's player (`library/sfx/<id>.wav`) can use them.
// SFX are opt-in per scene (`scene.sfx`): nothing plays unless a scene lists one.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { contentRoot } from "./paths";
import { readSecret } from "./secrets";

const API = "https://api.openverse.org/v1";
const UA = "VideoDashboard/0.1 (local tool)";
const MAX_SECONDS = 20;

export type SfxEntry = {
  id: string; // file is library/sfx/<id>.wav
  title: string;
  origin: "own" | "openverse";
  license: string;
  credit: string | null;
  source: string | null;
  duration: number | null; // seconds
  tags?: string[];
  addedAt?: number;
};

const dir = (root: string) => path.join(contentRoot(root), "library", "sfx");
const metaFile = (root: string) => path.join(dir(root), "sfx.json");

async function readMeta(root: string): Promise<{ sounds: SfxEntry[] }> {
  return existsSync(metaFile(root)) ? JSON.parse(await readFile(metaFile(root), "utf8")) : { sounds: [] };
}

const wavSeconds = async (file: string) => {
  // PCM wav: bytes after the 44-byte header / (sampleRate * channels * bytesPerSample)
  const b = await readFile(file);
  const ch = b.readUInt16LE(22), sr = b.readUInt32LE(24), bits = b.readUInt16LE(34);
  return Math.round(((b.length - 44) / (sr * ch * (bits / 8))) * 100) / 100;
};

// Every .wav in library/sfx, with metadata where we have it.
export async function listSfx(root: string): Promise<SfxEntry[]> {
  const meta = await readMeta(root);
  if (!existsSync(dir(root))) return [];
  const out: SfxEntry[] = [];
  for (const f of (await readdir(dir(root))).filter((x) => x.endsWith(".wav")).sort()) {
    const id = f.slice(0, -4);
    const m = meta.sounds.find((s) => s.id === id);
    out.push(
      m ?? { id, title: id, origin: "own", license: "Own (synthesized, tools/make_sfx.py)", credit: null, source: null, duration: await wavSeconds(path.join(dir(root), f)).catch(() => null) },
    );
  }
  return out.sort((a, b) => (a.origin === b.origin ? a.title.localeCompare(b.title) : a.origin === "openverse" ? -1 : 1));
}

async function authHeader(root: string): Promise<Record<string, string>> {
  // same optional secrets/openverse.json as the image search; anonymous otherwise
  const creds = await readSecret<{ clientId?: string; clientSecret?: string }>(root, "openverse").catch(() => null);
  if (!creds?.clientId || !creds.clientSecret) return {};
  const r = await fetch(`${API}/auth_tokens/token/`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": UA },
    body: new URLSearchParams({ grant_type: "client_credentials", client_id: creds.clientId, client_secret: creds.clientSecret }),
  });
  return r.ok ? { Authorization: `Bearer ${(await r.json()).access_token}` } : {};
}

async function get(root: string, q: string) {
  const r = await fetch(`${API}${q}`, { headers: { "User-Agent": UA, ...(await authHeader(root)) } });
  if (r.status === 429) throw new Error("Openverse rate limit reached. Wait a minute and try again.");
  if (!r.ok) throw new Error(`Openverse error ${r.status}`);
  return r.json();
}

type OvAudio = {
  id: string; title?: string; url: string; duration?: number; creator?: string; license: string; license_version?: string;
  source?: string; provider?: string; foreign_landing_url?: string; tags?: { name: string }[];
};
const licenseName = (a: OvAudio) =>
  a.license === "pdm" ? "Public Domain Mark" : a.license === "cc0" ? "CC0 1.0" : `CC ${a.license.toUpperCase()} ${a.license_version ?? ""}`.trim();
const creditOf = (a: OvAudio) => `${a.creator || "Unknown"} / ${a.source ?? a.provider ?? "Openverse"}`;

// Short real recordings; no NC (monetised channel), no ND (trimming/mixing is a derivative).
export async function searchSfx(root: string, q: string) {
  const params = new URLSearchParams({ q, license: "cc0,pdm,by,by-sa", length: "shortest,short", page_size: "20", mature: "false" });
  const data = await get(root, `/audio/?${params}`);
  return (data.results as OvAudio[]).map((a) => ({
    openverseId: a.id,
    title: a.title || "Untitled",
    preview: a.url,
    duration: a.duration ? Math.round(a.duration / 100) / 10 : null,
    license: licenseName(a),
    credit: creditOf(a),
    source: a.foreign_landing_url ?? `https://openverse.org/audio/${a.id}`,
    tags: (a.tags ?? []).map((t) => t.name).slice(0, 6),
  }));
}

const ffmpeg = (args: string[]) =>
  new Promise<void>((resolve, reject) => {
    const p = spawn("ffmpeg", args, { stdio: ["ignore", "ignore", "pipe"] });
    let err = "";
    p.stderr.on("data", (d) => (err += d));
    p.on("error", reject);
    p.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg failed: ${err.slice(-300)}`))));
  });

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "sound";

// Look the sound up by id (never trust a URL from the browser), download it, convert to a trimmed,
// mono 44.1 kHz .wav with a short fade-out, and record its licence and credit.
export async function addSfx(root: string, openverseId: string, name?: string) {
  if (!/^[0-9a-f-]{36}$/i.test(openverseId)) throw new Error("bad Openverse id");
  const a: OvAudio = await get(root, `/audio/${openverseId}/`);
  if (!["cc0", "pdm", "by", "by-sa"].includes(a.license)) throw new Error(`licence ${a.license} not allowed`);
  const meta = await readMeta(root);
  const existing = meta.sounds.find((s) => s.source === (a.foreign_landing_url ?? null) && s.origin === "openverse");
  if (existing && existsSync(path.join(dir(root), `${existing.id}.wav`))) return existing;

  const r = await fetch(a.url, { headers: { "User-Agent": UA } });
  if (!r.ok) throw new Error(`download failed: ${r.status}`);
  const buf = Buffer.from(await r.arrayBuffer());
  if (buf.length > 30 * 1024 * 1024) throw new Error("sound file larger than 30 MB");
  await mkdir(dir(root), { recursive: true });
  const base = slugify(name || a.title || "sound");
  let id = `ov-${base}`;
  for (let i = 2; existsSync(path.join(dir(root), `${id}.wav`)); i++) id = `ov-${base}-${i}`;
  const tmp = path.join(dir(root), `.${id}.download`);
  await writeFile(tmp, buf);
  try {
    await ffmpeg(["-y", "-v", "error", "-i", tmp, "-t", String(MAX_SECONDS), "-ac", "1", "-ar", "44100", "-af", "afade=t=out:st=" + (MAX_SECONDS - 0.3) + ":d=0.3", "-c:a", "pcm_s16le", path.join(dir(root), `${id}.wav`)]);
  } finally {
    await rm(tmp, { force: true });
  }
  const entry: SfxEntry = {
    id,
    title: a.title || id,
    origin: "openverse",
    license: licenseName(a),
    credit: creditOf(a),
    source: a.foreign_landing_url ?? `https://openverse.org/audio/${a.id}`,
    duration: await wavSeconds(path.join(dir(root), `${id}.wav`)),
    tags: (a.tags ?? []).map((t) => t.name).slice(0, 6),
    addedAt: Date.now(),
  };
  meta.sounds = [...meta.sounds.filter((s) => s.id !== id), entry];
  await writeFile(metaFile(root), JSON.stringify(meta, null, 2) + "\n");
  return entry;
}

// Remove a downloaded sound (own synthesized ones stay: re-run make_sfx.py to change those).
export async function removeSfx(root: string, id: string) {
  if (!/^ov-[a-z0-9-]+$/.test(id)) throw new Error("only downloaded sounds (ov-…) can be removed here");
  await rm(path.join(dir(root), `${id}.wav`), { force: true });
  const meta = await readMeta(root);
  meta.sounds = meta.sounds.filter((s) => s.id !== id);
  await writeFile(metaFile(root), JSON.stringify(meta, null, 2) + "\n");
  return { ok: true };
}
