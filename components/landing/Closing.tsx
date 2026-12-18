"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BrandMark, WORD } from "@/components/Brand";
import { Icon } from "@/components/marks";
import { LINKS } from "./content";
import { useReducedMotion, useScrollFrame } from "./hooks";
import { TopLink } from "./Nav";
import { Cta } from "./ui";

/** The invitation: a dark card that grows into place as it comes up the screen. */
function Invite() {
  const card = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useScrollFrame(card, "through", (p) => {
    if (reduced || !card.current) return;
    const k = Math.min(1, p / 0.3);
    const e = 1 - Math.pow(1 - k, 3);
    card.current.style.transform = `translateY(${((1 - e) * 48).toFixed(1)}px) scale(${(0.9 + 0.1 * e).toFixed(4)})`;
  });
  return (
    <section id="closing" data-end aria-labelledby="cta-title" className="px-2 pt-14 sm:px-3 sm:pt-20">
      <div
        ref={card}
        className="grid-fine relative isolate origin-top overflow-hidden rounded-[28px] bg-ink px-6 pb-24 pt-24 text-center text-paper [will-change:transform] sm:rounded-[40px] sm:px-12 sm:pb-32 sm:pt-32"
        style={{ transform: reduced ? undefined : "translateY(48px) scale(0.9)" }}
      >
        <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-[radial-gradient(60%_60%_at_50%_85%,rgba(216,90,48,0.3)_0%,rgba(216,90,48,0)_100%)]" />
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
    </section>
  );
}

