"use client";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/marks";
import { Face } from "./device";
import { useInView, useReducedMotion } from "./hooks";
import { Label } from "./ui";

type Reason = { key: string; short: string; icon: IconName; line: string; sub: string };

const REASONS: Reason[] = [
  { key: "tests", short: "Real tests", icon: "check", line: "A pass means a real check passed. Not an AI guess.", sub: "AI writes the promises. Real tests decide if they held." },
  { key: "looks", short: "Only looks", icon: "eye", line: "FORGE only looks. It never changes your client's app.", sub: "Nothing is added, changed or deleted." },
  { key: "gaps", short: "Honest gaps", icon: "dash", line: "Anything it couldn't test is listed. Never hidden.", sub: "Your client sees exactly what was checked." },
];

const STAY = 5600; // how long each reason stays, in ms

/** One row of a receipt, rising in after the ones above it. */
function Row({ n, children, className = "" }: { n: number; children: ReactNode; className?: string }) {
  return (
    <li className={`rise-step flex items-center gap-3 border-t border-line-soft py-2.5 text-[0.9rem] first:border-t-0 ${className}`} style={{ "--d": `${120 + n * 110}ms` } as CSSProperties}>
      {children}
    </li>
  );
}

/** Reason one: the evidence behind a pass, with its stamp. */
function TestReceipt() {
  return (
    <>
      <p className="text-[0.78rem] text-muted">Check 3 of 6</p>
      <p className="mt-1 text-[1.05rem] font-semibold leading-snug tracking-[-0.01em]">Tutor notes are visible to tutors only</p>
      <ul className="mt-3">
        <Row n={0}>
          <span className="w-24 shrink-0 text-muted">Signed in as</span>
          <span className="inline-flex items-center gap-2 font-medium">
            <Face name="Parent A" size={20} /> Parent A
          </span>
        </Row>
        <Row n={1}>
          <span className="w-24 shrink-0 text-muted">Asked for</span>
          <span className="font-medium">Tutor notes</span>
        </Row>
        <Row n={2}>
          <span className="w-24 shrink-0 text-muted">Should get</span>
          <span className="font-medium">Nothing</span>
        </Row>
        <Row n={3}>
          <span className="w-24 shrink-0 text-muted">Got back</span>
          <span className="font-medium">Nothing</span>
        </Row>
      </ul>
      <span className="stamp relative mt-3 inline-flex items-center gap-1.5 rounded-[10px] border-2 border-pass px-3 py-1.5 text-[1rem] font-bold uppercase tracking-[0.04em] text-pass sm:absolute sm:bottom-6 sm:right-5 sm:mt-0">
        <Icon name="check" size={17} /> Held
      </span>
    </>
  );
}

