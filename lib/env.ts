import "server-only";

function required(name: string, ...fallbacks: string[]): string {
  for (const key of [name, ...fallbacks]) {
    const value = process.env[key];
    if (value) return value;
  }
  throw new Error(`Missing environment variable ${name}. See .env.example.`);
}

export const env = {
  get anthropicApiKey() {
    return required("ANTHROPIC_API_KEY");
  },
  get forgeSupabaseUrl() {
    // Fallbacks are the names Vercel's Supabase integration sets, so connecting it there is enough.
    return required("FORGE_SUPABASE_URL", "SUPABASE_URL");
  },
  get forgeServiceRoleKey() {
    return required("FORGE_SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_SECRET_KEY");
  },
  get encryptionKey() {
    return required("FORGE_ENCRYPTION_KEY");
  },
  get dashboardPasscode() {
    return required("FORGE_DASHBOARD_PASSCODE");
  },
  /** Local development only: allow http://127.0.0.1 targets (the local Brightpath stack). */
  get allowLocalTargets() {
    return process.env.FORGE_ALLOW_LOCAL_TARGETS === "1";
  },
};