/** "Brief, the mark, Proof": the product in two words, and the last thing on the page before the footer. */
function Wordmark() {
  const row = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  useScrollFrame(row, "through", (p) => {
    if (reduced || !mark.current) return;
    mark.current.style.transform = `rotateY(${(p * 540).toFixed(1)}deg)`;
  });
  return (
    <div ref={row} className="mx-auto max-w-[1320px] px-5 pb-16 pt-20 sm:px-8 sm:pb-24 sm:pt-28">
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

/** The end of the light page: the invitation, then the sign-off. The footer sits underneath. */
export function Closing() {
  return (
    <>
      <Invite />
      <Wordmark />
    </>
  );
}

// The letters of the wordmark, in the logo's own units (the mark is left out: it sits at the footer's top).
const BOX = { x0: 191.9, x1: 773, y0: 16.6, y1: 116.7 };
const GLOW = [242, 106, 61] as const;
const DOT = [244, 244, 241] as const;

/**
 * FORGE AI in a field of dots, as wide as the screen. Each dot is drawn whole when its centre falls
 * inside a letter, so the edges step like a sign made of bulbs. The dots fill in once, left to right,
 * the first time the word comes into view; after that a pointer warms the dots near it.
 * Painted on a canvas: nothing runs while the pointer is still.
 */
function DotWord() {
  const wrap = useRef<HTMLDivElement>(null);
  const cvs = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = cvs.current;
    const box = wrap.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !box || !ctx) return;
    const word = new Path2D(WORD);
    const base = document.createElement("canvas");
    const bctx = base.getContext("2d");
    if (!bctx) return;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let pitch = 4;
    let r = 1.4;
    let cols = 0;
    let rows = 0;
    let cells = new Uint8Array(0); // 1 where a dot sits, row by row
    let delay = new Float32Array(0); // when each dot starts to appear during the fill-in, 0..0.7
    let fill = reduced ? 1 : 0; // fill-in progress
    let started = reduced;
    let pointer: { x: number; y: number } | null = null;
    let frame = 0;

    const layout = () => {
      w = box.clientWidth;
      if (!w) return;
      const phone = w < 640;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      pitch = Math.max(2.8, w / 210);
      r = pitch * 0.36;
      const scale = w / (BOX.x1 - BOX.x0);
      const full = (BOX.y1 - BOX.y0) * scale;
      // Wider screens let the footer's bottom edge cut the letters' feet, as if they stood below it.
      h = Math.round(phone ? full : full * 0.9);
      cols = Math.floor(w / pitch);
      rows = Math.floor(h / pitch);
      const ox = (w - cols * pitch) / 2;
      cells = new Uint8Array(cols * rows);
      delay = new Float32Array(cols * rows);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const x = ox + (i + 0.5) * pitch;
          const y = (j + 0.5) * pitch;
          if (ctx.isPointInPath(word, BOX.x0 + x / scale, BOX.y0 + y / scale)) {
            const k = j * cols + i;
            cells[k] = 1;
            const noise = Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1;
            delay[k] = 0.58 * (x / w) + 0.12 * noise;
          }
        }
      }
      canvas.style.height = `${h}px`;
      for (const c of [canvas, base]) {
        c.width = Math.round(w * dpr);
        c.height = Math.round(h * dpr);
      }
      // The resting word, painted once and copied on every frame after.
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bctx.fillStyle = `rgb(${DOT.join(",")})`;
      bctx.beginPath();
      each((x, y) => {
        bctx.moveTo(x + r, y);
        bctx.arc(x, y, r, 0, Math.PI * 2);
      });
      bctx.fill();
    };

    const each = (fn: (x: number, y: number, k: number) => void) => {
      const ox = (w - cols * pitch) / 2;
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const k = j * cols + i;
          if (cells[k]) fn(ox + (i + 0.5) * pitch, (j + 0.5) * pitch, k);
        }
      }
    };

    const paint = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (fill >= 1) {
        ctx.drawImage(base, 0, 0);
      } else {
        // Still filling in: each dot grows from nothing once the sweep reaches it.
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = `rgb(${DOT.join(",")})`;
        ctx.beginPath();
        each((x, y, k) => {
          const q = Math.min(1, Math.max(0, (fill - (delay[k] ?? 0)) / 0.3));
          if (q <= 0) return;
          const rr = r * (1 - Math.pow(1 - q, 3));
          ctx.moveTo(x + rr, y);
          ctx.arc(x, y, rr, 0, Math.PI * 2);
        });
        ctx.fill();
      }
      if (!pointer || fill < 1) return;
      // Near the pointer, dots swell a little and warm to the brand orange.
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const reach = pitch * 12;
      const ox = (w - cols * pitch) / 2;
      const i0 = Math.max(0, Math.floor((pointer.x - reach - ox) / pitch));
      const i1 = Math.min(cols - 1, Math.ceil((pointer.x + reach - ox) / pitch));
      const j0 = Math.max(0, Math.floor((pointer.y - reach) / pitch));
      const j1 = Math.min(rows - 1, Math.ceil((pointer.y + reach) / pitch));
      for (let j = j0; j <= j1; j++) {
        for (let i = i0; i <= i1; i++) {
          if (!cells[j * cols + i]) continue;
          const x = ox + (i + 0.5) * pitch;
          const y = (j + 0.5) * pitch;
          const d = Math.hypot(x - pointer.x, y - pointer.y);
          if (d >= reach) continue;
          const t = 1 - d / reach;
          const f = t * t * (3 - 2 * t);
          const mix = (a: number, b: number) => Math.round(a + (b - a) * f);
          ctx.fillStyle = `rgb(${mix(DOT[0], GLOW[0])},${mix(DOT[1], GLOW[1])},${mix(DOT[2], GLOW[2])})`;
          ctx.beginPath();
          ctx.arc(x, y, r * (1 + 0.5 * f), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0;
        paint();
      });
    };

    // The fill-in starts once a third of the word is actually showing. The footer can sit pinned
    // behind the page on wide screens, so "on screen" means below the page's bottom edge too.
    let t0 = 0;
    const run = (now: number) => {
      if (!t0) t0 = now;
      fill = Math.min(1, (now - t0) / 1300);
      paint();
      if (fill < 1) frame = requestAnimationFrame(run);
      else frame = 0;
    };
    const look = () => {
      if (started) return;
      const c = canvas.getBoundingClientRect();
      const sheet = document.getElementById("sheet")?.getBoundingClientRect().bottom ?? -Infinity;
      const top = Math.max(c.top, sheet, 0);
      const bottom = Math.min(c.bottom, window.innerHeight);
      if (bottom - top > c.height * 0.33) {
        started = true;
        window.removeEventListener("scroll", onScroll);
        if (frame) cancelAnimationFrame(frame);
        frame = requestAnimationFrame(run);
      }
    };
    let ticking = 0;
    const onScroll = () => {
      if (!ticking) ticking = requestAnimationFrame(() => {
        ticking = 0;
        look();
      });
    };

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const move = (e: PointerEvent) => {
      if (!fine || reduced) return;
      const c = canvas.getBoundingClientRect();
      pointer = { x: e.clientX - c.left, y: e.clientY - c.top };
      schedule();
    };
    const leave = () => {
      pointer = null;
      schedule();
    };

    layout();
    paint();
    // Only a change of width redraws: setting a canvas's size wipes it, and the height follows the width.
    const ro = new ResizeObserver(() => {
      if (box.clientWidth === w) return;
      layout();
      paint();
    });
    ro.observe(box);
    if (!started) {
      window.addEventListener("scroll", onScroll, { passive: true });
      look();
    }
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerleave", leave);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerleave", leave);
      if (frame) cancelAnimationFrame(frame);
      if (ticking) cancelAnimationFrame(ticking);
    };
  }, [reduced]);

  return (
    <div ref={wrap} aria-hidden className="mt-12 px-3 sm:mt-16 sm:px-4">
      <canvas ref={cvs} className="block w-full" />
    </div>
  );
}

