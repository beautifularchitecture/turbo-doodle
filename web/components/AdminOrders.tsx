"use client";

import { useEffect, useState } from "react";
import { money, niceDate, type Order, ORDER_STATUSES, type OrderStatus } from "@/lib/order";
import { call, ShopError } from "@/lib/shop";

const names: Record<OrderStatus, string> = { unpaid: "Payment not finished", new: "New", confirmed: "Confirmed", paid: "Paid", sent: "Sent", refunded: "Refunded", cancelled: "Cancelled" };

export function AdminOrders({ canRefund }: { canRefund: boolean }) {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [message, setMessage] = useState("");
  const [asking, setAsking] = useState("");
  const [busy, setBusy] = useState(false);
  const wrong = (error: unknown) => setMessage(error instanceof ShopError ? error.message : "We could not do that just now. Please try again.");
  useEffect(() => void call<Order[]>("GET", "/api/admin/orders").then(setOrders, wrong), []);

  async function change(reference: string, work: () => Promise<{ status: OrderStatus }>) {
    setBusy(true);
    setMessage("");
    try {
      const { status } = await work();
      setOrders((now) => now!.map((o) => (o.reference === reference ? { ...o, status } : o)));
      setMessage(`Order ${reference} is now: ${names[status]}.`);
    } catch (error) {
      wrong(error);
    }
    setAsking("");
    setBusy(false);
  }

  if (!orders) return <p role="status">{message || "One moment…"}</p>;
  return (
    <>
      <p role="status">{message}</p>
      {orders.length === 0 && <p>No orders yet.</p>}
      <ul className="admin-orders">
        {orders.map((order) => {
          const { reference, buyer } = order;
          return (
            <li key={reference}>
              <details>
                <summary><strong>{reference}</strong><span>{buyer.name}</span><span className="small">{niceDate(order.date)}</span><span className="price">{money(order.totalCents + (order.deliveryCents ?? 0))}</span><span className="small">{names[order.status]}</span></summary>
                <ul>{order.lines.map((l) => <li key={`${l.slug} ${l.option}`}>{l.quantity} x {l.name}{l.option && `, ${l.option}`}{l.preOrder && " (pre-order)"}: {money(l.priceCents * l.quantity)}</li>)}</ul>
                <p>{buyer.street}, {buyer.suburb} {buyer.state} {buyer.postcode}<br /><a href={`mailto:${buyer.email}?subject=Your order ${reference}`}>{buyer.email}</a>{buyer.phone && <><br />{buyer.phone}</>}</p>
                {buyer.note && <p>Note: {buyer.note}</p>}
                {order.status !== "unpaid" && (
                  <label>Status{" "}
                    <select className="pill" value={order.status} disabled={busy} onChange={(e) => { const status = e.target.value; void change(reference, () => call("PUT", `/api/admin/orders/${reference}`, { status })); }}>
                      {ORDER_STATUSES.filter((s) => s !== "unpaid").map((s) => <option key={s} value={s}>{names[s]}</option>)}
                    </select>
                  </label>
                )}
                {canRefund && order.deliveryCents !== null && !["unpaid", "refunded"].includes(order.status) && (asking === reference
                  ? <p>Give back {money(order.totalCents + order.deliveryCents)} to {buyer.name}? <button type="button" className="text-link" disabled={busy} onClick={() => change(reference, () => call("POST", `/api/admin/orders/${reference}/refund`, {}))}>Yes, refund it</button> <button type="button" className="text-link" onClick={() => setAsking("")}>No</button></p>
                  : <button type="button" className="text-link" onClick={() => setAsking(reference)}>Refund in full</button>)}
              </details>
            </li>
          );
        })}
      </ul>
    </>
  );
}
