// The /demo preview's sample world. Everything here is made up and runs in the browser.
// Outcomes are not scripted: FORGE's real check engine (lib/checks) runs against a small
// simulated Brightpath database whose tutor_notes policy follows the FLAW / FIX switch.

import { runRule, type AccountState, type QueryFn } from "../checks";
import { decideLiveStatus, whyNoProof } from "../living";
import type { LiveStatus, Project, ProjectStatus, Proof, Result, Rule, Run, TableInfo, TestAccount } from "../types";

import { DEMO_APP } from "./app";
export { DEMO_APP };

const FINGERPRINTS = ["a41c9e07d2", "8b3f52c6e1", "5c90a4d7f3", "e27b18c6d4", "3fa6c95b20", "91d4e7f68a"];
export const fingerprintOf = (release: number) => FINGERPRINTS[(release - 1) % FINGERPRINTS.length] ?? "a41c9e07d2";

// ---- The simulated Brightpath database ----

const USERS = {
  "parent.a@brightpath.test": { id: "7f2c4a10-5b1e-4c8a-9d3f-1a2b3c4d5e01", role: "parent" },
  "parent.b@brightpath.test": { id: "9a6e1d22-3c4f-4e7a-8b1c-2b3c4d5e6f02", role: "parent" },
  "tutor@brightpath.test": { id: "c3d8f041-7e2a-4b9c-a5d6-3c4d5e6f7a03", role: "tutor" },
} as const;
type Email = keyof typeof USERS;
const PA = USERS["parent.a@brightpath.test"].id;
const PB = USERS["parent.b@brightpath.test"].id;
const TU = USERS["tutor@brightpath.test"].id;

const ROWS: Record<string, Record<string, unknown>[]> = {
  profiles: [
    { id: PA, full_name: "Ada Okafor", role: "parent", created_at: "2026-11-02T09:14:00Z" },
    { id: PB, full_name: "Bisi Adeyemi", role: "parent", created_at: "2026-11-02T09:20:00Z" },
    { id: TU, full_name: "Tunde Bello", role: "tutor", created_at: "2026-11-01T16:05:00Z" },
  ],
  children: [
    { id: "4e1a9c02-6d3b-4f8e-b7a1-4d5e6f7a8b11", parent_id: PA, name: "Tobi", grade: "Year 5", created_at: "2026-11-02T09:16:00Z" },
    { id: "5f2b0d13-7e4c-4a9f-c8b2-5e6f7a8b9c12", parent_id: PB, name: "Zara", grade: "Year 3", created_at: "2026-11-02T09:22:00Z" },
  ],
  tutor_notes: [
    { id: "aa91c3e4-8f5d-4b0a-d9c3-6f7a8b9c0d21", child_id: "4e1a9c02-6d3b-4f8e-b7a1-4d5e6f7a8b11", tutor_id: TU, note: "Tobi is flying through fractions; ready for decimals next week.", created_at: "2026-12-08T15:40:00Z" },
    { id: "bb02d4f5-9a6e-4c1b-e0d4-7a8b9c0d1e22", child_id: "5f2b0d13-7e4c-4a9f-c8b2-5e6f7a8b9c12", tutor_id: TU, note: "Zara needs more reading practice at home, ten minutes a day.", created_at: "2026-12-09T16:10:00Z" },
  ],
};

export const BRIGHTPATH_TABLES: TableInfo[] = Object.entries(ROWS).map(([name, rows]) => ({ name, columns: Object.keys(rows[0] ?? {}) }));

/** Row level security as Brightpath's migration defines it, with the FLAW snippet as a switch. */
function visible(table: string, uid: string | null, role: string | null, flaw: boolean): Record<string, unknown>[] {
  const rows = ROWS[table] ?? [];
  if (!uid) return []; // anon: every table has RLS and no anon policy
  if (table === "profiles") return rows.filter((r) => r.id === uid || role === "tutor");
  if (table === "children") return rows.filter((r) => r.parent_id === uid || role === "tutor");
  if (table === "tutor_notes") return flaw || role === "tutor" ? rows : [];
  return [];
}

// ---- World state ----

export interface DemoResult extends Result {
  ready_at: number;
  explain_at: number;
}
export interface DemoRun extends Run {
  ends_at: number;
}

export interface World {
  version: 2;
  flaw: boolean;
  release: number;
  projects: Project[];
  accounts: TestAccount[];
  rules: Rule[];
  runs: DemoRun[];
  results: DemoResult[];
  proofs: Proof[];
}

export function freshWorld(): World {
  return { version: 2, flaw: true, release: 1, projects: [], accounts: [], rules: [], runs: [], results: [], proofs: [] };
}

const id = () => crypto.randomUUID();
const slug = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => "abcdefghijkmnpqrstuvwxyz23456789"[b % 32]).join("");
const iso = (ms: number) => new Date(ms).toISOString();

