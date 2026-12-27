"use client";

import { useSyncExternalStore } from "react";
import { getProduct } from "@/lib/products";

export type BagItem = { slug: string; option: string | null; quantity: number };

export const MAX_QUANTITY = 20;
const KEY = "bag";
const EMPTY: BagItem[] = [];
const listeners = new Set<() => void>();
let cached: { raw: string | null; items: BagItem[] } = { raw: null, items: EMPTY };

function parse(raw: string | null): BagItem[] {
  if (!raw) return EMPTY;
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return EMPTY;
    // Saved bags can be old, so drop products that are gone or sold out.
    return data.filter(
      (item): item is BagItem =>
        typeof item?.slug === "string" &&
        (item.option === null || typeof item.option === "string") &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0 &&
        item.quantity <= MAX_QUANTITY &&
        (getProduct(item.slug)?.stock ?? "sold-out") !== "sold-out",
    );
  } catch {
    return EMPTY;
  }
}

function read(): BagItem[] {
  let raw: string | null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return cached.items; // Storage is blocked: keep the bag for this visit only.
  }
  if (raw !== cached.raw) cached = { raw, items: parse(raw) };
  return cached.items;
}

function write(items: BagItem[]) {
  const raw = JSON.stringify(items);
  cached = { raw, items };
  try {
    localStorage.setItem(KEY, raw);
  } catch {
    // Storage is blocked or full.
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

export const useBag = () => useSyncExternalStore(subscribe, read, () => EMPTY);

const same = (item: BagItem, slug: string, option: string | null) =>
  item.slug === slug && item.option === option;

export function addToBag(slug: string, option: string | null) {
  const items = read();
  const quantity = items.find((item) => same(item, slug, option))?.quantity ?? 0;
  if (quantity) setQuantity(slug, option, Math.min(quantity + 1, MAX_QUANTITY));
  else write([...items, { slug, option, quantity: 1 }]);
}

export const clearBag = () => write([]);

export function setQuantity(slug: string, option: string | null, quantity: number) {
  write(
    read()
      .map((item) => (same(item, slug, option) ? { ...item, quantity } : item))
      .filter((item) => item.quantity > 0),
  );
}
