"use client";

import { useEffect, useRef, useState } from "react";
import { Invoice } from "@/components/Invoice";
import { ReviewForm } from "@/components/Reviews";
import { SampleBoxes, SamplePayment } from "@/components/SamplePayment";
import type { Order } from "@/lib/order";

const BUYER = { name: "Sample Customer", email: "sample@example.com", phone: "", street: "1 Sample Street", suburb: "Parramatta", state: "NSW", postcode: "2150", note: "" };
const DETAILS = [["Your name", BUYER.name], ["Email", BUYER.email], ["Street address", BUYER.street], ["Suburb", BUYER.suburb], ["State", BUYER.state], ["Postcode", BUYER.postcode]];

/** Every step of buying, until orders open. It asks for nothing, sends nothing and saves nothing. */
export function SampleCheckout({ order, due, onBack }: { order: Pick<Order, "lines" | "totalCents" | "discountCode" | "discountCents" | "giftCents">; due: string; onBack: () => void }) {
  const [step, setStep] = useState<"details" | "payment" | "done">("details");
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (step === "payment") return; // That step looks after itself.
    heading.current?.focus();
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [step]);

  if (step === "payment") return <SamplePayment total={due} label="Left to pay, before delivery" back="Back to your details" onBack={() => setStep("details")} onDone={() => setStep("done")} />;
  if (step === "details") {
    return (
      <div className="sheet sample-payment">
        <h2 ref={heading} tabIndex={-1}>Your details</h2>
        <p><strong>Sample only.</strong> This person is made up, so there is nothing to fill in.</p>
        <SampleBoxes boxes={DETAILS} />
        <button type="button" className="button" onClick={() => setStep("payment")}>Continue to payment</button>
        <p className="sheet-end"><button type="button" className="text-link" onClick={onBack}>Back to your cart</button></p>
      </div>
    );
  }
  const [first] = order.lines;
  return (
    <div className="order-sent sample-payment">
      <h2 ref={heading} tabIndex={-1}>Thank you</h2>
      <p>This is where we would confirm your order and email this invoice. It was only a sample: <strong>nothing was ordered and nothing was charged.</strong></p>
      <Invoice sample order={{ ...order, reference: "SAMPLE", date: new Date().toISOString(), status: "paid", deliveryCents: null, tracking: null, buyer: BUYER }} />
      <h2>After it arrives</h2>
      <p>You could review what you bought. Try it: nothing you write here is sent.</p>
      <ReviewForm sample reference="SAMPLE" slug={first.slug} piece={first.name} name={BUYER.name} />
      <p><button type="button" className="button" onClick={onBack}>Back to your cart</button></p>
    </div>
  );
}
