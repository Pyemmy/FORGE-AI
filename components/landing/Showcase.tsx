"use client";
import { useEffect, useRef, useState } from "react";
import { Icon, type IconName } from "@/components/marks";
import { useInView, useReducedMotion } from "./hooks";
import { Label } from "./ui";

const REASONS: { key: string; short: string; icon: IconName; line: string; sub: string }[] = [
  { key: "tests", short: "Real tests", icon: "check", line: "A pass means a real check passed. Not an AI guess.", sub: "AI writes the promises. Real tests decide if they held." },
  { key: "looks", short: "Only looks", icon: "eye", line: "FORGE only looks. It never changes your client's app.", sub: "Nothing is added, changed or deleted." },
  { key: "gaps", short: "Honest gaps", icon: "dash", line: "Anything it couldn't test is listed. Never hidden.", sub: "Your client sees exactly what was checked." },
];

/** Why clients can trust a pass, one reason at a time, in a dark card. */
export function Trust() {
  const ref = useRef<HTMLElement>(null);
  const on = useInView(ref);
  const reduced = useReducedMotion();
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);

  useEffect(() => {
    if (!on || hold || reduced) return;
    const t = setTimeout(() => setI((x) => (x + 1) % REASONS.length), 5200);
    return () => clearTimeout(t);
  }, [on, hold, reduced, i]);

  const r = REASONS[i] ?? REASONS[0]!;
  return (
    <section ref={ref} aria-labelledby="trust-title" className="mx-auto max-w-[1200px] px-5 pt-28 sm:px-8 sm:pt-40">
      <div
        onPointerEnter={(e) => e.pointerType === "mouse" && setHold(true)}
        onPointerLeave={() => setHold(false)}
        className="grid-fine relative overflow-hidden rounded-[32px] bg-ink px-6 py-16 text-center text-white sm:rounded-[40px] sm:px-12 sm:py-24"
      >
        <Label light className="justify-center">
          <span id="trust-title">Why clients trust it</span>
        </Label>

        <div className="relative mx-auto mt-8 min-h-[9.5rem] max-w-[44rem] sm:min-h-[10rem]">
          <span aria-hidden className="absolute -left-1 -top-6 text-[4rem] leading-none text-white/15 sm:-left-8">“</span>
          <div key={r.key} aria-live="polite" className="rise-in">
            <p className="headline text-[1.75rem] leading-[1.15] sm:text-[2.4rem]">{r.line}</p>
            <p className="mt-4 text-[0.98rem] text-white/60">{r.sub}</p>
          </div>
        </div>

        <div role="group" aria-label="Reasons" className="mt-10 flex items-center justify-center gap-2">
          {REASONS.map((x, n) => {
            const cur = n === i;
            return (
              <button
                key={x.key}
                type="button"
                aria-pressed={cur}
                onClick={() => setI(n)}
                className={`inline-flex h-11 items-center gap-2 overflow-hidden rounded-full text-[0.9rem] font-medium transition-[background-color,color,width,padding] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  cur ? "bg-white pl-2 pr-4 text-ink" : "w-11 justify-center bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${cur ? "bg-ink text-white" : ""}`}>
                  <Icon name={x.icon} size={15} />
                </span>
                <span className={cur ? "" : "sr-only"}>{x.short}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
