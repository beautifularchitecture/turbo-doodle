"use client";

import { useEffect, useState } from "react";
import { Stars } from "@/components/Reviews";
import { niceDate } from "@/lib/order";
import { getProduct } from "@/lib/products";
import { HIDE_REASONS, type Review, type REVIEW_STATUSES } from "@/lib/review";
import { call, ShopError } from "@/lib/shop";

type Item = Review & { slug: string; status: (typeof REVIEW_STATUSES)[number]; reason: string };
const names = { waiting: "Waiting for you", shown: "Showing", hidden: "Hidden" };

export function AdminReviews() {
  const [reviews, setReviews] = useState<Item[] | null>(null);
  const [message, setMessage] = useState("");
  const wrong = (error: unknown) => setMessage(error instanceof ShopError ? error.message : "We could not do that just now. Please try again.");
  useEffect(() => void call<Item[]>("GET", "/api/admin/reviews").then(setReviews, wrong), []);

  if (!reviews) return <p role="status">{message || "One moment…"}</p>;
  const save = (id: number, change: Pick<Item, "status" | "reason" | "reply">) =>
    call("PUT", `/api/admin/reviews/${id}`, change).then(() => { setMessage("Saved."); setReviews((now) => now!.map((r) => (r.id === id ? { ...r, ...change } : r))); }, wrong);
  return (
    <>
      <p role="status">{message}</p>
      <p className="small">Show every honest review, good or bad. If a review is unhappy, answer it kindly instead. The law does not allow hiding genuine ones.</p>
      {!reviews.length && <p>No reviews yet. Customers can write one after you mark their order as sent.</p>}
      <ul className="admin-messages">{reviews.map((r) => <One key={r.id} review={r} onSave={save} />)}</ul>
    </>
  );
}

function One({ review, onSave }: { review: Item; onSave: (id: number, change: Pick<Item, "status" | "reason" | "reply">) => void }) {
  const [reply, setReply] = useState(review.reply);
  const [hiding, setHiding] = useState(false);
  const { id, status } = review;
  return (
    <li>
      <p><strong>{getProduct(review.slug)?.name ?? review.slug}</strong> <Stars count={review.stars} /> <span className="small">{review.name}, {niceDate(review.date)}. {names[status]}{status === "hidden" && `: ${review.reason}`}</span></p>
      <p className="admin-message-text">{review.text}</p>
      <div className="field"><label htmlFor={`reply-${id}`}>Our public reply (optional)</label><textarea id={`reply-${id}`} rows={2} maxLength={600} value={reply} onChange={(e) => setReply(e.target.value)} /></div>
      <div className="admin-save">
        <button type="button" className="text-link" onClick={() => onSave(id, { status: "shown", reason: "", reply })}>{status === "shown" ? "Save reply" : "Show it"}</button>
        {status !== "hidden" && !hiding && <button type="button" className="text-link" onClick={() => setHiding(true)}>Hide it</button>}
        {hiding && (
          <select className="pill" aria-label="Why hide it?" value="" onChange={(e) => { setHiding(false); onSave(id, { status: "hidden", reason: e.target.value, reply }); }}>
            <option value="" disabled>Why hide it?</option>
            {HIDE_REASONS.map((reason) => <option key={reason}>{reason}</option>)}
          </select>
        )}
      </div>
    </li>
  );
}
