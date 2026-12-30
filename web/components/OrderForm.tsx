"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { clearBag } from "@/lib/bag";
import { checkCustomer, type Customer, newReference, orderEmail, type OrderLine, type Problems } from "@/lib/order";
import { orderPreview, site } from "@/lib/site";

type Email = ReturnType<typeof orderEmail>;
export type Sent = { reference: string; contact: string; email: Email };

async function send(email: Email, botcheck: boolean) {
  const response = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      access_key: site.orderFormKey,
      from_name: `${site.name} website`,
      subject: email.subject,
      message: email.message,
      ...(email.replyTo && { replyto: email.replyTo }),
      botcheck,
    }),
    signal: AbortSignal.timeout(15000),
  });
  const result: { success?: boolean } = await response.json();
  if (!response.ok || !result.success) throw new Error("Not sent");
}

export function OrderForm({ lines, total, onSent }: { lines: OrderLine[]; total: string; onSent: (sent: Sent) => void }) {
  const [problems, setProblems] = useState<Problems>({});
  const [state, setState] = useState<"ready" | "sending" | "failed">("ready");
  // Kept for retries, so a request that arrives twice has the same reference.
  const reference = useRef("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const text = (name: string) => String(data.get(name) ?? "");
    const customer: Customer = { name: text("name"), contact: text("contact"), suburb: text("suburb"), note: text("note") };
    const found = checkCustomer(customer);
    setProblems(found);
    const first = Object.keys(found)[0];
    if (first) {
      (form.elements.namedItem(first) as HTMLElement).focus();
      return;
    }
    reference.current ||= newReference();
    const email = orderEmail(reference.current, lines, total, customer);
    setState("sending");
    try {
      if (!orderPreview) {
        await send(email, data.has("botcheck"));
        clearBag();
      }
      onSent({ reference: reference.current, contact: customer.contact.trim(), email });
    } catch {
      setState("failed");
    }
  }

  const field = (name: keyof Problems, label: string, autoComplete?: string) => (
    <div className="field">
      <label htmlFor={`order-${name}`}>{label}</label>
      <input
        id={`order-${name}`} name={name} maxLength={120} autoComplete={autoComplete} aria-required="true"
        aria-invalid={Boolean(problems[name])} aria-describedby={problems[name] && `order-${name}-problem`}
      />
      {problems[name] && <p className="problem" id={`order-${name}-problem`}>{problems[name]}</p>}
    </div>
  );

  return (
    <form className="order-form" onSubmit={submit} noValidate>
      <h2>Send an order request</h2>
      <p>You do not pay now. We will reply to confirm stock, the delivery cost and how to pay.</p>
      {field("name", "Your name", "name")}
      {field("contact", "Email or phone")}
      {field("suburb", "Suburb and postcode")}
      <div className="field">
        <label htmlFor="order-note">Note, such as a date you need it by (optional)</label>
        <textarea id="order-note" name="note" rows={3} maxLength={1000} />
      </div>
      {/* Hidden from people. Spam programs tick it. */}
      <input type="checkbox" name="botcheck" hidden tabIndex={-1} aria-hidden="true" />
      <p className="small">We use these details only to answer your request. They reach us by email through a form service, Web3Forms. [Link to privacy notice]</p>
      <button type="submit" className="button" aria-disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send order request"}</button>
      <p role="alert" className="problem">{state === "failed" && "We could not confirm that your request was sent. Your cart and details are still here. Please try again."}</p>
    </form>
  );
}

export function OrderSent({ sent, onBack }: { sent: Sent; onBack: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <div className="order-sent">
      <h2 ref={heading} tabIndex={-1}>Thank you. We have your request.</h2>
      <p>Your reference is <strong>{sent.reference}</strong>. We will contact you at {sent.contact} to confirm stock, the delivery cost and how to pay.</p>
      <p>Nothing has been charged.</p>
      {orderPreview && (
        <div className="email-preview">
          <p className="small"><strong>Preview only: nothing was sent.</strong> This is the email the shop would receive.</p>
          <p><strong>{sent.email.subject}</strong></p>
          <pre>{sent.email.message}</pre>
          <button type="button" className="button button--secondary" onClick={onBack}>Back to the cart</button>
        </div>
      )}
    </div>
  );
}
