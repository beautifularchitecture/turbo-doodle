"use client";

import { useEffect, useState } from "react";
import { dueCents, fullCents, money, niceDate, type Order, ORDER_STATUSES, type OrderStatus, wasPaid } from "@/lib/order";
import { call, ShopError } from "@/lib/shop";

const names: Record<OrderStatus, string> = { unpaid: "Payment not finished", new: "New", confirmed: "Confirmed", paid: "Paid", sent: "Sent", refunded: "Refunded", cancelled: "Cancelled" };

export function AdminOrders({ canRefund }: { canRefund: boolean }) {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [message, setMessage] = useState("");
  const [asking, setAsking] = useState("");
  const [choice, setChoice] = useState<{ reference: string; status: OrderStatus } | null>(null);
  const [tracking, setTracking] = useState("");
  const [busy, setBusy] = useState(false);
  const wrong = (error: unknown) => setMessage(error instanceof ShopError ? error.message : "We could not do that just now. Please try again.");
  useEffect(() => void call<Order[]>("GET", "/api/admin/orders").then(setOrders, wrong), []);

  async function change(reference: string, work: () => Promise<{ status: OrderStatus; tracking?: string | null; emailed?: boolean }>) {
    setBusy(true);
    setMessage("");
    try {
      const { status, emailed, tracking: number } = await work();
      setOrders((now) => now!.map((o) => (o.reference === reference ? { ...o, status, tracking: number ?? o.tracking } : o)));
      setMessage(`Order ${reference} is now: ${names[status]}.${emailed === undefined ? "" : emailed ? " We emailed the customer." : " The email did not go out, so please tell the customer yourself."}`);
    } catch (error) {
      wrong(error);
    }
    setAsking("");
    setChoice(null);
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
                <summary><strong>{reference}</strong><span>{buyer.name}</span><span className="small">{niceDate(order.date)}</span><span className="price">{money(fullCents(order))}</span><span className="small">{names[order.status]}</span></summary>
                <ul>{order.lines.map((l) => <li key={`${l.slug} ${l.option}`}>{l.quantity} x {l.name}{l.option && `, ${l.option}`}{l.preOrder && " (pre-order)"}: {money(l.priceCents * l.quantity)}</li>)}</ul>
                <p>{buyer.street}, {buyer.suburb} {buyer.state} {buyer.postcode}<br /><a href={`mailto:${buyer.email}?subject=Your order ${reference}`}>{buyer.email}</a>{buyer.phone && <><br />{buyer.phone}</>}</p>
                {buyer.note && <p>Note: {buyer.note}</p>}
                {(order.discountCents > 0 || order.giftCents > 0) && <p>{order.discountCents > 0 && `Discount ${order.discountCode}: ${money(order.discountCents)}. `}{order.giftCents > 0 && `Gift card: ${money(order.giftCents)}. `}{wasPaid(order) ? "Paid by card" : "Left to pay"}: {money(dueCents(order))}.</p>}
                {order.tracking && <p>Tracking: {order.tracking}</p>}
                {!["unpaid", "cancelled", "refunded"].includes(order.status) && (
                  <label>Status{" "}
                    <select className="pill" value={choice?.reference === reference ? choice.status : order.status} disabled={busy} onChange={(e) => {
                      const status = e.target.value as OrderStatus;
                      setTracking("");
                      // These two cannot be undone: one emails the customer, the other puts the pieces back on sale.
                      if (["sent", "cancelled", "refunded"].includes(status)) setChoice({ reference, status });
                      else void change(reference, () => call("PUT", `/api/admin/orders/${reference}`, { status }));
                    }}>
                      {ORDER_STATUSES.filter((s) => s !== "unpaid").map((s) => <option key={s} value={s}>{names[s]}</option>)}
                    </select>
                  </label>
                )}
                {choice?.reference === reference && (
                  <div className="admin-choice">
                    {choice.status === "sent"
                      ? <><label htmlFor={`t-${reference}`}>Delivery company and tracking number (optional). We email them to the customer</label><input id={`t-${reference}`} maxLength={120} value={tracking} onChange={(e) => setTracking(e.target.value)} /></>
                      : <p>{choice.status === "cancelled" ? "Cancel" : "Mark as refunded"}? This cannot be undone.{order.status !== "sent" && " Its pieces go back on sale."}{order.giftCents > 0 && ` ${money(order.giftCents)} goes back on the gift card.`}</p>}
                    <button type="button" className="button" disabled={busy} onClick={() => change(reference, () => call("PUT", `/api/admin/orders/${reference}`, { status: choice.status, tracking }))}>{choice.status === "sent" ? "Mark as sent" : "Yes"}</button>
                    <button type="button" className="text-link" onClick={() => setChoice(null)}>Not yet</button>
                  </div>
                )}
                {canRefund && order.deliveryCents !== null && dueCents(order) > 0 && !["unpaid", "refunded", "cancelled"].includes(order.status) && (asking === reference
                  ? <p>Give back {money(dueCents(order))} to {buyer.name}{order.giftCents > 0 && ` and ${money(order.giftCents)} to the gift card`}? <button type="button" className="text-link" disabled={busy} onClick={() => change(reference, () => call("POST", `/api/admin/orders/${reference}/refund`, {}))}>Yes, refund it</button> <button type="button" className="text-link" onClick={() => setAsking("")}>No</button></p>
                  : <button type="button" className="text-link" onClick={() => setAsking(reference)}>Refund in full</button>)}
              </details>
            </li>
          );
        })}
      </ul>
    </>
  );
}
