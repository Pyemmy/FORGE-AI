// Living Proof decisions with no I/O, shared by the server and the /demo preview.
import type { LiveStatus, Proof, Result, Run } from "./types";

/** Longer than any run can take: the route that runs the checks is stopped after 60 s. */
export const STALE_RUN_MS = 3 * 60_000;

/** A run still marked "running" after this long was killed before it could finish. */
export function isStale(run: Pick<Run, "status" | "started_at">, now: number): boolean {
  return run.status === "running" && now - new Date(run.started_at).getTime() > STALE_RUN_MS;
}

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

/**
 * The Passport's status (CLAUDE.md §7). `latest` is the newest finished run on the live
 * release that started after the proof. A failed run there outranks "out of date": the
 * client should hear about a proven failure before a newer, unchecked release.
 */
export function decideLiveStatus(
  proof: Proof,
  current: string,
  latest: Pick<Run, "id" | "status" | "started_at" | "finished_at" | "release_fingerprint"> | null,
  newerProof: LiveStatus["newerProof"],
  checkedAt: string,
): LiveStatus {
  if (latest && latest.status === "failed") {
    return {
      status: "broken",
      reason:
        current === proof.release_fingerprint
          ? "A rule failed on this release after the proof was issued."
          : "A rule failed on the release that's live now.",
      currentFingerprint: current,
      newerProof,
      brokenRun: latest,
      checkedAt,
    };
  }
  if (current !== proof.release_fingerprint) {
    return { status: "out_of_date", reason: "A new release was published after this proof.", currentFingerprint: current, newerProof, brokenRun: null, checkedAt };
  }
  return { status: "current", reason: "The live app is the release that was tested.", currentFingerprint: current, newerProof, brokenRun: null, checkedAt };
}
