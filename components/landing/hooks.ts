"use client";
import { useEffect, useRef, useState, type RefObject } from "react";

/** True once the element has been on screen (never flips back). */
export function useSeen(ref: RefObject<Element | null>, threshold = 0.25): boolean {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, threshold, seen]);
  return seen;
}

/** True while the element is on screen. */
export function useInView(ref: RefObject<Element | null>, rootMargin = "0px"): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => setOn(entries.some((e) => e.isIntersecting)), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);
  return on;
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(m.matches);
    const on = () => setReduced(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return reduced;
}

/**
 * Calls `onFrame` with the element's scroll position as 0..1, at most once per frame, without
 * re-rendering. Write continuous values (a line's length, a bar's fill) straight to the page in
 * `onFrame`, and keep state only for values that change in steps.
 * "through": 0 when its top meets the bottom of the screen, 1 when its bottom leaves the top.
 * "pinned": 0 when its top reaches the top of the screen, 1 when its bottom reaches the bottom
 * (for tall sections with a sticky stage inside).
 * "tip": how much of the element is above a line 62% down the screen (for a line drawn as you read).
 */
export function useScrollFrame(ref: RefObject<Element | null>, kind: "through" | "pinned" | "tip", onFrame: (p: number) => void): void {
  const cb = useRef(onFrame);
  useEffect(() => {
    cb.current = onFrame;
  });
  useEffect(() => {
    let frame = 0;
    let last = -1;
    const read = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // Off screen with room to spare: nothing to update.
      if (r.bottom < -vh || r.top > vh * 2) return;
      const raw =
        kind === "through" ? (vh - r.top) / (vh + r.height) : kind === "tip" ? (vh * 0.62 - r.top) / Math.max(1, r.height) : -r.top / Math.max(1, r.height - vh);
      const p = Math.min(1, Math.max(0, raw));
      if (Math.abs(p - last) < 0.001) return;
      last = p;
      cb.current(p);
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
  }, [ref, kind]);
}

/** A whole number that follows the scroll (a step, a count of lit words). Re-renders only when it changes. */
export function useScrollStep(ref: RefObject<Element | null>, kind: "through" | "pinned" | "tip", toStep: (p: number) => number, onFrame?: (p: number) => void): number {
  const [step, setStep] = useState(0);
  useScrollFrame(ref, kind, (p) => {
    setStep(toStep(p));
    onFrame?.(p);
  });
  return step;
}

/** Counts up to `to` once `go` turns true. */
export function useCountUp(to: number, go: boolean, ms = 1400): number {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!go) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(to);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / ms);
      setN(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, go, ms]);
  return n;
}

export const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
