"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Logo } from "@/components/Brand";
import { Icon } from "@/components/marks";
import { LINKS } from "./content";

/** Back to the very top, without leaving a #hash behind. */
export function toTop(e: MouseEvent) {
  e.preventDefault();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  history.replaceState(null, "", window.location.pathname);
}

/** A link that glides back to the hero. */
export function TopLink({ className = "", label, children }: { className?: string; label: string; children: ReactNode }) {
  return (
    <a href="#top" onClick={toTop} aria-label={label} className={className}>
      {children}
    </a>
  );
}

/** One floating pill: logo, sections, the demo. On phones the sections fold into a menu. */
export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  // Scroll: the progress line is written straight to the page, so scrolling never re-renders the nav.
  useEffect(() => {
    let frame = 0;
    let was = false;
    const read = () => {
      frame = 0;
      const y = window.scrollY;
      const now = y > 16;
      if (now !== was) {
        was = now;
        setScrolled(now);
      }
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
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

  // The menu: Escape closes it, the page behind stays still, focus moves in and comes back.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    panel.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onWide = () => {
      if (window.innerWidth >= 768) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onWide);
    const btn = button.current;
    return () => {
      root.style.overflow = before;
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onWide);
      btn?.focus({ preventScroll: true });
    };
  }, [open]);

  const home = (e: MouseEvent) => {
    setOpen(false);
    toTop(e);
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 sm:pt-5">
      {/* the dimmed page behind the menu */}
      <div
        aria-hidden
        onClick={() => setOpen(false)}
        className={`fixed inset-0 bg-ink/25 transition-opacity duration-300 md:hidden ${open ? "pointer-events-auto opacity-100" : "opacity-0"}`}
      />

      <div className="relative w-full max-w-[860px]">
        <nav
          aria-label="Main"
          className={`pointer-events-auto relative flex h-[3.6rem] w-full items-center gap-2 overflow-hidden rounded-full border pl-5 pr-1.5 transition-[background-color,border-color] duration-300 ${
            scrolled || open ? "border-line bg-white" : "border-white/70 bg-white/80"
          }`}
        >
          <a href="#top" onClick={home} aria-label="FORGE AI, back to the top" className="inline-flex min-h-11 shrink-0 items-center rounded-full">
            <Logo height={17} markClass="text-accent" />
          </a>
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
          <Link href="/demo/tour" className="pill-btn pill-accent group ml-auto hidden min-h-[2.75rem] min-[380px]:inline-flex md:ml-0">
            Try the demo
            <span className="nub h-7 w-7 bg-white/20"><Icon name="arrow" size={15} /></span>
          </Link>
          <button
            ref={button}
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close the menu" : "Open the menu"}
            onClick={() => setOpen((o) => !o)}
            className="ml-auto grid h-11 w-11 shrink-0 place-items-center rounded-full bg-paper-2 text-ink transition-colors hover:bg-line-soft min-[380px]:ml-0 md:hidden"
          >
            <span aria-hidden className="relative block h-3 w-[18px]">
              <span className={`absolute left-0 top-0 h-[2px] w-full rounded-full bg-current transition-transform duration-300 ${open ? "translate-y-[5px] rotate-45" : ""}`} />
              <span className={`absolute bottom-0 left-0 h-[2px] w-full rounded-full bg-current transition-transform duration-300 ${open ? "-translate-y-[5px] -rotate-45" : ""}`} />
            </span>
          </button>
          <span ref={bar} aria-hidden className="absolute inset-x-6 bottom-0 h-[2px] origin-left rounded-full bg-accent/80" style={{ transform: "scaleX(0)" }} />
        </nav>

        {/* phones: the menu drops out of the pill */}
        <div
          id="mobile-menu"
          ref={panel}
          inert={!open}
          className={`pointer-events-auto absolute inset-x-0 top-[calc(100%+0.5rem)] origin-top rounded-[28px] border border-line bg-white p-2 transition-[opacity,transform] duration-300 md:hidden ${
            open ? "scale-100 opacity-100" : "pointer-events-none -translate-y-2 scale-[0.98] opacity-0"
          }`}
        >
          <ul>
            {LINKS.map((l, i) => (
              <li key={l.href} className={i ? "border-t border-line-soft" : ""}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  aria-current={active === l.href ? "location" : undefined}
                  className="flex min-h-[3.75rem] items-center justify-between rounded-[20px] px-4 text-[1.35rem] font-semibold tracking-[-0.02em] transition-colors hover:bg-paper"
                >
                  <span className="flex items-center gap-3">
                    <span aria-hidden className={`h-2 w-2 rounded-full ${active === l.href ? "bg-accent" : "bg-line"}`} />
                    {l.label}
                  </span>
                  <Icon name="chevron" size={18} className="text-ink/40" />
                </a>
              </li>
            ))}
          </ul>
          <Link href="/demo/tour" onClick={() => setOpen(false)} className="pill-btn pill-accent group mt-2 flex w-full justify-between">
            Start the guided demo
            <span className="nub bg-white/20"><Icon name="arrow" size={15} /></span>
          </Link>
          <p className="px-4 pb-2 pt-3 text-center text-sm text-muted">About three minutes. No sign-up.</p>
        </div>
      </div>
    </header>
  );
}
