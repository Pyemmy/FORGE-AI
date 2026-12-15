"use client";
// The FORGE screens inside the guided demo. Same product, laid out for a guided walk.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/marks";
import { Stamp } from "@/components/Stamp";
import { BrandMark } from "@/components/Brand";
import type { LiveStatus, Proof, Result, Rule, Run, TableInfo } from "@/lib/types";

/** Marks the element the guide is pointing at. */
export type Target = string | null;
const tg = (target: Target, id: string) => (target === id ? "tour-target" : "");

export const BRIEF =
  "Brightpath Tutors needs a parent portal. Parents log in to follow their own child's progress. Tutors keep private notes about each child. Parents must only ever see their own children, and must never see tutor notes. Nobody should see anything without logging in.";

function Spinner({ className = "" }: { className?: string }) {
  return <span aria-hidden className={`spin inline-block h-4 w-4 shrink-0 rounded-full border-2 border-line border-t-accent ${className}`} />;
}

function Heading({ title, sub }: { title: string; sub?: ReactNode }) {
  return (
    <div>
      <h2 className="text-[1.75rem] leading-tight sm:text-[2.2rem]">{title}</h2>
      {sub && <p className="mt-2 max-w-[60ch] text-muted">{sub}</p>}
    </div>
  );
}

/* ---------- Meet ---------- */

