"use client";
import { createContext, useContext, type ReactNode } from "react";
import { api as httpApi } from "./ui";

export type ApiInit = { method?: string; json?: unknown };
export type ApiFn = <T>(path: string, init?: ApiInit) => Promise<T>;

/**
 * How the screens reach FORGE. The real product talks to the API routes; the
 * /demo preview swaps in a sample world that lives in the browser. Screens never
 * know which one they have, so the demo shows exactly the product's UI.
 */
export interface ForgeClient {
  api: ApiFn;
  /** Turns an app path ("/projects/…", "/p/…") into a link for this mode. */
  href: (path: string) => string;
  demo: boolean;
}

const real: ForgeClient = { api: httpApi, href: (p) => p, demo: false };
const Ctx = createContext<ForgeClient>(real);

export function ForgeClientProvider({ value, children }: { value: ForgeClient; children: ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useForge(): ForgeClient {
  return useContext(Ctx);
}
