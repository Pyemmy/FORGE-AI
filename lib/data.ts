import "server-only";
import { db, must } from "./db";
import { NotFound } from "./http";
import { isStale, STALE_RUN_MS } from "./living";
import type { Project, Proof, Result, Rule, Run, TestAccount } from "./types";

export async function getProject(id: string): Promise<Project> {
  const { data, error } = await db().from("projects").select("*").eq("id", id).maybeSingle<Project>();
  if (error) throw new Error(error.message);
  if (!data) throw new NotFound("That project doesn't exist.");
  return data;
}

export async function getAccounts(projectId: string): Promise<TestAccount[]> {
  return must(
    await db().from("test_accounts").select("id,project_id,label,role,email,user_id").eq("project_id", projectId).order("created_at").returns<TestAccount[]>(),
    "Test accounts",
  );
}

/** The workspace's rules. Archived ones never show here. */
export async function getRules(projectId: string): Promise<Rule[]> {
  return must(
    await db().from("rules").select("*").eq("project_id", projectId).is("archived_at", null).order("position").order("created_at").returns<Rule[]>(),
    "Rules",
  );
}

/** For run and Passport pages, which pair these with the results' snapshots (lib/snapshots.ts). */
export async function getRulesIncludingArchived(projectId: string): Promise<Rule[]> {
  return must(await db().from("rules").select("*").eq("project_id", projectId).order("position").order("created_at").returns<Rule[]>(), "Rules");
}

/** Deletes rules that were never tested; archives the rest, so old runs and Passports keep their rows. */
export async function removeRules(ids: string[]): Promise<void> {
  if (!ids.length) return;
  const tested = must(await db().from("results").select("rule_id").in("rule_id", ids).returns<{ rule_id: string }[]>(), "Results");
  const testedIds = new Set(tested.map((r) => r.rule_id));
  const toArchive = ids.filter((id) => testedIds.has(id));
  const toDelete = ids.filter((id) => !testedIds.has(id));

  if (toDelete.length) {
    const { error } = await db().from("rules").delete().in("id", toDelete);
    // 23503: a run saved a result for one of them in the meantime.
    if (error?.code === "23503") toArchive.push(...toDelete);
    else if (error) throw new Error(`Delete rules: ${error.message}`);
  }
  if (toArchive.length) {
    const { error } = await db().from("rules").update({ archived_at: new Date().toISOString(), approved: false }).in("id", toArchive);
    if (error) throw new Error(`Archive rules: ${error.message}`);
  }
}

/** Closes runs whose function was killed, so no screen waits on them forever. */
export async function reapStaleRuns(projectId: string): Promise<void> {
  const { error } = await db()
    .from("runs")
    .update({ status: "error", error_message: "The run stopped before it finished. Run it again.", finished_at: new Date().toISOString() })
    .eq("project_id", projectId)
    .eq("status", "running")
    .lt("started_at", new Date(Date.now() - STALE_RUN_MS).toISOString());
  if (error) throw new Error(`Close stale runs: ${error.message}`);
}

export async function getRuns(projectId: string, limit = 10): Promise<Run[]> {
  await reapStaleRuns(projectId);
  return must(await db().from("runs").select("*").eq("project_id", projectId).order("started_at", { ascending: false }).limit(limit).returns<Run[]>(), "Runs");
}

async function loadRun(id: string): Promise<Run> {
  const { data, error } = await db().from("runs").select("*").eq("id", id).maybeSingle<Run>();
  if (error) throw new Error(error.message);
  if (!data) throw new NotFound("That run doesn't exist.");
  return data;
}

export async function getRun(id: string): Promise<Run> {
  const run = await loadRun(id);
  // The run screen polls this every second: write only when there's something to close.
  if (!isStale(run, Date.now())) return run;
  await reapStaleRuns(run.project_id);
  return loadRun(id);
}

export async function getResults(runId: string): Promise<Result[]> {
  return must(await db().from("results").select("*").eq("run_id", runId).order("created_at").returns<Result[]>(), "Results");
}

export async function getProofForRun(runId: string): Promise<Proof | null> {
  const { data, error } = await db().from("proofs").select("*").eq("run_id", runId).maybeSingle<Proof>();
  if (error) throw new Error(`Proof: ${error.message}`);
  return data ?? null;
}

export async function getProofBySlug(slug: string): Promise<Proof | null> {
  const { data, error } = await db().from("proofs").select("*").eq("slug", slug).maybeSingle<Proof>();
  // A database failure must show as an error, never as "this link doesn't exist".
  if (error) throw new Error(`Proof: ${error.message}`);
  return data ?? null;
}

export async function listProjects(): Promise<Project[]> {
  return must(await db().from("projects").select("*").order("created_at", { ascending: false }).returns<Project[]>(), "Projects");
}
