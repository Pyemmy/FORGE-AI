import Link from "next/link";
import type { Metadata } from "next";
import { Logo } from "@/components/Brand";
import { Icon } from "@/components/marks";
import { Nav } from "@/components/landing/Nav";
import { ProductStage } from "@/components/landing/ProductStage";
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
    <div className="relative min-h-dvh">
      {/* The forge glow: warm light around the page, like a furnace behind the work. */}
      <div aria-hidden className="fixed inset-0 -z-10 bg-[#e9a48a]">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(55% 45% at 0% 10%, #d85a30 0%, rgba(216,90,48,0) 70%), radial-gradient(50% 50% at 100% 30%, #a8421f 0%, rgba(168,66,31,0) 70%), radial-gradient(60% 50% at 30% 100%, #e18363 0%, rgba(225,131,99,0) 70%), radial-gradient(50% 45% at 100% 100%, #f5d5cb 0%, rgba(245,213,203,0) 70%)",
          }}
        />
        <div className="stripes drift absolute inset-0 opacity-60" />
        <div className="grain absolute inset-0" />
      </div>

      <a href="#top" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-sheet focus:px-4 focus:py-2">
        Skip to content
      </a>
      <Nav />

      <div className="mx-1.5 my-1.5 overflow-clip rounded-[22px] bg-white sm:mx-3 sm:my-3 sm:rounded-[34px] lg:mx-4 lg:my-4">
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
          <FinalCta />
        </main>
        <Footer />
      </div>
    </div>
  );
}

function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden px-4 pb-10 pt-28 text-center sm:px-8 sm:pt-32">
      {/* a soft warm haze at the top of the canvas */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[36rem] bg-[radial-gradient(60%_70%_at_50%_0%,rgba(245,213,203,0.75),rgba(255,255,255,0)_70%)]" />

      <div className="relative mx-auto max-w-[1000px]">
        <div className="rise-in flex items-center justify-center gap-4">
          <span aria-hidden className="line-grow hidden h-px w-24 origin-right bg-gradient-to-l from-accent to-transparent sm:block" />
          <Link href="/demo/tour" className="group inline-flex min-h-10 items-center gap-2.5 rounded-full border border-line-soft bg-white py-1 pl-4 pr-1 text-sm text-ink/80 shadow-[0_6px_18px_-12px_rgba(17,18,20,0.4)] hover:text-ink">
            Watch a rule break and get fixed
            <span className="nub mr-0 h-7 w-7 bg-accent-strong text-white"><Icon name="arrow" size={14} /></span>
          </Link>
          <span aria-hidden className="line-grow hidden h-px w-24 origin-left bg-gradient-to-r from-accent to-transparent sm:block" />
        </div>

        <h1 id="hero-title" className="headline mt-7 text-[3.1rem] leading-[0.98] sm:text-[4.8rem] lg:text-[5.7rem]">
          <span className="word-up inline-block [animation-delay:80ms]">AI builds it.</span>
          <br />
          <span className="word-up inline-block [animation-delay:240ms]">
            FORGE <span className="text-accent-strong">proves</span> it.
          </span>
        </h1>

        <p className="rise-in mx-auto mt-6 max-w-[36rem] text-lg text-ink/70 [animation-delay:420ms] sm:text-xl">
          FORGE checks that the app you built for a client keeps their rules, explains anything that breaks, and gives them proof they can open on their phone.
        </p>

        <div className="rise-in mt-8 flex flex-wrap items-center justify-center gap-3 [animation-delay:560ms]">
          <a href="#how" className="pill-btn pill-ghost">How it works</a>
          <Link href="/demo/tour" className="pill-btn pill-accent group pr-2">
            Start the guided demo
            <span className="nub bg-white/20"><Icon name="arrow" size={15} /></span>
          </Link>
        </div>
        <p className="rise-in mt-4 text-sm text-muted [animation-delay:640ms]">About three minutes. Nothing to sign up for.</p>
      </div>

      <div className="rise-in mt-10 [animation-delay:700ms] sm:mt-12">
        <ProductStage />
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section aria-labelledby="cta-title" className="px-2 pt-28 sm:px-3 sm:pt-40">
      <div className="relative isolate overflow-hidden rounded-[28px] bg-ink px-6 pb-24 pt-20 text-center text-paper sm:rounded-[40px] sm:pb-32 sm:pt-28">
        <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-[75%] [mask-image:radial-gradient(70%_90%_at_50%_100%,#000_20%,transparent_75%)]">
          <div className="stripes-warm drift glow-breathe h-full w-full" />
        </div>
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
          <Link href="/demo/tour" className="pill-btn pill-accent group pr-2">
            Start the guided demo
            <span className="nub bg-white/20"><Icon name="arrow" size={15} /></span>
          </Link>
          <a href="#how" className="pill-btn pill-glass">How it works</a>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="px-4 pb-8 pt-20 sm:px-8">
      <div className="mx-auto max-w-[1280px]">
        <div className="flex flex-col gap-8 text-sm text-muted sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-base font-medium text-ink">AI builds it. FORGE proves it.</p>
            <p className="mt-1 max-w-md">Every release must earn its proof. Brightpath Tutors and everyone in it are made up for this demo.</p>
          </div>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-6 gap-y-1">
              <li><a className="inline-flex min-h-11 items-center hover:text-ink" href="#how">How it works</a></li>
              <li><a className="inline-flex min-h-11 items-center hover:text-ink" href="#living-proof">Living Proof</a></li>
              <li><a className="inline-flex min-h-11 items-center hover:text-ink" href="#passport">The Passport</a></li>
              <li><a className="inline-flex min-h-11 items-center hover:text-ink" href="#questions">Questions</a></li>
              <li><Link className="inline-flex min-h-11 items-center font-medium text-ink" href="/demo/tour">Guided demo</Link></li>
            </ul>
          </nav>
        </div>
        <Logo fluid className="mt-14 h-auto w-full" markClass="text-accent" />
      </div>
    </footer>
  );
}
