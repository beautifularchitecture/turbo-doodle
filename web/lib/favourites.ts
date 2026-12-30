"use client";

import { useSyncExternalStore } from "react";
import { getProduct } from "@/lib/products";

/** Pieces a visitor saved. Kept in their own browser, like the cart. */
const KEY = "favourites";
const EMPTY: string[] = [];
const listeners = new Set<() => void>();
let cached: { raw: string | null; slugs: string[] } = { raw: null, slugs: EMPTY };

function read(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw !== cached.raw) {
      const saved: unknown = JSON.parse(raw ?? "[]");
      cached = { raw, slugs: Array.isArray(saved) ? saved.filter((s): s is string => typeof s === "string" && Boolean(getProduct(s))) : EMPTY };
    }
  } catch {
    // Storage is blocked or damaged: keep them for this visit only.
  }
  return cached.slugs;
}

export function toggleFavourite(slug: string) {
  const now = read();
  const slugs = now.includes(slug) ? now.filter((s) => s !== slug) : [slug, ...now];
  const raw = JSON.stringify(slugs);
  try {
    localStorage.setItem(KEY, raw);
    cached = { raw, slugs };
  } catch {
    cached = { ...cached, slugs };
  }
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  window.addEventListener("storage", notify);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", notify);
  };
}
export const useFavourites = () => useSyncExternalStore(subscribe, read, () => EMPTY);
