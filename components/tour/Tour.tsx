"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BrandMark, Logo } from "@/components/Brand";
import { Icon } from "@/components/marks";
import { ForgeBackdrop, GlowCard } from "@/components/landing/pieces";
import { DEMO_APP } from "@/lib/demo/app";
import { fingerprintOf, liveStatusFor, rulesOf, runPayload } from "@/lib/demo/world";
import type { Project, Proof, Result, Rule, Run } from "@/lib/types";
import { useDemoWorld } from "./engine";
import { LAST, STEPS, type StepId } from "./steps";
import {
  BRIEF,
  DiscoverView,
  FormView,
  IntroView,
  PassportScreen,
  ResultView,
  RulebookView,
  RunView,
  type Discovery,
  type FormValues,
  type Target,
} from "./screens";

type View = "intro" | "form" | "discover" | "rulebook" | "run" | "result" | "passport";

const EMPTY: FormValues = { client: "", freelancer: "", url: "", brief: "" };

export function Tour() {
  const { w, api, outside, reset, now } = useDemoWorld();
  const [step, setStep] = useState<StepId>("meet");
  const [view, setView] = useState<View>("intro");
  const [form, setForm] = useState<FormValues>(EMPTY);
  const [filling, setFilling] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [projectId, setProjectId] = useState<string | null>(null);
  const [discovery, setDiscovery] = useState<Discovery | null>(null);
  const [runId, setRunId] = useState<string | null>(null);
  const [resultId, setResultId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [fixApplied, setFixApplied] = useState(false);
  const [proofSlug, setProofSlug] = useState<string | null>(null);
  const [reverifyRun, setReverifyRun] = useState<string | null>(null);
  const [clock, setClock] = useState<{ start: number | null; proof: number | null }>({ start: null, proof: null });
  const [sheetOpen, setSheetOpen] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);

  const index = STEPS.findIndex((s) => s.id === step);
  const current = step === "done" ? LAST : STEPS[index] ?? LAST;

  // ---- Live data from the sample world ----
  const rules: Rule[] = projectId ? rulesOf(w, projectId) : [];
  const payload = runId ? safe(() => runPayload(w, runId, now)) : null;
  const run: Run | null = payload?.run ?? null;
  const results: Result[] = payload?.results ?? [];
  const proof: Proof | null = proofSlug ? w.proofs.find((p) => p.slug === proofSlug) ?? null : null;
  const live = proof ? liveStatusFor(w, proof, now) : null;
  const reRun = reverifyRun ? w.runs.find((r) => r.id === reverifyRun) ?? null : null;
  const checking = !!reRun && reRun.status === "running";
  const brokenRuleIds =
    live?.status === "broken" && live.brokenRun
      ? w.results.filter((r) => r.run_id === live.brokenRun?.id && r.outcome === "fail").map((r) => r.rule_id)
      : [];
  const accounts = projectId ? w.accounts.filter((a) => a.project_id === projectId) : [];
  const proofOutcomes = new Map(proof ? w.results.filter((r) => r.run_id === proof.run_id).map((r) => [r.rule_id, r.outcome] as const) : []);
  const result = resultId ? results.find((r) => r.id === resultId) ?? null : null;
  const resultRule = result ? rules.find((r) => r.id === result.rule_id) ?? null : null;

  // ---- Step transitions driven by what happens in the app ----
  // The world mutates in place, so watch the status values, not the objects.
  const runStatus = run?.status ?? null;
  const reRunStatus = reRun?.status ?? null;
  const explained = result?.explain_status === "done";
  useEffect(() => {
    if (step === "run" && runStatus && runStatus !== "running") setStep(runStatus === "passed" ? "issue" : "failed");
    if (step === "fix" && fixApplied && runStatus === "passed") setStep("issue");
  }, [step, runStatus, fixApplied]);

  useEffect(() => {
    if (step === "reverify" && reRunStatus && reRunStatus !== "running") setStep("done");
  }, [step, reRunStatus]);

  // The guide's target: what the visitor should press next.
  const target: Target = useMemo(() => {
    switch (step) {
      case "add": return form.brief ? "submit" : "fill";
      case "read": return discovery ? "to-rules" : null;
      case "draft": return "draft";
      case "approve": return "approve";
      case "run": return busy === "run" || runStatus ? null : "run";
      case "failed": return view === "result" ? (explained ? "copy" : null) : "failed-row";
      case "fix": return fixApplied && runStatus !== "running" ? "rerun" : null;
      case "issue": return "issue";
      case "reverify": return checking ? null : "reverify";
      default: return null;
    }
  }, [step, form.brief, discovery, busy, runStatus, view, explained, fixApplied, checking]);

  // Bring the target into view, gently, whenever it changes.
  useEffect(() => {
    if (!target) return;
    const t = setTimeout(() => {
      const el = document.querySelector(".tour-target");
      if (el) el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
    }, 250);
    return () => clearTimeout(t);
  }, [target, view]);

  // Each new view starts at the top of the canvas.
  useEffect(() => {
    canvasRef.current?.scrollTo({ top: 0 });
  }, [view]);

  const go = useCallback((s: StepId) => {
    setStep(s);
    setSheetOpen(false);
  }, []);

  const attempt = async (key: string, fn: () => Promise<void>) => {
    setBusy(key);
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(null);
    }
  };

  // ---- Actions ----
  const start = () => {
    setClock({ start: Date.now(), proof: null });
    setView("form");
    go("add");
  };

  const fill = async () => {
    setFilling(true);
    setForm({ client: DEMO_APP.client, freelancer: DEMO_APP.freelancer, url: DEMO_APP.url, brief: "" });
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) setForm((f) => ({ ...f, brief: BRIEF }));
    else {
      const words = BRIEF.split(" ");
      for (let i = 1; i <= words.length; i += 3) {
        setForm((f) => ({ ...f, brief: words.slice(0, i).join(" ") }));
        await new Promise((r) => setTimeout(r, 28));
      }
      setForm((f) => ({ ...f, brief: BRIEF }));
    }
    setFilling(false);
  };

  const add = () =>
    attempt("add", async () => {
      const { project } = await api<{ project: Project }>("POST", "/api/projects", {
        client_name: form.client,
        freelancer_name: form.freelancer,
        app_url: form.url,
        brief: form.brief,
      });
      setProjectId(project.id);
      setView("discover");
      go("read");
      const { discover } = await api<{ discover: Discovery }>("POST", `/api/projects/${project.id}/discover`);
      setDiscovery(discover);
    });

  const draft = () =>
    attempt("draft", async () => {
      await api("POST", `/api/projects/${projectId}/rules/draft`);
      go("approve");
    });

  const approveAll = () =>
    attempt("approve", async () => {
      for (const r of rules.filter((x) => !x.approved)) {
        await api("PATCH", `/api/rules/${r.id}`, { approved: true });
        await new Promise((res) => setTimeout(res, 90));
      }
      go("run");
    });

  const toggle = (r: Rule) => void api("PATCH", `/api/rules/${r.id}`, { approved: !r.approved });

  const startRun = (key: string) =>
    attempt(key, async () => {
      const { run: r } = await api<{ run: Run }>("POST", `/api/projects/${projectId}/runs`, {});
      setRunId(r.id);
      setResultId(null);
      setView("run");
    });

  const copy = async () => {
    if (result) await navigator.clipboard?.writeText(result.fix_prompt).catch(() => undefined);
    setCopied(true);
    go("fix");
  };

  const applyFix = () => {
    outside((x) => {
      x.flaw = false;
    });
    setFixApplied(true);
  };

  const issue = () =>
    attempt("issue", async () => {
      const { proof: p } = await api<{ proof: Proof }>("POST", `/api/runs/${runId}/proof`, { freelancer_name: form.freelancer });
      setProofSlug(p.slug);
      setClock((c) => ({ ...c, proof: Date.now() }));
      setView("passport");
      go("release");
    });

  const publish = () => {
    outside((x) => {
      x.release += 1;
      x.flaw = true;
    });
    go("reverify");
  };

  const reverify = () =>
    attempt("reverify", async () => {
      if (!proof) return;
      const { run: r } = await api<{ run: Run }>("POST", `/api/projects/${proof.project_id}/runs`, { reverify: true });
      setReverifyRun(r.id);
    });

  const replay = () => {
    reset();
    setStep("meet");
    setView("intro");
    setForm(EMPTY);
    setProjectId(null);
    setDiscovery(null);
    setRunId(null);
    setResultId(null);
    setCopied(false);
    setFixApplied(false);
    setProofSlug(null);
    setReverifyRun(null);
    setClock({ start: null, proof: null });
    setError("");
  };

  // ---- The guide's own buttons (things that happen outside FORGE) ----
  const guideAction =
    step === "meet" ? { label: "Start the demo", run: start, note: "" }
    : step === "fix" && !fixApplied ? { label: "Apply the fix in Lovable", run: applyFix, note: "Outside FORGE: this stands in for pasting the message into Lovable." }
    : step === "release" ? { label: "Publish the update", run: publish, note: "Outside FORGE: this stands in for publishing from Lovable." }
    : null;

  const proofTime = clock.start && clock.proof ? clock.proof - clock.start : null;
  const moveText = fixApplied && step === "fix" ? "Now run the checks again." : current.move;

  // ---- Canvas ----
  const rerunFooter =
    step === "fix" ? (
      <div className="rounded-[22px] bg-paper p-5 sm:p-6">
        <p className="text-lg font-semibold">{fixApplied ? "The fix is live in Brightpath" : "Waiting for the fix"}</p>
        <p className="mt-1 text-muted">{fixApplied ? "Check every approved rule again on the same version." : "Use the guide to apply the fix in Lovable first."}</p>
        <button
          type="button"
          disabled={!fixApplied || busy === "rerun"}
          onClick={() => void startRun("rerun")}
          className={`pill-btn pill-accent mt-4 ${target === "rerun" ? "tour-target" : ""}`}
        >
          <Icon name="refresh" size={16} className={busy === "rerun" ? "spin" : ""} /> {busy === "rerun" ? "Reading the live version…" : "Run the checks again"}
        </button>
      </div>
    ) : null;

  const issueFooter =
    step === "issue" && run?.status === "passed" ? (
      <div className="pop-in rounded-[22px] bg-pass-soft p-5 sm:p-6">
        <p className="headline text-[1.6rem]">Every approved rule held</p>
        <p className="mt-2 text-ink/80">Issue the Passport under your name. It covers version <span className="hash text-ink">{run.release_fingerprint}</span> only.</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="inline-flex min-h-12 items-center rounded-full bg-white px-5 text-sm font-medium">{form.freelancer}</span>
          <button type="button" onClick={() => void issue()} disabled={busy === "issue"} className={`pill-btn pill-accent group pr-2 ${target === "issue" ? "tour-target" : ""}`}>
            {busy === "issue" ? "Issuing…" : "Issue the Proof Passport"}
            <span className="nub bg-white/20"><Icon name="arrow" size={15} /></span>
          </button>
        </div>
      </div>
    ) : null;

  let canvas: React.ReactNode = null;
  if (view === "intro") canvas = <IntroView />;
  else if (view === "form") canvas = <FormView values={form} onFill={() => void fill()} onSubmit={() => void add()} filling={filling} busy={busy === "add"} target={target} />;
  else if (view === "discover") canvas = <DiscoverView url={form.url} result={discovery} onNext={() => { setView("rulebook"); go("draft"); }} target={target} />;
  else if (view === "rulebook")
    canvas = (
      <RulebookView
        rules={rules}
        drafting={busy === "draft"}
        approving={busy === "approve"}
        onDraft={() => void draft()}
        onApproveAll={() => void approveAll()}
        onToggle={toggle}
        onRun={() => void startRun("run")}
        running={busy === "run"}
        target={target}
      />
    );
  else if (view === "run" && run)
    canvas = <RunView run={run} rules={rules} results={results} accounts={accounts} onOpen={(r) => { setResultId(r.id); setView("result"); }} footer={rerunFooter ?? issueFooter} target={target} />;
  else if (view === "result" && result && resultRule)
    canvas = <ResultView rule={resultRule} result={result} onBack={() => setView("run")} onCopy={() => void copy()} copied={copied} footer={rerunFooter} target={target} />;
  else if (view === "passport" && proof && live)
    canvas = (
      <PassportScreen
        proof={proof}
        live={live}
        rules={rules}
        outcomes={proofOutcomes}
        brokenRuleIds={brokenRuleIds}
        checking={checking || busy === "reverify"}
        onReverify={() => void reverify()}
        target={target}
      />
    );

  const crumb: Record<View, string> = { intro: "New client", form: "Add a client app", discover: "Reading the app", rulebook: "Rulebook", run: "Checks", result: "A rule that broke", passport: "Proof Passport" };
  const counter = step === "done" ? "Finished" : `Step ${index + 1} of ${STEPS.length}`;

  return (
    <div className="relative h-dvh overflow-hidden">
      <ForgeBackdrop />

      {/* The frame, like the landing page */}
      <div className="absolute inset-1.5 flex flex-col overflow-hidden rounded-[22px] bg-paper sm:inset-3 sm:rounded-[30px] lg:inset-4">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-[radial-gradient(55%_100%_at_75%_0%,rgba(245,213,203,0.75),rgba(245,213,203,0))]" />

        <header className="relative flex h-16 shrink-0 items-center gap-3 px-4 sm:h-[4.5rem] sm:px-5">
          <Link href="/demo" aria-label="FORGE AI, leave the demo" className="inline-flex min-h-11 items-center">
            <Logo height={18} markClass="text-accent" />
          </Link>
          <span className="hidden rounded-full border border-line bg-white/70 px-3 py-1 text-xs font-medium text-muted xl:inline">Guided demo, made-up data</span>
          <div className="flex flex-1 justify-center">
            <div className="hidden w-full max-w-sm items-center gap-1 md:flex" aria-hidden>
              {STEPS.map((s, i) => (
                <span key={s.id} className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${i < index || step === "done" ? "bg-ink" : i === index ? "bg-accent" : "bg-ink/10"}`} />
              ))}
            </div>
          </div>
          <span className="hidden text-sm text-muted md:inline">{counter}</span>
          <Link href="/demo" className="pill-btn pill-ghost min-h-10 px-4">
            Leave
          </Link>
        </header>

        <div className="relative flex min-h-0 flex-1 gap-3 px-1.5 pb-1.5 sm:px-3 sm:pb-3 lg:gap-4">
          {/* Guide, wide screens: the narrator, in the dark */}
          <aside aria-label="Guide" className="relative isolate hidden w-[23rem] shrink-0 flex-col overflow-hidden rounded-[24px] bg-ink text-paper lg:flex xl:w-[25rem]">
            <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-1/2 opacity-45 [mask-image:radial-gradient(90%_80%_at_50%_100%,#000_10%,transparent_75%)]">
              <div className="stripes-warm drift glow-breathe h-full w-full" />
            </div>
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-7 pb-6 pt-7">
              <GuideCard
                counter={counter}
                step={current}
                done={step === "done"}
                move={moveText}
                action={guideAction}
                proofTime={proofTime}
                onReplay={replay}
                error={error}
              />
              <StepList index={index} finished={step === "done"} />
            </div>
          </aside>

          {/* The app, in its own window */}
          <main className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-[20px] border border-line-soft bg-white shadow-[0_30px_70px_-45px_rgba(120,45,18,0.5)] sm:rounded-[24px]">
            <div className="flex h-14 shrink-0 items-center gap-2.5 border-b border-line-soft px-4 text-sm sm:px-6">
              <BrandMark size={18} className="text-accent" />
              <span className="hidden whitespace-nowrap font-medium sm:inline">Brightpath Tutors</span>
              <Icon name="chevron" size={14} className="hidden text-stone sm:block" />
              <span className="truncate text-muted">{crumb[view]}</span>
              {discovery && (
                <span key={w.release} className="pop-in ml-auto inline-flex shrink-0 items-center gap-2 rounded-full bg-paper px-3 py-1.5 text-xs">
                  <span className="hidden text-muted sm:inline">Live version</span>
                  <span className="hash text-ink">{fingerprintOf(w.release)}</span>
                </span>
              )}
            </div>
            <div ref={canvasRef} className="min-h-0 flex-1 overflow-y-auto px-4 pb-72 pt-7 sm:px-8 sm:pt-9 lg:pb-14">
              <div key={view} className="fade-in">{canvas}</div>
            </div>
          </main>
        </div>
      </div>

      {/* Guide, phones: a dark sheet that stays out of the way */}
      <aside aria-label="Guide" className="fixed inset-x-3 bottom-3 z-40 sm:inset-x-5 sm:bottom-5 lg:hidden">
        <div className="relative isolate overflow-hidden rounded-[22px] bg-ink px-5 pb-5 pt-2.5 text-paper shadow-[0_-12px_40px_-14px_rgba(17,18,20,0.55)]">
          <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-full opacity-35 [mask-image:radial-gradient(90%_90%_at_50%_100%,#000_10%,transparent_75%)]">
            <div className="stripes-warm drift h-full w-full" />
          </div>
          <button type="button" onClick={() => setSheetOpen(!sheetOpen)} aria-expanded={sheetOpen} className="flex min-h-11 w-full items-center gap-3 text-left">
            <span className="inline-flex items-center gap-2 text-xs font-medium text-paper/75">
              <span className={`h-1.5 w-1.5 rounded-full ${step === "done" ? "bg-board-pass" : "bg-accent"}`} /> {counter}
            </span>
            <span className="ml-auto text-xs font-medium text-paper/80">{sheetOpen ? "Less" : "More"}</span>
            <Icon name="chevron" size={15} className={`transition-transform duration-200 ${sheetOpen ? "rotate-90" : "-rotate-90"}`} />
          </button>
          <p className="headline text-[1.4rem] text-white">{current.title}</p>
          <div className="disclose" data-open={sheetOpen} inert={!sheetOpen}>
            <div><p className="pt-2 text-sm leading-relaxed text-paper/75">{current.body}</p></div>
          </div>
          {step === "done" ? (
            <Finish proofTime={proofTime} onReplay={replay} compact />
          ) : (
            <>
              {current.move && (
                <p className="mt-2.5 flex items-start gap-2 text-sm font-medium text-white">
                  <Icon name="arrow" size={16} className="mt-0.5 shrink-0 text-[#f08a63]" /> {moveText}
                </p>
              )}
              {guideAction && (
                <button type="button" onClick={guideAction.run} className="pill-btn pill-accent group mt-3 w-full justify-between pl-5 pr-2">
                  {guideAction.label}
                  <span className="nub bg-white/20"><Icon name="arrow" size={15} /></span>
                </button>
              )}
              {error && <p role="alert" className="mt-2 text-sm text-[#ffb4a6]">{error}</p>}
            </>
          )}
        </div>
      </aside>
    </div>
  );
}

function safe<T>(fn: () => T): T | null {
  try {
    return fn();
  } catch {
    return null;
  }
}

/** Where the visitor is: finished steps fold into one line, and only the next few are listed. */
function StepList({ index, finished }: { index: number; finished: boolean }) {
  const doneCount = finished ? STEPS.length : index;
  const upcoming = finished ? [] : STEPS.slice(index + 1, index + 4);
  const more = finished ? 0 : Math.max(0, STEPS.length - (index + 4));
  const row = "flex items-center gap-3 rounded-xl px-2.5 py-1.5 text-sm";
  const dot = "grid h-5 w-5 shrink-0 place-items-center rounded-full text-[0.68rem]";
  return (
    <ol className="mt-auto grid gap-0.5 pt-10" aria-label="Steps">
      {doneCount > 0 && (
        <li className={`${row} text-paper/80`}>
          <span className={`${dot} bg-white/15 text-white`}><Icon name="check" size={12} /></span>
          {finished ? `All ${STEPS.length} steps done` : doneCount === 1 ? "1 step done" : `${doneCount} steps done`}
        </li>
      )}
      {!finished && STEPS[index] && (
        <li aria-current="step" className={`${row} bg-white/10 font-medium text-white`}>
          <span className={`${dot} bg-accent text-white`}>{index + 1}</span>
          {STEPS[index].title}
        </li>
      )}
      {upcoming.map((s, i) => (
        <li key={s.id} className={`${row} text-paper/60`}>
          <span className={`${dot} border border-white/25`}>{index + i + 2}</span>
          {s.title}
        </li>
      ))}
      {more > 0 && <li className="px-2.5 py-1 pl-[2.6rem] text-xs text-paper/60">and {more} more</li>}
    </ol>
  );
}

function GuideCard({
  counter,
  step,
  done,
  move,
  action,
  proofTime,
  onReplay,
  error,
}: {
  counter: string;
  step: { id: StepId; title: string; body: string; move: string; under?: string };
  done: boolean;
  move: string;
  action: { label: string; run: () => void; note: string } | null;
  proofTime: number | null;
  onReplay: () => void;
  error: string;
}) {
  const [under, setUnder] = useState(false);
  useEffect(() => setUnder(false), [step.id]);
  return (
    <div key={step.id} className="rise-in" aria-live="polite">
      <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-paper/80">
        <span className={`h-1.5 w-1.5 rounded-full ${done ? "bg-board-pass" : "bg-accent"}`} /> {counter}
      </p>
      <h1 className="headline mt-5 text-[2.3rem] text-white">{step.title}</h1>
      <p className="mt-4 text-[1.02rem] leading-relaxed text-paper/75">{step.body}</p>

      {done ? (
        <Finish proofTime={proofTime} onReplay={onReplay} />
      ) : (
        <>
          {step.move && (
            <div className="mt-7 rounded-[20px] border border-white/10 bg-white/[0.06] p-4">
              <p className="text-xs font-medium text-paper/60">Your move</p>
              <p className="mt-1.5 flex items-start gap-2 font-medium text-white">
                <Icon name="arrow" size={17} className="mt-0.5 shrink-0 text-[#f08a63]" />
                {move}
              </p>
              {action && (
                <>
                  <button type="button" onClick={action.run} className="pill-btn pill-accent group tour-target mt-4 w-full justify-between pl-5 pr-2">
                    {action.label}
                    <span className="nub bg-white/20"><Icon name="arrow" size={15} /></span>
                  </button>
                  {action.note && <p className="mt-2.5 text-xs leading-relaxed text-paper/60">{action.note}</p>}
                </>
              )}
            </div>
          )}
          {error && <p role="alert" className="mt-3 text-sm text-[#ffb4a6]">{error}</p>}
          {step.under && (
            <div className="mt-4">
              <button type="button" onClick={() => setUnder(!under)} aria-expanded={under} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-paper/70 hover:text-white">
                <Icon name="chevron" size={15} className={`transition-transform duration-200 ${under ? "rotate-90" : ""}`} /> What FORGE is doing
              </button>
              <div className="disclose" data-open={under} inert={!under}>
                <div><p className="pb-1 pl-6 text-sm leading-relaxed text-paper/65">{step.under}</p></div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function Finish({ proofTime, onReplay, compact = false }: { proofTime: number | null; onReplay: () => void; compact?: boolean }) {
  const secs = proofTime ? Math.round(proofTime / 1000) : 0;
  const t = proofTime ? (secs < 60 ? `${secs} seconds` : `${Math.floor(secs / 60)} min ${secs % 60} s`) : null;
  return (
    <div className={compact ? "mt-3" : "mt-8"}>
      {t && (
        <GlowCard glow={6} className={`rounded-[20px] text-white ${compact ? "px-4 py-3" : "px-5 py-5"}`}>
          <p className="text-sm text-white">You went from brief to proof in</p>
          <p className={`headline mt-1.5 ${compact ? "text-[1.7rem]" : "text-[2.6rem]"}`}>{t}</p>
        </GlowCard>
      )}
      <div className={`flex flex-wrap gap-2 ${compact ? "mt-3" : "mt-4"}`}>
        <button type="button" onClick={onReplay} className="pill-btn pill-glass flex-1">
          <Icon name="refresh" size={16} /> Replay
        </button>
        <Link href="/demo" className="pill-btn pill-accent flex-1">
          Back to FORGE AI
        </Link>
      </div>
    </div>
  );
}
