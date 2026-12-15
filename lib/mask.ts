/** Evidence masking: first 2 characters + •••. Applies to every value FORGE stores from a target app. */
export function maskValue(value: unknown): string {
  if (value === null || value === undefined) return "∅";
  const s = typeof value === "string" ? value : JSON.stringify(value);
  if (s.length === 0) return "•••";
  return `${s.slice(0, 2)}•••`;
}

export function maskRow(row: Record<string, unknown>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(row)) out[k] = maskValue(v);
  return out;
}

/** Secrets get 6 characters, then •••. The full value is never stored. */
export function maskSecret(secret: string): string {
  return `${secret.slice(0, 6)}•••`;
}
