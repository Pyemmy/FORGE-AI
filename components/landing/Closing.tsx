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
    <div ref={row} className="mx-auto max-w-[1320px] px-5 pt-20 sm:px-8 sm:pt-36">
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

// The huge logo: sharp at the top, gone by the bottom; the blurred copy takes over through the middle.
// Each copy sits in a box with room below the letters (the logo fills the top 55%), so the blur
// can spread past them and fade, instead of being cut off at the letters' feet.
const SHARP = "linear-gradient(to bottom, #000 0%, #000 17%, transparent 43%)";
const SOFT = "linear-gradient(to bottom, transparent 10%, #000 34%, #000 62%, transparent 92%)";

/** The ending: a dark card that grows into place, with the invitation, the footer, and a huge logo on its bottom edge. */
function Card() {
  const card = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useScrollFrame(card, "through", (p) => {
    if (reduced || !card.current) return;
    const k = Math.min(1, p / 0.3);
    const e = 1 - Math.pow(1 - k, 3);
    card.current.style.transform = `translateY(${((1 - e) * 48).toFixed(1)}px) scale(${(0.9 + 0.1 * e).toFixed(4)})`;
  });

  const groups: { title: string; links: { href: string; label: string }[]; note?: string }[] = [
    { title: "On this page", links: LINKS.map((l) => ({ href: l.href, label: l.label })) },
    { title: "Try it", links: [{ href: "/demo/tour", label: "Guided demo" }], note: "About three minutes. No sign-up." },
  ];

  return (
    <footer id="closing" aria-labelledby="cta-title" className="px-2 pb-2 pt-14 sm:px-3 sm:pb-3 sm:pt-20">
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

        {/* the footer proper: who we are, where to go, the small print */}
        <div className="mx-auto mt-16 max-w-[1280px] px-6 sm:mt-24 sm:px-12">
          <div className="grid gap-10 border-t border-white/12 pt-10 sm:pt-12 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)] md:gap-8">
            <div>
              <Logo height={24} className="text-white" markClass="text-board-accent" />
              <p className="mt-4 max-w-[22rem] text-[0.95rem] leading-relaxed text-white/65">AI builds it. FORGE proves it. Every update earns its proof.</p>
              <TopLink
                className="mt-6 inline-flex h-11 items-center gap-2 rounded-full border border-white/15 px-4 text-[0.9rem] text-white/85 transition-colors hover:border-white/35 hover:text-white"
                label="Back to the top"
              >
                Back to the top <Icon name="arrow" size={15} className="-rotate-90" />
              </TopLink>
            </div>
            <div className="grid grid-cols-2 gap-6 md:contents">
              {groups.map((g) => (
                <nav key={g.title} aria-label={g.title}>
                  <p className="text-[0.8rem] text-white/50">{g.title}</p>
                  <ul className="mt-2">
                    {g.links.map((l) => (
                      <li key={l.label}>
                        {l.href.startsWith("#") ? (
                          <a className="inline-flex min-h-10 items-center text-[0.95rem] text-white/85 transition-colors hover:text-white" href={l.href}>
                            {l.label}
                          </a>
                        ) : (
                          <Link className="inline-flex min-h-10 items-center text-[0.95rem] text-white/85 transition-colors hover:text-white" href={l.href}>
                            {l.label}
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                  {g.note && <p className="mt-1 text-[0.8rem] leading-snug text-white/50">{g.note}</p>}
                </nav>
              ))}
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-1.5 border-t border-white/12 pt-6 text-[0.8rem] leading-snug text-white/55 sm:mt-12 sm:flex-row sm:justify-between sm:gap-6">
            <p>&copy; 2026 FORGE AI. All rights reserved.</p>
            <p>Brightpath Tutors and everyone in it are made up for this demo.</p>
          </div>
        </div>

        {/*
          The huge logo sits on the bottom edge and dissolves: a sharp copy fades out as a blurred copy fades in.
          Both are painted once; nothing here moves. The bottom fifth is cut off by the card's edge.
        */}
        <div aria-hidden className="mx-auto mt-10 max-w-[1400px] px-7 pb-6 sm:mt-14 sm:px-8 sm:pb-0">
          {/* phones show the whole logo, clear of the card's round corners; wider screens let the card's edge cut its foot */}
          <div className="relative aspect-[774/134] sm:aspect-[774/108]">
            <div className="absolute inset-x-0 top-0 pb-[14%]" style={{ maskImage: SHARP, WebkitMaskImage: SHARP }}>
              <Logo fluid className="block h-auto w-full text-white" markClass="text-board-accent" />
            </div>
            <div className="absolute -inset-x-[4%] top-0 px-[4%] pb-[14%]" style={{ maskImage: SOFT, WebkitMaskImage: SOFT }}>
              <Logo fluid className="block h-auto w-full text-white/90 blur-[6px] sm:blur-[14px]" markClass="text-board-accent" />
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
