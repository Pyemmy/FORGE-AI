import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getAccounts, getProject, getProofBySlug, getResults, getRules, getRun } from "@/lib/data";
import { proofStatus } from "@/lib/status";
import { SESSION_COOKIE, isValidSession } from "@/lib/session";
import { BrandMark } from "@/components/Brand";
import { Stamp } from "@/components/Stamp";
import { Icon } from "@/components/marks";
import { ReverifyButton } from "@/components/ReverifyButton";
import type { ProofStatus, Result, Rule, TestAccount } from "@/lib/types";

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

const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
const timeFmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZoneName: "short" });
const human = (table: string) => table.replace(/_/g, " ");

/** The Passport's sentences are templates filled with real results, never AI prose (CLAUDE.md §6.3). */
function whatHappened(rule: Rule, r: Result, accounts: TestAccount[]): string {
  const role = accounts.find((a) => a.label === rule.actor_label)?.role;
  const who = role ? `a ${role} (${rule.actor_label})` : rule.actor_label;
  const refused = r.evidence.observed === "Permission denied" ? "the app refused" : "nothing came back";
  if (rule.kind === "no_anonymous_read") return `Without signing in, FORGE asked for ${human(rule.table_name)}: ${refused}.`;
  if (rule.kind === "owner_only_read")
    return `Signed in as ${who}, FORGE asked for ${rule.other_label}'s ${human(rule.table_name)}: ${refused}.`;
  return `Signed in as ${who}, FORGE asked for ${human(rule.table_name)}, which only a ${rule.allowed_roles.join(" or ")} may read: ${refused}.`;
}

const PANEL: Record<ProofStatus, { title: string; text: string; soft: string }> = {
  current: { title: "Current", text: "text-pass", soft: "bg-pass-soft" },
  out_of_date: { title: "Out of date", text: "text-stale", soft: "bg-stale-soft" },
  broken: { title: "Broken", text: "text-fail", soft: "bg-fail-soft" },
  unreachable: { title: "Can't check right now", text: "text-muted", soft: "bg-line-soft" },
};

