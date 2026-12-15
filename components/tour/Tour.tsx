"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Logo } from "@/components/Brand";
import { Icon } from "@/components/marks";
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
    : step === "fix" && !fixApplied ? { label: "Apply the fix in Lovable", run: applyFix, note: "Outside FORGE: this stands in for pasting the prompt into Lovable." }
    : step === "release" ? { label: "Publish the new release", run: publish, note: "Outside FORGE: this stands in for publishing from Lovable." }
    : null;

  const proofTime = clock.start && clock.proof ? clock.proof - clock.start : null;

  // ---- Canvas ----
  const rerunFooter =
    step === "fix" ? (
      <div className="rounded-[20px] bg-sheet p-5 sm:p-6">
        <p className="font-semibold">{fixApplied ? "The fix is live in Brightpath" : "Waiting for the fix"}</p>
        <p className="mt-1 text-muted">{fixApplied ? "Run every approved rule again on the same release." : "Use the guide to apply the fix in Lovable first."}</p>
        <button type="button" disabled={!fixApplied || busy === "rerun"} onClick={() => void startRun("rerun")} className={`btn btn-accent mt-4 h-12 rounded-xl px-6 ${target === "rerun" ? "tour-target" : ""}`}>
          <Icon name="refresh" size={16} /> {busy === "rerun" ? "Fingerprinting the release…" : "Run the checks again"}
        </button>
      </div>
    ) : null;

  const issueFooter =
    step === "issue" && run?.status === "passed" ? (
      <div className="pop-in rounded-[20px] bg-sheet p-5 sm:p-6">
        <p className="text-[1.35rem] font-semibold">Every approved rule held</p>
        <p className="mt-1 text-muted">Issue the Passport under your name. It covers release <span className="hash text-ink">{run.release_fingerprint}</span> only.</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="input flex w-auto min-w-48 items-center">{form.freelancer}</span>
          <button type="button" onClick={() => void issue()} disabled={busy === "issue"} className={`btn btn-accent h-12 rounded-xl px-6 ${target === "issue" ? "tour-target" : ""}`}>
            {busy === "issue" ? "Issuing…" : "Issue the Proof Passport"}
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
  else if (view === "run" && run) canvas = <RunView run={run} rules={rules} results={results} onOpen={(r) => { setResultId(r.id); setView("result"); }} footer={rerunFooter ?? issueFooter} target={target} />;
  else if (view === "result" && result && resultRule)
    canvas = <ResultView rule={resultRule} result={result} onBack={() => setView("run")} onCopy={() => void copy()} copied={copied} footer={rerunFooter} target={target} />;
  else if (view === "passport" && proof && live)
    canvas = <PassportScreen proof={proof} live={live} rules={rules} brokenRuleIds={brokenRuleIds} checking={checking || busy === "reverify"} onReverify={() => void reverify()} target={target} />;

  const crumb: Record<View, string> = { intro: "New client", form: "Add a client app", discover: "Reading the app", rulebook: "Rulebook", run: "Run", result: "Result", passport: "Proof Passport" };

  return (
    <div className="flex h-dvh flex-col bg-paper">
      {/* Top bar */}
      <header className="flex h-16 shrink-0 items-center gap-4 border-b border-line-soft px-4 sm:px-6">
        <Link href="/demo" aria-label="FORGE AI, leave the demo" className="inline-flex min-h-11 items-center">
          <Logo height={17} markClass="text-accent" />
        </Link>
        <span className="hidden text-sm text-muted sm:inline">Guided demo with sample data</span>
        <div className="mx-auto hidden max-w-md flex-1 items-center gap-1 md:flex" aria-hidden>
          {STEPS.map((s, i) => (
            <span key={s.id} className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${i < index || step === "done" ? "bg-ink" : i === index ? "bg-accent" : "bg-line"}`} />
          ))}
        </div>
        <Link href="/demo" className="btn btn-quiet ml-auto rounded-xl text-sm md:ml-0">
          Leave
        </Link>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* Guide, desktop */}
        <aside aria-label="Guide" className="hidden w-[25rem] shrink-0 flex-col overflow-y-auto border-r border-line-soft px-7 py-8 lg:flex">
          <GuideCard
            stepIndex={index}
            step={current}
            done={step === "done"}
            action={guideAction}
            proofTime={proofTime}
            onReplay={replay}
            error={error}
            fixApplied={fixApplied}
          />
          <ol className="mt-auto grid gap-0.5 pt-10" aria-label="All steps">
            {STEPS.map((s, i) => {
              const done = i < index || step === "done";
              const on = s.id === step;
              return (
                <li key={s.id} aria-current={on ? "step" : undefined} className={`flex items-center gap-3 rounded-lg px-2 py-1.5 text-sm ${on ? "bg-sheet font-medium text-ink" : done ? "text-ink/70" : "text-muted"}`}>
                  <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[0.7rem] ${done ? "bg-ink text-paper" : on ? "bg-accent text-white" : "border border-line"}`}>
                    {done ? <Icon name="check" size={12} /> : i + 1}
                  </span>
                  {s.title}
                </li>
              );
            })}
          </ol>
        </aside>

        {/* The app */}
        <main className="flex min-w-0 flex-1 flex-col">
          <div className="flex h-12 shrink-0 items-center gap-3 border-b border-line-soft bg-paper-2/60 px-4 text-sm sm:px-8">
            <span className="hidden whitespace-nowrap font-medium sm:inline">Brightpath Tutors</span>
            <span aria-hidden className="hidden text-stone sm:inline">/</span>
            <span className="whitespace-nowrap text-muted">{crumb[view]}</span>
            {discovery && (
              <span className="ml-auto flex items-center gap-2 text-xs text-muted">
                <span className="hidden sm:inline">Live release</span>
                <span key={w.release} className="hash fade-in rounded-md bg-sheet px-2 py-1 text-ink">{fingerprintOf(w.release)}</span>
              </span>
            )}
          </div>
          <div ref={canvasRef} className="min-h-0 flex-1 overflow-y-auto px-4 pb-64 pt-8 sm:px-8 sm:pt-10 lg:pb-16">
            <div key={view} className="fade-in">{canvas}</div>
          </div>
        </main>
      </div>

      {/* Guide, phone: a sheet that stays out of the way */}
      <aside aria-label="Guide" className="fixed inset-x-0 bottom-0 z-40 lg:hidden">
        <div className="mx-2 mb-2 rounded-[24px] border border-line bg-sheet px-5 pb-5 pt-3 shadow-[0_-12px_40px_-20px_rgba(17,18,20,0.45)]">
          <button type="button" onClick={() => setSheetOpen(!sheetOpen)} aria-expanded={sheetOpen} className="flex min-h-11 w-full items-center gap-3 text-left">
            <span className="text-xs font-medium text-muted">{step === "done" ? "Finished" : `Step ${index + 1} of ${STEPS.length}`}</span>
            <span className="ml-auto text-xs font-medium text-ink">{sheetOpen ? "Less" : "More"}</span>
            <Icon name="chevron" size={15} className={`transition-transform duration-200 ${sheetOpen ? "rotate-90" : "-rotate-90"}`} />
          </button>
          <p className="text-lg font-semibold leading-snug">{current.title}</p>
          <div className="disclose" data-open={sheetOpen} inert={!sheetOpen}>
            <div><p className="pt-2 text-sm text-muted">{current.body}</p></div>
          </div>
          {step === "done" ? (
            <Finish proofTime={proofTime} onReplay={replay} compact />
          ) : (
            <>
              {current.move && (
                <p className="mt-2 flex items-start gap-2 text-sm font-medium">
                  <Icon name="arrow" size={16} className="mt-0.5 text-accent" /> {fixApplied && step === "fix" ? "Now run the checks again." : current.move}
                </p>
              )}
              {guideAction && (
                <button type="button" onClick={guideAction.run} className="btn btn-accent mt-3 h-12 w-full rounded-xl">
                  {guideAction.label}
                </button>
              )}
              {error && <p role="alert" className="mt-2 text-sm text-fail">{error}</p>}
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

function GuideCard({
  stepIndex,
  step,
  done,
  action,
  proofTime,
  onReplay,
  error,
  fixApplied,
}: {
  stepIndex: number;
  step: { id: StepId; title: string; body: string; move: string; under?: string };
  done: boolean;
  action: { label: string; run: () => void; note: string } | null;
  proofTime: number | null;
  onReplay: () => void;
  error: string;
  fixApplied: boolean;
}) {
  const [under, setUnder] = useState(false);
  useEffect(() => setUnder(false), [step.id]);
  return (
    <div key={step.id} className="rise-in" aria-live="polite">
      <p className="text-sm font-medium text-muted">{done ? "Finished" : `Step ${stepIndex + 1} of ${STEPS.length}`}</p>
      <h1 className="mt-2 text-[2.1rem] leading-[1.05]">{step.title}</h1>
      <p className="mt-4 text-[1.05rem] leading-relaxed text-ink/80">{step.body}</p>

      {done ? (
        <Finish proofTime={proofTime} onReplay={onReplay} />
      ) : (
        <>
          {step.move && (
            <div className="mt-6 rounded-2xl bg-sheet p-4">
              <p className="text-xs font-medium text-muted">Your move</p>
              <p className="mt-1 flex items-start gap-2 font-medium">
                <Icon name="arrow" size={17} className="mt-0.5 text-accent" />
                {fixApplied && step.id === "fix" ? "Now run the checks again." : step.move}
              </p>
              {action && (
                <>
                  <button type="button" onClick={action.run} className="btn btn-accent tour-target mt-4 h-12 w-full rounded-xl">
                    {action.label}
                  </button>
                  {action.note && <p className="mt-2 text-xs text-muted">{action.note}</p>}
                </>
              )}
            </div>
          )}
          {error && <p role="alert" className="mt-3 text-sm text-fail">{error}</p>}
          {step.under && (
            <div className="mt-4">
              <button type="button" onClick={() => setUnder(!under)} aria-expanded={under} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
                <Icon name="chevron" size={15} className={`transition-transform duration-200 ${under ? "rotate-90" : ""}`} /> What FORGE is doing
              </button>
              <div className="disclose" data-open={under} inert={!under}>
                <div><p className="pb-1 pl-6 text-sm leading-relaxed text-muted">{step.under}</p></div>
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
        <div className={`rounded-2xl bg-ink text-paper ${compact ? "px-4 py-3" : "px-5 py-5"}`}>
          <p className="text-sm text-board-muted">You went from brief to proof in</p>
          <p className={`display wide mt-1 ${compact ? "text-2xl" : "text-[2.4rem]"}`}>{t}</p>
        </div>
      )}
      <div className={`flex flex-wrap gap-2 ${compact ? "mt-3" : "mt-5"}`}>
        <button type="button" onClick={onReplay} className="btn btn-secondary h-12 flex-1 rounded-xl">
          <Icon name="refresh" size={16} /> Replay
        </button>
        <Link href="/demo" className="btn btn-accent h-12 flex-1 rounded-xl">
          Back to FORGE AI
        </Link>
      </div>
    </div>
  );
}
