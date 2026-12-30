"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { clearBag } from "@/lib/bag";

/** Where Stripe sends the customer after paying. */
export function OrderPaid() {
  const number = useSearchParams().get("number")?.match(/^[A-Z0-9]{8}$/)?.[0];
  useEffect(() => {
    if (!number) return;
    clearBag();
    try {
      sessionStorage.removeItem("order");
    } catch {
      // Storage is blocked.
    }
  }, [number]);
  return (
    <>
      {number && <p className="lead">Your order number is <strong>{number}</strong>.</p>}
      <p>As soon as your payment is confirmed, we will email you the invoice. We will write again when your order is on its way.</p>
      <p><Link href="/shop/">Keep browsing</Link></p>
    </>
  );
}
