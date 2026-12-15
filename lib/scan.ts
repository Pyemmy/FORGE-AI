// Pure scanning helpers for a target app's public files (CLAUDE.md §5.1).
// They read only what the app already ships to every visitor.

import { createHash } from "node:crypto";
import { maskSecret } from "./mask";
import type { SecretFinding } from "./types";

const JWT_RE = /eyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g;
const SUPABASE_URL_RE = /https:\/\/[a-z0-9]{20}\.supabase\.co/g;
const LOCAL_SUPABASE_URL_RE = /http:\/\/(?:127\.0\.0\.1|localhost):\d{2,5}/g;
const PUBLISHABLE_RE = /sb_publishable_[A-Za-z0-9_-]{10,}/g;

const SECRET_PATTERNS: { type: string; re: RegExp }[] = [
  { type: "Supabase secret key", re: /sb_secret_[A-Za-z0-9_-]{10,}/g },
  { type: "Stripe live secret key", re: /sk_live_[A-Za-z0-9]{10,}/g },
  { type: "Stripe restricted key", re: /rk_live_[A-Za-z0-9]{10,}/g },
  { type: "Anthropic API key", re: /sk-ant-[A-Za-z0-9_-]{10,}/g },
  { type: "OpenAI project key", re: /sk-proj-[A-Za-z0-9_-]{10,}/g },
  { type: "OpenAI API key", re: /sk-[A-Za-z0-9]{32,}/g },
  { type: "Private key", re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/g },
];

export function decodeJwtPayload(token: string): Record<string, unknown> | null {
  const part = token.split(".")[1];
  if (!part) return null;
  try {
    const json = Buffer.from(part, "base64url").toString("utf8");
    const parsed: unknown = JSON.parse(json);
    return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** First 10 hex characters of SHA-256 over the sorted asset paths. Never the whole HTML. */
export function fingerprintAssets(assetPaths: string[]): string {
  const sorted = [...new Set(assetPaths)].sort();
  return createHash("sha256").update(sorted.join("\n")).digest("hex").slice(0, 10);
}

/** script[src], link[rel=stylesheet][href], link[rel=modulepreload][href]. */
export function extractAssetRefs(html: string): string[] {
  const refs: string[] = [];
  const tagRe = /<(script|link)\b[^>]*>/gi;
  for (const match of html.matchAll(tagRe)) {
    const tag = match[0];
    const name = (match[1] ?? "").toLowerCase();
    const attr = (n: string) => {
      const m = tag.match(new RegExp(`\\b${n}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
      return m ? (m[2] ?? m[3] ?? m[4] ?? "") : null;
    };
    if (name === "script") {
      const src = attr("src");
      if (src) refs.push(src);
    } else {
      const rel = (attr("rel") ?? "").toLowerCase();
      const href = attr("href");
      if (href && (rel.split(/\s+/).includes("stylesheet") || rel.split(/\s+/).includes("modulepreload"))) refs.push(href);
    }
  }
  return refs;
}

/** Asset path for the fingerprint: same-origin paths only, without host or query noise. */
export function assetPathFor(ref: string, base: URL): string | null {
  try {
    const u = new URL(ref, base);
    if (u.origin !== base.origin) return `${u.origin}${u.pathname}`;
    return u.pathname;
  } catch {
    return null;
  }
}

export function hasVerifyToken(html: string, token: string): boolean {
  const re = /<meta\b[^>]*name\s*=\s*["']forge-verify["'][^>]*>/gi;
  for (const m of html.matchAll(re)) {
    const content = m[0].match(/content\s*=\s*["']([^"']*)["']/i)?.[1];
    if (content && content === token) return true;
  }
  return false;
}

export interface FileScan {
  supabaseUrls: string[];
  anonKeys: string[];
  publishableKeys: string[];
  secrets: SecretFinding[];
}

export function scanText(text: string, file: string, allowLocal: boolean): FileScan {
  const supabaseUrls = [...new Set(text.match(SUPABASE_URL_RE) ?? [])];
  if (allowLocal) supabaseUrls.push(...new Set(text.match(LOCAL_SUPABASE_URL_RE) ?? []));
  const anonKeys: string[] = [];
  const secrets: SecretFinding[] = [];
  const seen = new Set<string>();

  for (const token of new Set(text.match(JWT_RE) ?? [])) {
    const role = decodeJwtPayload(token)?.role;
    if (role === "anon") anonKeys.push(token);
    if (role === "service_role") {
      secrets.push({ type: "Supabase service_role key", file, preview: maskSecret(token) });
      seen.add(token);
    }
  }
  for (const { type, re } of SECRET_PATTERNS) {
    for (const hit of new Set(text.match(re) ?? [])) {
      if (seen.has(hit) || [...seen].some((s) => s.startsWith(hit) || hit.startsWith(s))) continue;
      seen.add(hit);
      secrets.push({ type, file, preview: maskSecret(hit) });
    }
  }
  return {
    supabaseUrls,
    anonKeys,
    publishableKeys: [...new Set(text.match(PUBLISHABLE_RE) ?? [])],
    secrets,
  };
}

/** Table list from PostgREST's OpenAPI root, if the project exposes it. */
export function tablesFromOpenApi(doc: unknown): { name: string; columns: string[] }[] {
  if (!doc || typeof doc !== "object") return [];
  const defs = (doc as { definitions?: unknown }).definitions;
  if (!defs || typeof defs !== "object") return [];
  return Object.entries(defs as Record<string, unknown>)
    .map(([name, def]) => {
      const props = def && typeof def === "object" ? (def as { properties?: unknown }).properties : undefined;
      const columns = props && typeof props === "object" ? Object.keys(props as Record<string, unknown>) : [];
      return { name, columns };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}
