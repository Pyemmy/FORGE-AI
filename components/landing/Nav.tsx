"use client";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { BrandMark } from "@/components/Brand";
import { Icon } from "@/components/marks";
import { LINKS } from "./content";
import { Cta } from "./ui";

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

function House({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z" />
    </svg>
  );
}

const ITEMS = [{ href: "#home", label: "Home" }, ...LINKS];

/**
 * The section you are in: the last linked one whose top has passed 40% of the way down the screen.
 * The links are in page order, so scrolling down only ever moves the highlight one step to the right.
 */
function useActive(): string {
  const [active, setActive] = useState("#home");
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      let now = "#home";
      for (const l of ITEMS) {
        const el = document.querySelector(l.href);
        if (el && el.getBoundingClientRect().top <= line) now = l.href;
      }
      setActive(now);
    };
    const on = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return active;
}

/** The pinched join between two capsules of the nav, so they read as one soft shape. */
function Bridge({ className = "" }: { className?: string }) {
  return <span aria-hidden className={`nav-bridge relative z-0 -mx-[10px] h-full w-7 shrink-0 bg-ink ${className}`} />;
}

/**
 * A dark capsule: the mark, the sections with a white pill that slides to the one in view, and the demo.
 * On phones: the mark, a Menu button and a round arrow to the demo.
 */
