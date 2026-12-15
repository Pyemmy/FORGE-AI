"use client";
import { useForge } from "@/components/ForgeClient";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button, CopyButton, ErrorNote} from "@/components/ui";
import { Icon, OutcomeMark, Spinner, type IconName } from "@/components/marks";
import type { Outcome, Project, Proof, Result, Rule, Run } from "@/lib/types";

interface RunPayload {
  run: Run;
  results: Result[];
  proof: Proof | null;
  whyNoProof: string | null;
}

type RowState = "waiting" | "checking" | Outcome;

const ROW: Record<RowState, { word: string; icon: IconName | null; cls: string }> = {
  waiting: { word: "Waiting", icon: null, cls: "text-board-wait" },
  checking: { word: "Checking", icon: null, cls: "text-board-text checking" },
  pass: { word: "Held", icon: "check", cls: "text-board-pass" },
  fail: { word: "Failed", icon: "cross", cls: "text-board-fail" },
  inconclusive: { word: "Not tested", icon: "dash", cls: "text-board-muted" },
  error: { word: "Couldn't run", icon: "alert", cls: "text-board-muted" },
};

const REVEAL_MS = 420;

function Evidence({ r }: { r: Result }) {
  const e = r.evidence;
  return (
    <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-[9rem_1fr]">
      <dt className="text-muted">Signed in as</dt>
      <dd>{e.actor}</dd>
      {e.request && (
        <>
          <dt className="text-muted">Request</dt>
          <dd><code className="hash break-words">{e.request}</code></dd>
        </>
      )}
      {e.columns.length > 0 && (
        <>
          <dt className="text-muted">Columns</dt>
          <dd className="hash break-words">{e.columns.join(", ")}</dd>
        </>
      )}
      {e.sample && (
        <>
          <dt className="text-muted">First row, masked</dt>
          <dd>
            <ul className="grid gap-0.5">
              {Object.entries(e.sample).map(([k, v]) => (
                <li key={k}><span className="hash text-muted">{k}</span> <span className="hash">{v}</span></li>
              ))}
            </ul>
          </dd>
        </>
      )}
      {e.control && (
        <>
          <dt className="text-muted">Control</dt>
          <dd>{e.control}</dd>
        </>
      )}
      {e.message && (
        <>
          <dt className="text-muted">Message</dt>
          <dd>{e.message}</dd>
        </>
      )}
      <dt className="text-muted">Release and time</dt>
      <dd className="tabular"><span className="hash">{e.release}</span>, {new Date(e.at).toLocaleString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", day: "numeric", month: "short" })}, took {e.ms} ms</dd>
    </dl>
  );
}

function FailureDetail({ r, rule }: { r: Result; rule: Rule | undefined }) {
  return (
    <article id={`result-${r.id}`} className="scroll-mt-6 rounded-lg bg-sheet px-5 py-7 sm:px-8">
      <OutcomeMark outcome="fail" />
      <h3 className="mt-2 text-2xl">{rule?.plain_text ?? "Rule"}</h3>

      <div className="mt-6 grid overflow-hidden rounded-md border border-line-soft sm:grid-cols-2">
        <div className="px-5 py-4">
          <p className="text-sm text-muted">Should happen</p>
          <p className="mt-1 text-lg font-medium">Refused: {r.evidence.expected}</p>
        </div>
        <div className="border-t border-line-soft bg-fail-soft px-5 py-4 sm:border-l sm:border-t-0">
          <p className="text-sm text-fail">Happened</p>
          <p className="mt-1 text-lg font-medium text-fail">Allowed: {r.evidence.observed} returned</p>
        </div>
      </div>

      <div className="mt-7">
        <h4 className="font-sans text-sm font-medium text-muted">What this means</h4>
        {r.explain_status === "pending" ? (
          <p className="mt-2 flex items-center gap-2 text-muted" role="status"><Spinner /> FORGE AI is writing the explanation…</p>
        ) : r.explain_status === "done" ? (
          <p className="mt-2 max-w-[65ch] text-lg">{r.impact}</p>
        ) : (
          <p className="mt-2 text-muted">The explanation couldn&rsquo;t be written. The evidence below is complete.</p>
        )}
      </div>

      {r.explain_status === "done" && (
        <div className="mt-7 rounded-md bg-paper px-5 py-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h4 className="font-sans text-sm font-medium text-muted">Fix prompt for Lovable</h4>
            <CopyButton text={r.fix_prompt} label="Copy fix prompt" copiedLabel="Copied. Paste it into Lovable" />
          </div>
          <p className="mt-3 max-w-[70ch] font-display text-xl leading-relaxed">{r.fix_prompt}</p>
        </div>
      )}

      <details className="group mt-6" open>
        <summary className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium">
          <Icon name="chevron" size={16} className="transition-transform group-open:rotate-90" /> Evidence
        </summary>
        <div className="mt-3"><Evidence r={r} /></div>
      </details>
    </article>
  );
}

export function RunBoard({
  project,
  rules,
  initial,
}: {
  project: Pick<Project, "id" | "client_name" | "freelancer_name">;
  rules: Rule[];
  initial: RunPayload;
}) {
  const { api, href } = useForge();
  const router = useRouter();
  const [data, setData] = useState<RunPayload>(initial);
  const [revealed, setRevealed] = useState(initial.run.status === "running" ? 0 : initial.results.length);
  const [pollError, setPollError] = useState("");
  const [freelancer, setFreelancer] = useState(project.freelancer_name);
  const [issuing, setIssuing] = useState(false);
  const [issueError, setIssueError] = useState("");
  const [rerunning, setRerunning] = useState(false);
  const failedOnce = useRef(0);

  const { run, results, proof } = data;
  const explaining = results.some((r) => r.explain_status === "pending");
  const live = run.status === "running" || explaining;

  // Poll every second while the run or its explanations are in progress (CLAUDE.md §8).
  useEffect(() => {
    if (!live) return;
    const t = setInterval(async () => {
      try {
        setData(await api<RunPayload>(`/api/runs/${run.id}`));
        failedOnce.current = 0;
        setPollError("");
      } catch (e) {
        failedOnce.current += 1;
        if (failedOnce.current >= 3) setPollError(e instanceof Error ? e.message : "Lost contact with FORGE.");
      }
    }, 1000);
    return () => clearInterval(t);
  }, [live, run.id]);

  // Results can arrive in one batch; resolve them one at a time so the room can follow.
  useEffect(() => {
    if (revealed >= results.length) return;
    const t = setTimeout(() => setRevealed((n) => n + 1), REVEAL_MS);
    return () => clearTimeout(t);
  }, [revealed, results.length]);

  const ruleById = useMemo(() => new Map(rules.map((r) => [r.id, r])), [rules]);
  const resultByRule = useMemo(() => new Map(results.map((r, i) => [r.rule_id, { r, i }])), [results]);
  const order = run.status === "running"
    ? rules.filter((r) => r.approved).map((r) => r.id)
    : results.map((r) => r.rule_id);
  const allShown = revealed >= results.length;
  const done = run.status !== "running" && allShown;

  const rows = order.map((ruleId, idx) => {
    const hit = resultByRule.get(ruleId);
    let state: RowState = "waiting";
    if (hit && hit.i < revealed) state = hit.r.outcome;
    else if (idx === Math.min(revealed, order.length - 1) && !done) state = "checking";
    return { ruleId, rule: ruleById.get(ruleId), result: hit?.r, state };
  });

  const shownResults = results.slice(0, revealed);
  const count = (o: Outcome) => shownResults.filter((r) => r.outcome === o).length;
  const fails = done ? results.filter((r) => r.outcome === "fail") : [];
  const others = done ? results.filter((r) => r.outcome !== "fail") : [];

  let headline = `Checking ${Math.min(revealed + 1, Math.max(order.length, 1))} of ${order.length} rules`;
  if (done) {
    if (run.status === "error" && results.length === 0) headline = "The run couldn't finish";
    else if (count("fail") > 0) headline = `${count("fail")} of ${results.length} ${results.length === 1 ? "rule" : "rules"} failed`;
    else if (count("error") > 0) headline = `${count("error")} ${count("error") === 1 ? "check" : "checks"} couldn't run`;
    else headline = `All ${count("pass")} tested rules held`;
  }

  async function rerun() {
    setRerunning(true);
    try {
      const { run: next } = await api<{ run: Run }>(`/api/projects/${project.id}/runs`, { json: { reverify: false } });
      router.push(href(`/projects/${project.id}/runs/${next.id}`));
    } catch (e) {
      setPollError(e instanceof Error ? e.message : "Couldn't start the run.");
      setRerunning(false);
    }
  }

  return (
    <div>
      {/* The dark band: readable from the back of a room. */}
      <section aria-labelledby="board-title" className="relative left-1/2 -mt-10 w-screen -translate-x-1/2 bg-ink text-board-text sm:-mt-14">
        <div className="mx-auto max-w-[1240px] px-4 pb-12 pt-10 sm:px-8 sm:pb-16 sm:pt-12">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div>
              <Link href={href(`/projects/${project.id}`)} className="text-sm text-board-muted underline-offset-4 hover:text-board-text hover:underline">
                {project.client_name}
              </Link>
              <h1 id="board-title" className="mt-3 text-3xl text-white sm:text-4xl" aria-live="polite">{headline}</h1>
            </div>
            <div className="text-right">
              <p className="text-sm text-board-muted">Release tested</p>
              <p className="hash mt-1 text-2xl text-white sm:text-3xl">{run.release_fingerprint}</p>
            </div>
          </div>

          {run.secrets_findings.length > 0 && (
            <p className="mt-8 flex items-start gap-2 text-lg text-board-fail">
              <Icon name="cross" className="mt-1" />
              {run.secrets_findings.length === 1 ? "A secret key is" : `${run.secrets_findings.length} secret keys are`} readable in the app&rsquo;s public code: {run.secrets_findings.map((s) => s.type).join(", ")}.
            </p>
          )}

          <ol className="mt-10 border-t border-board-line">
            {rows.map(({ ruleId, rule, result, state }) => {
              const s = ROW[state];
              const resolved = state !== "waiting" && state !== "checking";
              const content = (
                <>
                  <span className={`grid h-9 w-9 shrink-0 place-items-center ${s.cls}`}>
                    {s.icon ? <Icon name={s.icon} size={28} /> : state === "checking" ? <Spinner className="h-6 w-6" /> : <span className="h-2 w-2 rounded-full bg-current" />}
                  </span>
                  <span className={`min-w-0 flex-1 font-display text-xl leading-snug sm:text-[1.75rem] ${state === "waiting" ? "text-board-muted" : "text-white"}`}>
                    {rule?.plain_text ?? "Rule"}
                  </span>
                  <span className={`shrink-0 text-base font-medium sm:text-lg ${s.cls}`}>{s.word}</span>
                </>
              );
              return (
                <li key={ruleId} className={`border-b border-board-line ${resolved ? "row-resolve" : ""}`}>
                  {resolved && result ? (
                    <a href={`#result-${result.id}`} className="flex min-h-16 items-center gap-4 py-4 hover:bg-white/5 sm:gap-6 sm:py-5">{content}</a>
                  ) : (
                    <div className="flex min-h-16 items-center gap-4 py-4 sm:gap-6 sm:py-5">{content}</div>
                  )}
                </li>
              );
            })}
          </ol>

          {run.status === "error" && run.error_message && done && (
            <p className="mt-6 text-lg text-board-fail">{run.error_message}</p>
          )}
          {pollError && <p className="mt-6 text-board-fail" role="alert">{pollError}</p>}
        </div>
      </section>

      {done && (
        <div className="mt-10 grid gap-6">
          {fails.map((r) => (
            <FailureDetail key={r.id} r={r} rule={ruleById.get(r.rule_id)} />
          ))}

          {fails.length > 0 || run.secrets_findings.length > 0 || run.status === "error" ? (
            <section className="rounded-lg bg-sheet px-5 py-7 sm:px-8">
              <h2 className="text-2xl">Fix it, then run again</h2>
              <p className="mt-2 max-w-[65ch] text-muted">
                {fails.length > 0 ? "Paste the fix prompt into Lovable, let it apply the change, then run the checks again. " : ""}
                A Proof Passport can only come from a run where every approved rule holds.
              </p>
              <Button className="mt-5" busy={rerunning} busyLabel="Fingerprinting the release…" onClick={rerun}>
                <Icon name="refresh" size={16} /> Run the checks again
              </Button>
            </section>
          ) : proof ? (
            <section className="rounded-lg bg-sheet px-5 py-7 sm:px-8">
              <h2 className="text-2xl">Proof Passport issued</h2>
              <p className="mt-2 text-muted">For release <span className="hash text-ink">{proof.release_fingerprint}</span>. Send the client this link.</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href={href(`/p/${proof.slug}`)} target="_blank" className="btn btn-primary">Open the Passport <Icon name="external" size={16} /></Link>
                <CopyButton text={`${typeof window !== "undefined" ? window.location.origin : ""}${href(`/p/${proof.slug}`)}`} label="Copy the client's link" copiedLabel="Link copied" />
              </div>
            </section>
          ) : data.whyNoProof ? (
            <section className="rounded-lg bg-sheet px-5 py-7 sm:px-8">
              <h2 className="text-2xl">No proof from this run</h2>
              <p className="mt-2 text-muted">{data.whyNoProof}</p>
            </section>
          ) : (
            <section className="rounded-lg bg-sheet px-5 py-7 sm:px-8">
              <h2 className="text-2xl">Issue the Proof Passport</h2>
              <p className="mt-2 max-w-[65ch] text-muted">
                A page for {project.client_name} showing what was checked on release <span className="hash text-ink">{run.release_fingerprint}</span>, what passed and what wasn&rsquo;t tested. It checks the live app every time it opens.
              </p>
              <form
                className="mt-6 flex flex-wrap items-end gap-4"
                onSubmit={async (e) => {
                  e.preventDefault();
                  setIssuing(true);
                  setIssueError("");
                  try {
                    const { proof: p } = await api<{ proof: Proof }>(`/api/runs/${run.id}/proof`, { json: { freelancer_name: freelancer } });
                    setData({ ...data, proof: p });
                    router.refresh();
                  } catch (err) {
                    setIssueError(err instanceof Error ? err.message : "Couldn't issue the proof.");
                  } finally {
                    setIssuing(false);
                  }
                }}
              >
                <div className="w-full max-w-sm">
                  <label htmlFor="freelancer" className="field-label">Issued by</label>
                  <input id="freelancer" className="input" value={freelancer} onChange={(e) => setFreelancer(e.target.value)} placeholder="Your name or studio" autoComplete="name" />
                </div>
                <Button type="submit" busy={issuing} busyLabel="Issuing…">Issue the Proof Passport</Button>
              </form>
              <ErrorNote>{issueError}</ErrorNote>
            </section>
          )}

          {others.length > 0 && (
            <section className="rounded-lg bg-sheet px-5 py-7 sm:px-8" aria-labelledby="others-title">
              <h2 id="others-title" className="text-2xl">{fails.length ? "The other rules" : "Every rule, with evidence"}</h2>
              <ul className="mt-4">
                {others.map((r) => (
                  <li key={r.id} id={`result-${r.id}`} className="scroll-mt-6 border-b border-line-soft last:border-0">
                    <details className="group py-2">
                      <summary className="flex min-h-12 flex-wrap items-center gap-x-5 gap-y-1">
                        <Icon name="chevron" size={16} className="text-muted transition-transform group-open:rotate-90" />
                        <span className="min-w-0 flex-1 font-display text-lg">{ruleById.get(r.rule_id)?.plain_text ?? "Rule"}</span>
                        <OutcomeMark outcome={r.outcome} className="text-sm" />
                      </summary>
                      <div className="pb-4 pl-8 pt-3"><Evidence r={r} /></div>
                    </details>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
