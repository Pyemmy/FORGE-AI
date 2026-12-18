import "server-only";
import { db, must } from "./db";
import { randomSlug } from "./crypto";
import { whyNoProof } from "./living";
import type { Project, Proof, Result, Run } from "./types";

export class ProofError extends Error {}

export { whyNoProof };

export async function issueProof(runId: string): Promise<Proof> {
  const run = must(await db().from("runs").select("*").eq("id", runId).single<Run>(), "Run");
  const results = must(await db().from("results").select("outcome").eq("run_id", runId).returns<Pick<Result, "outcome">[]>(), "Results");
  const why = whyNoProof(run, results);
  if (why) throw new ProofError(why);

  const existing = await db().from("proofs").select("*").eq("run_id", runId).maybeSingle<Proof>();
  if (existing.data) return existing.data;

  const project = must(await db().from("projects").select("freelancer_name").eq("id", run.project_id).single<Pick<Project, "freelancer_name">>(), "Project");
  const created = await db()
    .from("proofs")
    .insert({
      project_id: run.project_id,
      run_id: run.id,
      release_fingerprint: run.release_fingerprint,
      slug: randomSlug(),
      freelancer_name: project.freelancer_name,
    })
    .select("*")
    .single<Proof>();
  // Another request issued this run's proof first: return that one.
  if (created.error?.code === "23505") {
    return must(await db().from("proofs").select("*").eq("run_id", runId).single<Proof>(), "Proof");
  }
  return must(created, "Create proof");
}
