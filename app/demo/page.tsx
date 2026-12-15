import Link from "next/link";
import type { Metadata } from "next";
import { Logo } from "@/components/Brand";
import { Icon } from "@/components/marks";
import { Nav } from "@/components/landing/Nav";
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

/** One ending: the invitation, the links and the logo, all on the warm-lit dark card. */
function Footer() {
  const links = [
    { href: "#how", label: "How it works" },
    { href: "#living-proof", label: "Living Proof" },
    { href: "#passport", label: "The Passport" },
    { href: "#questions", label: "Questions" },
  ];
  return (
    <footer aria-labelledby="cta-title" className="px-2 pb-2 pt-28 sm:px-3 sm:pb-3 sm:pt-40">
      <div className="relative isolate overflow-hidden rounded-[28px] bg-ink text-paper sm:rounded-[40px]">
        <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-[78%] [mask-image:radial-gradient(75%_80%_at_50%_100%,#000_25%,transparent_78%)]">
          <div className="stripes-warm drift glow-breathe h-full w-full" />
        </div>

        <div className="px-6 pt-20 text-center sm:px-12 sm:pt-28">
          <p className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm text-board-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-board-pass" /> Takes about three minutes
          </p>
          <h2 id="cta-title" className="display mx-auto mt-8 max-w-[14ch] text-[2.5rem] uppercase leading-[0.98] tracking-[-0.025em] [word-spacing:0.1em] sm:text-[5rem] sm:tracking-[-0.04em]">
            Have a client app? Let&rsquo;s prove it.
          </h2>
          <p className="mx-auto mt-6 max-w-lg text-lg text-board-muted">
            Walk through FORGE with Brightpath, a made-up tutoring centre. A rule really breaks along the way, and you fix it.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Link href="/demo/tour" className="pill-btn pill-accent group">
              Start the guided demo
              <span className="nub bg-white/20"><Icon name="arrow" size={15} /></span>
            </Link>
            <a href="#how" className="pill-btn pill-glass">How it works</a>
          </div>
        </div>

        <div className="mx-auto mt-20 max-w-[1280px] px-6 sm:mt-28 sm:px-12">
          <div className="flex flex-col gap-6 border-t border-white/10 pt-8 text-sm sm:flex-row sm:items-center sm:justify-between">
            <p className="text-board-muted">
              <span className="font-medium text-white">AI builds it. FORGE proves it.</span> Every release must earn its proof.
            </p>
            <nav aria-label="Footer">
              <ul className="flex flex-wrap gap-x-6 gap-y-1">
                {links.map((l) => (
                  <li key={l.href}>
                    <a className="inline-flex min-h-11 items-center text-board-muted transition-colors hover:text-white" href={l.href}>{l.label}</a>
                  </li>
                ))}
                <li>
                  <Link className="inline-flex min-h-11 items-center font-medium text-white" href="/demo/tour">Guided demo</Link>
                </li>
              </ul>
            </nav>
          </div>
        </div>

        <div className="mx-auto max-w-[1280px] px-6 pb-6 pt-12 sm:px-12 sm:pb-10 sm:pt-16">
          <Logo fluid className="h-auto w-full text-white" markClass="text-board-accent" />
          <div className="mt-6 flex flex-col gap-1 text-xs text-paper/70 sm:flex-row sm:justify-between">
            <p>&copy; 2026 FORGE AI. All rights reserved.</p>
            <p>Brightpath Tutors and everyone in it are made up for this demo.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
