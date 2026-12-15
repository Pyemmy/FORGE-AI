// Dashboard passcode session. Web Crypto only, so the proxy and server code share it.
export const SESSION_COOKIE = "forge_session";

export async function sessionToken(passcode: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(passcode), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode("forge-dashboard-v1"));
  return Buffer.from(sig).toString("base64url");
}

export async function isValidSession(value: string | undefined): Promise<boolean> {
  const passcode = process.env.FORGE_DASHBOARD_PASSCODE;
  if (!passcode || !value) return false;
  const expected = await sessionToken(passcode);
  if (expected.length !== value.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ value.charCodeAt(i);
  return diff === 0;
}