function NorthEast() {
  return (
    <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth={1.4} aria-hidden className="text-white/55 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
      <path d="M3 9 9 3M4 3h5v5" />
    </svg>
  );
}

const PAGE = [{ href: "#home", label: "Home" }, ...LINKS];
const BUILDERS = [
  { href: "https://lovable.dev", label: "Lovable" },
  { href: "https://bolt.new", label: "Bolt" },
];

/**
 * The footer, after the studio site the client pointed to: a mono line of who we are, three
 * columns, a hairline row, then the name in dots, wide as the screen. On wide screens it waits
 * pinned under the page, which lifts away to show it.
 */
export function Footer() {
  const foot = useRef<HTMLElement>(null);
  const [fits, setFits] = useState(false);
  useEffect(() => {
    // Pin it under the page only when the whole footer fits on screen; otherwise its top would never show.
    const check = () => {
      const el = foot.current;
      if (el) setFits(window.innerWidth >= 1024 && el.offsetHeight <= window.innerHeight);
    };
    check();
    const ro = new ResizeObserver(check);
    if (foot.current) ro.observe(foot.current);
    window.addEventListener("resize", check);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", check);
    };
  }, []);

  const link = "inline-flex min-h-9 items-center text-[1.02rem] font-medium text-white transition-colors hover:text-board-accent lg:min-h-10 lg:text-[1.08rem]";

  return (
    <footer
      ref={foot}
      id="footer"
      data-end
      className={`grid-fine z-0 overflow-hidden bg-ink text-paper ${fits ? "sticky bottom-0" : "relative"}`}
    >
      <div className="mx-auto max-w-[1320px] px-5 pt-16 sm:px-8 sm:pt-20 lg:pt-24">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1.25fr] lg:gap-8">
          <div>
            <BrandMark size={44} className="text-board-accent" />
            <p className="foot-mono mt-6 text-white">FORGE AI &middot; Proof for AI-built apps</p>
            <p className="foot-mono mt-3 text-white/50">&copy;2026 &middot; All rights reserved</p>
          </div>

          <div className="grid grid-cols-2 gap-8 lg:contents">
            <nav aria-label="On this page">
              <p className="foot-mono text-white/45">On this page</p>
              <ul className="mt-4">
                {PAGE.map((l) => (
                  <li key={l.href}>
                    <a className={link} href={l.href}>
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <nav aria-label="Made for apps built in">
              <p className="foot-mono text-white/45">For apps built in</p>
              <ul className="mt-4">
                {BUILDERS.map((l) => (
                  <li key={l.href}>
                    <a className={`group gap-1.5 ${link}`} href={l.href} target="_blank" rel="noopener noreferrer">
                      {l.label}
                      <NorthEast />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div>
            <p className="foot-mono text-white/45">Try it</p>
            <p className="mt-5 text-[1.02rem] font-medium text-white lg:text-[1.08rem]">The guided demo</p>
            <p className="mt-2 text-[1.02rem] text-white/60 lg:text-[1.08rem]">About three minutes. No sign-up.</p>
            <Cta href="/demo/tour" small className="mt-7">
              Start the demo
            </Cta>
          </div>
        </div>

        <div className="mt-14 flex items-start justify-between gap-6 border-t border-white/12 pt-6 sm:mt-20">
          <p className="foot-mono text-white/75">
            Brightpath is made up
            <br className="sm:hidden" /> for this demo
          </p>
          <TopLink label="Back to the top" className="foot-mono group inline-flex shrink-0 items-center gap-1.5 text-white transition-colors hover:text-board-accent">
            Back to top
            <Icon name="arrow" size={13} className="-rotate-90 transition-transform duration-300 group-hover:-translate-y-0.5" />
          </TopLink>
        </div>
      </div>

      <DotWord />
    </footer>
  );
}
