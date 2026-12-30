"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Invoice } from "@/components/Invoice";
import { ReviewForm } from "@/components/Reviews";
import type { Order } from "@/lib/order";
import { call, ShopError } from "@/lib/shop";

export function OrderView() {
  const number = useSearchParams().get("number") ?? "";
  const [order, setOrder] = useState<(Order & { reviewed: string[] }) | null>(null);
  const [problem, setProblem] = useState("");
  useEffect(() => {
    call<Order & { reviewed: string[] }>("GET", `/api/orders/${encodeURIComponent(number)}`).then(setOrder, (error) =>
      setProblem(error instanceof ShopError && error.status === 401 ? "Sign in to see this order." : "We could not find this order in your account."));
  }, [number]);
  return (
    <>
      {order?.status === "sent" && <p>Your order is on its way.{order.tracking && <> Tracking: <strong>{order.tracking}</strong></>}</p>}
      {order ? <Invoice order={order} /> : <p role="status">{problem || "One moment…"}</p>}
      {order?.status === "sent" && (
        <div className="no-print order-reviews">
          {order.lines.filter((l, i, all) => !order.reviewed.includes(l.slug) && all.findIndex((x) => x.slug === l.slug) === i)
            .map((l) => <ReviewForm key={l.slug} reference={order.reference} slug={l.slug} piece={l.name} name={order.buyer.name} />)}
        </div>
      )}
      <p className="no-print"><Link href="/account/">Back to your account</Link></p>
    </>
  );
}
