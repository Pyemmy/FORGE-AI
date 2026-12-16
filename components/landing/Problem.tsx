"use client";
import { useRef } from "react";
import { Icon } from "@/components/marks";
import { TICKER } from "./content";
import { Face } from "./device";
import { useCountUp, useReducedMotion, useScrollStep, useSeen } from "./hooks";

/** The promises clients ask for, drifting past in plain type. */
export function RuleTicker() {
  const items = [...TICKER, ...TICKER];
  return (
    <section aria-label="Promises clients ask for" className="pb-4 pt-24 sm:pt-32">
      <p className="px-5 text-center text-[0.95rem] text-muted">The promises clients care about, checked in their own words</p>
      <div className="marquee-wrap mask-x mt-6 overflow-hidden">
        <ul className="marquee flex w-max items-center">
          {items.map((t, i) => (
            <li key={`${t}-${i}`} aria-hidden={i >= TICKER.length} className="flex shrink-0 items-center gap-3 px-6 text-[1.15rem] font-medium text-ink/80 sm:text-[1.3rem]">
              <Icon name="check" size={16} className="text-accent" />
              {t}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

type Piece = { w: string; face?: string };

// A face sits after a word, glued to the full stop that follows it so they never part.
const STATEMENT: Piece[] = [
  ..."AI made everyone a".split(" ").map((w) => ({ w })),
  { w: "builder.", face: "Tutor" },
  ..."But most AI-built apps hide a security hole. Your client never sees it".split(" ").map((w) => ({ w })),
  { w: "coming.", face: "Parent A" },
  ..."You take the blame.".split(" ").map((w) => ({ w })),
];

/** A statement that lights up word by word as it scrolls through the screen. */
export function Statement() {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduced = useReducedMotion();
  // Re-renders once per word, not once per frame.
  const step = useScrollStep(ref, "through", (p) => Math.round(Math.min(1, Math.max(0, (p - 0.18) / 0.4)) * STATEMENT.length));
  const lit = reduced ? STATEMENT.length : step;
  return (
    <section id="problem" aria-label="The problem" className="px-5 pt-28 sm:px-8 sm:pt-44">
      <p ref={ref} className="headline mx-auto max-w-[940px] text-center text-[2rem] leading-[1.14] sm:text-[2.8rem] lg:text-[3.4rem]">
        {STATEMENT.map((x, i) => {
          const tone = `transition-colors duration-300 ${i < lit ? "text-ink" : "text-[#bdbab2]"}`;
          if (!x.face) return <span key={i} className={tone}>{`${i ? " " : ""}${x.w}`}</span>;
          const word = x.w.slice(0, -1);
          return (
            <span key={i} className={tone}>
              {" "}
              <span className="whitespace-nowrap">
                {word}
                <span aria-hidden className="mx-[0.1em] inline-block translate-y-[0.12em] align-baseline">
                  <Face name={x.face} size={48} className="h-[0.95em] w-[0.95em]" />
                </span>
                {x.w.slice(-1)}
              </span>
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
  const items = [
    { n: `${pct}%`, label: "of 200 AI-built apps in one audit had a security hole" },
    { n: "1 link", label: "is all your client opens. No login, no jargon" },
    { n: "0", label: "changes made to your client\u2019s app. FORGE only looks" },
  ];
  return (
    <section aria-label="In numbers" className="px-5 pt-20 sm:px-8 sm:pt-28">
      <div ref={ref} className="mx-auto grid max-w-[1180px] divide-y divide-line border-y border-line md:grid-cols-3 md:divide-x md:divide-y-0">
        {items.map((x) => (
          <p key={x.label} className="flex min-h-16 items-center gap-4 py-4 md:px-8 md:first:pl-0 md:last:pr-0">
            <span className="headline tabular shrink-0 text-[2rem] text-ink sm:text-[2.25rem]">{x.n}</span>
            <span className="max-w-[16rem] text-[0.95rem] leading-snug text-muted">{x.label}</span>
          </p>
        ))}
      </div>
    </section>
  );
}
