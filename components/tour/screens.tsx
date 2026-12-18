"use client";
// The FORGE screens inside the guided demo, drawn like the product window on the landing page.
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/marks";
import { BrandMark } from "@/components/Brand";
import { Avatar, Seal } from "@/components/landing/pieces";
import { Face, IPhone, PassView, type PassRow, type PassStatus } from "@/components/landing/device";
import { encodeShared, type SharedRowState } from "@/lib/demo/share";
import { fingerprintOf } from "@/lib/demo/world";
import type { LiveStatus, Proof, Result, Rule, Run, TableInfo, TestAccount } from "@/lib/types";

/** A version ID, said the way a person would: "Version 2". */
function versionOf(fp: string): string {
  for (let n = 1; n <= 24; n++) if (fingerprintOf(n) === fp) return `Version ${n}`;
  return "This version";
}

/** "2 rows" from a check, said about the thing itself: "2 tutor notes", or "Nothing". */
function plainCount(s: string, table: string): string {
  const m = /^(\d+) rows?$/.exec(s.trim());
  if (!m) return s;
  return m[1] === "0" ? "Nothing" : `${m[1]} ${human(table).toLowerCase()}`;
}

/** "tutor_notes" as a person would say it: "Tutor notes". */
const human = (name: string) => {
  const t = name.replace(/_/g, " ");
  return t.charAt(0).toUpperCase() + t.slice(1);
};

/** Marks the element the guide is pointing at. */
export type Target = string | null;
const tg = (target: Target, id: string) => (target === id ? "tour-target" : "");

// The brief, with the client's promises marked. Joined, it's the text FORGE drafts from.
const BRIEF_PARTS = [
  { text: "Brightpath Tutors needs a parent portal. Parents log in to follow their own child's progress. Tutors keep private notes about each child. ", mark: false },
  { text: "Parents must only ever see their own children", mark: true },
  { text: ", and ", mark: false },
  { text: "must never see tutor notes", mark: true },
  { text: ". ", mark: false },
  { text: "Nobody should see anything without logging in.", mark: true },
] as const;
export const BRIEF = BRIEF_PARTS.map((p) => p.text).join("");

function BriefText() {
  return (
    <>
      {BRIEF_PARTS.map((p, i) =>
        p.mark ? (
          <mark key={i} className="rounded-md bg-accent-soft/80 px-1 text-ink [-webkit-box-decoration-break:clone] [box-decoration-break:clone]">
            {p.text}
          </mark>
        ) : (
          <span key={i}>{p.text}</span>
        ),
      )}
    </>
  );
}

function Spinner({ className = "" }: { className?: string }) {
  return <span aria-hidden className={`spin inline-block h-4 w-4 shrink-0 rounded-full border-2 border-line border-t-accent ${className}`} />;
}

