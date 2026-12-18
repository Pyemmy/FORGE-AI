import type { Metadata } from "next";
import { openGraph } from "@/lib/seo";
import { Nav, StickyCta } from "@/components/landing/Nav";
import { Hero } from "@/components/landing/Hero";
import { RuleTicker, Statement, Figures } from "@/components/landing/Problem";
import { UseCases } from "@/components/landing/UseCases";
import { PassportHang, Process } from "@/components/landing/Process";
import { Trust } from "@/components/landing/Showcase";
import { LivingProof } from "@/components/landing/LivingProof";
import { Faq } from "@/components/landing/Faq";
import { Closing, Footer } from "@/components/landing/Closing";
import { Intro } from "@/components/landing/ui";

const TITLE = "FORGE AI: proof that the app you built keeps your client's rules";
const DESCRIPTION =
  "FORGE AI checks that the app you built for a client keeps their rules, explains anything that breaks, and gives them a Proof Passport they can open on their phone.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  openGraph: openGraph({ title: TITLE, description: DESCRIPTION, path: "/" }),
};

export default function LandingPage() {
  return (
    <div className="relative min-h-dvh bg-ink">
      <Intro />
      <a href="#top" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-sheet focus:px-4 focus:py-2">
        Skip to content
      </a>
      <Nav />
      {/* The page is a light sheet with round bottom corners. On wide screens it lifts away to show the footer pinned underneath. */}
      <div id="sheet" className="relative z-10 rounded-b-[28px] bg-paper sm:rounded-b-[44px]">
        <main id="top">
          <Hero />
          <RuleTicker />
          <UseCases />
          <Statement />
          <Figures />
          <Process />
          <PassportHang />
          <Trust />
          <LivingProof />
          <Faq />
        </main>
        <Closing />
      </div>
      <Footer />
      <StickyCta />
    </div>
  );
}
