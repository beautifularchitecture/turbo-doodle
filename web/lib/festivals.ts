"use client";

import { useEffect, useSyncExternalStore } from "react";

export type Festival = { slug: string; name: string; intro: string; photo: string | null; photoAlt: string; pieces: string[]; endsOn: string; orderBy: string | null };
let festivals: Festival[] | null = null;
let asked = false;
const listeners = new Set<() => void>();

async function ask() {
  asked = true;
  const found: unknown = await fetch("/api/festivals", { signal: AbortSignal.timeout(10000) }).then((r) => (r.ok ? r.json() : []), () => []).catch(() => []);
  festivals = Array.isArray(found) ? found : [];
  listeners.forEach((notify) => notify());
}
const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => void listeners.delete(notify);
};

/** The festivals showing today. Null until the server has answered. */
export function useFestivals() {
  useEffect(() => {
    if (!asked) void ask();
  }, []);
  return useSyncExternalStore(subscribe, () => festivals, () => null);
}
