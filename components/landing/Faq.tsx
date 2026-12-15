"use client";
import { useId, useState } from "react";
import { Icon } from "@/components/marks";

const QA = [
  { q: "Does FORGE change my client's data?", a: "No. Every check only reads. FORGE never inserts, updates or deletes anything, and it never runs load tests." },
  { q: "Is the AI deciding what passes?", a: "No. Claude drafts the rules from the brief and explains failures in plain English. Pass and fail come only from real requests made to the live app during the run." },
  { q: "Which apps can it test?", a: "Web apps built with tools like Lovable or Bolt on a Supabase backend. Other backends, mobile apps and payment flows aren't covered yet." },
  { q: "What does my client see?", a: "One link to their Proof Passport. No account needed. It shows what was checked, on which release, what held, and what wasn't tested." },
  { q: "What happens when I ship an update?", a: "The Passport shows Out of date the next time it's opened. Re-verify, and if every rule still holds, FORGE issues a new proof for the new release." },
  { q: "What doesn't a proof cover?", a: "It isn't a security certificate. It covers the approved rules on one release, read-only. Writes, payments, uploads and performance are outside it, and the Passport says so." },
  { q: "Whose apps can I test?", a: "Only apps you built or have written permission to test. The check is the same one an attacker would try, so treat it with the same care." },
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const base = useId();
  return (
    <section id="questions" aria-labelledby="faq-title" className="scroll-mt-24 px-4 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto grid max-w-[1180px] gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-20">
        <div>
          <h2 id="faq-title" className="display text-[2.6rem] sm:text-[3.5rem]">Questions freelancers ask</h2>
          <p className="mt-5 max-w-sm text-lg text-muted">Straight answers, including what FORGE doesn&rsquo;t do.</p>
        </div>
        <ul className="grid gap-2">
          {QA.map((x, i) => {
            const on = open === i;
            return (
              <li key={x.q} className={`rounded-2xl transition-colors duration-300 ${on ? "bg-sheet" : "hover:bg-sheet/60"}`}>
                <h3 className="m-0 text-base font-normal" style={{ fontStretch: "100%", letterSpacing: 0 }}>
                  <button
                    type="button"
                    id={`${base}-q${i}`}
                    aria-expanded={on}
                    aria-controls={`${base}-a${i}`}
                    onClick={() => setOpen(on ? null : i)}
                    className="flex min-h-16 w-full items-center gap-4 rounded-2xl px-5 text-left text-lg font-medium"
                  >
                    <span className="flex-1">{x.q}</span>
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full transition-[background-color,transform] duration-300 ${on ? "rotate-45 bg-ink text-paper" : "bg-paper-2"}`}>
                      <Icon name="plus" size={16} />
                    </span>
                  </button>
                </h3>
                <div id={`${base}-a${i}`} role="region" aria-labelledby={`${base}-q${i}`} className="disclose" data-open={on} inert={!on}>
                  <div>
                    <p className="max-w-[60ch] px-5 pb-6 text-muted">{x.a}</p>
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
