"use client";

import { useEffect, useSyncExternalStore } from "react";
import type { Details, Order } from "@/lib/order";

/** What the server says is open, and who is signed in. */
export type Shop = {
  google: boolean;
  email: boolean;
  orders: boolean;
  payment: boolean;
  /** The delivery price, when payment is online. */
  deliveryCents: number | null;
  /** Lets the owner test with example products. Never on the live site. */
  examples: boolean;
  /** The contact and group order forms. */
  messages: boolean;
  user: { name: string; email: string } | null;
  /** Whether this person may open the admin page. The server checks again on every request. */
  admin: boolean;
  details: Details | null;
};

export const CLOSED: Shop = { google: false, email: false, orders: false, payment: false, deliveryCents: null, examples: false, messages: false, user: null, admin: false, details: null };
let shop: Shop | null = null;
let asked = false;
const listeners = new Set<() => void>();

export async function refreshShop() {
  asked = true;
  try {
    shop = await call<Shop>("GET", "/api/shop");
  } catch {
    shop = CLOSED;
  }
  listeners.forEach((notify) => notify());
}

const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => void listeners.delete(notify);
};

/** Null until the server has answered. */
export function useShop() {
  useEffect(() => {
    if (!asked) void refreshShop();
  }, []);
  return useSyncExternalStore(subscribe, () => shop, () => null);
}

/** `message` is fit to show to the customer. */
export class ShopError extends Error {
  constructor(message: string, readonly status: number, readonly code = "", readonly problems: string[] = []) {
    super(message);
  }
}

export async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  const response = await fetch(path, {
    method,
    headers: body === undefined ? {} : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
    signal: AbortSignal.timeout(30000),
  });
  const result = (await response.json().catch(() => null)) as (T & { message?: string; code?: string; problems?: string[] }) | null;
  if (!response.ok || result === null) throw new ShopError(result?.message ?? "Something went wrong. Please try again.", response.status, result?.code, result?.problems);
  return result;
}

export const placeOrder = (body: { requestId: string; lines: { slug: string; option: string | null; quantity: number }[]; buyer: unknown; codes: string[] }) =>
  call<{ order: Order; payUrl: string | null }>("POST", "/api/orders", body);

/** Uses the one-time code from an emailed link. A used or old code sends the browser elsewhere instead. */
export async function openSignInLink(token: string) {
  const response = await fetch(`/api/auth/magic-link/verify?token=${encodeURIComponent(token)}`, { signal: AbortSignal.timeout(20000) });
  if (response.redirected || !response.ok) throw new ShopError("This link has expired or was already used. Ask for a new one below.", 400);
  await refreshShop();
}

export async function uploadPhoto(name: string, photo: Blob) {
  const response = await fetch(`/api/admin/photos/${name}`, { method: "PUT", body: photo, signal: AbortSignal.timeout(60000) });
  const result = (await response.json().catch(() => null)) as { message?: string } | null;
  if (!response.ok) throw new ShopError(result?.message ?? "The photo was not saved. Please try again.", response.status);
}
