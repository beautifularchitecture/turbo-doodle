"use client";

import { type FormEvent, useState } from "react";
import { Outcomes, Timeline } from "@/components/MoneyCharts";
import { label, PieceSelect, plain, type Run, split, Undo } from "@/components/MoneyParts";
import { centsFrom, type Money } from "@/lib/money";
import { money, niceDay, today } from "@/lib/order";
import { breakEven, extraEach, payAtMost, type Plan, type PlanLine, pricesFor, resultAt, type Rules, type Shipment, SHIPMENT_TYPES, type ShipmentType, totalOf } from "@/lib/plan";
import { call } from "@/lib/shop";

const send = (what: string, body: object) => call("POST", `/api/admin/plan/${what}`, body);
const STATUS = { planning: "Planning", ordered: "On its way", arrived: "Arrived", cancelled: "Cancelled" };
type Shared = { data: Money; plan: Plan; run: Run; busy: boolean };

export function Shipments(shared: Shared) {
  const [editing, setEditing] = useState<Shipment | "new" | null>(null);
  const { plan } = shared;
  if (editing) return <PlanForm key={editing === "new" ? "new" : editing.id} {...shared} from={editing === "new" ? null : editing} onDone={() => setEditing(null)} />;
  const open = plan.shipments.filter((s) => s.status === "planning" || s.status === "ordered"), done = plan.shipments.filter((s) => s.status === "arrived" || s.status === "cancelled").reverse();
  return (
    <>
      <h2>Shipments</h2>
      <p className="small">Plan what to buy and see the likely result first. Then record each payment, and put the pieces on the shelf when they arrive.</p>
      <button type="button" className="button" onClick={() => setEditing("new")}>Plan a shipment</button>
      <div className="shipments">{open.map((s) => <Card key={s.id} {...shared} s={s} onEdit={() => setEditing(s)} />)}</div>
      {done.length > 0 && <><h2>Finished</h2><div className="shipments">{done.map((s) => <Card key={s.id} {...shared} s={s} onEdit={() => {}} />)}</div></>}
    </>
  );
}

function Results({ s, rules }: { s: Pick<Shipment, "lines" | "sharedCents">; rules: Rules }) {
  const need = breakEven(s, rules);
  return (
    <>
      <Outcomes rows={[["Half sells", 0.5], ["Three quarters", 0.75], ["All sells", 1]].map(([name, share]) => ({ name: name as string, cents: resultAt(s, share as number, rules) }))} />
      <p className="small">{need === null ? "Even if every piece sells, this shipment loses money. Raise the prices or pay less." : `You get your money back once about ${Math.ceil(need * 100)}% has sold.`}</p>
    </>
  );
}

