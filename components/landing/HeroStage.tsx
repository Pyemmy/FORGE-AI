"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/marks";
import { Stamp } from "@/components/Stamp";
import { BrandMark } from "@/components/Brand";
import { FAILING, FIX_PROMPT, RELEASES, SAMPLE_RULES } from "./content";
import { sleep, useReducedMotion, useSeen } from "./hooks";

type Row = "wait" | "check" | "held" | "fail";
type Phase = "ready" | "signin" | "running" | "failed" | "fixing" | "rerun" | "done";

const FINAL: Row[] = SAMPLE_RULES.map(() => "held");
const MS = [212, 188, 241, 176, 233, 194];

/**
 * The hero's one orchestrated moment: a sample run plays once when it comes into view.
 * A rule fails, FORGE shows the evidence and the fix, the rule holds on the re-run,
 * and the Passport is stamped. Reduced motion shows the finished state.
 */
export function HeroStage() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useSeen(ref, 0.3);
  const reduced = useReducedMotion();
  const [rows, setRows] = useState<Row[]>(SAMPLE_RULES.map(() => "wait"));
  const [phase, setPhase] = useState<Phase>("ready");
  const [show, setShow] = useState({ evidence: false, fix: false, passport: false });
  const run = useRef(0);

  const play = useCallback(async () => {
    const me = ++run.current;
    const alive = () => run.current === me;
    setRows(SAMPLE_RULES.map(() => "wait"));
    setShow({ evidence: false, fix: false, passport: false });
    setPhase("signin");
    await sleep(900);
    if (!alive()) return;
    setPhase("running");
    for (let i = 0; i < SAMPLE_RULES.length; i++) {
      setRows((r) => r.map((x, j) => (j === i ? "check" : x)));
      await sleep(420);
      if (!alive()) return;
      setRows((r) => r.map((x, j) => (j === i ? (i === FAILING ? "fail" : "held") : x)));
      await sleep(i === FAILING ? 520 : 200);
      if (!alive()) return;
      if (i === FAILING) setShow((s) => ({ ...s, evidence: true }));
    }
    setPhase("failed");
    await sleep(900);
    if (!alive()) return;
    setShow((s) => ({ ...s, fix: true }));
    await sleep(2200);
    if (!alive()) return;
    setPhase("fixing");
    await sleep(700);
    if (!alive()) return;
    setPhase("rerun");
    setRows((r) => r.map((x, j) => (j === FAILING ? "check" : x)));
    setShow((s) => ({ ...s, evidence: false }));
    await sleep(700);
    if (!alive()) return;
    setRows(FINAL);
    setPhase("done");
    await sleep(500);
    if (!alive()) return;
    setShow({ evidence: false, fix: false, passport: true });
  }, []);

  useEffect(() => {
    if (!seen) return;
    if (reduced) {
      run.current++;
      setRows(FINAL);
      setPhase("done");
      setShow({ evidence: false, fix: false, passport: true });
      return;
    }
    void play();
    return () => {
      run.current++;
    };
  }, [seen, reduced, play]);

  const held = rows.filter((r) => r === "held").length;
  const failed = rows.filter((r) => r === "fail").length;
  const headline =
    phase === "ready" ? "Ready to check 6 rules"
    : phase === "signin" ? "Signing in 3 test accounts"
    : phase === "running" ? `Checking rule ${Math.min(rows.findIndex((r) => r === "check" || r === "wait") + 1 || 6, 6)} of 6`
    : phase === "failed" || phase === "fixing" ? `${failed} of 6 rules failed`
    : phase === "rerun" ? "Checking the fix"
    : "6 of 6 rules held";

  return (
    <div ref={ref} className="relative mx-auto max-w-[1180px]">
      <figure className="window relative overflow-hidden lg:mr-[15rem]" aria-label="A sample FORGE run on Brightpath Tutors, a made-up client app">
        {/* App chrome */}
        <div className="flex h-12 items-center gap-3 border-b border-line-soft px-4 sm:px-5">
          <BrandMark size={18} className="text-accent" />
          <p className="truncate text-sm text-muted">
            <span className="text-ink">Brightpath Tutors</span>
            <span aria-hidden className="mx-2 text-stone">/</span>
            Run
          </p>
          <p className="ml-auto hidden items-center gap-2 text-xs text-muted sm:flex">
            Release <span className="hash rounded-md bg-paper-2 px-2 py-1 text-ink">{RELEASES[0]}</span>
          </p>
        </div>

        {/* The run board */}
        <div className="dots-dark bg-ink px-4 pb-5 pt-6 text-board-text sm:px-8 sm:pb-8 sm:pt-8 lg:pr-24">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <p aria-live="polite" className="display wide text-[1.75rem] leading-none sm:text-[2.6rem]">
              <span key={headline} className="fade-in inline-block">{headline}</span>
            </p>
            <p className="text-sm text-board-muted">
              {phase === "done" ? "Every result is a real request to the live app" : held ? `${held} held so far` : "Live app, real accounts"}
            </p>
          </div>
          <ol className="mt-6 grid">
            {SAMPLE_RULES.map((r, i) => (
              <li
                key={r.text}
                className={`relative grid grid-cols-[1.75rem_1fr_auto] items-center gap-3 border-t border-board-line py-3 sm:gap-4 sm:py-3.5 ${
                  rows[i] === "wait" ? "opacity-55" : ""
                } transition-opacity duration-300`}
              >
                <RowMark state={rows[i] ?? "wait"} />
                <span className="min-w-0 text-[0.95rem] leading-snug sm:truncate sm:text-lg">{r.text}</span>
                <span className="flex items-center gap-3 text-sm">
                  <span className="hash hidden text-xs text-board-wait sm:inline">
                    {rows[i] === "held" || rows[i] === "fail" ? `${MS[i]} ms` : ""}
                  </span>
                  <RowWord state={rows[i] ?? "wait"} />
                </span>
              </li>
            ))}
          </ol>
        </div>
      </figure>

      {/* Test accounts: what FORGE signs in as, before anything else happens */}
      {!show.evidence && !show.fix && !show.passport && (
        <aside aria-label="Test accounts" className="float-card fade-in mt-4 hidden p-4 lg:absolute lg:right-0 lg:top-20 lg:mt-0 lg:block lg:w-[17rem]">
          <p className="text-sm font-semibold">Test accounts</p>
          <ul className="mt-3 grid gap-2">
            {[["Parent A", "parent"], ["Parent B", "parent"], ["Tutor", "tutor"]].map(([n, r]) => (
              <li key={n} className="flex items-center gap-3 rounded-lg bg-paper px-3 py-2 text-sm">
                <Icon name="user" size={16} className="text-muted" />
                <span className="flex-1">{n} <span className="text-muted">({r})</span></span>
                {phase === "ready" || phase === "signin" ? (
                  <span aria-label="Signing in" className="spin block h-3.5 w-3.5 rounded-full border-2 border-line border-t-accent" />
                ) : (
                  <Icon name="check" size={15} className="pop-in text-pass-mark" label="Signed in" />
                )}
              </li>
            ))}
          </ul>
        </aside>
      )}

      {/* Evidence: pinned beside the failing row on wide screens */}
      {show.evidence && (
        <aside
          aria-label="Evidence for the failed rule"
          className="float-card slide-in-right relative mt-4 p-4 lg:absolute lg:right-0 lg:top-20 lg:mt-0 lg:w-[19rem]"
        >
          <p className="flex items-center gap-2 text-sm font-semibold text-fail">
            <Icon name="cross" size={16} /> Failed with evidence
          </p>
          <p className="mt-2 text-sm text-ink">Signed in as a parent, FORGE read 2 tutor notes, one about another family&rsquo;s child.</p>
          <p className="hash mt-3 rounded-md bg-paper-2 px-3 py-2 text-[0.72rem] leading-relaxed text-ink">
            select * from tutor_notes
            <br />
            <span className="text-muted">note:</span> To&bull;&bull;&bull;
          </p>
        </aside>
      )}

      {/* The fix prompt Claude writes */}
      {show.fix && (
        <aside
          aria-label="Fix prompt"
          className={`float-card pop-in relative mt-4 p-4 lg:absolute lg:right-0 lg:top-[17.5rem] lg:mt-0 lg:w-[19rem] ${phase === "fixing" ? "ring-2 ring-accent" : ""}`}
        >
          <p className="text-sm font-semibold">Fix prompt for Lovable</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">{FIX_PROMPT}</p>
          <p className="mt-3 flex items-center gap-2 text-xs font-medium text-ink">
            <Icon name="copy" size={14} /> {phase === "fixing" ? "Copied. Applying the fix" : "Written by Claude from the evidence"}
          </p>
        </aside>
      )}

      {/* The Passport, stamped */}
      {show.passport && (
        <aside
          aria-label="Proof Passport, current"
          className="pop-in relative mx-auto mt-6 w-[15.5rem] lg:absolute lg:right-4 lg:top-8 lg:mt-0"
        >
          <div className="rounded-[2rem] bg-ink p-2 shadow-[0_30px_60px_-24px_rgba(17,18,20,0.6)]">
            <div className="rounded-[1.6rem] bg-paper px-4 pb-5 pt-4">
              <p className="flex items-center gap-1.5 text-[0.7rem] font-medium text-muted">
                <BrandMark size={12} className="text-accent" /> Proof Passport
              </p>
              <p className="display mt-2 text-[1.35rem]">Brightpath Tutors</p>
              <div className="mt-3 flex justify-center">
                <Stamp status="current" release={RELEASES[0]} date="16 Dec 2026" size={118} />
              </div>
              <p className="mt-3 text-center text-sm font-semibold text-pass">Current</p>
              <p className="text-center text-xs text-muted">6 rules held on this release</p>
            </div>
          </div>
        </aside>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
        <span>Sample run on Brightpath Tutors, a made-up client app.</span>
        {phase === "done" && !reduced && (
          <button type="button" onClick={() => void play()} className="fade-in inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 font-medium text-ink hover:bg-paper-2">
            <Icon name="refresh" size={14} /> Play it again
          </button>
        )}
      </div>
    </div>
  );
}

function RowMark({ state }: { state: Row }) {
  if (state === "check")
    return <span aria-hidden className="spin block h-4 w-4 rounded-full border-2 border-board-line border-t-board-accent" />;
  if (state === "held") return <Icon name="check" size={20} className="pop-in text-board-pass" />;
  if (state === "fail") return <Icon name="cross" size={20} className="pop-in text-board-fail" />;
  return <span aria-hidden className="block h-1.5 w-1.5 translate-x-1.5 rounded-full bg-board-wait" />;
}

function RowWord({ state }: { state: Row }) {
  const map = { wait: ["Waiting", "text-board-wait"], check: ["Checking", "text-board-accent"], held: ["Held", "text-board-pass"], fail: ["Failed", "text-board-fail"] } as const;
  const [w, c] = map[state];
  return <span className={`w-[4.5rem] text-right font-medium ${c}`}>{w}</span>;
}
