"use client";
import { useId, useState } from "react";
import { BrandMark } from "@/components/Brand";
import { Icon } from "@/components/marks";
import { Go, Label } from "./ui";

const QA = [
  { q: "Does FORGE change my client's app?", a: "No. It only looks. Nothing is added, changed or deleted." },
  { q: "Does the AI decide what passes?", a: "No. AI writes the promises. Real tests decide if they held." },
  { q: "What does my client see?", a: "One link with every promise and how it went. No login, no private details." },
  { q: "What happens when I update the app?", a: "The Passport says it needs a new check. Run it again to renew it." },
  { q: "Which apps does it work with?", a: "Web apps built with tools like Lovable or Bolt. More are coming." },
];

/** Questions as little folders; the answer arrives like a chat reply from FORGE. */
export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const base = useId();
  return (
    <section id="questions" aria-labelledby="faq-title" className="mx-auto max-w-[1200px] scroll-mt-24 px-5 pt-20 sm:px-8 sm:pt-36">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <Label>Questions</Label>
          <h2 id="faq-title" className="headline mt-5 text-[2.5rem] sm:text-[3.4rem] lg:text-[3.9rem]">
            Short
            <br />
            answers.
          </h2>
          <p className="mt-5 max-w-[22rem] text-[1.05rem] leading-relaxed text-muted">Still curious? The guided demo shows it all in three minutes.</p>
          <Go href="/demo/tour" className="mt-3 text-rust">
            Start the guided demo
          </Go>
        </div>

        <ul className="grid gap-3">
          {QA.map((x, i) => {
            const on = open === i;
            const id = `${base}-${i}`;
            return (
              <li key={x.q} className="relative pt-[18px]">
                <span aria-hidden className="absolute left-0 top-0 h-7 w-[42%] rounded-t-[16px] bg-ink" />
                <div className="relative rounded-[22px] rounded-tl-none bg-ink p-[5px]">
                  <div className="rounded-[18px] bg-white">
                    <h3>
                      <button
                        type="button"
                        aria-expanded={on}
                        aria-controls={id}
                        onClick={() => setOpen(on ? null : i)}
                        className="flex min-h-[4.25rem] w-full items-center gap-4 rounded-[18px] px-5 text-left sm:px-6"
                      >
                        <span className="w-8 shrink-0 text-[1.35rem] font-medium tabular-nums tracking-[-0.02em]">{String(i + 1).padStart(2, "0")}</span>
                        <span className="flex-1 py-3 text-[1rem] font-medium leading-snug sm:text-[1.08rem]">{x.q}</span>
                        <span
                          aria-hidden
                          className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition-[background-color,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                            on ? "rotate-45 bg-accent-strong text-white" : "bg-ink text-white"
                          }`}
                        >
                          <Icon name="plus" size={16} />
                        </span>
                      </button>
                    </h3>
                    <div id={id} className="disclose" data-open={on} inert={!on}>
                      <div>
                        <div className="px-3 pb-3 sm:px-4 sm:pb-4">
                          <div className={`rounded-[16px] border border-accent/45 bg-paper p-4 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${on ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0"}`}>
                            <p className="flex items-center gap-2 text-[0.8rem] font-semibold">
                              <span className="grid h-6 w-6 place-items-center rounded-full bg-ink">
                                <BrandMark size={11} className="text-accent" />
                              </span>
                              FORGE
                            </p>
                            <p className="mt-2 text-[0.98rem] leading-relaxed">{x.a}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
