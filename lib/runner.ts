import "server-only";
import { db, must } from "./db";
import { reapStaleRuns } from "./data";
import { Conflict } from "./http";
import { decrypt } from "./crypto";
import { discover, forgetDiscovery } from "./discover";
import { outOfTime, runRule } from "./checks";
import { openTarget } from "./target";
import { explainFailure } from "./ai/explainFailure";
import { issueProof } from "./proofs";
import type { Project, Rule, Run, Result, Outcome } from "./types";

export class RunError extends Error {}

/** The route is stopped after 60 s; this leaves time to save what the run found. */
const RUN_BUDGET_MS = 48_000;

interface AccountRow {
  id: string;
  label: string;
  role: string;
  email: string;
  password_enc: string;
}

/** Discover the current release, then create the run row. The checks themselves run in executeRun. */
export async function createRun(projectId: string, opts: { autoProof: boolean }): Promise<Run> {
  await reapStaleRuns(projectId);
  const project = must(await db().from("projects").select("*").eq("id", projectId).single<Project>(), "Project");
  if (!project.target_supabase_url || !project.target_public_key) {
    throw new RunError("Run Discover first: FORGE needs the app's Supabase address and public key.");
  }
  const { count } = await db().from("rules").select("id", { count: "exact", head: true }).eq("project_id", projectId).eq("approved", true).is("archived_at", null);
  if (!count) throw new RunError("Approve at least one rule before running the checks.");

  forgetDiscovery(project.app_url);
  const found = await discover(project.app_url).catch((e: unknown) => {
    throw new RunError(e instanceof Error ? e.message : "Couldn't read the app.");
  });

  const created = await db()
    .from("runs")
    .insert({
      project_id: projectId,
      release_fingerprint: found.fingerprint,
      status: "running",
      secrets_findings: found.secrets,
      auto_proof: opts.autoProof,
    })
    .select("*")
    .single<Run>();
  // Unique index runs_one_running_per_project.
  if (created.error?.code === "23505") throw new Conflict("A run is already going for this project. Wait for it to finish.");
  return must(created, "Create run");
}

export async function executeRun(runId: string): Promise<void> {
  const deadline = Date.now() + RUN_BUDGET_MS;
  const run = must(await db().from("runs").select("*").eq("id", runId).single<Run>(), "Run");
  try {
    const project = must(await db().from("projects").select("*").eq("id", run.project_id).single<Project>(), "Project");
    const rules = must(
      await db().from("rules").select("*").eq("project_id", project.id).eq("approved", true).is("archived_at", null).order("position").order("id").returns<Rule[]>(),
      "Rules",
    );
    const accountRows = must(
      await db().from("test_accounts").select("id,label,role,email,password_enc").eq("project_id", project.id).order("created_at").returns<AccountRow[]>(),
      "Test accounts",
    );

    const target = await openTarget(
      project.target_supabase_url ?? "",
      project.target_public_key ?? "",
      accountRows.map((a) => ({ label: a.label, role: a.role, email: a.email, password: safeDecrypt(a.password_enc) })),
    );

    // Remember who each account is, for the owner checks and the UI.
    await Promise.all(
      target.accounts.map((acc) => {
        const row = accountRows.find((r) => r.label === acc.label);
        return row && acc.userId ? db().from("test_accounts").update({ user_id: acc.userId }).eq("id", row.id) : null;
      }),
    );

    const outcomes: { rule: Rule; outcome: Outcome; resultId: string }[] = [];
    for (const rule of rules) {
      const r =
        Date.now() > deadline
          ? outOfTime(rule, run.release_fingerprint)
          : await runRule(rule, target.accounts, target.query, run.release_fingerprint);
      const inserted = must(
        await db()
          .from("results")
          .insert({
            run_id: run.id,
            rule_id: rule.id,
            rule_snapshot: rule,
            outcome: r.outcome,
            evidence: r.evidence,
            explain_status: r.outcome === "fail" ? "pending" : "none",
          })
          .select("id")
          .single<{ id: string }>(),
        "Save result",
      );
      outcomes.push({ rule, outcome: r.outcome, resultId: inserted.id });
    }
    await target.close();

    const anyFail = outcomes.some((o) => o.outcome === "fail") || run.secrets_findings.length > 0;
    const anyError = outcomes.some((o) => o.outcome === "error");
    const status = anyFail ? "failed" : anyError ? "error" : "passed";
    // Only if it's still running: a run already closed as stale stays closed.
    await db().from("runs").update({ status, finished_at: new Date().toISOString() }).eq("id", run.id).eq("status", "running");

    if (status === "passed" && run.auto_proof) {
      await issueProof(run.id).catch(() => undefined);
    }

    // Plain-English impact and a fix prompt for every failure. Outcomes are already saved;
    // the AI only explains them.
    await Promise.all(
      outcomes
        .filter((o) => o.outcome === "fail")
        .map(async (o) => {
          if (Date.now() > deadline) {
            await db().from("results").update({ explain_status: "failed" }).eq("id", o.resultId);
            return;
          }
          const saved = must(await db().from("results").select("*").eq("id", o.resultId).single<Result>(), "Result");
          const actorRole = target.accounts.find((a) => a.label === saved.evidence.actor)?.role ?? "";
          try {
            const ex = await explainFailure({ rule: o.rule, evidence: saved.evidence, actorRole });
            await db().from("results").update({ impact: ex.impact, fix_prompt: ex.fix_prompt, explain_status: "done" }).eq("id", o.resultId);
          } catch {
            await db().from("results").update({ explain_status: "failed" }).eq("id", o.resultId);
          }
        }),
    );
  } catch (e) {
    await db()
      .from("runs")
      .update({
        status: "error",
        error_message: e instanceof Error ? e.message : "The run stopped unexpectedly.",
        finished_at: new Date().toISOString(),
      })
      .eq("id", run.id)
      .eq("status", "running");
  }
}

function safeDecrypt(enc: string): string {
  try {
    return decrypt(enc);
  } catch {
    return "";
  }
}
