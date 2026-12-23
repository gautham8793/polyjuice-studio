// Openverse (openverse.org): openly licensed images from Flickr, Wikimedia, museums and more.
// Works without a key (anonymous, rate-limited). For higher limits register an app at
// https://api.openverse.org/v1/#tag/auth and put {"clientId": "...", "clientSecret": "..."} in
// secrets/openverse.json; the token is fetched and cached here, never sent to the browser.
import { readSecret } from "./secrets";

const API = "https://api.openverse.org/v1";
const UA = "VideoDashboard/0.1 (local tool)";
let token: { value: string; until: number } | null = null;

async function authHeader(root: string): Promise<Record<string, string>> {
  if (token && token.until > Date.now()) return { Authorization: `Bearer ${token.value}` };
  const creds = await readSecret<{ clientId?: string; clientSecret?: string }>(root, "openverse").catch(() => null);
  if (!creds?.clientId || !creds.clientSecret) return {};
  const r = await fetch(`${API}/auth_tokens/token/`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": UA },
    body: new URLSearchParams({ grant_type: "client_credentials", client_id: creds.clientId, client_secret: creds.clientSecret }),
  });
  if (!r.ok) return {}; // fall back to anonymous
  const t = await r.json();
  token = { value: t.access_token, until: Date.now() + (Number(t.expires_in ?? 3600) - 60) * 1000 };
  return { Authorization: `Bearer ${token.value}` };
}

type OvImage = {
  id: string; title?: string; url: string; thumbnail: string; creator?: string; license: string;
  license_version?: string; foreign_landing_url?: string; width?: number; height?: number; provider?: string; source?: string;
};

const licenseName = (i: OvImage) =>
  i.license === "pdm" ? "Public Domain Mark" : i.license === "cc0" ? "CC0 1.0" : `CC ${i.license.toUpperCase()} ${i.license_version ?? ""}`.trim();

async function get(root: string, pathAndQuery: string) {
  const r = await fetch(`${API}${pathAndQuery}`, { headers: { "User-Agent": UA, ...(await authHeader(root)) } });
  if (r.status === 429) throw new Error("Openverse rate limit reached. Wait a minute, or add secrets/openverse.json for higher limits.");
  if (!r.ok) throw new Error(`Openverse error ${r.status}`);
  return r.json();
}

// Only licences that allow commercial use AND edits (crops, overlays): CC0, PDM, BY, BY-SA.
// No NC (the channel is monetised), no ND (a video edit is a derivative), no mature results.
export async function searchOpenverse(root: string, q: string) {
  const params = new URLSearchParams({ q, license: "cc0,pdm,by,by-sa", page_size: "20", mature: "false" });
  const data = await get(root, `/images/?${params}`);
  return (data.results as OvImage[]).map((i) => ({
    id: i.id,
    thumb: i.thumbnail,
    full: i.url,
    title: i.title || "Untitled",
    width: i.width ?? 0,
    height: i.height ?? 0,
    license: licenseName(i),
    credit: `${i.creator || "Unknown"} / ${i.source ?? i.provider ?? "Openverse"}`,
    pageUrl: i.foreign_landing_url ?? `https://openverse.org/image/${i.id}`,
    openverseId: i.id,
  }));
}

// The download URL can be on any provider's host, so instead of a host allow-list we ask
// Openverse for the image by id and only download the URL it returns.
export async function openverseImage(root: string, id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("bad Openverse id");
  const i: OvImage = await get(root, `/images/${id}/`);
  return { url: i.url, pageUrl: i.foreign_landing_url ?? `https://openverse.org/image/${i.id}`, license: licenseName(i), credit: `${i.creator || "Unknown"} / ${i.source ?? i.provider ?? "Openverse"}` };
}
