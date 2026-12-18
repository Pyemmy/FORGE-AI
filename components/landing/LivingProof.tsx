"use client";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/marks";
import { PassCard, type PassStatus } from "./device";
import { useInView, useReducedMotion } from "./hooks";
import { SectionHead } from "./ui";

type RowState = "done" | "running" | "wait";
type Frame = { rows: [RowState, RowState, RowState, RowState]; pass: PassStatus; version: string; ms: number };

const ROWS = [
  { title: "Proof sent", sub: "Every promise held" },
  { title: "You update the app", sub: "Version 2 goes live" },
  { title: "FORGE checks again", sub: "Same promises, new version" },
  { title: "Proof renewed", sub: "Same link, new proof" },
];

// One loop, shared by both cards, so the log and the Passport always agree.
const FRAMES: Frame[] = [
  { rows: ["done", "wait", "wait", "wait"], pass: "current", version: "1", ms: 2200 },
  { rows: ["done", "done", "wait", "wait"], pass: "out_of_date", version: "1", ms: 2400 },
  { rows: ["done", "done", "running", "wait"], pass: "checking", version: "1", ms: 2000 },
  { rows: ["done", "done", "done", "done"], pass: "current", version: "2", ms: 3400 },
];
const LAST = FRAMES[FRAMES.length - 1]!;

function Mark({ s }: { s: RowState }) {
  if (s === "running") return <span aria-hidden className="spin block h-5 w-5 shrink-0 rounded-full border-2 border-line border-t-accent" />;
  if (s === "done")
    return (
      <span aria-hidden className="pop-in grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ink text-white">
        <Icon name="check" size={12} />
      </span>
    );
  return <span aria-hidden className="block h-5 w-5 shrink-0 rounded-full border-[1.5px] border-dashed border-stone" />;
}

export function LivingProof() {
  const ref = useRef<HTMLElement>(null);
  const on = useInView(ref);
  const reduced = useReducedMotion();
  const [f, setF] = useState(0);

  useEffect(() => {
    if (!on || reduced) return;
    const frame = FRAMES[f] ?? LAST;
    const t = setTimeout(() => setF((x) => (x + 1) % FRAMES.length), frame.ms);
    return () => clearTimeout(t);
  }, [on, reduced, f]);

  const fr = reduced ? LAST : (FRAMES[f] ?? LAST);

  return (
    <section ref={ref} id="living-proof" aria-labelledby="living-title" className="mx-auto max-w-[1200px] px-5 pt-20 sm:px-8 sm:pt-36">
      <SectionHead
        id="living-title"
        label="Living Proof"
        title={
          <>
            Proof that
            <br />
            stays honest.
          </>
        }
        text="Update the app, and the Passport asks for a new check."
      />

      <div className="mt-10 grid gap-4 sm:mt-14 lg:grid-cols-[1.2fr_1fr] lg:gap-5">
        {/* the log */}
        <article className="overflow-hidden rounded-[28px] border border-line bg-white">
          <div className="relative grid h-[330px] place-items-center bg-paper-2 px-5 sm:h-[360px]">
            <ol className="w-full max-w-[24rem] space-y-2.5">
              {ROWS.map((r, i) => {
                const s = fr.rows[i] ?? "wait";
                return (
                  <li
                    key={r.title}
                    className={`flex items-center gap-3 rounded-[16px] bg-white px-4 py-3 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      s === "wait" ? "translate-y-1 opacity-45" : "translate-y-0 opacity-100"
                    }`}
                  >
                    <Mark s={s} />
                    <span className="min-w-0">
                      <span className="block text-[0.95rem] font-semibold leading-tight">{r.title}</span>
                      <span className="block text-[0.8rem] text-muted">{s === "running" ? "Checking now…" : r.sub}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
          <div className="p-7 sm:p-8">
            <h3 className="text-[1.35rem] font-semibold tracking-[-0.015em]">Every update earns its proof.</h3>
            <p className="mt-1.5 text-muted">Run the checks again. The same link shows the new result.</p>
          </div>
        </article>

        {/* the Passport, in step with the log */}
        <article className="overflow-hidden rounded-[28px] border border-line bg-white">
          <div className="grid h-[330px] place-items-center bg-ink px-5 sm:h-[360px]">
            <div className="w-[min(290px,100%)]">
              <PassCard
                status={fr.pass}
                notch="bg-ink"
                stampKey={`${fr.version}-${fr.pass}`}
                fields={[
                  { label: "Tested", value: fr.version === "1" ? "16 Dec 2026" : "30 Dec 2026" },
                  { label: "Version", value: fr.version },
                ]}
              />
            </div>
          </div>
          <div className="p-7 sm:p-8">
            <h3 className="text-[1.35rem] font-semibold tracking-[-0.015em]">Your client sees it first.</h3>
            <p className="mt-1.5 text-muted">Current, out of date or broken. Always the truth.</p>
          </div>
        </article>
      </div>
    </section>
  );
}
