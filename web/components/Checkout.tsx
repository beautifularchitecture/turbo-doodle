"use client";

import Link from "next/link";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { DetailFields, Field, focusFirst } from "@/components/DetailFields";
import { type BagItem, clearBag } from "@/lib/bag";
import { checkBuyer, type Order, type Problems, readBuyer } from "@/lib/order";
import { placeOrder, type Shop, ShopError } from "@/lib/shop";

export function Checkout({ items, codes, payOnline, shop, onPlaced }: { items: BagItem[]; codes: string[]; payOnline: boolean; shop: Shop; onPlaced: (order: Order) => void }) {
  const [problems, setProblems] = useState<Problems>({});
  const [state, setState] = useState<"ready" | "sending">("ready");
  const [failed, setFailed] = useState("");
  // The same for every retry of the same cart, so trying again cannot order twice, even after going back from the payment page.
  const request = useRef({ cart: "", id: "" });
  useEffect(() => {
    try {
      request.current = JSON.parse(sessionStorage.getItem("order") ?? "null") ?? request.current;
    } catch {
      // Storage is blocked: a new number is made.
    }
  }, []);
  function remember(cart: string, id: string) {
    request.current = { cart, id };
    try {
      sessionStorage.setItem("order", JSON.stringify(id ? { id, cart } : null));
    } catch {
      // Storage is blocked.
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;
    const buyer = readBuyer(Object.fromEntries(new FormData(event.currentTarget)));
    const found = checkBuyer(buyer);
    setProblems(found);
    setFailed("");
    if (focusFirst(event.currentTarget, found)) return;
    const lines = items.map(({ slug, option, quantity }) => ({ slug, option, quantity }));
    const cart = JSON.stringify([lines, buyer, codes]);
    if (request.current.cart !== cart) remember(cart, crypto.randomUUID());
    setState("sending");
    try {
      const { order, payUrl } = await placeOrder({ requestId: request.current.id, lines, buyer, codes });
      // The cart is emptied after payment, on the thank-you page.
      if (payUrl) return window.location.assign(payUrl);
      remember("", "");
      clearBag();
      onPlaced(order);
    } catch (error) {
      // That order is closed, so the next try is a new one.
      if (error instanceof ShopError && error.status === 409) remember("", "");
      setFailed(error instanceof ShopError && error.status < 500 ? error.message : "We could not confirm that your order was sent. Your cart and details are still here. Please try again.");
      setState("ready");
    }
  }

  return (
    <form className="order-form" onSubmit={submit} noValidate>
      <h2>Checkout</h2>
      {shop.user
        ? <p>Signed in as {shop.user.email}.</p>
        : (shop.google || shop.email) && <p>Have an account? <Link href="/account/">Sign in</Link>, or continue as a guest.</p>}
      <Field name="name" label="Your name" problems={problems} value={shop.details?.name ?? shop.user?.name} autoComplete="name" maxLength={80} />
      <Field name="email" label="Email" problems={problems} value={shop.user?.email} readOnly={Boolean(shop.user)} type="email" inputMode="email" autoComplete="email" />
      <DetailFields problems={problems} details={shop.details} />
      <div className="field">
        <label htmlFor="f-note">Note, such as a date you need it by (optional)</label>
        <textarea id="f-note" name="note" rows={3} maxLength={500} />
      </div>
      <p className="small">{payOnline ? "You pay on the next page, run by Stripe. We never see your card details." : shop.payment ? "Your gift card pays for everything." : "You do not pay now. We will email you to confirm stock, the delivery cost and how to pay."} See <Link href="/privacy/">Privacy</Link>.</p>
      <button type="submit" className="button" aria-disabled={state === "sending"}>{state === "sending" ? "One moment…" : payOnline ? "Continue to payment" : "Place order"}</button>
      <p role="alert" className="problem">{failed}</p>
    </form>
  );
}
