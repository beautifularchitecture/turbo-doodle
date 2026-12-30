"use client";

import { type FormEvent, useCallback, useEffect, useState } from "react";
import { money, niceDate, niceDay, today } from "@/lib/order";
import { call, ShopError } from "@/lib/shop";

type Discount = { code: string; kind: "percent" | "amount"; value: number; minCents: number; startsOn: string | null; endsOn: string | null; maxUses: number | null; used: number; once: boolean; on: boolean };
type Card = { id: string; ending: string; status: "active" | "cancelled"; startCents: number; leftCents: number; name: string; email: string; online: boolean; createdAt: string };
type Offers = { discounts: Discount[]; giftCards: Card[] };

const cents = (text: string) => (/^\d{1,5}(\.\d{1,2})?$/.test(text) ? Math.round(Number(text) * 100) : NaN);
const stateOf = (d: Discount) =>
  !d.on ? "Off" : d.endsOn && d.endsOn < today() ? "Ended" : d.startsOn && d.startsOn > today() ? `Starts ${niceDay(d.startsOn)}` : d.maxUses !== null && d.used >= d.maxUses ? "Used up" : "On";

export function AdminOffers() {
  const [offers, setOffers] = useState<Offers | null>(null);
  const [edit, setEdit] = useState<Discount | "new" | null>(null);
  const [message, setMessage] = useState("");
  const [made, setMade] = useState("");
  const [asking, setAsking] = useState("");
  const wrong = useCallback((error: unknown) => setMessage(error instanceof ShopError ? error.message : "We could not do that just now. Please try again."), []);
  const load = useCallback(() => call<Offers>("GET", "/api/admin/offers").then(setOffers, wrong), [wrong]);
  useEffect(() => void load(), [load]);
  async function run<T>(work: Promise<T>, done: string) {
    setMessage("");
    setMade("");
    try {
      const result = await work;
      setAsking("");
      setEdit(null);
      setMessage(done);
      await load();
      return result;
    } catch (error) {
      wrong(error);
    }
  }
  const showCode = async (work: Promise<{ code: string }>) => {
    const result = await run(work, "");
    if (result) setMade(result.code);
    return Boolean(result);
  };

  function saveDiscount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const f = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    const code = (edit === "new" ? f.code : (edit as Discount).code).trim().toUpperCase();
    if (edit === "new" && offers!.discounts.some((d) => d.code === code)) return setMessage("This code already exists.");
    void run(call("PUT", `/api/admin/discounts/${encodeURIComponent(code || "-")}`, {
      kind: f.kind, value: f.kind === "percent" ? Number(f.value) : cents(f.value), minCents: f.min ? cents(f.min) : 0,
      startsOn: f.startsOn || null, endsOn: f.endsOn || null, maxUses: f.maxUses ? Number(f.maxUses) : null, once: Boolean(f.once), on: Boolean(f.on),
    }), `${code} is saved.`);
  }
  async function giveCard(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const f = Object.fromEntries(new FormData(form)) as Record<string, string>;
    if (await showCode(call("POST", "/api/admin/gift-cards", { cents: cents(f.amount), name: f.for }))) form.reset();
  }

  if (!offers) return <p role="status">{message || "One moment…"}</p>;
  const d = edit === "new" ? null : edit;
  return (
    <>
      <p role="status">{message}</p>
      <h2>Discount codes</h2>
      <p className="small">A discount comes off the pieces, not delivery. Changes work at once. Give the full terms wherever you share a code.</p>
      {edit ? (
        <form className="admin-form" onSubmit={saveDiscount} key={d?.code ?? "new"}>
          {d ? <h3>{d.code}</h3> : <div className="field"><label htmlFor="d-code">Code, such as WELCOME10</label><input id="d-code" name="code" maxLength={12} autoCapitalize="characters" /></div>}
          <label className="admin-tick"><input type="checkbox" name="on" defaultChecked={d?.on ?? true} />On</label>
          <label className="admin-tick"><input type="checkbox" name="once" defaultChecked={d?.once ?? false} />Once for each email address</label>
          <div className="admin-three">
            <div className="field"><label htmlFor="d-kind">Kind</label><select id="d-kind" name="kind" className="pill" defaultValue={d?.kind ?? "percent"}><option value="percent">% off</option><option value="amount">A$ off</option></select></div>
            <div className="field"><label htmlFor="d-value">How much</label><input id="d-value" name="value" inputMode="decimal" defaultValue={d ? (d.kind === "percent" ? d.value : d.value / 100) : ""} /></div>
            <div className="field"><label htmlFor="d-min">Smallest order in A$ (optional)</label><input id="d-min" name="min" inputMode="decimal" defaultValue={d?.minCents ? d.minCents / 100 : ""} /></div>
            <div className="field"><label htmlFor="d-starts">First day (optional)</label><input id="d-starts" name="startsOn" type="date" defaultValue={d?.startsOn ?? ""} /></div>
            <div className="field"><label htmlFor="d-ends">Last day (optional)</label><input id="d-ends" name="endsOn" type="date" defaultValue={d?.endsOn ?? ""} /></div>
            <div className="field"><label htmlFor="d-max">Most uses in total (optional)</label><input id="d-max" name="maxUses" inputMode="numeric" defaultValue={d?.maxUses ?? ""} /></div>
          </div>
          <div className="admin-save">
            <button type="submit" className="button">Save</button>
            <button type="button" className="text-link" onClick={() => { setEdit(null); setMessage(""); }}>Cancel</button>
            {d && (d.used === 0
              ? <button type="button" className="text-link" onClick={() => void run(call("DELETE", `/api/admin/discounts/${d.code}`), `${d.code} is deleted.`)}>Delete</button>
              : <span className="small">Used {d.used} times. Untick “On” to stop it.</span>)}
          </div>
        </form>
      ) : (
        <>
          <button type="button" className="button admin-new" onClick={() => { setMessage(""); setEdit("new"); }}>Add a code</button>
          <ul className="admin-list">
            {offers.discounts.map((x) => (
              <li key={x.code}><button type="button" className="admin-plain" onClick={() => { setMessage(""); setEdit(x); }}>
                <span><strong>{x.code}</strong><span className="small">{x.kind === "percent" ? `${x.value}%` : money(x.value)} off{x.minCents > 0 && `, orders from ${money(x.minCents)}`}</span></span>
                <span className="admin-facts">{stateOf(x)}<span className="small">Used {x.used}{x.maxUses !== null && ` of ${x.maxUses}`}</span></span>
              </button></li>
            ))}
          </ul>
        </>
      )}

      <h2>Gift cards</h2>
      <p className="small">Customers can buy them when online payment is open. Make one here for a sale at a stall, or as a thank you. They never expire.</p>
      {made && <p className="admin-code" role="alert">New code: <strong>{made}</strong><br />Copy it now. For safety, it is not shown again.</p>}
      <form className="admin-give" onSubmit={giveCard}>
        <div className="field"><label htmlFor="c-amount">Amount in A$</label><input id="c-amount" name="amount" inputMode="decimal" /></div>
        <div className="field"><label htmlFor="c-for">Who or what it is for</label><input id="c-for" name="for" maxLength={80} /></div>
        <button type="submit" className="button button--secondary">Make a gift card</button>
      </form>
      <ul className="admin-messages">
        {offers.giftCards.map((c) => {
          const act = (action: string) => call<{ code: string }>("POST", `/api/admin/gift-cards/${c.id}/${action}`, {});
          return (
            <li key={c.id} data-done={c.status === "cancelled" || undefined}>
              <p><strong>…{c.ending}</strong> {c.status === "cancelled" ? "Cancelled" : `${money(c.leftCents)} left of ${money(c.startCents)}`} <span className="small">{c.name}{c.email && `, ${c.email}`}, {niceDate(c.createdAt)}{c.online && ", bought online"}</span></p>
              {c.status === "active" && (
                <div className="admin-save">
                  {asking.startsWith(c.id) ? (
                    <span>{asking.endsWith("new-code") ? "The old code stops working." : asking.endsWith("refund") ? `Give back ${money(c.startCents)}?` : `Cancel it? ${money(c.leftCents)} is lost.`}{" "}
                      <button type="button" className="text-link" onClick={() => (asking.endsWith("new-code") ? showCode(act("new-code")) : run(act(asking.endsWith("refund") ? "refund" : "cancel"), asking.endsWith("refund") ? "Refunded." : "Cancelled."))}>Yes</button>{" "}
                      <button type="button" className="text-link" onClick={() => setAsking("")}>No</button>
                    </span>
                  ) : (
                    <>
                      <button type="button" className="text-link" onClick={() => setAsking(`${c.id} new-code`)}>New code</button>
                      {c.online && c.leftCents === c.startCents
                        ? <button type="button" className="text-link" onClick={() => setAsking(`${c.id} refund`)}>Refund</button>
                        : !c.online && <button type="button" className="text-link" onClick={() => setAsking(`${c.id} cancel`)}>Cancel</button>}
                    </>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