export class DemoError extends Error {}

// ---- AI stand-ins: the text FORGE AI would write, fixed for the demo ----

const DRAFTS: Omit<Rule, "id" | "project_id" | "approved" | "position">[] = [
  { plain_text: "Nobody can see children's records without signing in", kind: "no_anonymous_read", table_name: "children", owner_column: "", actor_label: "", other_label: "", allowed_roles: [], assumption: "" },
  { plain_text: "Parents see only their own children", kind: "owner_only_read", table_name: "children", owner_column: "parent_id", actor_label: "Parent A", other_label: "Parent B", allowed_roles: [], assumption: "Guessed that each child is linked to one parent's account." },
  { plain_text: "Tutor notes are visible to tutors only", kind: "role_only_read", table_name: "tutor_notes", owner_column: "", actor_label: "Parent A", other_label: "", allowed_roles: ["tutor"], assumption: "" },
  { plain_text: "Nobody can read tutor notes without signing in", kind: "no_anonymous_read", table_name: "tutor_notes", owner_column: "", actor_label: "", other_label: "", allowed_roles: [], assumption: "" },
  { plain_text: "Parents can't open another family's profile", kind: "owner_only_read", table_name: "profiles", owner_column: "id", actor_label: "Parent A", other_label: "Parent B", allowed_roles: [], assumption: "Guessed that each profile belongs to the person signed in." },
  { plain_text: "Nobody can read profiles without signing in", kind: "no_anonymous_read", table_name: "profiles", owner_column: "", actor_label: "", other_label: "", allowed_roles: [], assumption: "" },
];

/** The promises the demo can draft, in order. A shared demo Passport names them by position. */
export const DEMO_RULE_TEXTS: readonly string[] = DRAFTS.map((d) => d.plain_text);

function explain(rule: Rule): { impact: string; fix_prompt: string } {
  if (rule.table_name === "tutor_notes") {
    return {
      impact:
        "Any signed-in parent can read every tutor's private notes, including notes about other families' children. Signed in as Parent A, FORGE read 2 notes, one of them about a child who isn't theirs.",
      fix_prompt:
        "Change the row level security on tutor_notes so only users whose profile role is 'tutor' can read it. Parents must not be able to select any rows from tutor_notes. Keep the tutors' existing access as it is.",
    };
  }
  return {
    impact: `Signed in as ${rule.actor_label || "a test account"}, FORGE could read ${rule.table_name.replace(/_/g, " ")} rows this rule says it shouldn't.`,
    fix_prompt: `Change the row level security on ${rule.table_name} so that only the people this rule allows can select rows: "${rule.plain_text}".`,
  };
}

// ---- The engine ----

/** Finish runs whose time has come and write explanations that are due. Returns true if anything changed. */
export function settle(w: World, now: number): boolean {
  let changed = false;
  for (const r of w.results) {
    if (r.explain_status === "pending" && now >= r.explain_at) {
      const rule = w.rules.find((x) => x.id === r.rule_id);
      if (rule) Object.assign(r, explain(rule));
      r.explain_status = "done";
      changed = true;
    }
  }
  for (const run of w.runs) {
    if (run.status !== "running" || now < run.ends_at) continue;
    const rs = w.results.filter((r) => r.run_id === run.id);
    run.status = rs.some((r) => r.outcome === "fail") || run.secrets_findings.length ? "failed" : rs.some((r) => r.outcome === "error") ? "error" : "passed";
    run.finished_at = iso(run.ends_at);
    changed = true;
    if (run.status === "passed" && run.auto_proof) issueProof(w, run.id, null, run.ends_at);
  }
  return changed;
}

function issueProof(w: World, runId: string, freelancer: string | null, at: number): Proof {
  const run = w.runs.find((r) => r.id === runId);
  if (!run) throw new DemoError("Run not found.");
  const why = whyNoProof(run, w.results.filter((r) => r.run_id === runId));
  if (why) throw new DemoError(why);
  const existing = w.proofs.find((p) => p.run_id === runId);
  if (existing) return existing;
  const project = w.projects.find((p) => p.id === run.project_id);
  if (project && freelancer !== null) project.freelancer_name = freelancer;
  const proof: Proof = {
    id: id(),
    project_id: run.project_id,
    run_id: runId,
    release_fingerprint: run.release_fingerprint,
    slug: slug(),
    freelancer_name: freelancer ?? project?.freelancer_name ?? "",
    created_at: iso(at),
  };
  w.proofs.push(proof);
  return proof;
}

