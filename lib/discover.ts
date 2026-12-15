import "server-only";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { env } from "./env";
import {
  assetPathFor,
  extractAssetRefs,
  fingerprintAssets,
  hasVerifyToken,
  scanText,
  tablesFromOpenApi,
} from "./scan";
import type { DiscoverResult, SecretFinding } from "./types";

const HTML_LIMIT = 2 * 1024 * 1024;
const JS_TOTAL_LIMIT = 5 * 1024 * 1024;
const TIMEOUT_MS = 10_000;

export class DiscoverError extends Error {}

function isPrivateAddress(ip: string): boolean {
  if (ip.includes(":")) {
    const v = ip.toLowerCase();
    if (v === "::1" || v === "::") return true;
    if (v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80")) return true;
    const mapped = v.match(/::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    return mapped ? isPrivateAddress(mapped[1] ?? "") : false;
  }
  const [a = 0, b = 0] = ip.split(".").map(Number);
  return (
    a === 10 || a === 127 || a === 0 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127)
  );
}

/** Refuse anything that could reach FORGE's own network, unless local targets are allowed for development. */
async function assertPublicUrl(raw: string): Promise<URL> {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new DiscoverError("That isn't a full web address. Include https://.");
  }
  const allowLocal = env.allowLocalTargets;
  if (url.protocol !== "https:" && !(allowLocal && url.protocol === "http:")) {
    throw new DiscoverError("FORGE only checks apps served over https.");
  }
  if (allowLocal) return url;
  const host = url.hostname;
  const addresses = isIP(host) ? [host] : (await lookup(host, { all: true }).catch(() => [])).map((a) => a.address);
  if (addresses.length === 0) throw new DiscoverError(`Couldn't find ${host}. Check the address.`);
  if (addresses.some(isPrivateAddress)) throw new DiscoverError("That address points to a private network.");
  return url;
}

async function fetchLimited(raw: string, limit: number): Promise<{ url: URL; text: string }> {
  let current = await assertPublicUrl(raw);
  for (let hop = 0; hop < 4; hop++) {
    const res = await fetch(current, {
      redirect: "manual",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { "user-agent": "FORGE-proof-check/0.1", accept: "text/html,application/javascript,*/*" },
      cache: "no-store",
    });
    if (res.status >= 300 && res.status < 400) {
      const next = res.headers.get("location");
      if (!next) throw new DiscoverError(`The app redirected without a destination (${res.status}).`);
      current = await assertPublicUrl(new URL(next, current).toString());
      continue;
    }
    if (!res.ok) throw new DiscoverError(`The app answered ${res.status} for ${current.pathname}.`);
    const buf = await res.arrayBuffer();
    if (buf.byteLength > limit) throw new DiscoverError(`${current.pathname} is larger than FORGE reads.`);
    return { url: current, text: new TextDecoder().decode(buf) };
  }
  throw new DiscoverError("Too many redirects.");
}

/** Section 5.1: read the live app's published files. Never sends credentials, never writes. */
export async function discover(appUrl: string, verifyToken?: string): Promise<DiscoverResult> {
  const allowLocal = env.allowLocalTargets;
  const page = await fetchLimited(appUrl, HTML_LIMIT).catch((e: unknown) => {
    if (e instanceof DiscoverError) throw e;
    throw new DiscoverError(`Couldn't reach the app: ${e instanceof Error ? e.message : "network error"}.`);
  });
  const base = page.url;
  const refs = extractAssetRefs(page.text);
  const assets = refs.map((r) => assetPathFor(r, base)).filter((p): p is string => p !== null);
  if (assets.length === 0) {
    throw new DiscoverError("The page has no script or stylesheet files, so FORGE can't fingerprint this release.");
  }
  const fingerprint = fingerprintAssets(assets);

  const urls = new Set<string>();
  const anon = new Set<string>();
  const publishable = new Set<string>();
  const secrets: SecretFinding[] = [];
  const collect = (text: string, file: string) => {
    const s = scanText(text, file, allowLocal);
    s.supabaseUrls.forEach((u) => urls.add(u));
    s.anonKeys.forEach((k) => anon.add(k));
    s.publishableKeys.forEach((k) => publishable.add(k));
    secrets.push(...s.secrets);
  };
  collect(page.text, base.pathname || "/");

  let bytes = page.text.length;
  const queue = refs
    .map((r) => new URL(r, base))
    .filter((u) => u.origin === base.origin && /\.m?js$/.test(u.pathname));
  const visited = new Set<string>();
  while (queue.length > 0 && bytes < JS_TOTAL_LIMIT) {
    const file = queue.shift();
    if (!file || visited.has(file.pathname)) continue;
    visited.add(file.pathname);
    try {
      const { text } = await fetchLimited(file.toString(), JS_TOTAL_LIMIT - bytes);
      bytes += text.length;
      collect(text, file.pathname);
      // Vite splits code: follow same-origin chunks that the entry imports.
      for (const m of text.matchAll(/["'`](?:\.\/|\/)?((?:assets\/)?[A-Za-z0-9_.-]+-[A-Za-z0-9_-]{6,}\.js)["'`]/g)) {
        const ref = m[1] ?? "";
        const chunk = ref.startsWith("assets/") ? new URL(`/${ref}`, base) : new URL(ref, new URL(".", file));
        if (chunk.origin === base.origin && !visited.has(chunk.pathname)) queue.push(chunk);
      }
    } catch {
      // A missing chunk doesn't stop discovery; the fingerprint is already known.
    }
  }

  const supabaseUrl = [...urls][0] ?? null;
  const publicKey = [...publishable][0] ?? [...anon][0] ?? null;
  const publicKeyKind = publicKey ? (publicKey.startsWith("sb_publishable_") ? "publishable" : "anon_jwt") : null;

  let tables: DiscoverResult["tables"] = null;
  let tablesNote = "";
  if (supabaseUrl && publicKey) {
    try {
      const res = await fetch(`${supabaseUrl}/rest/v1/`, {
        headers: { apikey: publicKey, accept: "application/openapi+json" },
        signal: AbortSignal.timeout(TIMEOUT_MS),
        cache: "no-store",
      });
      if (res.ok) {
        tables = tablesFromOpenApi(await res.json());
        tablesNote = tables.length ? "" : "The API schema listed no tables.";
        if (!tables.length) tables = null;
      } else {
        tablesNote = `The project keeps its table list private (${res.status}). Type the tables in by hand.`;
      }
    } catch {
      tablesNote = "Couldn't read the table list. Type the tables in by hand.";
    }
  } else {
    tablesNote = "No Supabase project was found in the app's files.";
  }

  return {
    fingerprint,
    assets: [...new Set(assets)].sort(),
    supabaseUrl,
    publicKey,
    publicKeyKind,
    secrets,
    tables,
    tablesNote,
    verifyTokenFound: verifyToken ? hasVerifyToken(page.text, verifyToken) : false,
    bytesScanned: bytes,
  };
}

// Living Proof reads the fingerprint on every Passport load; cache it for 60 s per app.
const cache = new Map<string, { at: number; value: Promise<DiscoverResult> }>();

export function discoverCached(appUrl: string): Promise<DiscoverResult> {
  const hit = cache.get(appUrl);
  if (hit && Date.now() - hit.at < 60_000) return hit.value;
  const value = discover(appUrl);
  cache.set(appUrl, { at: Date.now(), value });
  value.catch(() => cache.delete(appUrl));
  return value;
}

export function forgetDiscovery(appUrl: string) {
  cache.delete(appUrl);
}
