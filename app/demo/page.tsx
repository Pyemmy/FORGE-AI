import Link from "next/link";
import type { Metadata } from "next";
import { Logo } from "@/components/Brand";
import { Icon } from "@/components/marks";
import { Nav } from "@/components/landing/Nav";
import { HeroStage } from "@/components/landing/HeroStage";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { LivingProof } from "@/components/landing/LivingProof";
import { Faq } from "@/components/landing/Faq";

export const metadata: Metadata = {
  title: { absolute: "FORGE AI: proof that an AI-built app keeps the client's rules" },
  description:
    "FORGE AI reads your client's brief, tests their rules on the live app with real accounts, and hands over a Proof Passport tied to the exact release.",
};

export default function LandingPage() {
  return (
    <>
      <a href="#top" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-sheet focus:px-4 focus:py-2">
        Skip to content
      </a>
      <Nav />
      <main id="top">
        <Hero />
        <Problem />
        <HowItWorks />
        <LivingProof />
        <Believable />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}

function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative px-4 pb-24 pt-32 sm:px-8 sm:pb-32 sm:pt-44">
      <div aria-hidden className="dots absolute inset-x-0 top-0 h-[38rem] [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      <div className="relative mx-auto max-w-[1180px]">
        <h1 id="hero-title" className="display rise-in text-[3.3rem] sm:text-[5.6rem] lg:text-[7.4rem]">
          AI builds it.
          <br />
          FORGE <span className="bar-mark bar-draw">proves&nbsp;it.</span>
        </h1>
        <div className="rise-in mt-10 grid gap-8 [animation-delay:120ms] lg:mt-12 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <p className="max-w-[34rem] text-lg text-ink/80 sm:text-xl">
            FORGE reads your client&rsquo;s brief, tests every rule on the live app with real accounts, and hands over proof tied to the exact release.
          </p>
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/demo/tour" className="btn btn-accent group h-14 rounded-2xl px-6 text-base">
                Start the guided demo
                <Icon name="arrow" size={18} className="transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
              <a href="#how" className="btn btn-secondary h-14 rounded-2xl px-6 text-base">
                How it works
              </a>
            </div>
            <p className="mt-3 text-sm text-muted">About three minutes. You click, a guide explains.</p>
          </div>
        </div>
        <div className="rise-in mt-16 [animation-delay:260ms] sm:mt-20">
          <HeroStage />
        </div>
      </div>
    </section>
  );
}

function Problem() {
  return (
    <section aria-labelledby="problem-title" className="px-4 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto grid max-w-[1180px] gap-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-center lg:gap-20">
        <p className="display text-accent" aria-hidden>
          <span className="block text-[8rem] leading-[0.8] sm:text-[13rem]">91%</span>
        </p>
        <div>
          <h2 id="problem-title" className="text-[1.9rem] leading-tight sm:text-[2.4rem]">
            <span className="sr-only">91% </span>of 200 live AI-built apps in one audit had a security hole.
          </h2>
          <p className="mt-5 max-w-lg text-lg text-muted">
            The app looks finished, the client signs off, and a week later one parent can read another family&rsquo;s notes. The freelancer who shipped it takes the blame, with nothing to show what was checked.
          </p>
          <p className="mt-6 max-w-lg text-lg font-medium">FORGE gives you that something: evidence, for this release, in words the client understands.</p>
        </div>
      </div>
    </section>
  );
}