function Card({ s, run, busy, plan, onEdit }: Shared & { s: Shipment; onEdit: () => void }) {
  const [doing, setDoing] = useState<"" | "pay" | "arrive">("");
  const [id, setId] = useState(() => crypto.randomUUID());
  const total = totalOf(s), toPay = Math.max(0, total - s.paidCents), isOpen = s.status === "planning" || s.status === "ordered";
  const pieces = s.lines.reduce((sum, l) => sum + l.quantity, 0);
  async function pay(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const f = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    if (!(await run(() => send("pay", { id, shipment: s.id, day: f.day, cents: centsFrom(f.amount), what: f.what, paidBy: f.paidBy }), "Payment saved. It also shows under Accounts."))) return;
    setId(crypto.randomUUID());
    setDoing("");
  }
  async function arrive(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const arrived = s.lines.map((_, i) => (/^\d+$/.test(String(form.get(`n-${i}`)).trim()) ? Number(form.get(`n-${i}`)) : null));
    if (await run(() => send("arrive", { id: s.id, day: form.get("day"), arrived, finalCents: centsFrom(String(form.get("final"))) }), "The pieces are in stock, with what each one cost.")) setDoing("");
  }
  const f = (name: string) => `${name}-${s.id}`;
  return (
    <article className="shipment" aria-labelledby={f("name")}>
      <header><h3 id={f("name")}>{s.name}</h3><span className="shipment-status" data-status={s.status}>{STATUS[s.status]}</span></header>
      <p className="small">{pieces} {pieces === 1 ? "piece" : "pieces"}. {s.arrivedDay ? `Arrived ${niceDay(s.arrivedDay)}.` : s.needBy ? `Needed by ${niceDay(s.needBy)}.` : "No date yet."}</p>
      {isOpen && s.needBy && <Timeline type={s.type} needBy={s.needBy} now={today()} />}
      <div className="paid" role="img" aria-label={`${money(s.paidCents)} paid of ${money(total)}`}><i style={{ width: `${total ? Math.min(100, (s.paidCents / total) * 100) : 0}%` }} /></div>
      <p>{money(s.paidCents)} paid of {money(total)}.{s.status !== "cancelled" && toPay > 0 && <> <strong>{money(toPay)} still to pay.</strong></>}{s.status === "cancelled" && s.paidCents > 0 && " This counts as a loss. If some came back, undo that payment."}</p>
      {isOpen && <details className="chart-numbers"><summary>Likely result</summary><Results s={s} rules={plan.rules} /></details>}
      <details className="chart-numbers"><summary>Pieces and payments</summary>
        <ul>{s.lines.map((l, i) => <li key={i}>{l.quantity} x {label(l.name, l.option)}, {money(l.costCents)} each, to sell at {money(l.priceCents)}</li>)}<li>Freight, duty and other shared costs, {money(s.sharedCents)}</li></ul>
        {s.payments.length > 0 && <ul>{s.payments.map((p) => <li key={p.id}>{niceDay(p.day)}: {p.what}, {money(p.cents)}{p.paidBy && `, paid by ${p.paidBy}`} <Undo what={p.what} onYes={() => void run(() => call("POST", "/api/admin/money/undo", { kind: "expense", id: p.id }), "Payment undone.")} /></li>)}</ul>}
      </details>

      {doing === "pay" && (
        <form className="admin-form" onSubmit={pay} noValidate>
          <div className="admin-three">
            <div className="field"><label htmlFor={f("amount")}>Amount, A$</label><input id={f("amount")} name="amount" inputMode="decimal" defaultValue={toPay ? plain(toPay) : ""} /></div>
            <div className="field"><label htmlFor={f("day")}>Day</label><input id={f("day")} name="day" type="date" max={today()} defaultValue={today()} /></div>
            <div className="field"><label htmlFor={f("what")}>What for, such as deposit or freight</label><input id={f("what")} name="what" maxLength={60} /></div>
            <div className="field"><label htmlFor={f("by")}>Who paid, if not the shop (optional)</label><input id={f("by")} name="paidBy" maxLength={60} /></div>
          </div>
          <p className="shipment-do"><button type="submit" className="button" disabled={busy}>Save payment</button><button type="button" className="text-link" onClick={() => setDoing("")}>Close</button></p>
        </form>
      )}
      {doing === "arrive" && (
        <form className="admin-form" onSubmit={arrive} noValidate>
          <p className="small">Count what arrived in good condition. Broken and missing pieces still cost money, so the good ones share it.</p>
          <div className="admin-three">{s.lines.map((l, i) => <div className="field" key={i}><label htmlFor={f(`n${i}`)}>{label(l.name, l.option)}, of {l.quantity}</label><input id={f(`n${i}`)} name={`n-${i}`} inputMode="numeric" defaultValue={l.quantity} /></div>)}</div>
          <div className="admin-three">
            <div className="field"><label htmlFor={f("final")}>What it all cost in the end, A$</label><input id={f("final")} name="final" inputMode="decimal" defaultValue={plain(Math.max(total, s.paidCents))} /></div>
            <div className="field"><label htmlFor={f("aday")}>Day it arrived</label><input id={f("aday")} name="day" type="date" max={today()} defaultValue={today()} /></div>
          </div>
          <p className="shipment-do"><button type="submit" className="button" disabled={busy}>Put them in stock</button><button type="button" className="text-link" onClick={() => setDoing("")}>Close</button></p>
        </form>
      )}
      {!doing && s.status !== "cancelled" && (
        <p className="shipment-do">
          {s.status === "planning" && <button type="button" className="pill" disabled={busy} onClick={() => void run(() => send("ordered", { id: s.id, ordered: true }), `${s.name} is marked as ordered.`)}>Mark as ordered</button>}
          {s.status === "ordered" && <button type="button" className="pill" onClick={() => setDoing("arrive")}>It arrived</button>}
          {(isOpen || toPay > 0) && <button type="button" className="pill" onClick={() => setDoing("pay")}>Add a payment</button>}
          {isOpen && <button type="button" className="text-link" onClick={onEdit}>Change</button>}
          {s.status === "ordered" && <Undo what={`the order of ${s.name}`} word="Not ordered" onYes={() => void run(() => send("ordered", { id: s.id, ordered: false }), "Back to planning.")} />}
          {isOpen && <Undo what={s.name} word="Cancel shipment" onYes={() => void run(() => send("cancel", { id: s.id }), `${s.name} is cancelled.`)} />}
          {s.status === "arrived" && <Undo what={`the arrival of ${s.name}`} word="Undo arrival" onYes={() => void run(() => send("undo-arrival", { id: s.id }), "The pieces are out of stock again, and the shipment is on its way.")} />}
        </p>
      )}
    </article>
  );
}

