"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { type FormEvent, useRef, useState } from "react";
import { SamplePayment } from "@/components/SamplePayment";
import { small as feather } from "@/generated/logos";
import { money } from "@/lib/order";
import { call, ShopError, useShop } from "@/lib/shop";
import { site } from "@/lib/site";

const amount = (cents: number) => money(cents).replace(".00", "");

/** Until online payment opens, this shows the card and a sample payment, and asks for no details. */
export function GiftCardForm() {
  const shop = useShop();
  const paid = useSearchParams().get("paid") === "yes";
  const [cents, setCents] = useState(site.giftCardCents[1] ?? site.giftCardCents[0]);
  const [sample, setSample] = useState(false);
  const [failed, setFailed] = useState("");
  const [busy, setBusy] = useState(false);
  const request = useRef({ asked: "", id: "" });

  if (paid) return <p className="lead" role="status">Thank you. As soon as your payment is confirmed, we will email you the gift card.</p>;
  if (sample) return <SamplePayment total={amount(cents)} label="Gift card" done={`This is where we would email you a ${amount(cents)} gift card and its code.`} back="Back to gift cards" onBack={() => setSample(false)} />;

  async function buy(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const { name, email } = Object.fromEntries(new FormData(event.currentTarget));
    const asked = JSON.stringify([cents, name, email]);
    if (request.current.asked !== asked) request.current = { asked, id: crypto.randomUUID() };
    setBusy(true);
    setFailed("");
    try {
      const { payUrl } = await call<{ payUrl: string }>("POST", "/api/gift-cards", { requestId: request.current.id, cents, name, email });
      window.location.assign(payUrl);
    } catch (error) {
      request.current.asked = "";
      setFailed(error instanceof ShopError && error.status < 500 ? error.message : "We could not open the payment page. Please try again.");
      setBusy(false);
    }
  }
  const card = (
    <div className="gift-card" role="img" aria-label={`A red and gold ${site.name} gift card for ${amount(cents)}`}>
      <p className="logo"><Image src={feather} alt="" className="logo-feather" loading="eager" /><span>{site.name}</span></p>
      <p className="gift-card-amount">{amount(cents)}</p>
      <p>Gift card</p>
    </div>
  );
  const amounts = (
    <fieldset className="gift-amounts">
      <legend>Amount</legend>
      {site.giftCardCents.map((c) => (
        <label key={c}><input type="radio" name="cents" checked={cents === c} onChange={() => setCents(c)} /><span className="pill">{amount(c)}</span></label>
      ))}
    </fieldset>
  );
  if (!shop?.payment) {
    return (
      <div className="gift">
        {card}
        <div>
          {amounts}
          {shop ? (
            <>
              <p>Gift cards are not on sale yet. You can see how buying one will work.</p>
              <button type="button" className="button" onClick={() => setSample(true)}>See a sample payment</button>
            </>
          ) : <p role="status">One moment…</p>}
        </div>
      </div>
    );
  }
  return (
    <div className="gift">
      {card}
      <form onSubmit={buy} noValidate>
        {amounts}
        <div className="field"><label htmlFor="g-name">Your name</label><input id="g-name" name="name" autoComplete="name" maxLength={80} defaultValue={shop.user?.name} /></div>
        <div className="field"><label htmlFor="g-email">Your email</label><input id="g-email" name="email" type="email" autoComplete="email" maxLength={120} defaultValue={shop.user?.email} readOnly={Boolean(shop.user)} /></div>
        <p className="small">You pay on the next page, run by Stripe. We never see your card details.</p>
        <button type="submit" className="button" aria-disabled={busy}>{busy ? "One moment…" : "Continue to payment"}</button>
        <p role="alert" className="problem">{failed}</p>
      </form>
    </div>
  );
}
