import Link from "next/link";
import type { Metadata } from "next";
import { Logo } from "@/components/Brand";
import { Icon } from "@/components/marks";
import { Nav, TopLink } from "@/components/landing/Nav";
import { LINKS } from "@/components/landing/content";
import { Hero } from "@/components/landing/Hero";
import { Figures, RuleTicker, Statement } from "@/components/landing/Problem";
import { Workflow } from "@/components/landing/Workflow";
import { LivingLine } from "@/components/landing/LivingLine";
import { PassportShowcase, Trust } from "@/components/landing/Showcase";
import { Faq } from "@/components/landing/Faq";

export const metadata: Metadata = {
  title: { absolute: "FORGE AI: proof that the app you built keeps your client's rules" },
  description:
    "FORGE AI checks that the app you built for a client keeps their rules, explains anything that breaks, and gives them a Proof Passport they can open on their phone.",
};

export default function LandingPage() {
  return (
    <div className="relative min-h-dvh bg-white">
      <a href="#top" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-sheet focus:px-4 focus:py-2">
        Skip to content
      </a>
      <Nav />
      <main id="top">
        <Hero />
        <RuleTicker />
        <Statement />
        <Figures />
        <Workflow />
        <LivingLine />
        <Trust />
        <PassportShowcase />
        <Faq />
      </main>
      <Footer />
    </div>
  );
}

/**
 * The ending: the invitation, then a huge logo whose lower half sinks under a frosted band of links.
 * The frost is a blurred copy of the logo, clipped to the band and painted once, so scrolling stays smooth.
 */
function Footer() {
  const groups = [
    { title: "Explore", links: LINKS.map((l) => ({ href: l.href, label: l.label })) },
    { title: "Try it", links: [{ href: "/demo/tour", label: "Guided demo" }] },
  ];
  // The logo is 774 by 134. The band rises over the bottom 45% of it.
  const sink = 0.45;
  const line = `${((1 - sink) * 100).toFixed(1)}%`;
  return (
    <footer aria-labelledby="cta-title" className="px-2 pb-2 pt-32 sm:px-3 sm:pb-3 sm:pt-44">
      <div className="relative isolate overflow-hidden rounded-[28px] bg-ink text-paper sm:rounded-[40px]">
        <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-[radial-gradient(60%_60%_at_50%_75%,rgba(216,90,48,0.32)_0%,rgba(216,90,48,0)_100%)]" />

        <div className="px-6 pt-24 text-center sm:px-12 sm:pt-32">
          <h2 id="cta-title" className="headline mx-auto max-w-[14ch] text-[2.6rem] leading-[1] sm:text-[4.6rem]">
            Have a client app? Let&rsquo;s prove it.
          </h2>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Link href="/demo/tour" className="pill-btn pill-accent group">
              Start the guided demo
              <span className="nub bg-white/20"><Icon name="arrow" size={15} /></span>
            </Link>
            <a href="#how" className="pill-btn pill-glass">How it works</a>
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
                          <a className="inline-flex min-h-11 items-center text-white/90 transition-colors hover:text-white" href={l.href}>{l.label}</a>
                        ) : (
                          <Link className="inline-flex min-h-11 items-center text-white/90 transition-colors hover:text-white" href={l.href}>{l.label}</Link>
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
