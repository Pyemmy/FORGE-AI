import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getAccounts, getProject, getProofBySlug, getResults, getRulesIncludingArchived, getRun } from "@/lib/data";
import { rulesForRun } from "@/lib/snapshots";
import { proofStatus } from "@/lib/status";
import { SESSION_COOKIE, isValidSession } from "@/lib/session";
import { PassportView } from "@/components/PassportView";
import { BrandMark } from "@/components/Brand";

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

/** Shown when FORGE can't read its own records: a calm page, not a blank error. */
function Unavailable({ slug }: { slug: string }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[640px] flex-col justify-center px-6 py-16">
      <BrandMark size={28} className="text-accent" />
      <h1 className="mt-8 text-3xl">This Passport can&rsquo;t be opened right now.</h1>
      <p className="mt-4 text-lg text-muted">
        FORGE couldn&rsquo;t reach its records just now. Nothing about the app was checked or changed. Try again in a few minutes, or ask the person who sent you the link.
      </p>
      <p className="mt-8">
        <a href={`/p/${slug}`} className="link">Try again</a>
      </p>
    </main>
  );
}

export default async function PassportPage({ params }: PageProps<"/p/[slug]">) {
  const { slug } = await params;
  if (!/^[a-z0-9]{6,32}$/.test(slug)) notFound();
  let proof: Awaited<ReturnType<typeof getProofBySlug>>;
  try {
    proof = await getProofBySlug(slug);
  } catch {
    return <Unavailable slug={slug} />;
  }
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
