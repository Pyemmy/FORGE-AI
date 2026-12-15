import "server-only";
import { db, must } from "./db";
import { randomSlug } from "./crypto";
import type { Project, Proof, Result, Run } from "./types";

export class ProofError extends Error {}

/** A proof comes only from a finished run with 0 fail, 0 error and no leaked secrets (CLAUDE.md §7). */
export function whyNoProof(run: Run, results: Pick<Result, "outcome">[]): string | null {
  if (run.status === "running") return "The run is still going.";
  if (run.secrets_findings.length > 0) return "A secret was found in the app's public files. Remove it, publish, and run again.";
  if (results.some((r) => r.outcome === "fail")) return "At least one rule failed. Fix it and run again.";
  if (results.some((r) => r.outcome === "error")) return "At least one check couldn't run. Fix the error and run again.";
  if (run.status !== "passed") return "This run didn't pass.";
  if (!results.some((r) => r.outcome === "pass")) return "No rule passed, so there's nothing to prove yet.";
  return null;
}

export async function issueProof(runId: string): Promise<Proof> {
  const run = must(await db().from("runs").select("*").eq("id", runId).single<Run>(), "Run");
  const results = must(await db().from("results").select("outcome").eq("run_id", runId).returns<Pick<Result, "outcome">[]>(), "Results");
  const why = whyNoProof(run, results);
  if (why) throw new ProofError(why);

  const existing = await db().from("proofs").select("*").eq("run_id", runId).maybeSingle<Proof>();
  if (existing.data) return existing.data;

  const project = must(await db().from("projects").select("freelancer_name").eq("id", run.project_id).single<Pick<Project, "freelancer_name">>(), "Project");
  return must(
    await db()
      .from("proofs")
      .insert({
        project_id: run.project_id,
        run_id: run.id,
        release_fingerprint: run.release_fingerprint,
        slug: randomSlug(),
        freelancer_name: project.freelancer_name,
      })
      .select("*")
      .single<Proof>(),
    "Create proof",
  );
}