async function startRun(w: World, projectId: string, autoProof: boolean, now: number): Promise<DemoRun> {
  const project = w.projects.find((p) => p.id === projectId);
  if (!project) throw new DemoError("Client app not found.");
  if (!project.target_supabase_url) throw new DemoError("Run Discover first: FORGE needs the app's Supabase address and public key.");
  const rules = w.rules.filter((r) => r.project_id === projectId && r.approved).sort((a, b) => a.position - b.position);
  if (!rules.length) throw new DemoError("Approve at least one rule before running the checks.");

  const release = fingerprintOf(w.release);
  const accounts: AccountState[] = w.accounts
    .filter((a) => a.project_id === projectId)
    .map((a) => {
      const u = USERS[a.email.toLowerCase() as Email] as (typeof USERS)[Email] | undefined;
      return { label: a.label, role: a.role, userId: u?.id ?? null, signInError: u ? null : "Invalid login credentials" };
    });
  const flaw = w.flaw;
  const query: QueryFn = async (as, table, filter, limit) => {
    const acc = as ? accounts.find((a) => a.label === as) : null;
    let rows = visible(table, acc?.userId ?? null, acc?.role ?? null, flaw);
    if (filter) rows = rows.filter((r) => String(r[filter.column]) === filter.value);
    return { rows: rows.slice(0, limit), error: null };
  };

  const run: DemoRun = {
    id: id(),
    project_id: projectId,
    release_fingerprint: release,
    status: "running",
    secrets_findings: [],
    auto_proof: autoProof,
    error_message: "",
    started_at: iso(now),
    finished_at: null,
    ends_at: 0,
  };
  // Pace results like a live run: sign-in first, then one rule at a time.
  let t = now + 1300;
  for (const rule of rules) {
    const latency = 160 + ((rule.position * 97 + rule.table_name.length * 31) % 240);
    t += 600 + latency;
    const { outcome, evidence } = await runRule(rule, accounts, query, release);
    w.results.push({
      id: id(),
      run_id: run.id,
      rule_id: rule.id,
      outcome,
      evidence: { ...evidence, at: iso(t), ms: latency },
      impact: "",
      fix_prompt: "",
      explain_status: outcome === "fail" ? "pending" : "none",
      created_at: iso(t),
      ready_at: t,
      explain_at: t + 2600,
    });
  }
  run.ends_at = t + 300;
  w.runs.push(run);
  return run;
}

// ---- Read models for the screens ----

export function liveStatusFor(w: World, proof: Proof, now: number): LiveStatus {
  const current = fingerprintOf(w.release);
  const latest =
    w.runs
      .filter((r) => r.project_id === proof.project_id && r.release_fingerprint === current && r.status !== "running" && r.started_at > proof.created_at)
      .sort((a, b) => b.started_at.localeCompare(a.started_at))[0] ?? null;
  const newer =
    w.proofs
      .filter((p) => p.project_id === proof.project_id && p.created_at > proof.created_at)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))[0] ?? null;
  return decideLiveStatus(proof, current, latest, newer, iso(now));
}

export function projectStatusFor(w: World, projectId: string, now: number): { status: ProjectStatus; proof: Proof | null; live: LiveStatus | null } {
  const proof = w.proofs.filter((p) => p.project_id === projectId).sort((a, b) => b.created_at.localeCompare(a.created_at))[0] ?? null;
  if (!proof) return { status: "not_verified", proof: null, live: null };
  const live = liveStatusFor(w, proof, now);
  return { status: live.status, proof, live };
}

export function runPayload(w: World, runId: string, now: number) {
  const run = w.runs.find((r) => r.id === runId);
  if (!run) throw new DemoError("Run not found.");
  const results = w.results.filter((r) => r.run_id === runId && r.ready_at <= now).sort((a, b) => a.ready_at - b.ready_at);
  const proof = w.proofs.find((p) => p.run_id === runId) ?? null;
  return { run, results, proof, whyNoProof: run.status === "running" ? null : whyNoProof(run, results) };
}

export const rulesOf = (w: World, projectId: string) => w.rules.filter((r) => r.project_id === projectId).sort((a, b) => a.position - b.position);

// ---- The API, as the screens call it ----

