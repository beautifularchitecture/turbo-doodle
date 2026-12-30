"use client";

import Link from "next/link";
import { type FormEvent, useState } from "react";
import { Field, focusFirst } from "@/components/DetailFields";
import { isEmail, isName, type Problems, readBuyer } from "@/lib/order";
import { call, type Shop, ShopError } from "@/lib/shop";

const wrong = (error: unknown) =>
  error instanceof ShopError && error.status === 429 ? "Too many tries. Please wait a minute, then try again." : "We could not do that just now. Please try again.";

export function SignIn({ shop, notice }: { shop: Shop; notice?: string }) {
  const [isNew, setNew] = useState(false);
  const [problems, setProblems] = useState<Problems>({});
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState("");
  const [sentTo, setSentTo] = useState("");
  const open = shop.google || shop.email;

  async function google() {
    setBusy(true);
    setFailed("");
    try {
      const { url } = await call<{ url: string }>("POST", "/api/auth/sign-in/social", { provider: "google", callbackURL: "/account/", errorCallbackURL: "/account/" });
      window.location.assign(url);
    } catch (error) {
      setFailed(wrong(error));
      setBusy(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !shop.email) return;
    const { name, email } = readBuyer(Object.fromEntries(new FormData(event.currentTarget)));
    const found: Problems = {
      ...(isNew && !isName(name) && { name: "Enter your name." }),
      ...(!isEmail(email) && { email: "Enter an email like name@example.com." }),
    };
    setProblems(found);
    setFailed("");
    if (focusFirst(event.currentTarget, found)) return;
    setBusy(true);
    try {
      await call("POST", "/api/auth/sign-in/magic-link", { email, ...(isNew && { name }) });
      setSentTo(email);
    } catch (error) {
      setFailed(wrong(error));
    }
    setBusy(false);
  }

  if (sentTo) {
    return (
      <section className="sheet" role="status">
        <h2>Check your email</h2>
        <p>We sent a link to <strong>{sentTo}</strong>. Open it within 10 minutes to sign in.</p>
        <button type="button" className="text-link" onClick={() => setSentTo("")}>Use another email</button>
      </section>
    );
  }

  // Until emails can be sent, Google is the only way in.
  const googleOnly = shop.google && !shop.email;
  return (
    <section className="sheet">
      <h2>{isNew ? "Create an account" : "Sign in"}</h2>
      <p>See your past orders and check out faster.</p>
      {notice && <p role="alert" className="problem">{notice}</p>}
      <button type="button" className="google" disabled={!shop.google || busy} onClick={google}>
        <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
          <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
          <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
          <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
          <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
        </svg>
        Continue with Google
      </button>
      {!googleOnly && <p className="or"><span>or</span></p>}
      {!googleOnly && <form onSubmit={submit} noValidate>
        {isNew && <Field name="name" label="Your name" problems={problems} autoComplete="name" maxLength={80} />}
        <Field name="email" label="Email" problems={problems} type="email" inputMode="email" autoComplete="email" />
        <button type="submit" className="button" disabled={!shop.email} aria-disabled={busy}>{isNew ? "Create my account" : "Email me a sign-in link"}</button>
      </form>}
      <p role="alert" className="problem">{failed}</p>
      {!open && <p className="small">Accounts are not open yet.</p>}
      {googleOnly ? <p className="sheet-end">New here? This creates your account too.</p> : <p className="sheet-end">
        {isNew ? "Already have an account? " : "New here? "}
        <button type="button" className="text-link" onClick={() => { setNew(!isNew); setProblems({}); }}>{isNew ? "Sign in" : "Create an account"}</button>
      </p>}
      <p className="small">No password needed. You can also order as a guest. <Link href="/privacy/">Privacy</Link></p>
    </section>
  );
}
