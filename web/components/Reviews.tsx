"use client";

import { type FormEvent, useEffect, useState } from "react";
import { niceDate } from "@/lib/order";
import type { Review } from "@/lib/review";
import { call, ShopError } from "@/lib/shop";
import { site } from "@/lib/site";

export const Stars = ({ count }: { count: number }) => <span className="stars" role="img" aria-label={`${count} out of 5 stars`}>{"★".repeat(count)}<span>{"★".repeat(5 - count)}</span></span>;

/** On a product page. */
export function Reviews({ slug }: { slug: string }) {
  const [reviews, setReviews] = useState<Review[] | null>(null);
  useEffect(() => {
    let here = true;
    call<Review[]>("GET", `/api/reviews?piece=${slug}`).then((found) => here && Array.isArray(found) && setReviews(found), () => {});
    return () => { here = false; };
  }, [slug]);
  if (!reviews) return null;
  if (!reviews.length) {
    return (
      <section className="reviews gutter">
        <h2>What our customers say</h2>
        <p>No reviews yet. Only someone who bought this piece here can write one.</p>
      </section>
    );
  }
  const average = (reviews.reduce((sum, r) => sum + r.stars, 0) / reviews.length).toFixed(1);
  return (
    <section className="reviews gutter">
      <h2>What our customers say</h2>
      <p>{average} out of 5, from {reviews.length} {reviews.length === 1 ? "review" : "reviews"}</p>
      <ul>
        {reviews.map((r) => (
          <li key={r.id}>
            <Stars count={r.stars} />
            <p>{r.text}</p>
            <p className="small">{r.name}, {niceDate(r.date)}</p>
            {r.reply && <p className="review-reply"><strong>{site.name}:</strong> {r.reply}</p>}
          </li>
        ))}
      </ul>
      <p className="small">Every review is from someone who bought the piece here. We show good and bad ones, and hide a review only for rude or unlawful words, private details, or if it is not about the piece.</p>
    </section>
  );
}

/** On a customer's own order, after it is sent. */
export function ReviewForm({ reference, slug, piece, name, sample = false }: { reference: string; slug: string; piece: string; name: string; sample?: boolean }) {
  const [state, setState] = useState<"ready" | "sending" | "sent">("ready");
  const [failed, setFailed] = useState("");
  const [stars, setStars] = useState(0);
  if (state === "sent") return <p role="status">Thank you. {sample ? "This was a sample, so your review was not sent or saved." : `Your review of the ${piece} will show after we have read it.`}</p>;
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;
    if (sample) return setState("sent");
    const given = Object.fromEntries(new FormData(event.currentTarget));
    setState("sending");
    setFailed("");
    try {
      await call("POST", "/api/reviews", { reference, slug, stars, name: given.name, text: given.text });
      setState("sent");
    } catch (error) {
      setFailed(error instanceof ShopError && error.status < 500 ? error.message : "We could not save your review. Please try again.");
      setState("ready");
    }
  }
  return (
    <details className="review-form">
      <summary>Review the {piece}</summary>
      <form onSubmit={send} noValidate>
        <fieldset className="star-choice">
          <legend>Your rating</legend>
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} data-on={n <= stars || undefined}><input type="radio" name="stars" checked={stars === n} onChange={() => setStars(n)} /><span aria-hidden="true">★</span><span className="visually-hidden">{n} {n === 1 ? "star" : "stars"}</span></label>
          ))}
        </fieldset>
        <div className="field"><label htmlFor={`r-text-${slug}`}>What do you think of it?</label><textarea id={`r-text-${slug}`} name="text" rows={4} maxLength={1000} /></div>
        <div className="field"><label htmlFor={`r-name-${slug}`}>Name to show</label><input id={`r-name-${slug}`} name="name" maxLength={40} defaultValue={name.split(" ")[0]} /></div>
        <p className="small">We show good and bad reviews. Everyone can read it, so leave out private details.</p>
        <button type="submit" className="button" aria-disabled={state === "sending"}>{state === "sending" ? "One moment…" : "Send review"}</button>
        <p role="alert" className="problem">{failed}</p>
      </form>
    </details>
  );
}
