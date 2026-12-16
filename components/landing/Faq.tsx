"use client";
import Link from "next/link";
import { useId, useState } from "react";
import { Icon } from "@/components/marks";

const QA = [
  { q: "Does FORGE change my client's app?", a: "No. It only looks. Nothing is added, changed or deleted." },
  { q: "Does the AI decide what passes?", a: "No. AI writes the promises. Real tests decide if they held." },
  { q: "What does my client see?", a: "One link with every promise and how it went. No login, no private details." },
  { q: "What happens when I update the app?", a: "The Passport says it needs a new check. Run it again to renew it." },
  { q: "Which apps does it work with?", a: "Web apps built with tools like Lovable or Bolt. More are coming." },
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const base = useId();
  return (
    <section id="questions" aria-labelledby="faq-title" className="scroll-mt-24 px-5 pt-32 sm:px-8 sm:pt-44">
      <div className="mx-auto grid max-w-[1180px] gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-24">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 id="faq-title" className="headline text-[2.6rem] sm:text-[3.6rem]">Questions</h2>
          <p className="mt-5 text-lg text-muted">Short answers.</p>
          <Link href="/demo/tour" className="pill-btn pill-ink group mt-8">
            See it for yourself
            <span className="nub bg-white/15"><Icon name="arrow" size={14} /></span>
          </Link>
        </div>
        <ul className="border-t border-line">
          {QA.map((x, i) => {
            const on = open === i;
            return (
              <li key={x.q} className="border-b border-line">
                <h3 className="m-0">
                  <button
                    type="button"
                    id={`${base}-q${i}`}
                    aria-expanded={on}
                    aria-controls={`${base}-a${i}`}
                    onClick={() => setOpen(on ? null : i)}
                    className="flex min-h-[5rem] w-full items-center gap-4 text-left text-[1.15rem] font-medium tracking-normal"
                    style={{ fontStretch: "100%" }}
                  >
                    <span className="flex-1">{x.q}</span>
                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full transition-[background-color,color,transform] duration-300 ${on ? "rotate-45 bg-ink text-paper" : "bg-paper-2 text-ink"}`}>
                      <Icon name="plus" size={16} />
                    </span>
                  </button>
                </h3>
                <div id={`${base}-a${i}`} role="region" aria-labelledby={`${base}-q${i}`} className="disclose" data-open={on} inert={!on}>
                  <div>
                    <p className="max-w-[52ch] pb-7 pr-14 text-lg text-muted">{x.a}</p>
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
