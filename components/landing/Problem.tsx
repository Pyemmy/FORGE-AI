"use client";
import { useRef } from "react";
import { Icon, type IconName } from "@/components/marks";
import { TICKER } from "./content";
import { useCountUp, useReducedMotion, useScrollProgress, useSeen } from "./hooks";

/** The rules clients ask for, drifting past like a logo strip. */
export function RuleTicker() {
  const items = [...TICKER, ...TICKER];
  return (
    <section aria-label="Rules clients ask for" className="px-4 pb-6 pt-24 sm:px-8 sm:pt-32">
      <div className="mx-auto flex max-w-[1180px] flex-col gap-6 md:flex-row md:items-center md:gap-10">
        <p className="shrink-0 text-[0.95rem] leading-snug md:w-56">
          The promises your clients <span className="text-accent-strong">actually care about</span>, checked in their own words
        </p>
        <span aria-hidden className="hidden h-12 w-px bg-line md:block" />
        <div className="marquee-wrap mask-x min-w-0 flex-1 overflow-hidden">
          <ul className="marquee flex w-max gap-3">
            {items.map((t, i) => (
              <li key={`${t}-${i}`} aria-hidden={i >= TICKER.length} className="flex shrink-0 items-center gap-2 rounded-full border border-line-soft bg-white px-4 py-2.5 text-[0.95rem] text-ink/80">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-accent-soft text-rust"><Icon name="check" size={11} /></span>
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

type Piece = { w: string } | { icon: IconName; tone: string };

const STATEMENT: Piece[] = [
  ..."AI made everyone a builder".split(" ").map((w) => ({ w })),
  { icon: "spark", tone: "bg-accent-soft text-rust" },
  ...". But in one audit of 200 live AI-built apps, 91% had a security hole".split(" ").map((w) => ({ w })),
  { icon: "eye", tone: "bg-ink text-paper" },
  ...". The client never sees it coming. The freelancer takes the blame".split(" ").map((w) => ({ w })),
  { icon: "user", tone: "bg-paper-2 text-ink" },
];

/** A statement that lights up word by word as it scrolls through the screen. */
export function Statement() {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduced = useReducedMotion();
  const p = useScrollProgress(ref, "through");
  const lit = reduced ? 1 : Math.min(1, Math.max(0, (p - 0.18) / 0.42));
  const words = STATEMENT.filter((x) => "w" in x).length;
  let seen = 0;
  return (
    <section id="problem" aria-label="The problem" className="px-4 pt-24 sm:px-8 sm:pt-36">
      <p ref={ref} className="headline mx-auto max-w-[1020px] text-center text-[1.85rem] leading-[1.14] sm:text-[2.6rem] lg:text-[3.3rem]">
        {STATEMENT.map((x, i) => {
          if ("icon" in x)
            return (
              <span key={i} aria-hidden className={`mx-[0.12em] inline-grid h-[0.82em] w-[1.45em] translate-y-[0.06em] place-items-center rounded-full align-baseline ${x.tone}`}>
                <Icon name={x.icon} size={18} className="h-[0.5em] w-[0.5em]" />
              </span>
            );
          const on = seen++ / words < lit;
          const punct = x.w.startsWith(".");
          return (
            <span key={i} className={`transition-colors duration-300 ${on ? "text-ink" : "text-[#b9b6ae]"}`}>
              {punct ? x.w : ` ${x.w}`}
            </span>
          );
        })}
      </p>
    </section>
  );
}

/** The audit in one slim line: three figures, each the height of a sentence. */
export function Figures() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useSeen(ref, 0.4);
  const pct = useCountUp(91, seen);
  const clean = useCountUp(18, seen);
  const items = [
    { n: `${pct}%`, label: "of 200 live AI-built apps had a security hole, in one audit" },
    { n: `${clean} of 200`, label: "came through that audit with no hole at all" },
    { n: "0", label: "things FORGE adds, changes or deletes in your client\u2019s app" },
  ];
  return (
    <section aria-label="What the audit found" className="px-4 pt-16 sm:px-8 sm:pt-20">
      <div ref={ref} className="mx-auto grid max-w-[1180px] divide-y divide-line border-y border-line md:grid-cols-3 md:divide-x md:divide-y-0">
        {items.map((x) => (
          <p key={x.label} className="flex min-h-16 items-center gap-4 py-3 md:px-6 md:first:pl-0 md:last:pr-0">
            <span className="headline tabular shrink-0 text-[2rem] text-ink sm:text-[2.25rem]">{x.n}</span>
            <span className="max-w-[17rem] text-[0.92rem] leading-snug text-muted">{x.label}</span>
          </p>
        ))}
      </div>
    </section>
  );
}