/** The landing page's pill button, with an optional arrow bubble. */
function Pill({
  tone,
  nub = null,
  busy = false,
  className = "",
  children,
  ...rest
}: { tone: "ink" | "accent" | "ghost"; nub?: IconName | null; busy?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  const onDark = tone !== "ghost";
  return (
    <button type="button" {...rest} className={`pill-btn pill-${tone} group ${className}`}>
      {busy && <Spinner className={onDark ? "border-white/30 border-t-white" : ""} />}
      {children}
      {nub && !busy && (
        <span className={`nub ${onDark ? "bg-white/20" : "bg-paper-2"}`}>
          <Icon name={nub} size={15} />
        </span>
      )}
    </button>
  );
}

function Heading({ title, sub, aside }: { title: string; sub?: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h2 className="headline text-[2rem] sm:text-[2.6rem]">{title}</h2>
        {sub && <p className="mt-3 max-w-[60ch] text-muted">{sub}</p>}
      </div>
      {aside}
    </div>
  );
}

/** A round outcome mark, the same as on the landing page. */
function Mark({ state, size = 22 }: { state: string; size?: number }) {
  const box = { width: size, height: size };
  if (state === "checking") return <span aria-hidden style={box} className="spin block shrink-0 rounded-full border-2 border-line border-t-accent" />;
  if (state === "pass")
    return <span aria-hidden style={box} className="pop-in grid shrink-0 place-items-center rounded-full bg-pass-mark text-white"><Icon name="check" size={Math.round(size * 0.58)} /></span>;
  if (state === "fail")
    return <span aria-hidden style={box} className="pop-in grid shrink-0 place-items-center rounded-full bg-fail text-white"><Icon name="cross" size={Math.round(size * 0.58)} /></span>;
  if (state === "inconclusive" || state === "error")
    return <span aria-hidden style={box} className="grid shrink-0 place-items-center rounded-full bg-paper-2 text-muted"><Icon name="dash" size={Math.round(size * 0.58)} /></span>;
  return <span aria-hidden style={box} className="block shrink-0 rounded-full border-2 border-dashed border-line" />;
}

const WORD: Record<string, [string, string]> = {
  waiting: ["Waiting", "text-muted"],
  checking: ["Checking", "text-rust"],
  pass: ["Held", "text-pass"],
  fail: ["Broke", "text-fail"],
  inconclusive: ["Not tested", "text-muted"],
  error: ["Couldn't run", "text-muted"],
};

/* ---------- Meet ---------- */

export function IntroView() {
  return (
    <div className="mx-auto grid max-w-3xl gap-7">
      <Heading title="Meet Brightpath" sub="A made-up tutoring centre. Here&rsquo;s what they asked for." />
      <article className="rise-in rounded-[26px] border border-line-soft bg-white p-6 sm:p-9">
        <header className="flex items-center gap-3">
          <Face name="Parent B" size={44} />
          <div>
            <p className="font-semibold">Brightpath Tutors</p>
            <p className="text-sm text-muted">The client&rsquo;s brief</p>
          </div>
        </header>
        <blockquote className="mt-5 text-lg leading-[1.75] sm:text-[1.3rem]">
          <BriefText />
        </blockquote>
        <p className="mt-5 flex items-center gap-2 text-sm text-muted">
          <span aria-hidden className="h-3 w-5 rounded bg-accent-soft" /> The promises FORGE will check
        </p>
      </article>
      <p className="rise-in text-muted [animation-delay:120ms]">Built in Lovable. Live at <span className="font-medium text-ink">brightpath-tutors.lovable.app</span></p>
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
      <Heading
        title="Add the app"
        sub="Who it&rsquo;s for, where it lives, and what they asked for."
        aside={
          <Pill tone="ghost" onClick={onFill} disabled={filling || !!values.brief} className={tg(target, "fill")}>
            <Icon name="spark" size={16} className="text-accent" /> {values.brief ? "Filled in" : "Fill in Brightpath"}
          </Pill>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Client" value={values.client} />
        <Field label="Your name or studio" value={values.freelancer} />
      </div>
      <Field label="Live app address" value={values.url} />
      <Field label="The client's brief" value={values.brief} area />
      <div className="flex flex-wrap items-center gap-4">
        <Pill tone="ink" type="submit" nub="arrow" busy={busy} disabled={!ready || busy} className={tg(target, "submit")}>
          {busy ? "Adding the app…" : "Add the app"}
        </Pill>
        <p className="text-sm text-muted">FORGE only looks. Add only apps you built.</p>
      </div>
    </form>
  );
}

function Field({ label, value, area = false }: { label: string; value: string; area?: boolean }) {
  return (
    <div>
      <p className="mb-2 text-sm font-medium">{label}</p>
      <p aria-live="off" className={`rounded-2xl bg-paper px-4 py-3.5 text-[1.02rem] ${area ? "min-h-40 leading-relaxed" : "min-h-[3.25rem] truncate"} ${value ? "" : "text-muted"}`}>
        {value || (area ? "Paste what the client asked for" : "")}
      </p>
    </div>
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
  const secrets = result?.secrets.length ?? 0;
  const found: { text: ReactNode; bad?: boolean }[] = result
    ? [
        { text: <>The app is live at <span className="font-medium">{url.replace("https://", "")}</span></> },
        { text: <>This is <span className="font-medium">{versionOf(result.fingerprint)}</span> of the app</> },
        { text: <>It keeps <span className="font-medium">{result.tables.map((t) => human(t.name).toLowerCase()).join(", ")}</span></> },
        secrets ? { text: <>{secrets} secret {secrets === 1 ? "key was" : "keys were"} left in the code</>, bad: true } : { text: "No secret keys were left in the code" },
      ]
    : [];
  return (
    <div className="mx-auto grid max-w-3xl gap-8">
      <Heading title="Opening the app" sub="FORGE looks at the live app, just like any visitor." />
      {!result ? (
        <p className="flex items-center gap-3 rounded-[22px] bg-paper px-5 py-5 text-lg">
          <Spinner /> Opening {url.replace("https://", "")}…
        </p>
      ) : (
        <ul className="grid gap-2">
          {found.map((f, i) => (
            <li key={i} className={`rise-in flex items-center gap-4 rounded-[20px] px-5 py-4 text-lg ${f.bad ? "bg-fail-soft" : "bg-paper"}`} style={{ animationDelay: `${i * 200}ms` }}>
              <Mark state={f.bad ? "fail" : "pass"} size={24} />
              <span className="min-w-0">{f.text}</span>
            </li>
          ))}
        </ul>
      )}
      {result && (
        <div className="rise-in [animation-delay:800ms]">
          <Pill tone="ink" nub="arrow" onClick={onNext} className={tg(target, "to-rules")}>
            See the promises
          </Pill>
        </div>
      )}
    </div>
  );
}

/* ---------- Rulebook ---------- */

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
      <Heading title="Promises" sub="From the brief. Nothing is tested until you approve it." />
      <div className="rounded-[24px] bg-paper p-5 sm:p-6">
        <p className="text-sm font-medium text-muted">From the brief</p>
        <p className="mt-2 leading-[1.75]">
          <BriefText />
        </p>
        {!rules.length && (
          <Pill tone="accent" onClick={onDraft} disabled={drafting} busy={drafting} className={`mt-5 ${tg(target, "draft")}`}>
            {!drafting && <Icon name="spark" size={16} />}
            {drafting ? "Reading the brief…" : "Draft with AI"}
          </Pill>
        )}
      </div>

      {drafting && (
        <ul aria-label="Drafting" className="grid gap-2">
          {[0, 1, 2].map((i) => (
            <li key={i} className="h-[4.75rem] rounded-[20px] bg-paper" style={{ animation: `fade-in 600ms ${i * 200}ms both` }} />
          ))}
        </ul>
      )}

      {rules.length > 0 && (
        <>
          <ul className="grid gap-2">
            {rules.map((r, i) => (
              <li key={r.id} className="rise-in" style={{ animationDelay: `${i * 140}ms` }}>
                <label
                  className={`flex cursor-pointer items-start gap-4 rounded-[20px] border bg-white p-4 transition-[border-color] duration-200 sm:p-5 ${
                    r.approved ? "border-ink/70" : "border-line-soft hover:border-line"
                  }`}
                >
                  <input type="checkbox" className="peer sr-only" checked={r.approved} onChange={() => onToggle(r)} />
                  <span
                    aria-hidden
                    className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full transition-colors duration-200 peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-focus ${
                      r.approved ? "bg-ink text-white" : "border-2 border-dashed border-line text-transparent"
                    }`}
                  >
                    <Icon name="check" size={14} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[1.05rem] font-medium">{r.plain_text}</span>
                    {r.assumption && <span className="mt-2.5 block rounded-xl bg-note-soft px-3 py-2 text-sm text-note">{r.assumption}</span>}
                  </span>
                </label>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-4">
            {approved < rules.length ? (
              <Pill tone="ink" onClick={onApproveAll} disabled={approving} busy={approving} className={tg(target, "approve")}>
                {!approving && <Icon name="check" size={16} />}
                {approving ? "Approving…" : rules.length - approved === 6 ? "Approve all six" : `Approve all ${rules.length - approved}`}
              </Pill>
            ) : (
              <Pill tone="accent" nub="arrow" onClick={onRun} disabled={running} busy={running} className={tg(target, "run")}>
                {running ? "Opening the app…" : `Run ${approved} checks`}
              </Pill>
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
  accounts,
  onOpen,
  footer,
  target,
}: {
  run: Run;
  rules: Rule[];
  results: Result[];
  accounts: TestAccount[];
  onOpen: (r: Result) => void;
  footer?: ReactNode;
  target: Target;
}) {
  const approved = rules.filter((r) => r.approved);
  const byRule = new Map(results.map((r) => [r.rule_id, r]));
  const firstOpen = approved.findIndex((r) => !byRule.has(r.id));
  const fails = results.filter((r) => r.outcome === "fail").length;
  const held = results.filter((r) => r.outcome === "pass").length;
  const running = run.status === "running";
  const n = approved.length;
  const headline = running
    ? results.length === 0 ? `Signing in ${accounts.length} pretend users` : `Checking ${Math.min(results.length + 1, n)} of ${n}`
    : fails ? (fails === 1 ? "1 promise broke" : `${fails} promises broke`)
    : held === n ? `All ${n} promises held`
    : `${held} of ${n} promises held`;
  const signedIn = results.length > 0 || !running;
  const couldNot = new Set(results.filter((r) => r.outcome === "error").map((r) => r.evidence.actor));

  return (
    <div className="mx-auto grid max-w-5xl gap-5">
      <div className="grid overflow-hidden rounded-[24px] border border-line-soft lg:grid-cols-[minmax(0,1fr)_16.5rem]">
        <div className="p-5 sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm text-muted">
            <p>Brightpath&rsquo;s promises</p>
            <p className="font-medium text-ink">{versionOf(run.release_fingerprint)}</p>
          </div>
          <p aria-live="polite" className="headline mt-2 text-[2.1rem] sm:text-[3rem]">
            <span key={headline} className="fade-in inline-block">{headline}</span>
          </p>
          <div className="mt-5 h-2 overflow-hidden rounded-full bg-paper-2">
            <div
              className={`h-full rounded-full transition-[width,background-color] duration-500 ${fails ? "bg-fail" : !running && held === n ? "bg-pass-mark" : "bg-accent"}`}
              style={{ width: `${n ? (results.length / n) * 100 : 0}%` }}
            />
          </div>
          <ol className="mt-5 grid gap-1.5">
            {approved.map((rule, i) => {
              const res = byRule.get(rule.id);
              const state = res ? res.outcome : running && i === firstOpen && results.length > 0 ? "checking" : "waiting";
              const [word, wordClass] = WORD[state] ?? ["Waiting", "text-muted"];
              const clickable = res?.outcome === "fail";
              const tone = state === "fail" ? "bg-fail-soft" : state === "checking" ? "bg-paper" : "";
              const row = (
                <>
                  <Mark state={state} />
                  <span className="min-w-0 text-[1rem] leading-snug sm:text-[1.15rem]">{rule.plain_text}</span>
                  <span className="flex items-center gap-3 text-sm">
                    <span className={`text-right font-semibold ${wordClass}`}>{word}</span>
                    {clickable && <Icon name="chevron" size={16} className="text-fail" />}
                  </span>
                </>
              );
              const rowClass = `grid w-full grid-cols-[1.5rem_1fr_auto] items-center gap-3 rounded-2xl px-3 py-3.5 text-left transition-[background-color,opacity] duration-500 sm:gap-4 sm:px-4 ${tone} ${
                state === "waiting" ? "opacity-50" : ""
              }`;
              return (
                <li key={rule.id}>
                  {clickable ? (
                    <button type="button" onClick={() => res && onOpen(res)} aria-label={`See why it broke: ${rule.plain_text}`} className={`${rowClass} hover:bg-[#f8d9d3] ${tg(target, "failed-row")}`}>
                      {row}
                    </button>
                  ) : (
                    <div className={rowClass}>{row}</div>
                  )}
                </li>
              );
            })}
          </ol>
        </div>

        <aside className="border-t border-line-soft bg-paper/70 p-5 lg:border-l lg:border-t-0">
          <p className="text-sm font-medium">Signed in as</p>
          <ul className="mt-3 grid gap-2">
            {accounts.map((a) => (
              <li key={a.id} className="flex items-center gap-3 rounded-[14px] bg-white px-3 py-2.5">
                <Face name={a.label} size={32} />
                <span className="min-w-0 flex-1 text-sm leading-tight">
                  {a.label}
                  <span className="block text-xs capitalize text-muted">{a.role}</span>
                </span>
                {!signedIn ? <Spinner className="h-3.5 w-3.5" /> : couldNot.has(a.label) ? <Mark state="error" size={18} /> : <Mark state="pass" size={18} />}
              </li>
            ))}
          </ul>
          <p className="mt-2.5 text-xs leading-relaxed text-muted">Pretend people. FORGE only looks.</p>
          {!running && fails > 0 && (
            <div className="pop-in mt-5 rounded-2xl bg-fail-soft p-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-fail"><Mark state="fail" size={18} /> {fails === 1 ? "A promise broke" : `${fails} promises broke`}</p>
              <p className="mt-1.5 text-sm leading-relaxed">Open it to see what happened and how to fix it.</p>
            </div>
          )}
          {!running && !fails && held === n && (
            <div className="pop-in mt-5 rounded-2xl bg-pass-soft p-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-pass"><Mark state="pass" size={18} /> Every promise held</p>
              <p className="mt-1.5 text-sm leading-relaxed">You can send the Passport.</p>
            </div>
          )}
        </aside>
      </div>
      {footer}
    </div>
  );
}

/* ---------- A rule that broke ---------- */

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
      <button type="button" onClick={onBack} className="inline-flex min-h-11 w-fit items-center gap-1.5 rounded-full pr-3 text-sm font-medium text-muted hover:text-ink">
        <Icon name="chevron" size={16} className="rotate-180" /> All results
      </button>
      <div>
        <p className="flex items-center gap-2 text-sm font-semibold text-fail">
          <Mark state="fail" size={20} /> Broke
        </p>
        <h2 className="headline mt-4 text-[2rem] sm:text-[2.6rem]">{rule.plain_text}</h2>
        <p className="mt-3 text-muted">Signed in as {ev.actor}, FORGE asked for something this person shouldn&rsquo;t see.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-[20px] bg-paper px-5 py-4">
          <p className="text-sm text-muted">Should see</p>
          <p className="mt-1 text-xl font-semibold">{plainCount(ev.expected, rule.table_name)}</p>
        </div>
        <div className="rounded-[20px] bg-fail-soft px-5 py-4">
          <p className="text-sm text-ink/75">Could see</p>
          <p className="mt-1 text-xl font-semibold text-fail">{plainCount(ev.observed, rule.table_name)}</p>
        </div>
      </div>

      <section aria-label="What this means" className="rounded-[22px] border border-line-soft p-5 sm:p-6">
        <p className="flex items-center gap-2 text-sm text-muted">
          <Icon name="spark" size={15} className="text-accent" /> What this means
        </p>
        {explained ? (
          <p className="fade-in mt-2.5 text-lg leading-relaxed">{result.impact}</p>
        ) : (
          <div className="mt-3 grid gap-2" aria-label="FORGE AI is reading the evidence">
            <span className="h-4 w-full rounded bg-paper-2" />
            <span className="h-4 w-4/5 rounded bg-paper-2" />
            <span className="mt-1 flex items-center gap-2 text-sm text-muted"><Spinner /> Reading the evidence…</span>
          </div>
        )}
      </section>

      {explained && (
        <section aria-label="The fix, for Lovable" className="pop-in rounded-[24px] bg-ink p-5 text-paper sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-paper/75">The fix, for Lovable</p>
            <button type="button" onClick={onCopy} className={`pill-btn pill-glass min-h-10 px-4 ${tg(target, "copy")}`}>
              <Icon name={copied ? "check" : "copy"} size={15} /> {copied ? "Copied" : "Copy the fix"}
            </button>
          </div>
          <p className="mt-4 text-lg leading-relaxed text-white">{result.fix_prompt}</p>
        </section>
      )}

      <details className="group rounded-[22px] bg-paper p-5 sm:p-6">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-medium">
          <Icon name="chevron" size={16} className="transition-transform duration-200 group-open:rotate-90" /> Show the evidence <span className="font-normal text-muted">(private details hidden)</span>
        </summary>
        <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[9rem_1fr]">
          <dt className="text-muted">Signed in as</dt><dd>{ev.actor}</dd>
          <dt className="text-muted">Asked for</dt><dd className="hash">{ev.request}</dd>
          <dt className="text-muted">First thing back</dt>
          <dd className="hash">{ev.sample ? Object.entries(ev.sample).map(([k, v]) => <span key={k} className="block"><span className="text-muted">{k}</span> {v}</span>) : "None"}</dd>
          <dt className="text-muted">Version</dt><dd>{versionOf(ev.release)}</dd>
        </dl>
      </details>
      {footer}
    </div>
  );
}

