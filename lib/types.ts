// Shared types. Safe for the browser: nothing here carries a secret.

export type RuleKind = "no_anonymous_read" | "owner_only_read" | "role_only_read";
export type Outcome = "pass" | "fail" | "inconclusive" | "error";
export type RunStatus = "running" | "passed" | "failed" | "error";
export type ProofStatus = "current" | "out_of_date" | "broken" | "unreachable";
export type ProjectStatus = ProofStatus | "not_verified";

export interface TableInfo {
  name: string;
  columns: string[];
}

export interface SecretFinding {
  type: string;
  file: string;
  preview: string;
}

export interface Project {
  id: string;
  client_name: string;
  app_url: string;
  brief: string;
  target_supabase_url: string | null;
  target_public_key: string | null;
  tables: TableInfo[];
  verify_token: string;
  verified_at: string | null;
  freelancer_name: string;
  created_at: string;
}

/** A test account as the browser sees it: never the password. */
export interface TestAccount {
  id: string;
  project_id: string;
  label: string;
  role: string;
  email: string;
  user_id: string | null;
}

export interface Rule {
  id: string;
  project_id: string;
  plain_text: string;
  kind: RuleKind;
  table_name: string;
  owner_column: string;
  actor_label: string;
  other_label: string;
  allowed_roles: string[];
  assumption: string;
  approved: boolean;
  position: number;
  /** Set when a tested rule is deleted: hidden from the workspace, kept for old runs. */
  archived_at?: string | null;
}

export interface Evidence {
  actor: string;
  request: string;
  expected: string;
  observed: string;
  columns: string[];
  sample: Record<string, string> | null;
  control?: string;
  release: string;
  at: string;
  ms: number;
  message?: string;
}

export interface Result {
  id: string;
  run_id: string;
  rule_id: string;
  outcome: Outcome;
  evidence: Evidence;
  impact: string;
  fix_prompt: string;
  explain_status: "none" | "pending" | "done" | "failed";
  created_at: string;
  /** The rule exactly as this run tested it. */
  rule_snapshot?: Rule | null;
}

export interface Run {
  id: string;
  project_id: string;
  release_fingerprint: string;
  status: RunStatus;
  secrets_findings: SecretFinding[];
  auto_proof: boolean;
  error_message: string;
  started_at: string;
  finished_at: string | null;
}

export interface Proof {
  id: string;
  project_id: string;
  run_id: string;
  release_fingerprint: string;
  slug: string;
  freelancer_name: string;
  created_at: string;
}

/** A proof's status, worked out when the Passport opens (CLAUDE.md §7). */
export interface LiveStatus {
  status: ProofStatus;
  reason: string;
  currentFingerprint: string | null;
  newerProof: Pick<Proof, "slug" | "release_fingerprint" | "created_at"> | null;
  brokenRun: Pick<Run, "id" | "started_at" | "finished_at" | "release_fingerprint"> | null;
  checkedAt: string;
}

export interface DiscoverResult {
  fingerprint: string;
  assets: string[];
  supabaseUrl: string | null;
  publicKey: string | null;
  publicKeyKind: "anon_jwt" | "publishable" | null;
  secrets: SecretFinding[];
  tables: TableInfo[] | null;
  tablesNote: string;
  verifyTokenFound: boolean;
  bytesScanned: number;
}

export const KIND_LABEL: Record<RuleKind, string> = {
  no_anonymous_read: "No reading without signing in",
  owner_only_read: "Owners read only their own rows",
  role_only_read: "Only certain roles can read",
};
