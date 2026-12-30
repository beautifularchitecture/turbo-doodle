"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { type FormEvent, Suspense, useEffect, useRef, useState } from "react";
import { focusFirst } from "@/components/DetailFields";
import { GROUP_FIELDS, MAX_TEXT, type MessageKind, readMessage } from "@/lib/message";
import type { Problems } from "@/lib/order";
import { getProduct } from "@/lib/products";
import { call, ShopError, useShop } from "@/lib/shop";

/** Contact and group order forms. Shown only when someone can read the messages. */
export const MessageForm = (props: { kind: MessageKind }) => <Suspense><Form {...props} /></Suspense>;

function Form({ kind }: { kind: MessageKind }) {
  const shop = useShop();
  const wanted = useSearchParams().get("about") ?? "";
  const [problems, setProblems] = useState<Record<string, string>>({});
  const [state, setState] = useState<"ready" | "sending" | "sent">("ready");
  const [failed, setFailed] = useState("");
  const thanks = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (state === "sent") thanks.current?.focus();
  }, [state]);

  if (!shop?.messages) return null;
  const product = kind === "question" && getProduct(wanted);
  const about = product ? `Please tell me when this is back: ${product.name}.` : "";
  if (state === "sent") return <p ref={thanks} tabIndex={-1} className="message-sent">Thank you. We have your message, and will reply by email.</p>;

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;
    const given = { ...Object.fromEntries(new FormData(event.currentTarget)), kind };
    const found = readMessage(given).problems;
    setProblems(found);
    setFailed("");
    if (focusFirst(event.currentTarget, found as Problems)) return;
    setState("sending");
    try {
      await call("POST", "/api/messages", given);
      setState("sent");
    } catch (error) {
      setFailed(error instanceof ShopError && error.status < 500 ? error.message : "We could not send your message. It is still here. Please try again.");
      setState("ready");
    }
  }
  const box = (name: string, label: string, more: { type?: string; autoComplete?: string; value?: string; max?: number } = {}) => (
    <div className="field" key={name}>
      <label htmlFor={`m-${name}`}>{label}</label>
      <input
        id={`m-${name}`} name={name} type={more.type} autoComplete={more.autoComplete} defaultValue={more.value} maxLength={more.max ?? 200}
        aria-invalid={Boolean(problems[name])} aria-describedby={problems[name] && `m-${name}-problem`}
      />
      {problems[name] && <p className="problem" id={`m-${name}-problem`}>{problems[name]}</p>}
    </div>
  );

  return (
    <form className="message-form" onSubmit={send} noValidate>
      {box("name", "Your name", { autoComplete: "name", value: shop.user?.name, max: 80 })}
      {box("email", "Email", { type: "email", autoComplete: "email", value: shop.user?.email, max: 120 })}
      {kind === "group" && GROUP_FIELDS.map(([name, label]) => box(name, label))}
      <div className="field">
        <label htmlFor="m-message">{kind === "group" ? "Anything else (optional)" : "Your message"}</label>
        <textarea key={about} id="m-message" name="message" rows={4} maxLength={MAX_TEXT} defaultValue={about} aria-invalid={Boolean(problems.message)} aria-describedby={problems.message && "m-message-problem"} />
        {problems.message && <p className="problem" id="m-message-problem">{problems.message}</p>}
      </div>
      <div hidden><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <p className="small">We use this only to answer you. See <Link href="/privacy/">Privacy</Link>.</p>
      <button type="submit" className="button" aria-disabled={state === "sending"}>{state === "sending" ? "One moment…" : "Send"}</button>
      <p role="alert" className="problem">{failed}</p>
    </form>
  );
}