type Draft = { key: string; piece: string; name: string; quantity: string; cost: string; price: string };
const blank = (): Draft => ({ key: crypto.randomUUID(), piece: "", name: "", quantity: "", cost: "", price: "" });

function PlanForm({ data, plan, run, busy, from, onDone }: Shared & { from: Shipment | null; onDone: () => void }) {
  const [id] = useState(() => from?.id ?? crypto.randomUUID());
  const [name, setName] = useState(from?.name ?? "");
  const [type, setType] = useState<ShipmentType>(from?.type ?? "first");
  const [needBy, setNeedBy] = useState(from?.needBy ?? "");
  const [shared, setShared] = useState(from ? plain(from.sharedCents) : "");
  const [lines, setLines] = useState<Draft[]>(() => from?.lines.map((l) => ({ key: crypto.randomUUID(), piece: `${l.slug}|${l.option}`, name: l.name, quantity: String(l.quantity), cost: plain(l.costCents), price: plain(l.priceCents) })) ?? [blank()]);
  const change = (key: string, more: Partial<Draft>) => setLines(lines.map((l) => (l.key === key ? { ...l, ...more } : l)));
  const priceOf = (piece: string) => data.pieces.find((p) => p.slug === split(piece).slug)?.priceCents;
  // While typing, anything not filled in counts as nothing.
  const number = (l: Draft): PlanLine => ({ ...split(l.piece), name: l.name, quantity: /^\d+$/.test(l.quantity.trim()) ? Number(l.quantity) : 0, costCents: centsFrom(l.cost) || 0, priceCents: centsFrom(l.price) || 0 });
  const now = { lines: lines.map(number), sharedCents: centsFrom(shared) || 0 };
  const ready = now.lines.every((l) => l.quantity && l.costCents && l.priceCents);
  async function save(event: FormEvent) {
    event.preventDefault();
    const body = { id, name, type, needBy: needBy || null, sharedCents: shared.trim() ? centsFrom(shared) : 0, lines: lines.map((l) => ({ ...number(l), costCents: centsFrom(l.cost), priceCents: centsFrom(l.price) })) };
    if (await run(() => send("save", body), `${name} is saved.`)) onDone();
  }
  return (
    <form className="admin-form" onSubmit={save} noValidate>
      <h2>{from ? `Change ${from.name}` : "Plan a shipment"}</h2>
      <div className="admin-three">
        <div className="field"><label htmlFor="sh-name">Name, such as Vishu</label><input id="sh-name" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="field"><label htmlFor="sh-type">Kind</label><select id="sh-type" className="pill" value={type} onChange={(e) => setType(e.target.value as ShipmentType)}>{Object.entries(SHIPMENT_TYPES).map(([k, t]) => <option key={k} value={k}>{t.name}</option>)}</select></div>
        <div className="field"><label htmlFor="sh-day">Needed in Sydney by</label><input id="sh-day" type="date" min={today()} value={needBy} onChange={(e) => setNeedBy(e.target.value)} /></div>
      </div>
      {needBy && <Timeline type={type} needBy={needBy} now={today()} />}
      <p className="small">For a festival, choose a day about five weeks before it, so there is time to sell.</p>
      <div className="field money-short"><label htmlFor="sh-shared">Freight, duty and other costs for the whole shipment, A$</label><input id="sh-shared" inputMode="decimal" value={shared} onChange={(e) => setShared(e.target.value)} /></div>

      <h3>Pieces</h3>
      {lines.map((l, i) => {
        const line = now.lines[i], extra = extraEach(now, line), prices = pricesFor(line.costCents + extra, plan.rules), most = payAtMost(line.priceCents, extra, plan.rules);
        return (
          <fieldset className="plan-line" key={l.key}>
            <legend className="visually-hidden">Piece {i + 1}</legend>
            <div className="field"><label htmlFor={`pp-${l.key}`}>Piece</label><PieceSelect id={`pp-${l.key}`} pieces={data.pieces} value={l.piece} another="Something new, not in the shop yet" onChange={(piece) => change(l.key, { piece, name: piece === "|" ? "" : data.pieces.find((p) => p.slug === split(piece).slug)?.name ?? "", price: priceOf(piece) ? plain(priceOf(piece)!) : l.price })} /></div>
            {l.piece === "|" && <div className="field"><label htmlFor={`pn-${l.key}`}>What it is</label><input id={`pn-${l.key}`} maxLength={80} value={l.name} onChange={(e) => change(l.key, { name: e.target.value })} /></div>}
            <div className="admin-three">
              <div className="field"><label htmlFor={`pq-${l.key}`}>How many</label><input id={`pq-${l.key}`} inputMode="numeric" value={l.quantity} onChange={(e) => change(l.key, { quantity: e.target.value })} /></div>
              <div className="field"><label htmlFor={`pc-${l.key}`}>Supplier’s price each, A$</label><input id={`pc-${l.key}`} inputMode="decimal" value={l.cost} onChange={(e) => change(l.key, { cost: e.target.value })} /></div>
              <div className="field"><label htmlFor={`ps-${l.key}`}>Your selling price, A$</label><input id={`ps-${l.key}`} inputMode="decimal" value={l.price} onChange={(e) => change(l.key, { price: e.target.value })} /></div>
            </div>
            {line.costCents > 0 && (
              <p className="plan-says">Each one costs {money(line.costCents + extra)} once it is here. <strong>Suggested price {money(prices.sellCents)}.</strong> Never below {money(prices.lowestCents)}.{" "}
                {line.priceCents > 0 && (line.priceCents < prices.lowestCents ? <strong>At {money(line.priceCents)} you lose money on every sale.</strong> : line.costCents > most ? <>To sell at {money(line.priceCents)}, pay the supplier {most ? `${money(most)} or less` : "less, or choose another piece"}.</> : <>Your price works.</>)}{" "}
                {line.priceCents !== prices.sellCents && <button type="button" className="text-link" onClick={() => change(l.key, { price: plain(prices.sellCents) })}>Use {money(prices.sellCents)}</button>}</p>
            )}
            {lines.length > 1 && <button type="button" className="text-link" aria-label={`Remove piece ${i + 1}`} onClick={() => setLines(lines.filter((x) => x.key !== l.key))}>Remove</button>}
          </fieldset>
        );
      })}
      <button type="button" className="text-link" onClick={() => setLines([...lines, blank()])}>Add another piece</button>
      <p className="money-total">The whole shipment costs <strong>{money(totalOf(now))}</strong></p>
      {ready ? <Results s={now} rules={plan.rules} /> : <p className="small">Fill in every piece to see what you could make.</p>}
      <p className="shipment-do"><button type="submit" className="button" disabled={busy}>Save plan</button><button type="button" className="text-link" onClick={onDone}>Close without saving</button></p>
    </form>
  );
}