export function Nav() {
  const active = useActive();
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const pill = useRef<HTMLLIElement>(null);

  // The reading line along the top is written straight to the page: scrolling never re-renders the nav.
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    };
    const on = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // The white pill slides under the section in view.
  const place = useCallback(() => {
    const ul = list.current;
    const p = pill.current;
    if (!ul || !p) return;
    // Measure the list item: the link's own offset is relative to it, not to the list.
    const li = ul.querySelector<HTMLElement>(`a[href="${active}"]`)?.parentElement;
    if (!li) return;
    p.style.width = `${li.offsetWidth}px`;
    p.style.transform = `translateX(${li.offsetLeft}px)`;
  }, [active]);
  useLayoutEffect(place, [place]);
  useEffect(() => {
    window.addEventListener("resize", place);
    // Fonts arriving late change the widths.
    document.fonts?.ready.then(place).catch(() => {});
    return () => window.removeEventListener("resize", place);
  }, [place]);

  // The phone menu: Escape closes it, the page behind stays still, focus moves in and comes back.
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
      if (window.innerWidth >= 1024) setOpen(false);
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
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
      <span ref={bar} aria-hidden className="absolute left-0 top-0 h-[2px] w-full origin-left bg-accent" style={{ transform: "scaleX(0)" }} />

      {/* the dimmed page behind the phone menu */}
      <div
        aria-hidden
        onClick={() => setOpen(false)}
        className={`fixed inset-0 bg-ink/30 transition-opacity duration-300 lg:hidden ${open ? "pointer-events-auto opacity-100" : "opacity-0"}`}
      />

      <div className="relative flex justify-center px-3 pt-3 sm:pt-4">
        {/* Separate capsules joined by soft pinches, as on a studio site: the mark, the sections, the demo. */}
        <nav aria-label="Main" className="pointer-events-auto flex h-14 items-center text-white lg:h-16">
          <a
            href="#top"
            onClick={home}
            aria-label="FORGE AI, back to the top"
            className="relative z-10 grid h-14 w-14 shrink-0 place-items-center rounded-full bg-ink transition-colors hover:bg-ink-2 lg:h-16 lg:w-16"
          >
            <BrandMark size={22} className="text-accent lg:hidden" />
            <BrandMark size={26} className="hidden text-accent lg:block" />
          </a>
          <Bridge />

          {/* wide screens: the sections, with a white pill under the one you are in */}
          <div className="relative z-10 hidden h-16 items-center rounded-full bg-ink p-[7px] lg:flex">
            <ul ref={list} className="relative flex h-full items-center rounded-full border border-white/10 p-[3px]">
              <li ref={pill} aria-hidden className="absolute bottom-[3px] left-0 top-[3px] rounded-full bg-white transition-[transform,width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]" />
              {ITEMS.map((l, i) => {
                const on = active === l.href;
                const nextOn = ITEMS[i + 1]?.href === active;
                return (
                  <li key={l.href} className="relative flex h-full items-center">
                    <a
                      href={l.href}
                      onClick={l.href === "#home" ? home : undefined}
                      aria-current={on ? "location" : undefined}
                      className={`relative inline-flex h-full items-center gap-2 rounded-full px-[18px] text-[0.98rem] font-medium tracking-[-0.005em] transition-colors duration-300 ${on ? "text-ink" : "text-white/70 hover:text-white"}`}
                    >
                      {l.href === "#home" && <House size={17} />}
                      {l.label}
                    </a>
                    {/* a hairline between sections, hidden where it would touch the pill */}
                    {i < ITEMS.length - 1 && (
                      <span aria-hidden className={`h-5 w-px bg-white/15 transition-opacity duration-300 ${on || nextOn ? "opacity-0" : "opacity-100"}`} />
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
          <Bridge className="hidden lg:block" />
          <div className="relative z-10 hidden h-16 items-center rounded-full bg-ink p-[10px] lg:flex">
            <Cta href="/demo/tour" small>
              Try the demo
            </Cta>
          </div>

          {/* phones and tablets: the menu, then the demo */}
          <div className="relative z-10 flex h-14 items-center rounded-full bg-ink p-[6px] lg:hidden">
            <button
              ref={button}
              type="button"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((o) => !o)}
              className="inline-flex h-full items-center gap-3 rounded-full border border-white/10 pl-5 pr-4 text-[1rem] font-medium"
            >
              {open ? "Close" : "Menu"}
              <span aria-hidden className="relative block h-3 w-4">
                <span className={`absolute left-0 top-0 h-[1.75px] w-full rounded-full bg-current transition-transform duration-300 ${open ? "translate-y-[5px] rotate-45" : ""}`} />
                <span className={`absolute bottom-0 left-0 h-[1.75px] w-full rounded-full bg-current transition-transform duration-300 ${open ? "-translate-y-[5.25px] -rotate-45" : ""}`} />
              </span>
            </button>
          </div>
          <Bridge className="lg:hidden" />
          <div className="relative z-10 grid h-14 w-14 place-items-center rounded-full bg-ink lg:hidden">
            <Link href="/demo/tour" aria-label="Start the guided demo" className="grid h-11 w-11 place-items-center rounded-full bg-accent-strong text-white transition-colors hover:bg-rust">
              <Icon name="arrow" size={18} />
            </Link>
          </div>
        </nav>

        {/* phones: a dark panel drops out of the capsule */}
        <div
          id="mobile-menu"
          ref={panel}
          inert={!open}
          className={`pointer-events-auto absolute inset-x-3 top-[calc(100%+0.5rem)] origin-top rounded-[30px] bg-ink p-2 text-white transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] lg:hidden ${
            open ? "scale-100 opacity-100" : "pointer-events-none -translate-y-3 scale-[0.97] opacity-0"
          }`}
        >
          <ul>
            {ITEMS.map((l) => {
              const on = active === l.href;
              return (
                <li key={l.href}>
                  <a
                    href={l.href}
                    onClick={l.href === "#home" ? home : () => setOpen(false)}
                    aria-current={on ? "location" : undefined}
                    className={`flex min-h-[3.5rem] items-center gap-3 rounded-full px-5 text-[1.3rem] font-medium tracking-[-0.015em] transition-colors ${on ? "bg-white text-ink" : "text-white/85 hover:bg-white/10"}`}
                  >
                    {l.href === "#home" && <House size={19} />}
                    {l.label}
                  </a>
                </li>
              );
            })}
          </ul>
          <div className="mt-2 border-t border-white/10 px-1 pb-1 pt-3">
            <Cta href="/demo/tour" className="w-full [&>.cta-pill]:flex-1">
              Start the guided demo
            </Cta>
            <p className="pb-1 pt-3 text-center text-[0.85rem] text-white/60">About three minutes. No sign-up.</p>
          </div>
        </div>
      </div>
    </header>
  );
}

/** Phones: the demo button waits at the bottom once the hero has gone, and steps aside for the ending. */
export function StickyCta() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let frame = 0;
    let past = false;
    let ending = false;
    const sync = () => setShow(past && !ending);
    const read = () => {
      frame = 0;
      const now = window.scrollY > window.innerHeight * 0.9;
      if (now !== past) {
        past = now;
        sync();
      }
    };
    const on = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    // Hidden while the invitation card or the footer is on screen: they carry the same action.
    const seen = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const x of entries) {
        if (x.isIntersecting) seen.add(x.target);
        else seen.delete(x.target);
      }
      ending = seen.size > 0;
      sync();
    });
    document.querySelectorAll("[data-end]").forEach((el) => io.observe(el));
    read();
    window.addEventListener("scroll", on, { passive: true });
    return () => {
      window.removeEventListener("scroll", on);
      if (frame) cancelAnimationFrame(frame);
      io.disconnect();
    };
  }, []);
  return (
    <div
      inert={!show}
      className={`fixed inset-x-3 bottom-3 z-40 rounded-full bg-ink p-1.5 transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] lg:hidden ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-[140%] opacity-0"
      }`}
    >
      <Cta href="/demo/tour" className="w-full [&>.cta-pill]:flex-1">
        Start the guided demo
      </Cta>
    </div>
  );
}
