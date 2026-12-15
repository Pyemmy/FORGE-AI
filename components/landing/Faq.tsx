"use client";
import Link from "next/link";
import { useId, useState } from "react";
import { Icon } from "@/components/marks";

const QA = [
  { q: "Does FORGE change anything in my client's app?", a: "No. Every check only looks. FORGE never adds, changes or deletes anything, and it never floods the app with traffic." },
  { q: "Is the AI deciding what passes?", a: "No. AI drafts the rules from the brief and explains failures in plain English. Whether a rule held is decided only by what the live app showed a pretend user." },
  { q: "Which apps can it check?", a: "Web apps built with tools like Lovable or Bolt that keep their data in Supabase. Other setups, mobile apps and payment flows aren't covered yet." },
  { q: "What does my client see?", a: "One link to their Proof Passport. No account needed. It shows what was checked, on which version, what held and what wasn't tested. No private details, ever." },
  { q: "What happens when I ship an update?", a: "The Passport says Out of date the next time it's opened. Check again, and if every rule still holds, FORGE issues a new proof on the same link." },
  { q: "Is a Passport a security certificate?", a: "No, and it says so. It covers the rules you approved, on one version of the app. Things like payments, uploads and speed are outside it." },
  { q: "Whose apps can I check?", a: "Only apps you built or have written permission to check. FORGE tries what a nosy user would try, so treat it with the same care." },
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const base = useId();
  return (
    <section id="questions" aria-labelledby="faq-title" className="scroll-mt-24 px-4 pt-28 sm:px-8 sm:pt-40">
      <div className="mx-auto grid max-w-[1180px] gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 id="faq-title" className="headline text-[2.6rem] sm:text-[3.6rem]">Questions freelancers ask</h2>
          <p className="mt-5 max-w-sm text-lg text-muted">Straight answers, including what FORGE doesn&rsquo;t do.</p>
          <Link href="/demo/tour" className="pill-btn pill-ink group mt-8 pr-2">
            See it for yourself
            <span className="nub bg-white/15"><Icon name="arrow" size={14} /></span>
          </Link>
        </div>
        <ul className="grid gap-3">
          {QA.map((x, i) => {
            const on = open === i;
            return (
              <li key={x.q} className={`rounded-[22px] border transition-[background-color,border-color,box-shadow] duration-300 ${on ? "lift border-transparent bg-white" : "border-line-soft bg-paper hover:border-line"}`}>
                <h3 className="m-0">
                  <button
                    type="button"
                    id={`${base}-q${i}`}
                    aria-expanded={on}
                    aria-controls={`${base}-a${i}`}
                    onClick={() => setOpen(on ? null : i)}
                    className="flex min-h-[4.5rem] w-full items-center gap-4 rounded-[22px] px-6 text-left text-[1.08rem] font-medium tracking-normal"
                    style={{ fontStretch: "100%" }}
                  >
                    <span className="flex-1">{x.q}</span>
                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition-[background-color,color,transform] duration-300 ${on ? "rotate-45 bg-ink text-paper" : "bg-white text-ink"}`}>
                      <Icon name="plus" size={16} />
                    </span>
                  </button>
                </h3>
                <div id={`${base}-a${i}`} role="region" aria-labelledby={`${base}-q${i}`} className="disclose" data-open={on} inert={!on}>
                  <div>
                    <p className="max-w-[60ch] px-6 pb-6 text-muted">{x.a}</p>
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
