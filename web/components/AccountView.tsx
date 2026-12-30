"use client";

import Link from "next/link";
import { type FormEvent, useEffect, useState } from "react";
import { DetailFields, Field, focusFirst } from "@/components/DetailFields";
import { SignIn } from "@/components/SignIn";
import { checkDetails, countItems, fullCents, money, niceDate, type Order, type Problems, readBuyer } from "@/lib/order";
import { call, openSignInLink, refreshShop, type Shop, ShopError, useShop } from "@/lib/shop";

export function AccountView() {
  const shop = useShop();
  const [notice, setNotice] = useState("");
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    async function read() {
      const token = new URLSearchParams(location.hash.slice(1)).get("token");
      const problem = new URLSearchParams(location.search).has("error");
      if (!token && !problem) return;
      history.replaceState(null, "", location.pathname);
      if (!token) return setNotice("Google sign-in did not finish. Please try again.");
      setOpening(true);
      setNotice("");
      await openSignInLink(token).catch((error) => setNotice(error instanceof ShopError ? error.message : "We could not sign you in. Ask for a new link below."));
      setOpening(false);
    }
    void read();
    // The link can also be opened in a tab that already shows this page.
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  if (!shop || opening) return <p role="status">{opening ? "Signing you in…" : "One moment…"}</p>;
  return shop.user ? <Account shop={shop} user={shop.user} /> : <SignIn shop={shop} notice={notice} />;
}

function Account({ shop, user }: { shop: Shop; user: NonNullable<Shop["user"]> }) {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [failed, setFailed] = useState("");
  const [saved, setSaved] = useState("");
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    call<Order[]>("GET", "/api/orders").then(setOrders, () => setFailed("We could not load your orders. Please refresh the page."));
  }, []);

  async function leave(path: string) {
    setFailed("");
    try {
      await call("POST", path, {});
      await refreshShop();
    } catch (error) {
      setFailed(error instanceof ShopError && error.code.startsWith("SESSION_") ? "To keep your account safe, sign out, sign in again, then delete it." : "We could not do that just now. Please try again.");
    }
  }

  return (
    <div className="account">
      <p className="lead">Hello{user.name && `, ${user.name}`}.</p>
      <p className="small">{user.email}</p>
      {shop.admin && <p><Link href="/admin/">Shop admin</Link></p>}
      <h2>Your orders</h2>
      {orders === null && !failed && <p role="status">One moment…</p>}
      {orders?.length === 0 && <p>No orders yet. <Link href="/shop/">Shop the collection</Link></p>}
      {orders && orders.length > 0 && (
        <ul className="order-list">
          {orders.map((order) => (
            <li key={order.reference}>
              <div>
                <Link href={`/account/order/?number=${order.reference}`}>{order.lines[0].name}{order.lines.length > 1 && ` and ${order.lines.length - 1} more`}</Link>
                <div className="small">{niceDate(order.date)}. {countItems(order.lines)} {countItems(order.lines) === 1 ? "item" : "items"}. {order.reference}</div>
              </div>
              <span className="price">{money(fullCents(order))}</span>
            </li>
          ))}
        </ul>
      )}
      <h2>Delivery details</h2>
      <DetailsForm key={shop.details ? "saved" : "empty"} shop={shop} onMessage={setSaved} />
      <p role="status" className="small">{saved}</p>
      <p role="alert" className="problem">{failed}</p>
      <div className="account-end">
        <button type="button" className="button button--secondary" onClick={() => leave("/api/auth/sign-out")}>Sign out</button>
        {!asking && <button type="button" className="text-link" onClick={() => setAsking(true)}>Delete my account</button>}
      </div>
      {asking && (
        <div className="sheet" role="alertdialog" aria-label="Delete my account">
          <p>This removes your sign-in and saved details. We keep past orders for five years because tax rules ask us to.</p>
          <div className="account-end">
            <button type="button" className="button button--secondary" autoFocus onClick={() => setAsking(false)}>Keep my account</button>
            <button type="button" className="text-link" onClick={() => leave("/api/auth/delete-user")}>Yes, delete it</button>
          </div>
        </div>
      )}
    </div>
  );
}

function DetailsForm({ shop, onMessage }: { shop: Shop; onMessage: (message: string) => void }) {
  const [problems, setProblems] = useState<Problems>({});

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { name, phone, street, suburb, state, postcode } = readBuyer(Object.fromEntries(new FormData(event.currentTarget)));
    const details = { name, phone, street, suburb, state, postcode };
    const found = checkDetails(details);
    setProblems(found);
    onMessage("");
    if (focusFirst(event.currentTarget, found)) return;
    await change("PUT", "Saved.", details);
  }
  async function change(method: "PUT" | "DELETE", done: string, details?: unknown) {
    try {
      await call(method, "/api/details", details);
      await refreshShop();
      onMessage(done);
    } catch {
      onMessage("We could not do that just now. Please try again.");
    }
  }

  return (
    <form onSubmit={save} noValidate>
      <Field name="name" label="Name" problems={problems} value={shop.details?.name ?? shop.user?.name} autoComplete="name" maxLength={80} />
      <DetailFields problems={problems} details={shop.details} />
      <div className="account-end">
        <button type="submit" className="button">Save details</button>
        {shop.details && <button type="button" className="text-link" onClick={() => change("DELETE", "Removed.")}>Remove them</button>}
      </div>
    </form>
  );
}