export function IntroView() {
  return (
    <div className="mx-auto grid max-w-3xl gap-6">
      <Heading title="A new client app to prove" sub="Everything here is made up for the demo: the client, the people, the data." />
      <article className="rise-in rounded-[22px] border border-line-soft bg-sheet p-6 sm:p-8">
        <header className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-pass-soft font-semibold text-pass">B</span>
          <div>
            <p className="font-semibold">Brightpath Tutors</p>
            <p className="text-sm text-muted">The client&rsquo;s brief</p>
          </div>
        </header>
        <blockquote className="mt-5 text-lg leading-relaxed sm:text-xl">&ldquo;{BRIEF}&rdquo;</blockquote>
      </article>
      <div className="rise-in grid gap-3 [animation-delay:120ms] sm:grid-cols-3">
        {[
          ["Built with", "Lovable"],
          ["Backend", "Supabase"],
          ["Live at", "brightpath-tutors.lovable.app"],
        ].map(([k, v]) => (
          <div key={k} className="rounded-2xl bg-sheet px-5 py-4">
            <p className="text-sm text-muted">{k}</p>
            <p className="mt-1 truncate font-medium">{v}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Add the app ---------- */

export interface FormValues { client: string; freelancer: string; url: string; brief: string }

export function FormView({
  values,
  onFill,
  onSubmit,
  filling,
  busy,
  target,
}: {
  values: FormValues;
  onFill: () => void;
  onSubmit: () => void;
  filling: boolean;
  busy: boolean;
  target: Target;
}) {
  const ready = values.client && values.url && values.brief && !filling;
  return (
    <form
      className="mx-auto grid max-w-3xl gap-7"
      onSubmit={(e) => {
        e.preventDefault();
        if (ready && !busy) onSubmit();
      }}
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Heading title="Add a client app" />
        <button type="button" onClick={onFill} disabled={filling || !!values.brief} className={`btn btn-secondary rounded-xl ${tg(target, "fill")}`}>
          <Icon name="spark" size={16} /> {values.brief ? "Filled in" : "Fill in Brightpath"}
        </button>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Client" value={values.client} />
        <Field label="Your name or studio" value={values.freelancer} />
      </div>
      <Field label="Live app address" value={values.url} mono />
      <Field label="The client's brief" value={values.brief} area />
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={!ready || busy} className={`btn btn-primary h-12 rounded-xl px-6 ${tg(target, "submit")}`}>
          {busy ? <Spinner className="border-white/30 border-t-white" /> : null}
          {busy ? "Adding the app…" : "Add the app and read it"}
        </button>
        <p className="text-sm text-muted">FORGE only reads. Only add apps you built or may test.</p>
      </div>
    </form>
  );
}

function Field({ label, value, mono = false, area = false }: { label: string; value: string; mono?: boolean; area?: boolean }) {
  return (
    <label className="block">
      <span className="field-label">{label}</span>
      <span
        className={`input block ${area ? "min-h-36" : "flex items-center"} ${mono ? "hash" : ""} ${value ? "" : "text-muted"}`}
        aria-live="off"
      >
        {value || (area ? "Paste what the client asked for" : "")}
      </span>
    </label>
  );
}

/* ---------- Read the live app ---------- */

export interface Discovery {
  fingerprint: string;
  assets: string[];
  supabaseUrl: string;
  publicKeyKind: string;
  secrets: unknown[];
  tables: TableInfo[];
  bytesScanned: number;
}

export function DiscoverView({ url, result, onNext, target }: { url: string; result: Discovery | null; onNext: () => void; target: Target }) {
  const files = ["/index.html", "/assets/index-a41c9e07.js", "/assets/vendor-91aa3f.js", "/assets/index-c9e07d2a.css"];
  return (
    <div className="mx-auto grid max-w-3xl gap-6">
      <Heading title="Reading the live app" sub={<span className="hash text-sm">{url}</span>} />
      <div className="rounded-[22px] bg-sheet p-5 sm:p-6">
        <ul className="grid gap-1.5">
          {files.map((f, i) => (
            <li key={f} className="rise-in flex items-center gap-3 rounded-xl bg-paper px-4 py-2.5" style={{ animationDelay: `${i * 260}ms` }}>
              <Icon name="file" size={16} className="text-muted" />
              <span className="hash min-w-0 flex-1 truncate text-[0.8rem]">{f}</span>
              {result ? <Icon name="check" size={16} className="text-pass-mark" label="Read" /> : <Spinner />}
            </li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ink px-5 py-5 text-paper">
          <span className="text-sm text-board-muted">Release fingerprint</span>
          {result ? (
            <span className="hash pop-in text-2xl tracking-wide">{result.fingerprint}</span>
          ) : (
            <span className="hash text-2xl tracking-wide text-board-wait">··········</span>
          )}
        </div>
      </div>

      {result && (
        <div className="grid gap-3 sm:grid-cols-3">
          <Found title="Supabase project" text={result.supabaseUrl.replace("https://", "")} delay={0} />
          <Found title="Public key" text="Found, the publishable kind" delay={120} />
          <Found title="Secret keys" text={`None in ${Math.round(result.bytesScanned / 1000)} KB of code`} delay={240} />
          <div className="rise-in rounded-2xl bg-sheet p-5 sm:col-span-3" style={{ animationDelay: "360ms" }}>
            <p className="text-sm text-muted">Tables the app exposes</p>
            <ul className="mt-3 grid gap-2 sm:grid-cols-3">
              {result.tables.map((t) => (
                <li key={t.name} className="rounded-xl bg-paper px-4 py-3">
                  <p className="hash text-[0.85rem] font-medium">{t.name}</p>
                  <p className="mt-1 text-xs text-muted">{t.columns.length} columns</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {result && (
        <div className="rise-in [animation-delay:480ms]">
          <button type="button" onClick={onNext} className={`btn btn-primary h-12 rounded-xl px-6 ${tg(target, "to-rules")}`}>
            Open the rulebook <Icon name="arrow" size={16} />
          </button>
        </div>
      )}
    </div>
  );
}

function Found({ title, text, delay }: { title: string; text: string; delay: number }) {
  return (
    <div className="rise-in rounded-2xl bg-sheet p-5" style={{ animationDelay: `${delay}ms` }}>
      <p className="flex items-center gap-2 text-sm text-muted">
        <Icon name="check" size={15} className="text-pass-mark" /> {title}
      </p>
      <p className="mt-1.5 truncate font-medium">{text}</p>
    </div>
  );
}

/* ---------- Rulebook ---------- */

const KIND: Record<Rule["kind"], string> = {
  no_anonymous_read: "Nobody signed out",
  owner_only_read: "Owner only",
  role_only_read: "Role only",
};

export function RulebookView({
  rules,
  drafting,
  approving,
  onDraft,
  onApproveAll,
  onToggle,
  onRun,
  running,
  target,
}: {
  rules: Rule[];
  drafting: boolean;
  approving: boolean;
  onDraft: () => void;
  onApproveAll: () => void;
  onToggle: (r: Rule) => void;
  onRun: () => void;
  running: boolean;
  target: Target;
}) {
  const approved = rules.filter((r) => r.approved).length;
  return (
    <div className="mx-auto grid max-w-3xl gap-6">
      <Heading title="Rulebook" sub="The client's rules, in their words. Nothing is tested until you approve it." />
      <div className="rounded-[22px] bg-sheet p-5 sm:p-6">
        <p className="text-sm text-muted">From the brief</p>
        <p className="mt-2 leading-relaxed">{BRIEF}</p>
        {!rules.length && (
          <button type="button" onClick={onDraft} disabled={drafting} className={`btn btn-primary mt-5 h-12 rounded-xl px-6 ${tg(target, "draft")}`}>
            {drafting ? <Spinner className="border-white/30 border-t-white" /> : <Icon name="spark" size={16} />}
            {drafting ? "Reading the brief and 3 tables…" : "Draft rules with AI"}
          </button>
        )}
      </div>

      {drafting && (
        <ul aria-label="Drafting" className="grid gap-2">
          {[0, 1, 2].map((i) => (
            <li key={i} className="h-[4.5rem] rounded-2xl bg-sheet/70" style={{ animation: `fade-in 600ms ${i * 200}ms both` }} />
          ))}
        </ul>
      )}

      {rules.length > 0 && (
        <>
          <ul className="grid gap-2">
            {rules.map((r, i) => (
              <li key={r.id} className="rise-in" style={{ animationDelay: `${i * 140}ms` }}>
                <label className={`flex cursor-pointer items-start gap-4 rounded-2xl border bg-sheet p-4 transition-colors duration-200 sm:p-5 ${r.approved ? "border-ink/80" : "border-transparent hover:border-line"}`}>
                  <input type="checkbox" className="peer sr-only" checked={r.approved} onChange={() => onToggle(r)} />
                  <span
                    aria-hidden
                    className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-[7px] border transition-colors duration-200 peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-focus ${r.approved ? "border-ink bg-ink text-paper" : "border-stone text-transparent"}`}
                  >
                    <Icon name="check" size={15} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[1.05rem] font-medium">{r.plain_text}</span>
                    <span className="mt-1 block text-sm text-muted">
                      {KIND[r.kind]} on <span className="hash">{r.table_name}</span>
                      {r.actor_label ? `, tried as ${r.actor_label}` : ""}
                    </span>
                    {r.assumption && <span className="mt-2.5 block rounded-lg bg-note-soft px-3 py-2 text-sm text-note">{r.assumption}</span>}
                  </span>
                </label>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-3">
            {approved < rules.length ? (
              <button type="button" onClick={onApproveAll} disabled={approving} className={`btn btn-primary h-12 rounded-xl px-6 ${tg(target, "approve")}`}>
                {approving ? <Spinner className="border-white/30 border-t-white" /> : <Icon name="check" size={16} />}
                {approving ? "Approving…" : `Approve all ${rules.length - approved}`}
              </button>
            ) : (
              <button type="button" onClick={onRun} disabled={running} className={`btn btn-accent h-12 rounded-xl px-6 ${tg(target, "run")}`}>
                {running ? <Spinner className="border-white/30 border-t-white" /> : <Icon name="play" size={16} />}
                {running ? "Fingerprinting the release…" : `Run ${approved} checks`}
              </button>
            )}
            <p className="text-sm text-muted">{approved} of {rules.length} approved</p>
          </div>
        </>
      )}
    </div>
  );
}

/* ---------- The run ---------- */

export function RunView({
  run,
  rules,
  results,
  onOpen,
  footer,
  target,
}: {
  run: Run;
  rules: Rule[];
  results: Result[];
  onOpen: (r: Result) => void;
  footer?: ReactNode;
  target: Target;
}) {
  const approved = rules.filter((r) => r.approved);
  const byRule = new Map(results.map((r) => [r.rule_id, r]));
  const firstOpen = approved.findIndex((r) => !byRule.has(r.id));
  const fails = results.filter((r) => r.outcome === "fail").length;
  const headline =
    run.status === "running"
      ? results.length === 0 ? "Signing in 3 test accounts" : `Checking rule ${Math.min(results.length + 1, approved.length)} of ${approved.length}`
      : fails ? `${fails} of ${approved.length} rules failed` : `${approved.length} of ${approved.length} rules held`;

  return (
    <div className="mx-auto grid max-w-4xl gap-5">
      <div className="dots-dark overflow-hidden rounded-[24px] bg-ink px-5 pb-6 pt-6 text-board-text sm:px-8 sm:pb-8 sm:pt-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <p aria-live="polite" className="display wide text-[1.9rem] leading-none sm:text-[2.8rem]">
            <span key={headline} className="fade-in inline-block">{headline}</span>
          </p>
          <p className="text-sm text-board-muted">
            Release <span className="hash text-board-text">{run.release_fingerprint}</span>
          </p>
        </div>
        <ol className="mt-6 grid">
          {approved.map((rule, i) => {
            const res = byRule.get(rule.id);
            const state = res ? res.outcome : run.status === "running" && i === firstOpen && results.length > 0 ? "checking" : "waiting";
            const clickable = res && res.outcome === "fail";
            const row = (
              <>
                <RunMark state={state} />
                <span className="min-w-0 text-[0.98rem] leading-snug sm:text-lg">{rule.plain_text}</span>
                <span className="flex items-center gap-3 text-sm">
                  {res && <span className="hash hidden text-xs text-board-wait sm:inline">{res.evidence.ms} ms</span>}
                  <RunWord state={state} />
                  {clickable && <Icon name="chevron" size={16} className="text-board-fail" />}
                </span>
              </>
            );
            return (
              <li key={rule.id} className={`border-t border-board-line ${state === "waiting" ? "opacity-55" : ""} transition-opacity duration-300`}>
                {clickable ? (
                  <button
                    type="button"
                    onClick={() => res && onOpen(res)}
                    className={`grid w-full grid-cols-[1.75rem_1fr_auto] items-center gap-3 rounded-lg py-3.5 text-left hover:bg-board-raise sm:gap-4 ${tg(target, "failed-row")}`}
                    aria-label={`See what failed: ${rule.plain_text}`}
                  >
                    {row}
                  </button>
                ) : (
                  <div className="grid grid-cols-[1.75rem_1fr_auto] items-center gap-3 py-3.5 sm:gap-4">{row}</div>
                )}
              </li>
            );
          })}
        </ol>
      </div>
      {footer}
    </div>
  );
}

function RunMark({ state }: { state: string }) {
  if (state === "checking") return <span aria-hidden className="spin block h-4 w-4 rounded-full border-2 border-board-line border-t-board-accent" />;
  if (state === "pass") return <Icon name="check" size={20} className="pop-in text-board-pass" />;
  if (state === "fail") return <Icon name="cross" size={20} className="pop-in text-board-fail" />;
  if (state === "inconclusive" || state === "error") return <Icon name="dash" size={20} className="text-board-wait" />;
  return <span aria-hidden className="block h-1.5 w-1.5 translate-x-1.5 rounded-full bg-board-wait" />;
}

function RunWord({ state }: { state: string }) {
  const map: Record<string, [string, string]> = {
    waiting: ["Waiting", "text-board-wait"],
    checking: ["Checking", "text-board-accent"],
    pass: ["Held", "text-board-pass"],
    fail: ["Failed", "text-board-fail"],
    inconclusive: ["Not tested", "text-board-muted"],
    error: ["Couldn't run", "text-board-muted"],
  };
  const [w, c] = map[state] ?? ["Waiting", "text-board-wait"];
  return <span className={`text-right font-medium ${c}`}>{w}</span>;
}

/* ---------- A failed rule ---------- */

export function ResultView({
  rule,
  result,
  onBack,
  onCopy,
  copied,
  footer,
  target,
}: {
  rule: Rule;
  result: Result;
  onBack: () => void;
  onCopy: () => void;
  copied: boolean;
  footer?: ReactNode;
  target: Target;
}) {
  const ev = result.evidence;
  const explained = result.explain_status === "done";
  return (
    <div className="mx-auto grid max-w-3xl gap-5">
      <button type="button" onClick={onBack} className="inline-flex min-h-11 w-fit items-center gap-1.5 rounded-lg text-sm font-medium text-muted hover:text-ink">
        <Icon name="chevron" size={16} className="rotate-180" /> All results
      </button>
      <div>
        <p className="flex items-center gap-2 font-semibold text-fail">
          <Icon name="cross" size={18} /> Failed
        </p>
        <h2 className="mt-2 text-[1.75rem] leading-tight sm:text-[2.2rem]">{rule.plain_text}</h2>
      </div>

      <div className="grid overflow-hidden rounded-[20px] sm:grid-cols-2">
        <div className="bg-sheet px-5 py-4">
          <p className="text-sm text-muted">Should happen</p>
          <p className="mt-1 text-lg font-semibold">Refused: {ev.expected}</p>
        </div>
        <div className="bg-fail-soft px-5 py-4">
          <p className="text-sm text-ink/75">Happened</p>
          <p className="mt-1 text-lg font-semibold text-fail">Allowed: {ev.observed} returned</p>
        </div>
      </div>

      <section aria-label="What this means" className="rounded-[20px] bg-sheet p-5 sm:p-6">
        <p className="flex items-center gap-2 text-sm text-muted">
          <Icon name="spark" size={15} /> What this means, written by Claude from the evidence
        </p>
        {explained ? (
          <p className="fade-in mt-2 text-lg leading-relaxed">{result.impact}</p>
        ) : (
          <div className="mt-3 grid gap-2" aria-label="Claude is reading the evidence">
            <span className="h-4 w-full rounded bg-paper-2" />
            <span className="h-4 w-4/5 rounded bg-paper-2" />
            <span className="mt-1 flex items-center gap-2 text-sm text-muted"><Spinner /> Reading the evidence…</span>
          </div>
        )}
      </section>

      {explained && (
        <section aria-label="Fix prompt" className="pop-in rounded-[20px] bg-ink p-5 text-paper sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-board-muted">Fix prompt for Lovable</p>
            <button type="button" onClick={onCopy} className={`btn btn-on-dark min-h-10 rounded-lg px-3 ${tg(target, "copy")}`}>
              <Icon name={copied ? "check" : "copy"} size={15} /> {copied ? "Copied" : "Copy fix prompt"}
            </button>
          </div>
          <p className="mt-3 text-lg leading-relaxed">{result.fix_prompt}</p>
        </section>
      )}

      <details className="group rounded-[20px] bg-sheet p-5 sm:p-6">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-medium">
          <Icon name="chevron" size={16} className="transition-transform duration-200 group-open:rotate-90" /> The evidence
        </summary>
        <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[9rem_1fr]">
          <dt className="text-muted">Signed in as</dt><dd>{ev.actor}</dd>
          <dt className="text-muted">Request</dt><dd className="hash">{ev.request}</dd>
          <dt className="text-muted">Columns</dt><dd className="hash">{ev.columns.join(", ")}</dd>
          <dt className="text-muted">First row, masked</dt>
          <dd className="hash">{ev.sample ? Object.entries(ev.sample).map(([k, v]) => <span key={k} className="block"><span className="text-muted">{k}</span> {v}</span>) : "None"}</dd>
          <dt className="text-muted">Release</dt><dd className="hash">{ev.release}</dd>
        </dl>
      </details>
      {footer}
    </div>
  );
}

/* ---------- The Passport, on the client's phone ---------- */

const PANEL = {
  current: { word: "Current", cls: "text-pass", soft: "bg-pass-soft" },
  out_of_date: { word: "Out of date", cls: "text-stale", soft: "bg-stale-soft" },
  broken: { word: "Broken", cls: "text-fail", soft: "bg-fail-soft" },
  unreachable: { word: "Can't check now", cls: "text-muted", soft: "bg-paper-2" },
} as const;

export function PassportScreen({
  proof,
  live,
  rules,
  brokenRuleIds,
  checking,
  onReverify,
  target,
}: {
  proof: Proof;
  live: LiveStatus;
  rules: Rule[];
  brokenRuleIds: string[];
  checking: boolean;
  onReverify: () => void;
  target: Target;
}) {
  const p = PANEL[live.status];
  const date = new Date(proof.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const prev = useRef(live.status);
  const [changed, setChanged] = useState(false);
  useEffect(() => {
    if (prev.current !== live.status) {
      setChanged(true);
      prev.current = live.status;
      const t = setTimeout(() => setChanged(false), 900);
      return () => clearTimeout(t);
    }
  }, [live.status]);

  return (
    <div className="mx-auto grid max-w-4xl items-start gap-8 lg:grid-cols-[minmax(0,23rem)_minmax(0,1fr)]">
      <div className="mx-auto w-full max-w-[23rem]">
        <p className="mb-3 text-center text-sm text-muted">What the client sees on their phone</p>
        <div className="rounded-[2.4rem] bg-ink p-2.5 shadow-[0_40px_80px_-36px_rgba(17,18,20,0.7)]">
          <div className="max-h-[38rem] overflow-y-auto rounded-[2rem] bg-paper">
            <div className="px-5 pb-6 pt-5">
              <p className="flex items-center gap-1.5 text-xs font-medium text-muted">
                <BrandMark size={13} className="text-accent" /> Proof Passport
              </p>
              <p className="display mt-3 text-[1.8rem]">Brightpath Tutors</p>
              <p className="mt-1 text-sm text-muted">Issued by {proof.freelancer_name || "Ade Studio"}</p>

              <div aria-live="polite" className={`mt-5 rounded-2xl px-4 py-4 transition-colors duration-500 ${p.soft} ${changed ? "pop-in" : ""}`}>
                <div className="flex items-center gap-4">
                  <div key={live.status} className="shrink-0">
                    <Stamp status={live.status} release={proof.release_fingerprint} date={date} size={92} />
                  </div>
                  <div className="min-w-0">
                    <p className={`text-xl font-semibold ${p.cls}`}>{checking ? "Checking…" : p.word}</p>
                    <p className="mt-1 text-sm leading-snug text-ink/80">{checking ? "Running every rule against the live release." : live.reason}</p>
                  </div>
                </div>
                {live.status !== "current" && (
                  <button type="button" onClick={onReverify} disabled={checking} className={`btn btn-primary mt-4 w-full rounded-xl ${tg(target, "reverify")}`}>
                    {checking ? <Spinner className="border-white/30 border-t-white" /> : <Icon name="refresh" size={16} />}
                    {checking ? "Re-verifying the live release…" : "Re-verify"}
                  </button>
                )}
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
                <div className="rounded-xl bg-paper-2 px-3 py-2.5">
                  <dt className="text-xs text-muted">Release tested</dt>
                  <dd className="hash mt-0.5">{proof.release_fingerprint}</dd>
                </div>
                <div className="rounded-xl bg-paper-2 px-3 py-2.5">
                  <dt className="text-xs text-muted">Live right now</dt>
                  <dd key={live.currentFingerprint} className={`hash fade-in mt-0.5 ${live.currentFingerprint !== proof.release_fingerprint ? "font-semibold" : ""}`}>
                    {live.currentFingerprint ?? "unknown"}
                  </dd>
                </div>
              </dl>

              <p className="mt-6 font-semibold">What was checked</p>
              <ul className="mt-2 grid gap-1">
                {rules.filter((r) => r.approved).map((r) => {
                  const broke = brokenRuleIds.includes(r.id);
                  return (
                    <li key={r.id} className="flex gap-2.5 py-1.5 text-sm">
                      <Icon name="check" size={16} className="mt-0.5 text-pass-mark" />
                      <span>
                        {r.plain_text}
                        {broke && <span className="mt-0.5 flex items-center gap-1 font-medium text-fail"><Icon name="cross" size={13} /> Failed when checked again</span>}
                      </span>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-5 rounded-xl bg-paper-2 px-3 py-3 text-xs leading-relaxed text-muted">
                Not a security certificate. FORGE only read data, on the rules above, on one release. Writes, payments, uploads and performance weren&rsquo;t tested.
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="hidden lg:block">
        <div className="rounded-[22px] bg-sheet p-6">
          <p className="text-sm text-muted">Behind the Passport</p>
          <p className="mt-2 text-lg leading-relaxed">
            Each time the client opens the link, FORGE fingerprints the live app again and compares it with <span className="hash">{proof.release_fingerprint}</span>.
          </p>
          <ul className="mt-5 grid gap-3 text-sm">
            <li className="flex gap-3"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-pass-mark" /><span><span className="font-semibold">Current</span> when the live app is the release that was tested.</span></li>
            <li className="flex gap-3"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-stale" /><span><span className="font-semibold">Out of date</span> when a new release went live after the proof.</span></li>
            <li className="flex gap-3"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-fail" /><span><span className="font-semibold">Broken</span> when a later check on the live release failed.</span></li>
          </ul>
        </div>
      </div>
    </div>
  );
}
