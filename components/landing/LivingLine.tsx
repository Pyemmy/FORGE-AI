"use client";
import { useRef } from "react";
import { Icon } from "@/components/marks";
import { RULES } from "./content";
import { IPhone, PassView, type PassRow, type PassStatus } from "./device";
import { clamp, useReducedMotion, useScrollProgress } from "./hooks";

const MOMENTS: { date: string; title: string; text: string; status: PassStatus; word: string; tone: string }[] = [
  {
    date: "16 Dec",
    title: "The proof is issued",
    text: "Every rule held. Brightpath gets one link, and it opens on any phone.",
    status: "current",
    word: "Current",
    tone: "bg-board-pass text-ink",
  },
  {
    date: "30 Dec",
    title: "You ship a messaging feature",
    text: "A new version goes live. The Passport sees an app it hasn't checked, and says so.",
    status: "out_of_date",
    word: "Out of date",
    tone: "bg-board-muted text-ink",
  },
  {
    date: "30 Dec",
    title: "FORGE checks again",
    text: "The update quietly let parents read tutor notes again. The client sees which promise broke, never how.",
    status: "broken",
    word: "Broken",
    tone: "bg-board-fail text-ink",
  },
  {
    date: "31 Dec",
    title: "Fixed and proved again",
    text: "You paste the fix into Lovable and check again. A new proof for the new version, on the same link.",
    status: "current",
    word: "Current",
    tone: "bg-board-pass text-ink",
  },
];

/** The path the orange line follows: a slow meander down the timeline. */
const PATH = "M 40 0 L 40 40 C 40 140, 120 140, 120 240 C 120 340, 40 340, 40 440 C 40 540, 120 540, 120 640 L 120 720";
/** Where each moment sits along the line (share of its length), and its point on the line. */
const STOPS = [0.05, 0.33, 0.62, 0.9];
const POINTS = [[40, 40], [120, 240], [40, 440], [120, 640]] as const;

/**
 * The one dark band. As it scrolls, an orange line draws through four moments in the life
 * of a proof, and the client's phone follows along.
 */
export function LivingLine() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const p = useScrollProgress(ref, "pinned");
  const draw = reduced ? 1 : clamp(p * 1.08);
  const active = Math.max(0, STOPS.filter((s) => draw >= s - 0.04).length - 1);
  const m = MOMENTS[active] ?? MOMENTS[0]!;

  const rows: PassRow[] = RULES.map((t, i) => ({
    text: t,
    state: m.status === "broken" && i === 2 ? "broke" : "held",
  }));
  const date = active >= 3 ? "31 Dec 2026" : "16 Dec 2026";

  return (
    <section id="living-proof" aria-labelledby="living-title" className="scroll-mt-24 px-2 pt-28 sm:px-3 sm:pt-40">
      <div className="relative overflow-clip rounded-[28px] bg-ink text-paper sm:rounded-[40px]">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[34rem] [mask-image:linear-gradient(to_bottom,#000,transparent)]">
          <div className="stripes-warm drift h-full w-full opacity-30" />
        </div>

        <div className="relative px-5 pt-20 text-center sm:px-10 sm:pt-28">
          <p className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-1.5 text-sm text-board-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-accent glow-breathe" /> Living Proof
          </p>
          <h2 id="living-title" className="headline mx-auto mt-6 max-w-[22ch] text-[2.3rem] sm:text-[3.4rem] lg:text-[3.9rem]">
            A proof that notices when the app changes
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-board-muted">
            Most sign-offs go stale the day the next update ships. A Passport checks itself every time it&rsquo;s opened.
          </p>
        </div>

        {/* desktop: a tall track with a pinned stage */}
        <div ref={ref} className="relative hidden lg:block" style={{ height: "260vh" }}>
          <div className="sticky top-0 flex h-screen items-center">
            <div className="mx-auto grid w-full max-w-[1120px] grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] items-center gap-10 px-10">
              <div className="relative h-[720px] origin-left [@media(max-height:860px)]:scale-[0.82]">
                <svg viewBox="0 0 160 720" className="absolute left-0 top-0 h-full w-[160px] overflow-visible" aria-hidden>
                  <path d={PATH} fill="none" stroke="rgba(247,245,241,0.12)" strokeWidth="2" strokeDasharray="4 7" />
                  <path d={PATH} fill="none" stroke="#e18363" strokeWidth="3.5" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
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
                        <div className={`ml-[190px] max-w-[25rem] transition-[opacity,translate] duration-500 ${lit ? "opacity-100" : "translate-y-3 opacity-25"}`}>
                          <p className="flex items-center gap-3 text-sm text-board-muted">
                            {x.date}
                            <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${x.tone}`}>{x.word}</span>
                          </p>
                          <p className="headline mt-1.5 text-[1.6rem]">{x.title}</p>
                          <p className="mt-1.5 text-board-muted">{x.text}</p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
              <div className="flex justify-center">
                <div className="origin-center [@media(max-height:860px)]:scale-[0.84] [@media(max-height:760px)]:scale-[0.74]">
                  <IPhone width={282} finish="silver" label="The client's phone, showing their Proof Passport">
                    <PassView status={m.status} rows={rows} date={date} stampKey={active} />
                  </IPhone>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* phones and tablets: the same story, stacked */}
        <ol className="relative mx-auto mt-14 grid max-w-xl gap-4 px-5 pb-20 lg:hidden">
          {MOMENTS.map((x) => (
            <li key={x.title} className="rounded-[22px] border border-white/10 bg-board-raise p-5">
              <p className="flex items-center gap-3 text-sm text-board-muted">
                {x.date}
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${x.tone}`}>{x.word}</span>
              </p>
              <p className="headline mt-2 text-[1.45rem]">{x.title}</p>
              <p className="mt-1.5 text-board-muted">{x.text}</p>
            </li>
          ))}
          <li className="flex justify-center pt-6">
            <IPhone width={250} finish="silver" label="The client's phone, showing their Proof Passport">
              <PassView status="current" rows={RULES.map((t) => ({ text: t, state: "held" as const }))} date="31 Dec 2026" />
            </IPhone>
          </li>
        </ol>
      </div>
    </section>
  );
}
