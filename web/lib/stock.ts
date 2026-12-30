"use client";

import { useEffect, useSyncExternalStore } from "react";
import type { Product } from "@/lib/products";

/** What has sold out since the website was last built. Empty until the server answers, or if it cannot. */
const EMPTY = new Set<string>();
let gone = EMPTY;
let asked = false;
const listeners = new Set<() => void>();

async function ask() {
  asked = true;
  try {
    const response = await fetch("/api/stock", { signal: AbortSignal.timeout(10000) });
    const rows = (await response.json()) as { slug: string; option: string }[];
    if (!response.ok || !Array.isArray(rows) || !rows.length) return;
    gone = new Set(rows.map((r) => `${r.slug}|${r.option}`));
    listeners.forEach((notify) => notify());
  } catch {
    // The server checks again when someone orders.
  }
}
const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => void listeners.delete(notify);
};

type Piece = Pick<Product, "slug" | "stock" | "option">;
export function useStock({ slug, stock, option }: Piece) {
  useEffect(() => {
    if (!asked) void ask();
  }, []);
  const sold = useSyncExternalStore(subscribe, () => gone, () => EMPTY);
  const isGone = (choice: string | null) => stock === "sold-out" || (stock === "ready" && sold.has(`${slug}|${choice ?? ""}`));
  return { isGone, stock: (option?.values ?? [null]).every(isGone) ? ("sold-out" as const) : stock };
}