export default async function PassportPage({ params }: PageProps<"/p/[slug]">) {
  const { slug } = await params;
  if (!/^[a-z0-9]{6,32}$/.test(slug)) notFound();
  const proof = await getProofBySlug(slug);
  if (!proof) notFound();

  const project = await getProject(proof.project_id);
  const [run, results, rules, live, accounts, session] = await Promise.all([
    getRun(proof.run_id),
    getResults(proof.run_id),
    getRules(proof.project_id),
    proofStatus(proof, project),
    getAccounts(proof.project_id),
    cookies().then((c) => isValidSession(c.get(SESSION_COOKIE)?.value)),
  ]);
  const ruleById = new Map(rules.map((r) => [r.id, r]));
  const passed = results.filter((r) => r.outcome === "pass" && ruleById.has(r.rule_id));
  const notTested = results.filter((r) => r.outcome === "inconclusive" && ruleById.has(r.rule_id));
  const tested = new Date(run.finished_at ?? run.started_at);
  const panel = PANEL[live.status];
  const issuer = proof.freelancer_name || "the app's builder";

  let brokenIds = new Set<string>();
  if (live.status === "broken" && live.brokenRun) {
    const br = await getResults(live.brokenRun.id);
    brokenIds = new Set(br.filter((r) => r.outcome === "fail").map((r) => r.rule_id));
  }
  const brokenRules = [...brokenIds].map((id) => ruleById.get(id)?.plain_text ?? "A rule");
  const brokenAt = live.brokenRun ? new Date(live.brokenRun.finished_at ?? live.brokenRun.started_at) : null;
  const newerIsLive = live.newerProof && live.newerProof.release_fingerprint === live.currentFingerprint;

  let appHost = project.app_url;
  try {
    appHost = new URL(project.app_url).host;
  } catch {}

  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex max-w-[880px] items-center gap-3 px-5 pt-6 sm:px-8 sm:pt-10">
        <BrandMark size={24} />
        <p className="text-sm font-medium">Proof Passport</p>
      </header>

      <main className="mx-auto max-w-[880px] px-5 pb-20 sm:px-8">
        <h1 className="mt-10 text-[2.5rem] leading-[1.05] sm:mt-14 sm:text-[4rem]">{project.client_name}</h1>
        <p className="mt-4 max-w-[60ch] text-lg text-muted">
          Evidence that <span className="text-ink">{appHost}</span> keeps the rules agreed with {issuer}, tested on one exact release of the app.
        </p>

        <section aria-labelledby="status-title" className={`mt-10 rounded-lg ${panel.soft} px-5 py-7 sm:px-9 sm:py-9`}>
          <div className="flex flex-col gap-7 sm:flex-row sm:items-center sm:gap-10">
            <div className="self-center sm:self-auto">
              <Stamp status={live.status} release={proof.release_fingerprint} date={dateFmt.format(tested)} size={168} />
            </div>
            <div className="min-w-0 flex-1">
              <h2 id="status-title" className={`text-[2.25rem] leading-none ${panel.text}`}>{panel.title}</h2>
              <p className="mt-3 text-lg">{live.reason}</p>
              {live.status === "broken" && brokenRules.length > 0 && (
                <ul className="mt-3 grid gap-1">
                  {brokenRules.map((t) => (
                    <li key={t} className="flex items-start gap-2 font-medium text-fail"><Icon name="cross" className="mt-1" />{t}</li>
                  ))}
                </ul>
              )}
              <p className="mt-4 text-sm text-muted">
                Release <span className="hash text-ink">{proof.release_fingerprint}</span> was tested on {dateFmt.format(tested)} at {timeFmt.format(tested)}.
                {live.currentFingerprint && live.currentFingerprint !== proof.release_fingerprint && (
                  <> The app now runs release <span className="hash text-ink">{live.currentFingerprint}</span>.</>
                )}
                {" "}FORGE checked the live app when you opened this page.
              </p>
              {live.status === "out_of_date" && !newerIsLive && (
                <p className="mt-3 text-sm">Ask {issuer} to re-verify the new release.</p>
              )}
              {newerIsLive && live.newerProof && (
                <Link href={`/p/${live.newerProof.slug}`} className="btn btn-primary mt-5">See the proof for the live release</Link>
              )}
              {session && (
                <div className="mt-5">
                  <ReverifyButton projectId={project.id} />
                </div>
              )}
            </div>
          </div>
        </section>

        <section aria-labelledby="checked-title" className="mt-14">
          <h2 id="checked-title" className="text-2xl">What was checked</h2>
          <p className="mt-2 text-muted">
            On {dateFmt.format(tested)}, {passed.length} {passed.length === 1 ? "rule" : "rules"} from the brief held on release <span className="hash text-ink">{proof.release_fingerprint}</span>. Each one is a real request to the live app.
          </p>
          <ul className="mt-6">
            {passed.map((r) => {
              const rule = ruleById.get(r.rule_id);
              if (!rule) return null;
              return (
                <li key={r.id} className="flex gap-4 border-t border-line py-5">
                  <Icon name="check" size={22} className="mt-1 text-pass" label="Held" />
                  <div>
                    <p className="font-display text-xl leading-snug">{rule.plain_text}</p>
                    <p className="mt-1 text-muted">{whatHappened(rule, r, accounts)}</p>
                    {brokenIds.has(rule.id) && brokenAt && (
                      <p className="mt-2 flex items-start gap-2 font-medium text-fail">
                        <Icon name="cross" className="mt-1" />
                        Failed when checked again on {dateFmt.format(brokenAt)} at {timeFmt.format(brokenAt)}.
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        {notTested.length > 0 && (
          <section aria-labelledby="nottested-title" className="mt-12">
            <h2 id="nottested-title" className="text-2xl">Not tested</h2>
            <p className="mt-2 text-muted">These rules were tried, but there was no data to compare, so they are not part of this proof.</p>
            <ul className="mt-6">
              {notTested.map((r) => {
                const rule = ruleById.get(r.rule_id);
                if (!rule) return null;
                return (
                  <li key={r.id} className="flex gap-4 border-t border-line py-5">
                    <Icon name="dash" size={22} className="mt-1 text-muted" label="Not tested" />
                    <div>
                      <p className="font-display text-xl leading-snug">{rule.plain_text}</p>
                      <p className="mt-1 text-muted">{r.evidence.control}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <section aria-labelledby="scope-title" className="mt-12 rounded-lg bg-sheet px-5 py-7 sm:px-9">
          <h2 id="scope-title" className="text-2xl">What this proof does not cover</h2>
          <p className="mt-3 max-w-[65ch]">
            This is evidence about the rules above on one release. It is not a security certificate, and it doesn&rsquo;t say the app is secure. FORGE only read data: it didn&rsquo;t test creating, changing or deleting records, payments, uploads, performance, or anything outside these rules.
          </p>
          <p className="mt-3 max-w-[65ch] text-muted">
            FORGE signed in with test accounts {issuer} controls, holding made-up data, and asked the live app for records the way the app itself does. Every result comes from one of those requests on {dateFmt.format(tested)}.
          </p>
        </section>
      </main>

      <footer className="border-t border-line-soft">
        <div className="mx-auto flex max-w-[880px] flex-wrap items-center justify-between gap-3 px-5 py-8 text-sm text-muted sm:px-8">
          <p>Checked with FORGE. AI builds it. FORGE proves it.</p>
          <p>Proof {proof.slug}</p>
        </div>
      </footer>
    </div>
  );
}