/* ---------- The Passport, on the client's phone ---------- */

const PANEL: Record<LiveStatus["status"], { word: string; soft: string; word_c: string }> = {
  current: { word: "Current", soft: "bg-pass-soft", word_c: "text-pass" },
  out_of_date: { word: "Out of date", soft: "bg-stale-soft", word_c: "text-ink" },
  broken: { word: "Broken", soft: "bg-fail-soft", word_c: "text-fail" },
  unreachable: { word: "Can't check now", soft: "bg-paper-2", word_c: "text-ink" },
};

const STATES: { id: LiveStatus["status"]; dot: string; text: string }[] = [
  { id: "current", dot: "bg-pass-mark", text: "the app is the version that was tested." },
  { id: "out_of_date", dot: "bg-stale", text: "the app changed after the proof." },
  { id: "broken", dot: "bg-fail", text: "a promise broke on the live app." },
];

export function PassportScreen({
  proof,
  live,
  rules,
  outcomes,
  brokenRuleIds,
  checking,
  onReverify,
  target,
}: {
  proof: Proof;
  live: LiveStatus;
  rules: Rule[];
  /** Each rule's outcome on the run the proof was issued from. */
  outcomes: Map<string, Result["outcome"]>;
  brokenRuleIds: string[];
  checking: boolean;
  onReverify: () => void;
  target: Target;
}) {
  const date = new Date(proof.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const status: PassStatus = checking ? "checking" : live.status;
  const rows: PassRow[] = rules
    .filter((r) => r.approved)
    .map((r) => ({
      text: r.plain_text,
      state: brokenRuleIds.includes(r.id) ? "broke" : outcomes.get(r.id) === "pass" ? "held" : "untested",
    }));
  const reverify =
    live.status !== "current" || checking ? (
      <Pill tone="ink" onClick={onReverify} disabled={checking} busy={checking} className={`mt-3 min-h-11 w-full ${tg(target, "reverify")}`}>
        {!checking && <Icon name="refresh" size={16} />}
        {checking ? "Re-verifying…" : "Re-verify"}
      </Pill>
    ) : null;

  return (
    <div className="mx-auto grid max-w-5xl grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
      {/* the client's phone */}
      <div className="relative grid place-items-center pb-4 pt-10">
        <div aria-hidden className="absolute left-1/2 top-[46%] -z-0 h-[26rem] w-[min(26rem,100%)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(245,213,203,0.7),rgba(245,213,203,0))]" />
        <div className="relative">
          <IPhone width={322} finish="silver" scroll label="What the client sees on their phone: the Proof Passport">
            <PassView
              client="Brightpath Tutors"
              builder={proof.freelancer_name || "Ade Studio"}
              date={date}
              status={status}
              rows={rows}
              stampKey={proof.slug}
              fields={[
                { label: "Tested", value: date },
                { label: "Version", value: versionOf(proof.release_fingerprint).replace("Version ", "") },
              ]}
              action={reverify}
            />
          </IPhone>
          <div aria-hidden className="pointer-events-none absolute -right-10 -top-9 hidden sm:block">
            <Seal size={112} date={date} muted={live.status !== "current" || checking} />
          </div>
        </div>
        <p className="mt-5 text-sm text-muted">What Brightpath sees on their phone</p>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4">
        <ShareCard proof={proof} status={checking ? null : live.status} rows={rows} />

        <div className="rounded-[24px] border border-line-soft p-6 sm:p-7">
          <p className="text-sm font-medium">It checks itself</p>
          <p className="mt-2 leading-relaxed text-ink/80">Each time Brightpath opens the link, FORGE checks that the app hasn&rsquo;t changed.</p>
          <ul className="mt-5 grid gap-2">
            {STATES.map((x) => {
              const on = !checking && live.status === x.id;
              return (
                <li key={x.id} className={`flex items-start gap-3 rounded-2xl px-4 py-3 text-sm transition-colors duration-500 ${on ? PANEL[x.id].soft : "bg-paper text-muted"}`}>
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${x.dot}`} />
                  <span className="flex-1">
                    <span className={`font-semibold ${on ? PANEL[x.id].word_c : "text-ink"}`}>{PANEL[x.id].word}</span> when {x.text}
                  </span>
                  {on && <span className="fade-in shrink-0 text-xs font-semibold text-ink">Now</span>}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}

/**
 * The link the freelancer sends: a rich preview, the address, and copy and open buttons.
 * The demo runs in this browser, so the link carries the Passport itself (lib/demo/share): it
 * opens on any phone and shows the status as it was when the link was made.
 */
function ShareCard({ proof, status, rows }: { proof: Proof; status: LiveStatus["status"] | null; rows: PassRow[] }) {
  const [origin, setOrigin] = useState("");
  const [copied, setCopied] = useState(false);
  // The time the shown link speaks for: reset whenever the status it carries changes.
  const [shownAt, setShownAt] = useState(() => Date.now());
  useEffect(() => setOrigin(window.location.origin), []);
  useEffect(() => setShownAt(Date.now()), [status]);
  const build = (at: number): string | null => {
    if (!status || status === "unreachable") return null;
    const code = encodeShared({
      fingerprint: proof.release_fingerprint,
      status,
      rows: rows.filter((r): r is { text: string; state: SharedRowState } => r.state === "held" || r.state === "broke" || r.state === "untested"),
      testedAt: proof.created_at,
      sentAt: at,
    });
    return code ? `${origin}/demo/p/${code}` : null;
  };
  const link = build(shownAt);
  const shown = (link ?? `${origin}/demo/p/…`).replace(/^https?:\/\//, "");
  const word = status ? PANEL[status].word : "Checking";
  const copy = async () => {
    const fresh = build(Date.now());
    if (!fresh) return;
    await navigator.clipboard?.writeText(fresh).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  const open = () => {
    const fresh = build(Date.now());
    if (fresh) window.open(fresh, "_blank", "noopener");
  };
  return (
    <section aria-label="Send the Passport" className="rounded-[24px] border border-line-soft p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="headline text-[1.6rem]">Send it to Brightpath</h3>
          <p className="mt-1 text-sm text-muted">One link. It opens on any phone, with no account.</p>
        </div>
        <Avatar name="Brightpath Tutors" tone="accent" />
      </div>

      {/* how the link lands in a chat */}
      <div className="mt-5 flex justify-end">
        <div className="w-full max-w-[21rem] overflow-hidden rounded-[22px] rounded-br-md bg-paper">
          <div className="relative isolate flex h-[5.5rem] items-center justify-between overflow-hidden px-4 text-white" style={{ background: status === "current" ? "linear-gradient(155deg,#c4502a,#973a19)" : "linear-gradient(155deg,#393a3f,#1d1e21)" }}>
            <div aria-hidden className="stripes absolute inset-0 -z-10 opacity-30" />
            <div>
              <p className="text-xs text-white/75">Proof Passport</p>
              <p className="headline text-[1.25rem]">Brightpath Tutors</p>
            </div>
            <Seal size={56} muted={status !== "current"} />
          </div>
          <div className="px-4 py-3">
            <p className="text-sm font-medium">Built by {proof.freelancer_name || "Ade Studio"}. Status: {word}.</p>
            <p className="mt-0.5 truncate text-xs text-muted">{shown}</p>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-full border border-line-soft bg-white p-1.5 pl-4">
        <Icon name="link" size={16} className="shrink-0 text-accent" />
        <span className="min-w-0 flex-1 truncate text-[0.9rem]">{shown}</span>
        <button type="button" onClick={open} disabled={!link} aria-label="Open the Passport link in a new tab" className="pill-btn min-h-10 shrink-0 border border-line-soft bg-white px-3 text-ink hover:bg-paper disabled:opacity-50">
          <Icon name="external" size={15} /> <span className="hidden sm:inline">Open</span>
        </button>
        <button type="button" onClick={() => void copy()} disabled={!link} className="pill-btn pill-ink min-h-10 shrink-0 px-4 disabled:opacity-50">
          <Icon name={copied ? "check" : "copy"} size={15} /> {copied ? "Copied" : "Copy link"}
        </button>
      </div>
      <p className="mt-2.5 text-xs leading-relaxed text-muted">
        {link
          ? "Opens on any phone. It shows the status from the moment you copy or open it."
          : "The link is ready once the check finishes."}
      </p>
    </section>
  );
}
