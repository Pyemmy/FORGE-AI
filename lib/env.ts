import "server-only";

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name}. See .env.example.`);
  return value;
}

export const env = {
  get anthropicApiKey() {
    return required("ANTHROPIC_API_KEY");
  },
  get forgeSupabaseUrl() {
    return required("FORGE_SUPABASE_URL");
  },
  get forgeServiceRoleKey() {
    return required("FORGE_SUPABASE_SERVICE_ROLE_KEY");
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
