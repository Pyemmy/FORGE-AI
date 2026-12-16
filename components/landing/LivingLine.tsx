"use client";
import { memo, useRef } from "react";
import { Icon } from "@/components/marks";
import { RULES } from "./content";
import { IPhone, PassView, type PassRow, type PassStatus } from "./device";
import { clamp, useReducedMotion, useScrollStep } from "./hooks";

const MOMENTS: { date: string; title: string; text: string; status: PassStatus; word: string; dot: string }[] = [
  { date: "16 Dec", title: "Proof sent", text: "Every promise held.", status: "current", word: "Current", dot: "bg-board-pass" },
  { date: "30 Dec", title: "You update the app", text: "The Passport says it\u2019s out of date.", status: "out_of_date", word: "Out of date", dot: "bg-board-muted" },
  { date: "30 Dec", title: "FORGE checks again", text: "One promise broke. Your client can see it.", status: "broken", word: "Broken", dot: "bg-board-fail" },
  { date: "31 Dec", title: "Fixed. Proved again.", text: "Same link, new proof.", status: "current", word: "Current", dot: "bg-board-pass" },
];

/** The path the orange line follows: a slow meander down the timeline. */
const PATH = "M 40 0 L 40 40 C 40 140, 120 140, 120 240 C 120 340, 40 340, 40 440 C 40 540, 120 540, 120 640 L 120 720";
/** Where each moment sits along the line (share of its length), and its point on the line. */
const STOPS = [0.05, 0.33, 0.62, 0.9];
const POINTS = [[40, 40], [120, 240], [40, 440], [120, 640]] as const;

const ALL_HELD: PassRow[] = RULES.map((t) => ({ text: t, state: "held" }));
const ONE_BROKE: PassRow[] = RULES.map((t, i) => ({ text: t, state: i === 2 ? "broke" : "held" }));

/** The phone only re-renders when the moment changes. */
const MomentPhone = memo(function MomentPhone({ active }: { active: number }) {
  const m = MOMENTS[active] ?? MOMENTS[0]!;
  return (
    <IPhone width={282} finish="silver" label="The client's phone, showing their Proof Passport">
      <PassView status={m.status} rows={m.status === "broken" ? ONE_BROKE : ALL_HELD} date={active >= 3 ? "31 Dec 2026" : "16 Dec 2026"} stampKey={active} />
    </IPhone>
  );
});

/**
 * The one dark band. As it scrolls, an orange line draws through four moments in the life
 * of a proof, and the client's phone follows along.
 */
export function LivingLine() {
  const ref = useRef<HTMLDivElement>(null);
  const line = useRef<SVGPathElement>(null);
  const reduced = useReducedMotion();
  const step = useScrollStep(
    ref,
    "pinned",
    (p) => Math.max(0, STOPS.filter((s) => clamp(p * 1.08) >= s - 0.04).length - 1),
    (p) => {
      if (line.current) line.current.style.strokeDashoffset = String(1 - (reduced ? 1 : clamp(p * 1.08)));
    },
  );
  const active = reduced ? 3 : step;

  return (
    <section id="living-proof" aria-labelledby="living-title" className="scroll-mt-24 px-2 pt-32 sm:px-3 sm:pt-44">
      <div className="relative overflow-clip rounded-[28px] bg-ink text-paper sm:rounded-[40px]">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[34rem] [mask-image:linear-gradient(to_bottom,#000,transparent)]">
          <div className="stripes-warm h-full w-full opacity-30" />
        </div>

        <div className="relative px-6 pt-24 text-center sm:px-10 sm:pt-32">
          <h2 id="living-title" className="headline mx-auto max-w-[22ch] text-[2.3rem] sm:text-[3.4rem] lg:text-[3.9rem]">
            A proof that notices when the app changes
          </h2>
          <p className="mx-auto mt-6 max-w-md text-lg text-board-muted">Update the app, and the Passport asks for a new check.</p>
        </div>

        {/* desktop: a tall track with a pinned stage */}
        <div ref={ref} className="relative hidden lg:block" style={{ height: "260vh" }}>
          <div className="sticky top-0 flex h-screen items-center">
            <div className="mx-auto grid w-full max-w-[1120px] grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] items-center gap-10 px-10">
              <div className="relative h-[720px] origin-left [@media(max-height:860px)]:scale-[0.82]">
                <svg viewBox="0 0 160 720" className="absolute left-0 top-0 h-full w-[160px] overflow-visible" aria-hidden>
                  <path d={PATH} fill="none" stroke="rgba(247,245,241,0.12)" strokeWidth="2" strokeDasharray="4 7" />
                  <path ref={line} d={PATH} fill="none" stroke="#e18363" strokeWidth="3.5" strokeLinecap="round" pathLength={1} strokeDasharray="1" style={{ strokeDashoffset: reduced ? 0 : 1 }} />
                </svg>
                <ol className="absolute inset-0">
                  {MOMENTS.map((x, i) => {
                    const lit = i <= active;
                    const [x0, y0] = POINTS[i] ?? [40, 40];
                    return (
                      <li key={x.title} className="absolute left-0 right-0" style={{ top: y0 - 18 }}>
                        <span
                          className={`absolute z-10 grid h-9 w-9 place-items-center rounded-full border-2 transition-[background-color,border-color,scale] duration-500 ${
                            lit ? "scale-100 border-board-accent bg-board-accent text-ink" : "scale-75 border-white/20 bg-ink text-transparent"
                          }`}
                          style={{ left: x0 - 18 }}
                        >
                          <Icon name={x.status === "broken" ? "cross" : x.status === "out_of_date" ? "dash" : "check"} size={16} />
                        </span>
                        <div className={`ml-[190px] max-w-[24rem] transition-[opacity,translate] duration-500 ${lit ? "opacity-100" : "translate-y-3 opacity-25"}`}>
                          <Status date={x.date} word={x.word} dot={x.dot} />
                          <p className="headline mt-2 text-[1.75rem]">{x.title}</p>
                          <p className="mt-1.5 text-lg text-board-muted">{x.text}</p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
              <div className="flex justify-center">
                <div className="origin-center [@media(max-height:860px)]:scale-[0.84] [@media(max-height:760px)]:scale-[0.74]">
                  <MomentPhone active={active} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* phones and tablets: the same story, stacked */}
        <ol className="relative mx-auto mt-16 grid max-w-xl gap-10 px-6 pb-24 lg:hidden">
          {MOMENTS.map((x) => (
            <li key={x.title} className="border-l-2 border-white/15 pl-5">
              <Status date={x.date} word={x.word} dot={x.dot} />
              <p className="headline mt-2 text-[1.6rem]">{x.title}</p>
              <p className="mt-1 text-board-muted">{x.text}</p>
            </li>
          ))}
          <li className="flex justify-center pt-4">
            <IPhone width={250} finish="silver" label="The client's phone, showing their Proof Passport">
              <PassView status="current" rows={ALL_HELD} date="31 Dec 2026" />
            </IPhone>
          </li>
        </ol>
      </div>
    </section>
  );
}

function Status({ date, word, dot }: { date: string; word: string; dot: string }) {
  return (
    <p className="flex items-center gap-2.5 text-sm text-board-muted">
      {date}
      <span aria-hidden className="h-1 w-1 rounded-full bg-white/30" />
      <span className="flex items-center gap-1.5 font-medium text-white">
        <span aria-hidden className={`h-2 w-2 rounded-full ${dot}`} />
        {word}
      </span>
    </p>
  );
}
