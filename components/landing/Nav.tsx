"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/Brand";
import { Icon } from "@/components/marks";

const LINKS = [
  { href: "#how", label: "How it works" },
  { href: "#living-proof", label: "Living Proof" },
  { href: "#questions", label: "Questions" },
];

/** A floating bar that firms up once the page scrolls, so it never fights the hero. */
export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (hit) setActive(`#${hit.target.id}`);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: [0, 0.2, 0.6] },
    );
    LINKS.forEach((l) => {
      const el = document.querySelector(l.href);
      if (el) io.observe(el);
    });
    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
      <nav
        aria-label="Main"
        className={`pointer-events-auto mx-auto flex h-16 max-w-[1180px] items-center gap-4 rounded-[18px] pl-5 pr-2 transition-[background-color,box-shadow,border-color] duration-300 ${
          scrolled ? "border border-line bg-sheet/95 shadow-[0_12px_32px_-20px_rgba(17,18,20,0.45)] backdrop-blur-md" : "border border-transparent bg-transparent"
        }`}
      >
        <Link href="/demo" aria-label="FORGE AI, back to the top" className="inline-flex min-h-11 items-center rounded-sm">
          <Logo height={19} markClass="text-accent" />
        </Link>
        <ul className="ml-6 hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                aria-current={active === l.href ? "location" : undefined}
                className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium transition-colors duration-200 ${
                  active === l.href ? "bg-ink text-paper" : "text-ink/75 hover:bg-paper-2 hover:text-ink"
                }`}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <Link href="/demo/tour" className="btn btn-accent group ml-auto rounded-[12px] px-4 sm:px-5">
          <span className="sm:hidden">Try the demo</span>
          <span className="hidden sm:inline">Start the guided demo</span>
          <Icon name="arrow" size={16} className="transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
      </nav>
    </header>
  );
}
