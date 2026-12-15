"use client";
import { useEffect, type ReactNode } from "react";
import { ForgeClientProvider, type ForgeClient } from "@/components/ForgeClient";
import { demoApi, tick } from "@/lib/demo/store";
import { DemoDock } from "./DemoDock";

const demoClient: ForgeClient = { api: demoApi, href: (p) => (p === "/" ? "/demo" : `/demo${p}`), demo: true };

/** Every /demo screen: the product's own UI, fed by the sample world in this browser. */
export function DemoShell({ children }: { children: ReactNode }) {
  useEffect(() => {
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <ForgeClientProvider value={demoClient}>
      <p className="bg-ink px-4 py-2 text-center text-sm text-board-text">
        Demo with sample data. Brightpath and everyone in it are made up, and it all runs in this browser.
      </p>
      {children}
      {/* Room under the last line so the fixed dock never covers it. */}
      <div aria-hidden className="h-20" />
      <DemoDock />
    </ForgeClientProvider>
  );
}

/** Shown while the browser loads the sample world (a moment on first paint). */
export function DemoLoading() {
  return (
    <div role="status" className="grid min-h-[40vh] place-items-center text-muted">
      <span className="inline-flex items-center gap-3">
        <span aria-hidden className="h-4 w-4 animate-spin rounded-full border-2 border-line border-t-ink motion-reduce:animate-none" />
        Opening the demo
      </span>
    </div>
  );
}
