import "server-only";
import { db } from "./db";
import { discoverCached } from "./discover";
import type { Project, Proof, ProofStatus, ProjectStatus, Run } from "./types";

export interface LiveStatus {
  status: ProofStatus;
  reason: string;
  currentFingerprint: string | null;
  newerProof: Pick<Proof, "slug" | "release_fingerprint" | "created_at"> | null;
  brokenRun: Pick<Run, "id" | "started_at" | "finished_at" | "release_fingerprint"> | null;
  checkedAt: string;
}

/**
 * Living Proof (CLAUDE.md §7), computed on every load.
 * A failed run on the release that's live now outranks "out of date": the client should
 * hear about a proven failure before they hear about a newer, unchecked release.
 */
export async function proofStatus(proof: Proof, project: Pick<Project, "id" | "app_url">): Promise<LiveStatus> {
  const checkedAt = new Date().toISOString();
  let current: string;
  try {
    current = (await discoverCached(project.app_url)).fingerprint;
  } catch (e) {
    return {
      status: "unreachable",
      reason: `FORGE couldn't read the app just now${e instanceof Error ? `: ${e.message}` : "."}`,
      currentFingerprint: null,
      newerProof: null,
      brokenRun: null,
      checkedAt,
    };
  }

  const latest = await db()
    .from("runs")
    .select("id,status,started_at,finished_at,release_fingerprint")
    .eq("project_id", project.id)
    .eq("release_fingerprint", current)
    .gt("started_at", proof.created_at)
    .neq("status", "running")
    .order("started_at", { ascending: false })
    .limit(1)
    .maybeSingle<Pick<Run, "id" | "status" | "started_at" | "finished_at" | "release_fingerprint">>();

  const newer = await db()
    .from("proofs")
    .select("slug,release_fingerprint,created_at")
    .eq("project_id", project.id)
    .gt("created_at", proof.created_at)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle<Pick<Proof, "slug" | "release_fingerprint" | "created_at">>();
  const newerProof = newer.data ?? null;

  if (latest.data && latest.data.status === "failed") {
    return {
      status: "broken",
      reason:
        current === proof.release_fingerprint
          ? "A rule failed on this release after the proof was issued."
          : "A rule failed on the release that's live now.",
      currentFingerprint: current,
      newerProof,
      brokenRun: latest.data,
      checkedAt,
    };
  }
  if (current !== proof.release_fingerprint) {
    return {
      status: "out_of_date",
      reason: "A new release was published after this proof.",
      currentFingerprint: current,
      newerProof,
      brokenRun: null,
      checkedAt,
    };
  }
  return { status: "current", reason: "The live app is the release that was tested.", currentFingerprint: current, newerProof, brokenRun: null, checkedAt };
}

export async function projectStatus(project: Pick<Project, "id" | "app_url">): Promise<{ status: ProjectStatus; proof: Proof | null; live: LiveStatus | null }> {
  const { data: proof } = await db()
    .from("proofs")
    .select("*")
    .eq("project_id", project.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle<Proof>();
  if (!proof) return { status: "not_verified", proof: null, live: null };
  const live = await proofStatus(proof, project);
  return { status: live.status, proof, live };
}
