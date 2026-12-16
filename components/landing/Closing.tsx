"use client";
import Link from "next/link";
import { useRef } from "react";
import { BrandMark, Logo } from "@/components/Brand";
import { Icon } from "@/components/marks";
import { LINKS } from "./content";
import { useReducedMotion, useScrollFrame } from "./hooks";
import { TopLink } from "./Nav";
import { Cta } from "./ui";

/** "Brief, the mark, Proof": the product in two words. The mark turns like a coin as the page scrolls. */
function Wordmark() {
  const row = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  useScrollFrame(row, "through", (p) => {
    if (reduced || !mark.current) return;
    mark.current.style.transform = `rotateY(${(p * 540).toFixed(1)}deg)`;
  });
  return (
    <div ref={row} className="mx-auto max-w-[1320px] px-5 pt-28 sm:px-8 sm:pt-44">
      <p className="sr-only">From the brief to proof.</p>
      <div aria-hidden className="flex items-center justify-between gap-3">
        <span className="headline text-[clamp(3.4rem,13vw,11rem)] leading-[0.9]">Brief</span>
        <span className="grid w-[clamp(2.6rem,9vw,7.5rem)] place-items-center [perspective:600px]">
          <span ref={mark} className="block w-full text-accent [transform-style:preserve-3d]">
            <BrandMark size={120} className="h-auto w-full" />
          </span>
        </span>
        <span className="headline text-[clamp(3.4rem,13vw,11rem)] leading-[0.9]">Proof</span>
      </div>
      <div aria-hidden className="mt-5 flex justify-between gap-4 border-t border-line pt-3 font-mono text-[0.66rem] uppercase tracking-[0.06em] text-muted">
        <span>Your client&apos;s brief</span>
        <span className="text-right">Proof on their phone</span>
      </div>
    </div>
  );
}

/**
 * The ending: a dark card that grows into place, with the invitation, then a huge logo whose lower
 * half sinks under a frosted band of links. The frost is a blurred copy of the logo, painted once.
 */
function Card() {
  const card = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useScrollFrame(card, "through", (p) => {
    if (reduced || !card.current) return;
    const k = Math.min(1, p / 0.3);
    const e = 1 - Math.pow(1 - k, 3);
    card.current.style.transform = `translateY(${((1 - e) * 48).toFixed(1)}px) scale(${(0.9 + 0.1 * e).toFixed(4)})`;
  });

  const groups = [
    { title: "Explore", links: LINKS.map((l) => ({ href: l.href, label: l.label })) },
    { title: "Try it", links: [{ href: "/demo/tour", label: "Guided demo" }] },
  ];
  // The logo is 774 by 134. The band rises over the bottom 45% of it.
  const sink = 0.45;
  const line = `${((1 - sink) * 100).toFixed(1)}%`;

  return (
    <footer id="closing" aria-labelledby="cta-title" className="px-2 pb-2 pt-16 sm:px-3 sm:pb-3 sm:pt-24">
      <div
        ref={card}
        className="grid-fine relative isolate origin-top overflow-hidden rounded-[28px] bg-ink text-paper [will-change:transform] sm:rounded-[40px]"
        style={{ transform: reduced ? undefined : "translateY(48px) scale(0.9)" }}
      >
        <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-[radial-gradient(60%_60%_at_50%_75%,rgba(216,90,48,0.3)_0%,rgba(216,90,48,0)_100%)]" />

        <div className="px-6 pt-24 text-center sm:px-12 sm:pt-32">
          <h2 id="cta-title" className="mx-auto text-[2.5rem] font-[650] uppercase leading-[0.95] tracking-[-0.035em] sm:text-[4.6rem] lg:text-[5.4rem]" style={{ fontStretch: "100%" }}>
            Have a client app?
            <br />
            Let&rsquo;s <span className="text-accent">prove it.</span>
            <span aria-hidden className="caret text-accent" />
          </h2>
          <p className="mx-auto mt-6 max-w-[24rem] text-[1.05rem] text-white/65">Three minutes. No sign-up.</p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-6">
            <Cta href="/demo/tour">Start the guided demo</Cta>
            <a href="#how" className="go text-white/85 hover:text-white">
              How it works <Icon name="arrow" size={16} />
            </a>
          </div>
        </div>

        <div className="mx-auto mt-24 max-w-[1280px] px-6 sm:mt-32 sm:px-12">
          {/* the huge logo: sharp above the line, frosted below it */}
          <div className="relative">
            <Logo fluid className="block h-auto w-full text-white" markClass="text-board-accent" />
            <div aria-hidden className="absolute inset-0" style={{ clipPath: `inset(${line} 0 0 0)` }}>
              <Logo fluid className="block h-auto w-full text-white opacity-80 blur-[14px] sm:blur-[22px]" markClass="text-board-accent" />
            </div>
            <div aria-hidden className="absolute inset-0 bg-ink" style={{ clipPath: `inset(${line} 0 0 0)`, opacity: 0.35 }} />
          </div>

          {/* the band, rising over the logo's lower half */}
          <div
            className="relative -mx-6 border-t border-white/15 bg-white/[0.04] px-6 pb-8 sm:-mx-12 sm:px-12"
            style={{ marginTop: `${(-sink * (134 / 774) * 100).toFixed(2)}%`, paddingTop: `calc(${(sink * (134 / 774) * 100).toFixed(2)}% + 3rem)` }}
          >
            <div className="grid gap-10 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]">
              <div>
                <p className="headline max-w-[14ch] text-[1.6rem] text-white">AI builds it. FORGE proves it.</p>
                <TopLink className="mt-3 inline-flex min-h-11 items-center gap-2 text-board-muted transition-colors hover:text-white" label="Back to the top">
                  Back to the top <Icon name="arrow" size={15} className="-rotate-90" />
                </TopLink>
              </div>
              {groups.map((g) => (
                <nav key={g.title} aria-label={g.title}>
                  <p className="text-sm text-board-muted">{g.title}</p>
                  <ul className="mt-2">
                    {g.links.map((l) => (
                      <li key={l.href}>
                        {l.href.startsWith("#") ? (
                          <a className="inline-flex min-h-11 items-center text-white/90 transition-colors hover:text-white" href={l.href}>
                            {l.label}
                          </a>
                        ) : (
                          <Link className="inline-flex min-h-11 items-center text-white/90 transition-colors hover:text-white" href={l.href}>
                            {l.label}
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                </nav>
              ))}
            </div>
            <div className="mt-12 flex flex-col gap-1 border-t border-white/10 pt-6 text-xs text-paper/70 sm:flex-row sm:justify-between">
              <p>&copy; 2026 FORGE AI. All rights reserved.</p>
              <p>Brightpath Tutors and everyone in it are made up for this demo.</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function Closing() {
  return (
    <>
      <Wordmark />
      <Card />
    </>
  );
}