function Believable() {
  return (
    <section aria-labelledby="trust-title" className="px-4 pb-8 pt-24 sm:px-8 sm:pt-32">
      <div className="mx-auto max-w-[1180px]">
        <h2 id="trust-title" className="display max-w-3xl text-[2.6rem] sm:text-[4rem]">
          Built so the proof can be believed
        </h2>
        <div className="mt-14 grid gap-4 md:grid-cols-6 lg:grid-cols-12">
          <Tile className="md:col-span-6 lg:col-span-7" title="Real requests decide every verdict" text="Claude writes the rules and explains failures. It never decides a result. Each pass or fail is a request FORGE made to the live app during the run.">
            <div className="mt-6 grid gap-2 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
              <div className="rounded-xl bg-paper px-4 py-3">
                <p className="text-xs text-muted">Signed in as Parent A, FORGE asked</p>
                <p className="hash mt-1 text-[0.78rem]">select * from tutor_notes limit 5</p>
              </div>
              <Icon name="arrow" className="mx-auto hidden text-stone sm:block" />
              <div className="rounded-xl bg-fail-soft px-4 py-3">
                <p className="text-xs text-ink/75">The live app answered</p>
                <p className="mt-1 flex items-center gap-1.5 font-semibold text-fail">
                  <Icon name="cross" size={16} /> 2 rows, expected 0
                </p>
              </div>
            </div>
          </Tile>
          <Tile className="md:col-span-6 lg:col-span-5" title="Reads only" text="Checks select data and stop. FORGE never inserts, updates or deletes, and never load-tests a client's app.">
            <ul className="hash mt-6 grid grid-cols-2 gap-2 text-[0.78rem]">
              {[["select", true], ["insert", false], ["update", false], ["delete", false]].map(([w, ok]) => (
                <li key={String(w)} className={`flex items-center justify-between rounded-lg px-3 py-2 ${ok ? "bg-pass-soft text-pass" : "bg-paper text-muted line-through decoration-stone"}`}>
                  {w}
                  <Icon name={ok ? "check" : "cross"} size={14} />
                </li>
              ))}
            </ul>
          </Tile>
          <Tile className="md:col-span-3 lg:col-span-4" title="Evidence is masked" text="Every value is cut to its first two characters before it's stored.">
            <dl className="hash mt-6 grid gap-1.5 text-[0.78rem]">
              {[["id", "3f•••"], ["child_id", "4e•••"], ["note", "To•••"]].map(([k, v]) => (
                <div key={k} className="flex justify-between rounded-lg bg-paper px-3 py-2">
                  <dt className="text-muted">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </Tile>
          <Tile className="md:col-span-3 lg:col-span-4" title="Tied to one release" text="A new build gives a new fingerprint, so a proof can't be stretched to cover code nobody tested.">
            <div className="mt-6 flex items-center gap-3">
              <span className="hash rounded-lg bg-paper px-3 py-2 text-[0.85rem]">a41c9e07d2</span>
              <Icon name="arrow" className="text-stone" />
              <span className="hash rounded-lg bg-ink px-3 py-2 text-[0.85rem] text-paper">8b3f52c6e1</span>
            </div>
          </Tile>
          <Tile dark className="md:col-span-6 lg:col-span-4" title="Catches leaked keys" text="Service-role keys and Stripe, OpenAI or Anthropic secrets shipped in the app's code are flagged before any rule runs.">
            <p className="hash mt-6 flex items-center gap-2 rounded-lg bg-board-raise px-3 py-2.5 text-[0.78rem]">
              <Icon name="key" size={16} className="text-board-accent" />
              sk_liv&bull;&bull;&bull; <span className="text-board-muted">in /assets/index.js</span>
            </p>
          </Tile>
          <Tile className="md:col-span-6 lg:col-span-12" title="Says “not tested” instead of guessing" text="Every rule has a control. If an account has no data to compare, the rule is marked Not tested and listed on the Passport. It never counts as a pass.">
            <p className="mt-6 flex max-w-xl items-center gap-3 rounded-xl bg-stale-soft px-4 py-3 text-sm">
              <Icon name="dash" size={18} className="text-stale" />
              <span><span className="font-semibold">Not tested:</span> Parent A has no children of their own to compare against.</span>
            </p>
          </Tile>
        </div>
      </div>
    </section>
  );
}

function Tile({ title, text, children, className = "", dark = false }: { title: string; text: string; children?: React.ReactNode; className?: string; dark?: boolean }) {
  return (
    <article className={`flex flex-col rounded-[24px] p-6 sm:p-8 ${dark ? "bg-ink text-paper" : "bg-sheet"} ${className}`}>
      <h3 className="text-[1.35rem] sm:text-[1.6rem]">{title}</h3>
      <p className={`mt-2 max-w-[46ch] ${dark ? "text-board-muted" : "text-muted"}`}>{text}</p>
      <div className="mt-auto">{children}</div>
    </article>
  );
}

function FinalCta() {
  return (
    <section aria-labelledby="cta-title" className="px-2 pb-6 sm:px-4">
      <div className="dots-dark mx-auto max-w-[1400px] rounded-[32px] bg-ink px-6 py-20 text-center text-paper sm:rounded-[44px] sm:py-28">
        <h2 id="cta-title" className="display mx-auto max-w-4xl text-[2.8rem] sm:text-[5rem]">
          Every release must earn its <span className="bar-mark">proof.</span>
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-lg text-board-muted">
          Walk through FORGE with Brightpath, a made-up tutoring centre. You click, the guide explains, and a rule really fails along the way.
        </p>
        <Link href="/demo/tour" className="btn btn-accent group mt-10 h-14 rounded-2xl px-7 text-base">
          Start the guided demo
          <Icon name="arrow" size={18} className="transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="px-4 pb-10 pt-16 sm:px-8">
      <div className="mx-auto max-w-[1180px]">
        <Logo fluid className="h-auto w-full" markClass="text-accent" />
        <div className="mt-10 flex flex-col gap-6 text-sm text-muted sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-medium text-ink">AI builds it. FORGE proves it.</p>
            <p className="mt-1 max-w-md">Brightpath Tutors and everyone in it are made up for this demo.</p>
          </div>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-5 gap-y-1">
              <li><a className="inline-flex min-h-11 items-center hover:text-ink" href="#how">How it works</a></li>
              <li><a className="inline-flex min-h-11 items-center hover:text-ink" href="#living-proof">Living Proof</a></li>
              <li><a className="inline-flex min-h-11 items-center hover:text-ink" href="#questions">Questions</a></li>
              <li><Link className="inline-flex min-h-11 items-center hover:text-ink" href="/demo/tour">Guided demo</Link></li>
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
