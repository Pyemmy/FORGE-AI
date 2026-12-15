"use client";
// Keeps the demo world in this browser (localStorage) and lets screens subscribe to it.
import { useSyncExternalStore } from "react";
import type { ApiInit } from "@/components/ForgeClient";
import { DemoError, freshWorld, handle, settle, type World } from "./world";

const KEY = "forge-demo-v2";
// `world` is the one mutable copy every action writes to (actions can await, so they must
// never hold a stale object). `snapshot` is a fresh shallow copy per change, for React.
let world: World | null = null;
let snapshot: World | null = null;
const listeners = new Set<() => void>();

function load(): World {
  if (world) return world;
  try {
    const raw = localStorage.getItem(KEY);
    const saved = raw ? (JSON.parse(raw) as World) : null;
    world = saved && saved.version === 2 ? saved : freshWorld();
  } catch {
    world = freshWorld();
  }
  return world;
}

function getSnapshot(): World {
  if (!snapshot) snapshot = { ...load() };
  return snapshot;
}

/** Save the world and tell the screens. */
function commit(next?: World) {
  if (next) world = next;
  snapshot = { ...load() };
  try {
    localStorage.setItem(KEY, JSON.stringify(world));
  } catch {
    // Storage full or blocked: the demo still works for this tab.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Keep two tabs in step (dashboard in one, client's Passport in another).
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    world = null;
    snapshot = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useWorld(): World | null {
  return useSyncExternalStore(subscribe, getSnapshot, () => null);
}

/** Same contract as the HTTP client: resolves with the route's JSON, throws an Error with its message. */
export async function demoApi<T>(path: string, init?: ApiInit): Promise<T> {
  const method = init?.method ?? (init?.json !== undefined ? "POST" : "GET");
  const body = (init?.json ?? {}) as Record<string, unknown>;
  try {
    const out = await handle(load(), method, path, body);
    commit();
    return structuredClone(out) as T;
  } catch (e) {
    throw new Error(e instanceof DemoError ? e.message : "Something went wrong in the demo.");
  }
}

/** Finish runs and explanations whose time has come. */
export function tick() {
  if (settle(load(), Date.now())) commit();
}

export function updateWorld(change: (w: World) => void) {
  const w = load();
  change(w);
  commit();
}

export function resetWorld() {
  commit(freshWorld());
}
