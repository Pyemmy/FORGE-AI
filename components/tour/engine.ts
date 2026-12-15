"use client";
// The guided demo's sample world, kept in memory for one visit. FORGE's real check
// engine (lib/checks) runs against a simulated Brightpath database, so a rule fails
// because the simulated app really returns the rows, not because a script says so.
import { useCallback, useEffect, useRef, useState } from "react";
import { DemoError, freshWorld, handle, settle, type World } from "@/lib/demo/world";

export function useDemoWorld() {
  const world = useRef<World>(freshWorld());
  const [, setVersion] = useState(0);
  const bump = useCallback(() => setVersion((v) => v + 1), []);

  // Results land on a schedule, like a live run: keep the screens in step.
  useEffect(() => {
    const t = setInterval(() => {
      settle(world.current, Date.now());
      bump();
    }, 200);
    return () => clearInterval(t);
  }, [bump]);

  const api = useCallback(
    async <T,>(method: string, path: string, body: Record<string, unknown> = {}): Promise<T> => {
      try {
        const out = (await handle(world.current, method, path, body)) as T;
        bump();
        return out;
      } catch (e) {
        throw new Error(e instanceof DemoError ? e.message : "Something went wrong in the demo.");
      }
    },
    [bump],
  );

  /** What the freelancer does outside FORGE: in Lovable, or in Supabase's SQL editor. */
  const outside = useCallback(
    (change: (w: World) => void) => {
      change(world.current);
      bump();
    },
    [bump],
  );

  const reset = useCallback(() => {
    world.current = freshWorld();
    bump();
  }, [bump]);

  return { w: world.current, api, outside, reset, now: Date.now() };
}
