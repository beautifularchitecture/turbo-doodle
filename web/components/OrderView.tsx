"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Invoice } from "@/components/Invoice";
import type { Order } from "@/lib/order";
import { call, ShopError } from "@/lib/shop";

export function OrderView() {
  const number = useSearchParams().get("number") ?? "";
  const [order, setOrder] = useState<Order | null>(null);
  const [problem, setProblem] = useState("");
  useEffect(() => {
    call<Order>("GET", `/api/orders/${encodeURIComponent(number)}`).then(setOrder, (error) =>
      setProblem(error instanceof ShopError && error.status === 401 ? "Sign in to see this order." : "We could not find this order in your account."));
  }, [number]);
  return (
    <>
      {order?.status === "sent" && <p>Your order is on its way.{order.tracking && <> Tracking: <strong>{order.tracking}</strong></>}</p>}
      {order ? <Invoice order={order} /> : <p role="status">{problem || "One moment…"}</p>}
      <p className="no-print"><Link href="/account/">Back to your account</Link></p>
    </>
  );
}
