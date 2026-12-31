"use client";

import { useEffect, useState } from "react";
import { sampleOffer } from "@/lib/sample";
import { call, ShopError } from "@/lib/shop";

export type Offer = { codes: string[]; discountCents: number; giftCents: number };
const NONE: Offer = { codes: [], discountCents: 0, giftCents: 0 };

/** The codes a customer typed, and what the server says they are worth on this cart.
 *  Until orders open, `sampleCents` is the cart's total, and only sample codes work. */
export function useOffer(lines: { slug: string; option: string | null; quantity: number }[], sampleCents: number | null) {
  const [offer, setOffer] = useState<Offer>(NONE);
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const cart = JSON.stringify(lines);

  async function check(codes: string[]) {
    if (!codes.length) return setOffer(NONE);
    if (sampleCents !== null) {
      const worth = sampleOffer(codes, sampleCents);
      setProblem(typeof worth === "string" ? worth : "");
      if (typeof worth === "string") return false;
      setOffer(worth);
      return true;
    }
    setBusy(true);
    try {
      const worth = await call<Omit<Offer, "codes">>("POST", "/api/codes", { codes, lines: JSON.parse(cart) });
      setOffer({ codes, ...worth });
      setProblem("");
      return true;
    } catch (error) {
      setProblem(error instanceof ShopError && error.status < 500 ? error.message : "We could not check that code. Please try again.");
      return false;
    } finally {
      setBusy(false);
    }
  }
  // A changed cart can change what a code is worth, or make it no longer fit.
  const [checked, setChecked] = useState(cart);
  useEffect(() => {
    if (cart === checked) return;
    const wait = setTimeout(async () => {
      setChecked(cart);
      if (offer.codes.length && !(await check(offer.codes))) setOffer(NONE);
    }, 400);
    return () => clearTimeout(wait);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart, checked]);

  return { offer, problem, busy, add: (code: string) => check([...offer.codes, code]), clear: () => { setOffer(NONE); setProblem(""); } };
}