/** Reason two: the only thing FORGE can do is read. A scan line passes over the list. */
function ReadOnly() {
  const rows: { a: string; ok: boolean }[] = [
    { a: "Read what each person can see", ok: true },
    { a: "Add anything", ok: false },
    { a: "Change anything", ok: false },
    { a: "Delete anything", ok: false },
  ];
  return (
    <>
      <p className="text-[0.78rem] text-muted">What FORGE can do in your client&apos;s app</p>
      <ul className="mt-2">
        {rows.map((r, n) => (
          <Row key={r.a} n={n} className={r.ok ? "" : "text-muted"}>
            <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${r.ok ? "bg-pass-soft text-pass" : "bg-paper-2 text-muted"}`}>
              <Icon name={r.ok ? "eye" : "lock"} size={14} />
            </span>
            <span className={r.ok ? "font-medium" : "line-through decoration-ink/25"}>{r.a}</span>
            <span className={`ml-auto shrink-0 text-[0.82rem] font-medium ${r.ok ? "text-pass" : ""}`}>{r.ok ? "Yes" : "Never"}</span>
          </Row>
        ))}
      </ul>
      <span aria-hidden className="scan pointer-events-none absolute inset-x-0 top-0 h-16 bg-[linear-gradient(to_bottom,rgba(196,80,42,0),rgba(196,80,42,0.14)_80%,rgba(196,80,42,0.55)_100%)]" />
    </>
  );
}

/** Reason three: a slice of the Passport, with the part it could not test in plain sight. */
function Gaps() {
  const checked = ["Records need a login", "Parents see only their own children", "Tutor notes stay with tutors"];
  return (
    <>
      <p className="text-[0.78rem] text-muted">From the Passport</p>
      <ul className="mt-2">
        {checked.map((c, n) => (
          <Row key={c} n={n}>
            <Icon name="check" size={16} className="shrink-0 text-pass-mark" />
            <span>{c}</span>
          </Row>
        ))}
      </ul>
      <div className="rise-step mt-3 rounded-[14px] bg-stale-soft p-3" style={{ "--d": "520ms" } as CSSProperties}>
        <p className="text-[0.78rem] font-semibold text-stale">Not tested</p>
        <p className="mt-1 flex items-center gap-2.5 text-[0.9rem]">
          <Icon name="dash" size={16} className="shrink-0 text-stale" />
          Messages: no data to compare yet
        </p>
      </div>
    </>
  );
}

const VISUAL: Record<string, () => ReactNode> = { tests: TestReceipt, looks: ReadOnly, gaps: Gaps };

/** Why clients can trust a pass: one reason at a time, each acted out on a small receipt. */
export function Trust() {
  const ref = useRef<HTMLElement>(null);
  const on = useInView(ref);
  const reduced = useReducedMotion();
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  const r = REASONS[i] ?? REASONS[0]!;
  const Visual = VISUAL[r.key] ?? TestReceipt;
  // The timer is the bar filling the current pill: it pauses with the card and moves on when it ends.
  const running = on && !hold && !reduced;

  return (
    <section ref={ref} aria-labelledby="trust-title" className="mx-auto max-w-[1200px] px-5 pt-20 sm:px-8 sm:pt-36">
      <div
        onPointerEnter={(e) => e.pointerType === "mouse" && setHold(true)}
        onPointerLeave={() => setHold(false)}
        data-paused={!on}
        className="grid-fine relative isolate overflow-hidden rounded-[32px] bg-ink px-6 py-10 text-white sm:rounded-[40px] sm:px-12 sm:py-16"
      >
        {/* the forge's glow, low in one corner */}
        <span aria-hidden className="absolute -right-40 -top-40 -z-10 h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(closest-side,rgba(242,106,61,0.32),rgba(242,106,61,0))]" />
        <span aria-hidden className="absolute -bottom-48 -left-32 -z-10 h-[26rem] w-[26rem] rounded-full bg-[radial-gradient(closest-side,rgba(107,36,16,0.55),rgba(107,36,16,0))]" />

        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
          <div>
            <Label light>
              <span id="trust-title">Why clients trust it</span>
            </Label>
            <div className="mt-6 min-h-[11.5rem] sm:min-h-[10.5rem] lg:min-h-[12.5rem]">
              <div key={r.key} aria-live="polite" className="rise-in">
                <p className="headline text-[1.85rem] leading-[1.12] sm:text-[2.5rem]">{r.line}</p>
                <p className="mt-4 text-[1rem] text-white/65">{r.sub}</p>
              </div>
            </div>

            <div className="mt-8 flex items-center gap-4">
              <div role="group" aria-label="Reasons" className="flex items-center gap-2">
                {REASONS.map((x, n) => {
                  const cur = n === i;
                  return (
                    <button
                      key={x.key}
                      type="button"
                      aria-pressed={cur}
                      onClick={() => setI(n)}
                      className={`relative inline-flex h-11 shrink-0 items-center gap-2 overflow-hidden whitespace-nowrap rounded-full text-[0.92rem] font-medium transition-[background-color,color,padding] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        cur ? "bg-white pl-2 pr-4 text-ink" : "w-11 justify-center bg-white/10 text-white hover:bg-white/20"
                      }`}
                    >
                      {cur && !reduced && (
                        <span
                          key={`${x.key}-${i}`}
                          aria-hidden
                          onAnimationEnd={() => setI((v) => (v + 1) % REASONS.length)}
                          className="fill-x absolute inset-y-0 left-0 w-full origin-left bg-accent-soft"
                          style={{ animationDuration: `${STAY}ms`, animationPlayState: running ? "running" : "paused" }}
                        />
                      )}
                      <span className={`relative grid h-7 w-7 shrink-0 place-items-center rounded-full ${cur ? "bg-ink text-white" : ""}`}>
                        <Icon name={x.icon} size={15} />
                      </span>
                      <span className={cur ? "relative" : "sr-only"}>{x.short}</span>
                    </button>
                  );
                })}
              </div>
              <span aria-hidden className="hidden whitespace-nowrap font-mono text-[0.75rem] text-white/45 sm:inline">
                {String(i + 1).padStart(2, "0")} / {String(REASONS.length).padStart(2, "0")}
              </span>
            </div>
          </div>

          {/* the reason, acted out on a receipt */}
          <div aria-hidden className="relative mx-auto w-full max-w-[26rem] lg:mr-0">
            <span className="absolute inset-0 translate-x-3 translate-y-3 rotate-[4deg] rounded-[24px] bg-white/[0.07]" />
            <div key={r.key} className="rise-in relative min-h-[19rem] overflow-hidden rounded-[24px] bg-paper p-5 text-ink sm:-rotate-[1.5deg] sm:p-6">
              <Visual />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
