import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getAccounts, getProject, getProofBySlug, getResults, getRulesIncludingArchived, getRun } from "@/lib/data";
import { rulesForRun } from "@/lib/snapshots";
import { proofStatus } from "@/lib/status";
import { SESSION_COOKIE, isValidSession } from "@/lib/session";
import { PassportView } from "@/components/PassportView";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/p/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const proof = await getProofBySlug(slug).catch(() => null);
  if (!proof) return { title: "Proof Passport" };
  const project = await getProject(proof.project_id).catch(() => null);
  return {
    title: `${project?.client_name ?? "Client"} Proof Passport`,
    description: "What was checked on this release, what held, and what wasn't tested.",
    robots: { index: false, follow: false },
  };
}

export default async function PassportPage({ params }: PageProps<"/p/[slug]">) {
  const { slug } = await params;
  if (!/^[a-z0-9]{6,32}$/.test(slug)) notFound();
  const proof = await getProofBySlug(slug);
  if (!proof) notFound();

  const project = await getProject(proof.project_id);
  const [run, results, allRules, live, accounts, session] = await Promise.all([
    getRun(proof.run_id),
    getResults(proof.run_id),
    getRulesIncludingArchived(proof.project_id),
    proofStatus(proof, project),
    getAccounts(proof.project_id),
    cookies().then((c) => isValidSession(c.get(SESSION_COOKIE)?.value)),
  ]);
  const brokenResults = live.status === "broken" && live.brokenRun ? await getResults(live.brokenRun.id) : [];
  const brokenRuleIds = brokenResults.filter((r) => r.outcome === "fail").map((r) => r.rule_id);
  // The proof run first: its wording is what this Passport was issued with.
  const rules = rulesForRun(allRules, [...results, ...brokenResults]);

  return (
    <PassportView
      project={project}
      proof={proof}
      run={run}
      results={results}
      rules={rules}
      accounts={accounts}
      live={live}
      brokenRuleIds={brokenRuleIds}
      showReverify={session}
    />
  );
}
