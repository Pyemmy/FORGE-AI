"use client";
import { useRef } from "react";
import { Icon, type IconName } from "@/components/marks";
import { TICKER } from "./content";
import { GlowCard } from "./pieces";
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

/** Three figures in a bento: the scale, the few that passed, and why clients need proof. */
export function Figures() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useSeen(ref, 0.3);
  const pct = useCountUp(91, seen);
  return (
    <section aria-label="What the audit found" className="px-4 pb-8 pt-16 sm:px-8 sm:pt-20">
      <div ref={ref} className="mx-auto grid max-w-[1180px] gap-4 md:grid-cols-12">
        <GlowCard glow={6} className="flex min-h-[22rem] flex-col justify-between rounded-[28px] p-7 text-white md:col-span-5 sm:p-9">
          <p className="max-w-[15rem] text-[0.95rem] font-medium text-white/90">Live AI-built apps with a security hole, in one audit</p>
          <div>
            <p className="headline text-[6.5rem] leading-[0.85] sm:text-[8.5rem]" aria-label="91 percent">
              {pct}
              <span className="text-[0.5em] align-top">%</span>
            </p>
            <p className="mt-3 max-w-[20rem] text-white/90">The apps looked finished. Their clients had signed off.</p>
          </div>
        </GlowCard>

        <article className="flex min-h-[22rem] flex-col justify-between rounded-[28px] bg-paper p-7 md:col-span-4 sm:p-9">
          <div>
            <p className="headline text-[2.6rem] sm:text-[3rem]">18 of 200</p>
            <p className="mt-2 max-w-[18rem] text-muted">came through the audit without a security hole. The rest shipped with one.</p>
          </div>
          <Dots go={seen} />
        </article>

        <article className="flex min-h-[15rem] flex-col justify-between overflow-hidden rounded-[28px] bg-ink p-7 md:min-h-[22rem] text-paper md:col-span-3 sm:p-9">
          <Icon name="lock" size={26} className="text-board-accent" />
          <div>
            <p className="headline text-[1.9rem] leading-[1.08]">Your client can&rsquo;t read code.</p>
            <p className="headline mt-1 text-[1.9rem] leading-[1.08] text-board-accent">They can read a Passport.</p>
          </div>
        </article>
      </div>
    </section>
  );
}

/** 200 dots, 18 of them green: the audit at a glance. */
function Dots({ go }: { go: boolean }) {
  const reduced = useReducedMotion();
  const pass = new Set([7, 23, 31, 48, 56, 70, 84, 97, 105, 118, 126, 139, 151, 163, 172, 180, 191, 198]);
  return (
    <div aria-hidden className="mt-6 grid grid-cols-[repeat(20,minmax(0,1fr))] gap-[5px]">
      {Array.from({ length: 200 }, (_, i) => (
        <span
          key={i}
          className={`aspect-square rounded-full transition-[background-color,transform] duration-500 ${go ? (pass.has(i) ? "scale-110 bg-pass-mark" : "bg-ink/80") : "bg-line"}`}
          style={{ transitionDelay: go && !reduced ? `${(i % 20) * 18 + Math.floor(i / 20) * 30}ms` : "0ms" }}
        />
      ))}
    </div>
  );
}
