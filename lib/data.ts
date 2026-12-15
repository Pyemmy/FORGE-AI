import "server-only";
import { db, must } from "./db";
import { NotFound } from "./http";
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

export async function getRules(projectId: string): Promise<Rule[]> {
  return must(await db().from("rules").select("*").eq("project_id", projectId).order("position").order("created_at").returns<Rule[]>(), "Rules");
}

export async function getRuns(projectId: string, limit = 10): Promise<Run[]> {
  return must(await db().from("runs").select("*").eq("project_id", projectId).order("started_at", { ascending: false }).limit(limit).returns<Run[]>(), "Runs");
}

export async function getRun(id: string): Promise<Run> {
  const { data, error } = await db().from("runs").select("*").eq("id", id).maybeSingle<Run>();
  if (error) throw new Error(error.message);
  if (!data) throw new NotFound("That run doesn't exist.");
  return data;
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
