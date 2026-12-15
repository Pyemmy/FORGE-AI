"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/Brand";
import { Icon } from "@/components/marks";

const LINKS = [
  { href: "#how", label: "How it works" },
  { href: "#living-proof", label: "Living Proof" },
  { href: "#passport", label: "The Passport" },
  { href: "#questions", label: "Questions" },
];

/** One floating pill: logo, sections, the demo. It firms up once the page moves. */
export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      setScrolled(window.scrollY > 16);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? window.scrollY / max : 0);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (hit) setActive(`#${hit.target.id}`);
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    LINKS.forEach((l) => {
      const el = document.querySelector(l.href);
      if (el) io.observe(el);
    });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
      io.disconnect();
    };
  }, []);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-4 sm:pt-6">
      <nav
        aria-label="Main"
        className={`pointer-events-auto relative flex h-[3.6rem] w-full max-w-[860px] items-center gap-2 overflow-hidden rounded-full border pl-5 pr-1.5 transition-[background-color,box-shadow,border-color] duration-300 ${
          scrolled ? "border-line-soft bg-white/88 shadow-[0_18px_40px_-24px_rgba(17,18,20,0.5)] backdrop-blur-xl" : "border-white/70 bg-white/70 backdrop-blur-md"
        }`}
      >
        <Link href="/demo" aria-label="FORGE AI, back to the top" className="inline-flex min-h-11 shrink-0 items-center rounded-full">
          <Logo height={17} markClass="text-accent" />
        </Link>
        <ul className="mx-auto hidden items-center md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                aria-current={active === l.href ? "location" : undefined}
                className={`inline-flex min-h-10 items-center rounded-full px-3.5 text-[0.9rem] font-medium transition-colors duration-200 ${
                  active === l.href ? "bg-paper-2 text-ink" : "text-ink/70 hover:text-ink"
                }`}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <Link href="/demo/tour" className="pill-btn pill-accent group ml-auto min-h-[2.75rem] pr-2 md:ml-0">
          Try the demo
          <span className="nub h-7 w-7 bg-white/20"><Icon name="arrow" size={15} /></span>
        </Link>
        <span aria-hidden className="absolute inset-x-6 bottom-0 h-[2px] origin-left rounded-full bg-accent/80" style={{ transform: `scaleX(${progress})` }} />
      </nav>
    </header>
  );
}