type Body = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Handles the same paths and shapes as app/api. Mutates `w`; the caller saves it. */
export async function handle(w: World, method: string, path: string, body: Body): Promise<unknown> {
  const now = () => Date.now();
  settle(w, now());
  const seg = path.replace(/^\/api\//, "").split("/");
  const [a, b, c, d] = seg;

  if (a === "projects" && !b && method === "POST") {
    await wait(500);
    const client = str(body.client_name);
    const url = str(body.app_url);
    if (!client || !url) throw new DemoError("Add the client's name and the app's address.");
    const project: Project = {
      id: id(),
      client_name: client,
      app_url: url,
      brief: str(body.brief),
      target_supabase_url: null,
      target_public_key: null,
      tables: [],
      verify_token: Array.from(crypto.getRandomValues(new Uint8Array(12)), (x) => x.toString(16).padStart(2, "0")).join(""),
      verified_at: null,
      freelancer_name: str(body.freelancer_name),
      created_at: iso(now()),
    };
    w.projects.unshift(project);
    // The demo's Brightpath already has its three test accounts, so the stage flow stays short.
    (Object.keys(USERS) as Email[]).forEach((email, i) =>
      w.accounts.push({ id: id(), project_id: project.id, label: ["Parent A", "Parent B", "Tutor"][i] ?? email, role: USERS[email].role, email, user_id: USERS[email].id }),
    );
    return { project };
  }

  const project = a === "projects" && b ? w.projects.find((p) => p.id === b) : undefined;
  if (a === "projects" && b && !project) throw new DemoError("Client app not found.");

  if (project && !c && method === "PATCH") {
    if (typeof body.brief === "string") project.brief = body.brief;
    if (typeof body.freelancer_name === "string") project.freelancer_name = body.freelancer_name;
    if (Array.isArray(body.tables)) project.tables = body.tables as TableInfo[];
    return { project };
  }

  if (project && c === "discover") {
    await wait(1700);
    project.target_supabase_url = DEMO_APP.supabase;
    project.target_public_key = "sb_publishable_demo";
    project.tables = BRIGHTPATH_TABLES;
    const fp = fingerprintOf(w.release);
    return {
      discover: {
        fingerprint: fp,
        assets: [`/assets/index-${fp.slice(0, 8)}.js`, `/assets/index-${fp.slice(2, 10)}.css`],
        supabaseUrl: DEMO_APP.supabase,
        publicKeyKind: "publishable",
        publicKeyPreview: "sb_publishable_…",
        secrets: [],
        tables: BRIGHTPATH_TABLES,
        tablesNote: "",
        verified: false,
        bytesScanned: 418_204,
      },
    };
  }

  if (project && c === "accounts" && method === "POST") {
    await wait(900);
    const email = str(body.email).toLowerCase();
    const u = USERS[email as Email] as (typeof USERS)[Email] | undefined;
    if (!u || !str(body.password)) throw new DemoError("Sign-in failed: Invalid login credentials. In the demo, use parent.a@, parent.b@ or tutor@brightpath.test.");
    const account: TestAccount = { id: id(), project_id: project.id, label: str(body.label), role: str(body.role), email, user_id: u.id };
    w.accounts.push(account);
    return { account };
  }

  if (a === "accounts" && b && method === "DELETE") {
    w.accounts = w.accounts.filter((x) => x.id !== b);
    return { ok: true };
  }

  if (project && c === "rules" && d === "draft") {
    await wait(2400);
    if (!project.brief.trim()) throw new DemoError("Add the client's brief first.");
    const keep = rulesOf(w, project.id).filter((r) => r.approved);
    w.rules = w.rules.filter((r) => r.project_id !== project.id || r.approved);
    DRAFTS.forEach((dr, i) => {
      if (keep.some((k) => k.plain_text === dr.plain_text)) return;
      w.rules.push({ ...dr, id: id(), project_id: project.id, approved: false, position: keep.length + i });
    });
    return { rules: rulesOf(w, project.id), dropped: [] };
  }

  if (project && c === "rules" && method === "POST") {
    const position = rulesOf(w, project.id).length;
    w.rules.push({
      id: id(),
      project_id: project.id,
      plain_text: str(body.plain_text),
      kind: (body.kind as Rule["kind"]) ?? "no_anonymous_read",
      table_name: str(body.table_name),
      owner_column: str(body.owner_column),
      actor_label: str(body.actor_label),
      other_label: str(body.other_label),
      allowed_roles: Array.isArray(body.allowed_roles) ? (body.allowed_roles as string[]) : [],
      assumption: "",
      approved: true,
      position,
    });
    return { rules: rulesOf(w, project.id) };
  }

  if (a === "rules" && b) {
    const rule = w.rules.find((r) => r.id === b);
    if (!rule) throw new DemoError("Rule not found.");
    if (method === "DELETE") {
      w.rules = w.rules.filter((r) => r.id !== b);
      return { ok: true };
    }
    const fields = ["plain_text", "kind", "table_name", "owner_column", "actor_label", "other_label", "allowed_roles", "approved"] as const;
    for (const f of fields) if (f in body) (rule as unknown as Body)[f] = body[f];
    return { rule };
  }

  if (project && c === "runs" && method === "POST") {
    await wait(700);
    const run = await startRun(w, project.id, body.reverify === true, now());
    return { run };
  }

  if (a === "runs" && b && !c) return runPayload(w, b, now());

  if (a === "runs" && b && c === "proof") {
    const proof = issueProof(w, b, str(body.freelancer_name), now());
    return { proof };
  }

  throw new DemoError("This action isn't part of the demo.");
}
