"use client";

import { type FormEvent, type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { Bars, Flow, MonthCharts, moneyFlow, Statuses } from "@/components/MoneyCharts";
import { MoneyHelp } from "@/components/MoneyHelp";
import { label, PieceSelect, plain, post, type Run, split, Undo } from "@/components/MoneyParts";
import { Prices } from "@/components/MoneyPrices";
import { Shipments } from "@/components/MoneyShipments";
import { centsFrom, COST_KINDS, type CostKind, COUNT_REASONS, type Money, PAYMENTS } from "@/lib/money";
import { money, niceDay, today } from "@/lib/order";
import { adviceFor, nextSteps, type Part, type Plan } from "@/lib/plan";
import { call, ShopError } from "@/lib/shop";
import { shrink } from "@/lib/shrink";

const BOOKS = ["Profit", "Costs", "All money in and out", "What we have and owe"] as const;

function periods() {
  const now = today();
  const [year, month] = now.split("-").map(Number);
  const day = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10);
  const start = month >= 7 ? year : year - 1;
  return {
    "This month": [day(year, month, 1), now],
    "Last month": [day(year, month - 1, 1), day(year, month, 0)],
    "This financial year": [day(start, 7, 1), now],
    "Last financial year": [day(start - 1, 7, 1), day(start, 6, 30)],
  } as Record<string, [string, string]>;
}

/** Everything about the business shares one set of numbers, so a change in one part shows in the others. */
export function AdminMoney({ part, onPart }: { part: Part; onPart: (part: Part) => void }) {
  const [[from, to], setDates] = useState<[string, string]>(() => periods()["This financial year"]);
  const [data, setData] = useState<(Money & { from: string; to: string; plan: Plan }) | null>(null);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState("");
  const [busy, setBusy] = useState(false);
  const asked = useRef(0);

  const load = useCallback(async () => {
    if (!from || !to || from > to) return;
    const turn = ++asked.current;
    const [next, plan] = await Promise.all([call<Money>("GET", `/api/admin/money?from=${from}&to=${to}`), call<Plan>("GET", "/api/admin/plan")]);
    if (turn === asked.current) setData({ ...next, plan, from, to });
  }, [from, to]);
  const wrong = (error: unknown) => setFailed(error instanceof ShopError ? error.message : "We could not do that just now. Please try again.");
  useEffect(() => void load().then(() => setFailed(""), wrong), [load]);

  // It sits over the page, so it goes away by itself. Problems stay until the next try.
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 6000);
    return () => clearTimeout(timer);
  }, [message]);

  const run: Run = async (work, done) => {
    if (busy) return false;
    setBusy(true);
    setMessage("");
    setFailed("");
    try {
      await work();
      await load();
      setMessage(done);
      return true;
    } catch (error) {
      // Part of it may be saved, such as a cost without its photo.
      await load().catch(() => {});
      wrong(error);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const chosen = Object.entries(periods()).find(([, [a, b]]) => a === from && b === to)?.[0] ?? "other";
  if (!data) return <p role="status">{failed || "One moment…"}</p>;
  // Summary starts with the days. The others start with the form, and the days sit above the list.
  const dates = (
    <>
      <div className="money-dates">
        <div className="field"><label htmlFor="m-period">Show</label>
          <select id="m-period" className="pill" value={chosen} onChange={(e) => periods()[e.target.value] && setDates(periods()[e.target.value])}>
            {Object.keys(periods()).map((name) => <option key={name}>{name}</option>)}<option value="other" disabled>Days you choose</option>
          </select>
        </div>
        <div className="field"><label htmlFor="m-from">From</label><input id="m-from" type="date" value={from} max={to} onChange={(e) => setDates([e.target.value, to])} /></div>
        <div className="field"><label htmlFor="m-to">To</label><input id="m-to" type="date" value={to} min={from} onChange={(e) => setDates([from, e.target.value])} /></div>
      </div>
      {from > to && <p className="problem">The first day must be before the last day.</p>}
    </>
  );
  const shared = { data, plan: data.plan, run, busy, dates };
  return (
    <div className="money">
      {part === "overview" && <Overview plan={data.plan} noCost={data.report.noCost} onPart={onPart} />}
      {part === "inventory" && <Inventory {...shared} />}
      {part === "stocktake" && <Stocktake {...shared} />}
      {part === "shipments" && <Shipments {...shared} />}
      {part === "sales" && <Sales {...shared} />}
      {part === "accounts" && <Accounts {...shared} from={data.from} to={data.to} onPart={onPart} />}
      {part === "prices" && <Prices {...shared} />}
      {part === "help" && <MoneyHelp rules={data.plan.rules} onPart={onPart} />}
      <div className="money-says"><p role="status">{message}</p><p role="alert" className="problem">{failed}</p></div>
    </div>
  );
}

function Overview({ plan, noCost, onPart }: { plan: Plan; noCost: number; onPart: (part: Part) => void }) {
  const steps = nextSteps(plan, noCost, today());
  return (
    <>
      <h2>Where the money is</h2>
      <Flow stages={moneyFlow(plan)} onPart={onPart} />
      <h2>What to do next</h2>
      {steps.length ? <ul className="next-steps">{steps.map((s) => <li key={s.say}><span>{s.say}</span><button type="button" className="pill" onClick={() => onPart(s.part)}>Open {s.part}<span className="visually-hidden">: {s.say}</span></button></li>)}</ul> : <p>Nothing needs you right now.</p>}
      <p className="small">New here? <button type="button" className="text-link" onClick={() => onPart("help")}>Read the steps</button></p>
      <h2>The last six months</h2>
      <MonthCharts months={plan.months} />
    </>
  );
}

type Entry = { id: string; day: string; what: string; kind: string; cents: number; total: number };
function Accounts({ from, to, onPart, ...shared }: Shared & { from: string; to: string; onPart: (part: Part) => void }) {
  const [book, setBook] = useState<(typeof BOOKS)[number]>("Profit");
  const { data, plan, dates } = shared;
  const { report: r } = data;
  const line = (name: string, cents: number, less = false) => cents !== 0 && <tr><th scope="row">{name}</th><td>{less ? `−${money(cents)}`.replace("−-", "+") : money(cents)}</td></tr>;
  const file = (what: string, name: string) => <a className="text-link" href={`/api/admin/money/${what}?from=${from}&to=${to}`} download>{name}</a>;
  const owed = data.owed.reduce((sum, o) => sum + o.cents, 0) + plan.flow.toPayCents + data.giftCents;
  // Oldest first for the running total, newest first on the page.
  const entries = [
    ...data.sales.map((s) => ({ id: s.id, day: s.day, what: s.online ? `Website order ${s.id}` : s.place, kind: "Sale", cents: s.totalCents })),
    ...data.expenses.map((e) => ({ id: e.id, day: e.day, what: e.what, kind: COST_KINDS[e.kind], cents: -e.cents })),
  ].sort((a, b) => a.day.localeCompare(b.day)).reduce<Entry[]>((all, e) => [...all, { ...e, total: (all.at(-1)?.total ?? 0) + e.cents }], []).reverse();
  return (
    <>
      <div className="admin-tabs" role="group" aria-label="Part of Accounts">
        {BOOKS.map((name) => <button key={name} type="button" className="pill" aria-pressed={book === name} onClick={() => setBook(name)}>{name}</button>)}
      </div>
      {book === "Costs" && <Costs {...shared} />}
      {book === "Profit" && (
        <>
          <h2>Profit</h2>
          {dates}
          <p className="small">{niceDay(from)} to {niceDay(to)}. {r.sold} {r.sold === 1 ? "piece" : "pieces"} sold.</p>
          {r.noCost > 0 && <p className="money-warn">{r.noCost} {r.noCost === 1 ? "piece" : "pieces"} sold {r.noCost === 1 ? "has" : "have"} no cost yet, so this profit is too high. <button type="button" className="text-link" onClick={() => onPart("inventory")}>Add what they cost</button></p>}
          <table className="money-sum">
            <tbody>
              {line("Website sales", r.onlineCents)}
              {line("Stall and other sales", r.stallCents)}
              {line("Delivery that customers paid", r.deliveryCents)}
              {line("What the sold pieces cost us", r.pieceCostCents, true)}
              {line("Missing, damaged or given away", r.missingCents, true)}
              {line("Paid for cancelled shipments", r.lostCents, true)}
              {(Object.keys(COST_KINDS) as CostKind[]).filter((k) => k !== "pieces" && r.costs[k]).map((k) => <tr key={k}><th scope="row">{COST_KINDS[k]}</th><td>−{money(r.costs[k]!)}</td></tr>)}
            </tbody>
            <tfoot><tr><th scope="row">{r.profitCents < 0 ? "Loss" : "Profit"}</th><td>{money(Math.abs(r.profitCents))}</td></tr></tfoot>
          </table>
          <p className="small">Before tax, and only as complete as what has been typed in.</p>

          <h2>Files for the accountant</h2>
          <p className="small">For the days chosen above. They open in Excel, and hold no customer names. Stock is always today’s.</p>
          <p className="money-files">{file("sales", "Sales")}{file("costs", "Costs")}{file("stock", "Stock")}</p>
        </>
      )}
      {book === "All money in and out" && (
        <>
          <h2>All money in and out</h2>
          {dates}
          <p className="small">Every sale and payment typed in or made on the website, newest first. The last column adds them up from the first day shown. It is not your bank balance.</p>
          {entries.length ? (
            <div className="ledger" tabIndex={0} role="region" aria-label="All money in and out">
              <table className="money-sum"><thead><tr><th scope="col">Day</th><th scope="col" className="words">What</th><th scope="col">In</th><th scope="col">Out</th><th scope="col">Total so far</th></tr></thead>
                <tbody>{entries.map((e) => <tr key={e.id}><td>{niceDay(e.day)}</td><th scope="row">{e.what}<span className="small">{e.kind}</span></th><td>{e.cents >= 0 && money(e.cents)}</td><td>{e.cents < 0 && money(-e.cents)}</td><td>{e.total < 0 && "−"}{money(Math.abs(e.total))}</td></tr>)}</tbody></table>
            </div>
          ) : <p>Nothing on these days.</p>}
        </>
      )}
      {book === "What we have and owe" && (
        <>
          <h2>What we have</h2>
          <dl className="money-now">
            <div><dt>Stock on the shelf, at what it cost us</dt><dd>{money(data.stockCents)}</dd></div>
            <div><dt>Paid for stock that has not arrived</dt><dd>{money(plan.flow.onWayCents)}</dd></div>
            <div className="money-adds"><dt>Together</dt><dd>{money(data.stockCents + plan.flow.onWayCents)}</dd></div>
          </dl>
          <p className="small">Add the money in the bank yourself, because this does not read your account.</p>
          <h2>What we owe</h2>
          <dl className="money-now">
            <div><dt>Still to pay for shipments</dt><dd>{money(plan.flow.toPayCents)}</dd></div>
            {data.owed.map((o) => <div key={o.name}><dt>To pay back to {o.name}</dt><dd>{money(o.cents)}</dd></div>)}
            <div><dt>Gift cards not used yet</dt><dd>{money(data.giftCents)}</dd></div>
            <div className="money-adds"><dt>Together</dt><dd>{money(owed)}</dd></div>
          </dl>
          <h2>GST</h2>
          <p>Sales in the last 12 months: <strong>{money(data.yearCents)}</strong>. You must register once they reach $75,000.</p>
        </>
      )}
    </>
  );
}

type Shared = { data: Money; plan: Plan; run: Run; busy: boolean; dates: ReactNode };
const newLine = () => ({ key: crypto.randomUUID(), piece: "", quantity: "1", price: "" });

function Sales({ data, run, busy, dates }: Shared) {
  const [id, setId] = useState(() => crypto.randomUUID());
  const [lines, setLines] = useState(() => [newLine()]);
  const [day, setDay] = useState(today);
  const [place, setPlace] = useState("");
  const [payment, setPayment] = useState<string>(PAYMENTS[0]);
  const change = (key: string, more: object) => setLines(lines.map((l) => (l.key === key ? { ...l, ...more } : l)));
  const total = lines.reduce((sum, l) => sum + (Number(l.quantity) || 0) * (centsFrom(l.price) || 0), 0);
  const choose = (key: string, piece: string) => {
    const price = data.pieces.find((p) => p.slug === split(piece).slug)?.priceCents;
    change(key, { piece, price: price ? plain(price) : "" });
  };
  async function save(event: FormEvent) {
    event.preventDefault();
    const body = { id, day, place, payment, lines: lines.map((l) => ({ ...split(l.piece), quantity: Number(l.quantity), priceCents: centsFrom(l.price) })) };
    if (!(await run(() => post("sale", body), `Saved: ${money(total)}. The stock numbers are updated.`))) return;
    setId(crypto.randomUUID());
    setLines([newLine()]);
  }
  return (
    <>
      <h2>Add a stall or other sale</h2>
      <p className="small">Website orders appear by themselves. Do not add them here.</p>
      <form className="admin-form" onSubmit={save} noValidate>
        <div className="admin-three">
          <div className="field"><label htmlFor="s-day">Day</label><input id="s-day" type="date" max={today()} value={day} onChange={(e) => setDay(e.target.value)} /></div>
          <div className="field"><label htmlFor="s-place">Where, such as a stall or event</label><input id="s-place" list="s-places" maxLength={80} value={place} onChange={(e) => setPlace(e.target.value)} />
            <datalist id="s-places">{[...new Set(data.sales.filter((s) => !s.online).map((s) => s.place))].map((p) => <option key={p} value={p} />)}</datalist></div>
          <div className="field"><label htmlFor="s-pay">How they paid</label><select id="s-pay" className="pill" value={payment} onChange={(e) => setPayment(e.target.value)}>{PAYMENTS.map((p) => <option key={p}>{p}</option>)}</select></div>
        </div>
        {lines.map((l, i) => (
          <fieldset className="money-line" key={l.key}>
            <legend className="visually-hidden">Piece {i + 1}</legend>
            <div className="field"><label htmlFor={`p-${l.key}`}>Piece</label><PieceSelect id={`p-${l.key}`} pieces={data.pieces} value={l.piece} onChange={(v) => choose(l.key, v)} /></div>
            <div className="field"><label htmlFor={`q-${l.key}`}>How many</label><input id={`q-${l.key}`} inputMode="numeric" value={l.quantity} onChange={(e) => change(l.key, { quantity: e.target.value })} /></div>
            <div className="field"><label htmlFor={`c-${l.key}`}>Price each, A$</label><input id={`c-${l.key}`} inputMode="decimal" value={l.price} onChange={(e) => change(l.key, { price: e.target.value })} /></div>
            {lines.length > 1 && <button type="button" className="text-link" aria-label={`Remove piece ${i + 1}`} onClick={() => setLines(lines.filter((x) => x.key !== l.key))}>Remove</button>}
          </fieldset>
        ))}
        <button type="button" className="text-link" onClick={() => setLines([...lines, newLine()])}>Add another piece</button>
        <p className="money-total">Total <strong>{money(total)}</strong></p>
        <button type="submit" className="button" disabled={busy}>Save sale</button>
      </form>
      <h2>Sales</h2>
      {dates}
      <SalesCharts data={data} />
      {!data.sales.length && <p>No sales on these days.</p>}
      <ul className="admin-messages">
        {data.sales.map((s) => (
          <li key={s.id} className="money-row">
            <div><strong>{niceDay(s.day)}, {s.place}</strong><span className="small">{s.lines.map((l) => `${l.quantity} x ${label(l.name, l.option)}`).join("; ")}{s.payment && `. ${s.payment}`}{s.online && `. Order ${s.id}`}</span></div>
            <div><span className="price">{money(s.totalCents)}</span>{!s.online && <Undo what={`the sale at ${s.place}`} onYes={() => void run(() => post("undo", { kind: "sale", id: s.id }), "Undone. The pieces are back in stock.")} />}</div>
          </li>
        ))}
      </ul>
    </>
  );
}

/** Totals by name, the largest first. */
function addUp(rows: [string, number][]) {
  const all = new Map<string, number>();
  for (const [name, n] of rows) all.set(name, (all.get(name) ?? 0) + n);
  return [...all].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
}
function SalesCharts({ data }: { data: Money }) {
  if (!data.sales.length) return null;
  const lines = data.sales.flatMap((s) => s.lines);
  const codes = addUp(data.sales.filter((s) => s.code).map((s) => [s.code, s.discountCents]));
  return (
    <>
      <div className="charts">
        <Bars title="What sells most, in dollars" rows={addUp(lines.map((l) => [l.name, l.quantity * l.priceCents]))} />
        <Bars title="What sells most, in pieces" rows={addUp(lines.map((l) => [l.name, l.quantity]))} count />
        <Bars title="Where we sell" rows={addUp(data.sales.map((s) => [s.place, s.totalCents]))} />
        {codes.length > 0 && <Bars title="Taken off by each offer" rows={codes} />}
      </div>
      <p className="small">Website orders count once they are paid. Prices of pieces are before any discount.</p>
    </>
  );
}

function Costs({ data, run, busy, dates }: Shared) {
  const [id, setId] = useState(() => crypto.randomUUID());
  const [kind, setKind] = useState("");
  const photo = useRef<HTMLInputElement>(null);
  const addReceipt = async (expenseId: string, file: File) => {
    const small = await shrink(file).catch(() => { throw new ShopError("That photo could not be used. Try a JPG or PNG.", 400); });
    const response = await fetch(`/api/admin/receipts/${expenseId}`, { method: "PUT", body: small, signal: AbortSignal.timeout(60000) });
    if (!response.ok) throw new ShopError("The cost is saved, but its photo is not. Add the photo again from the list below.", response.status);
  };
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const f = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const file = photo.current?.files?.[0];
    let saved = false; // The cost can be in even if its photo failed.
    await run(async () => {
      await post("expense", { id, day: f.day, kind, what: f.what, cents: centsFrom(f.amount), paidBy: f.paidBy });
      saved = true;
      if (file) await addReceipt(id, file);
    }, `Saved: ${f.what}.`);
    if (!saved) return;
    setId(crypto.randomUUID());
    setKind("");
    form.reset();
  }
  return (
    <>
      <h2>Add a cost</h2>
      <form className="admin-form" onSubmit={save} noValidate>
        <div className="admin-three">
          <div className="field"><label htmlFor="e-day">Day</label><input id="e-day" name="day" type="date" max={today()} defaultValue={today()} /></div>
          <div className="field"><label htmlFor="e-amount">Amount, A$</label><input id="e-amount" name="amount" inputMode="decimal" /></div>
          <div className="field"><label htmlFor="e-kind">Kind</label><select id="e-kind" className="pill" value={kind} onChange={(e) => setKind(e.target.value)}><option value="" disabled>Choose</option>{Object.entries(COST_KINDS).map(([k, name]) => <option key={k} value={k}>{name}</option>)}</select></div>
        </div>
        {kind === "pieces" && <p className="money-warn">For a shipment, use “Add a payment” under “Shipments” instead. For anything else, also add the pieces under “Stock”, with what each one cost.</p>}
        <div className="admin-three">
          <div className="field"><label htmlFor="e-what">What it was for</label><input id="e-what" name="what" maxLength={120} /></div>
          <div className="field"><label htmlFor="e-by">Who paid, if not the shop (optional)</label><input id="e-by" name="paidBy" list="e-people" maxLength={60} />
            <datalist id="e-people">{[...new Set(data.expenses.map((e) => e.paidBy).filter(Boolean))].map((p) => <option key={p} value={p} />)}</datalist></div>
        </div>
        <div className="admin-choose"><label>Photo of the receipt (optional)<input ref={photo} type="file" accept="image/*" /></label></div>
        <button type="submit" className="button" disabled={busy}>Save cost</button>
      </form>
      <h2>Costs</h2>
      {dates}
      {!data.expenses.length && <p>No costs on these days.</p>}
      <ul className="admin-messages">
        {data.expenses.map((e) => (
          <li key={e.id} className="money-row">
            <div><strong>{e.what}</strong><span className="small">{niceDay(e.day)}. {COST_KINDS[e.kind]}{e.paidBy && `. Paid by ${e.paidBy}, ${e.repaid ? "paid back" : "not paid back yet"}`}</span></div>
            <div>
              <span className="price">{money(e.cents)}</span>
              {e.receipt ? <a className="text-link" href={`/api/admin/receipts/${e.id}`} target="_blank" rel="noreferrer">Receipt</a>
                : <label className="text-link money-add">Add receipt<input type="file" accept="image/*" aria-label={`Add a receipt for ${e.what}`} onChange={(x) => { const file = x.target.files?.[0]; if (file) void run(() => addReceipt(e.id, file), "Receipt saved."); }} /></label>}
              {e.paidBy && <button type="button" className="text-link" onClick={() => void run(() => post("repaid", { id: e.id, repaid: !e.repaid }), "Saved.")}>{e.repaid ? "Not paid back" : "Mark paid back"}</button>}
              <Undo what={e.what} onYes={() => void run(() => post("undo", { kind: "expense", id: e.id }), "Undone.")} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function Inventory({ data, plan, run, busy, dates }: Shared) {
  const [id, setId] = useState(() => crypto.randomUUID());
  const [piece, setPiece] = useState("");
  const [kept, setKept] = useState("");

  async function bought(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const f = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const name = data.pieces.find((p) => p.slug === split(piece).slug)?.name;
    if (!(await run(() => post("bought", { id, day: f.day, ...split(piece), quantity: Number(f.quantity), costCents: centsFrom(f.cost), note: f.note }), `Added ${f.quantity} x ${name}.`))) return;
    setId(crypto.randomUUID());
    setPiece("");
    form.reset();
  }
  async function aside(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const f = Object.fromEntries(new FormData(form)) as Record<string, string>;
    if (!(await run(() => post("aside", { id, ...split(kept), quantity: Number(f.quantity), note: f.note }), "Set aside. The shop no longer sells them."))) return;
    setId(crypto.randomUUID());
    setKept("");
    form.reset();
  }
  const total = plan.pieces.reduce((sum, p) => sum + p.left, 0), coming = plan.pieces.reduce((sum, p) => sum + p.onWay, 0);
  return (
    <>
      <h2>Inventory</h2>
      <dl className="stocktake-now">
        <div><dt>For sale</dt><dd>{total} {total === 1 ? "piece" : "pieces"}</dd></div>
        <div><dt>Cost, with pieces set aside</dt><dd>{money(plan.flow.shelfCents)}</dd></div>
        <div><dt>They sell for</dt><dd>{money(plan.flow.shelfSellsCents)}</dd></div>
        <div><dt>On the way</dt><dd>{coming}</dd></div>
      </dl>
      <Statuses pieces={plan.pieces} />
      <h2>Set some aside</h2>
      <p className="small">Keep pieces off sale without losing them, such as for a customer, a photo or a repair. Choose “Put back” in the history below to sell them again.</p>
      <form className="admin-form" onSubmit={aside} noValidate>
        <div className="admin-three">
          <div className="field"><label htmlFor="a-piece">Piece</label><PieceSelect id="a-piece" pieces={data.pieces} value={kept} onChange={setKept} /></div>
          <div className="field"><label htmlFor="a-many">How many</label><input id="a-many" name="quantity" inputMode="numeric" /></div>
          <div className="field"><label htmlFor="a-why">Why</label><input id="a-why" name="note" maxLength={200} /></div>
        </div>
        <button type="submit" className="button button--secondary" disabled={busy}>Set aside</button>
      </form>
      <h2>What to reorder</h2>
      <p className="small">From what has sold so far. Look four weeks after a piece goes on sale, and again two weeks after a festival.</p>
      {!plan.pieces.length && <p>Nothing here yet. Pieces appear once they are in stock.</p>}
      <ul className="admin-messages">
        {plan.pieces.map((p) => ({ p, advice: adviceFor(p, today()) })).sort((a, b) => Number(b.advice.kind === "reorder") - Number(a.advice.kind === "reorder")).map(({ p, advice }) => (
          <li key={`${p.slug}|${p.name}|${p.option}`} className="money-row">
            <div><strong>{label(p.name, p.option)}: {p.left} left</strong><span className="small">{p.costCents === null ? "No cost yet" : `Cost ${money(p.costCents)} each`}{p.priceCents !== null && `, sells for ${money(p.priceCents)}`}. {advice.why}</span></div>
            <div><span className="advice" data-kind={advice.kind}>{advice.say}</span></div>
          </li>
        ))}
      </ul>

      <h2>Add pieces that came in</h2>
      <p className="small">Only for pieces without a shipment. A shipment adds its own when you choose “It arrived”.</p>
      <form className="admin-form" onSubmit={bought} noValidate>
        <div className="admin-three">
          <div className="field"><label htmlFor="b-piece">Piece</label><PieceSelect id="b-piece" pieces={data.pieces} value={piece} onChange={setPiece} /></div>
          <div className="field"><label htmlFor="b-many">How many</label><input id="b-many" name="quantity" inputMode="numeric" /></div>
          <div className="field"><label htmlFor="b-cost">What each one cost, A$</label><input id="b-cost" name="cost" inputMode="decimal" aria-describedby="b-hint" /></div>
        </div>
        <p className="small" id="b-hint">Include its share of freight and duty. If 10 pieces cost $80 and freight was $20, each one cost $10.</p>
        <div className="admin-three">
          <div className="field"><label htmlFor="b-day">Day</label><input id="b-day" name="day" type="date" max={today()} defaultValue={today()} /></div>
          <div className="field"><label htmlFor="b-note">Note (optional)</label><input id="b-note" name="note" maxLength={200} /></div>
        </div>
        <button type="submit" className="button" disabled={busy}>Add to stock</button>
      </form>

      <h2>What came in and what changed</h2>
      {dates}
      <p className="small">{money(data.boughtCents)} of pieces came in on the days chosen above.</p>
      <ul className="admin-messages">
        {data.moves.map((m) => (
          <li key={m.id} className="money-row">
            <div><strong>{label(m.name, m.option)}</strong><span className="small">{niceDay(m.day)}. {m.kind === "bought" ? `${m.change} came in, ${money(m.costCents!)} each` : m.kind === "held" ? `${-m.change} set aside` : m.change ? `${m.change > 0 ? "+" : "−"}${Math.abs(m.change)}` : ""}{m.note && `${m.kind === "bought" || m.change ? ". " : ""}${m.note}`}</span></div>
            {m.kind !== "counted" && !m.shipment && <div><Undo what={`${Math.abs(m.change)} x ${label(m.name, m.option)}`} onYes={() => void run(() => post("undo", { kind: "bought", id: m.id }), "Undone.")} word={m.kind === "held" ? "Put back" : "Undo"} /></div>}
          </li>
        ))}
      </ul>
    </>
  );
}

function Stocktake({ data, plan, run, busy, dates }: Shared) {
  const [words, setWords] = useState("");
  const [leftOnly, setLeftOnly] = useState(false);
  const [counted, setCounted] = useState<Record<string, { now: string; reason: string }>>({});

  const shelf = data.pieces.flatMap((p) => (p.options.length ? p.options : [""]).map((option) => {
    const row = data.stock.find((s) => s.slug === p.slug && s.option === option);
    return { key: `${p.slug}|${option}`, slug: p.slug, option, name: label(p.name, option), archived: p.archived, left: row?.left ?? null, costCents: row?.costCents ?? null };
  })).filter((s) => !s.archived || s.left);
  const changed = shelf.filter((s) => /^\d{1,5}$/.test(counted[s.key]?.now ?? "") );
  async function saveCounts() {
    const saved: string[] = [];
    await run(async () => {
      try {
        for (const s of changed) {
          await post("count", { id: crypto.randomUUID(), day: today(), slug: s.slug, option: s.option, was: s.left, now: Number(counted[s.key].now), reason: Number(counted[s.key].now) === s.left ? "Counted" : counted[s.key].reason });
          saved.push(s.key);
        }
      } catch (error) {
        throw error instanceof ShopError ? new ShopError(`${changed[saved.length].name}: ${error.message}`, error.status) : error;
      }
    }, `${changed.length} ${changed.length === 1 ? "count" : "counts"} saved.`);
    setCounted((now) => Object.fromEntries(Object.entries(now).filter(([key]) => !saved.includes(key))));
  }
  const month = today().slice(0, 7);
  const isDone = (s: (typeof shelf)[number]) => plan.counted[`${s.slug}|${s.option}`]?.startsWith(month) ?? false;
  const done = shelf.filter(isDone).length;
  const short = changed.map((s) => ({ less: Math.max(0, (s.left ?? 0) - Number(counted[s.key].now)), costCents: s.costCents ?? 0 }));
  const missing = short.reduce((sum, s) => sum + s.less, 0), lost = short.reduce((sum, s) => sum + s.less * s.costCents, 0);
  const past = [...new Set(data.moves.filter((m) => m.kind === "counted").map((m) => m.day))].map((day) => {
    const rows = data.moves.filter((m) => m.kind === "counted" && m.day === day);
    return { day, count: rows.length, off: rows.filter((m) => m.change) };
  });
  const find = words.trim().toLowerCase();
  return (
    <>
      <h2>Stocktake</h2>
      <p className="small">Count what is on the shelf and type it beside the piece, even if it matches. Save whenever you like, and carry on later. The shop uses these numbers, so a piece at 0 shows as sold out.</p>
      <dl className="stocktake-now">
        <div><dt>Counted this month</dt><dd>{done} of {shelf.length}</dd></div>
        <div><dt>Typed, not saved</dt><dd>{changed.length}</dd></div>
        <div><dt>Missing in what you typed</dt><dd>{missing ? `${missing}, worth ${money(lost)}` : "None"}</dd></div>
      </dl>
      <div className="paid" aria-hidden="true"><i style={{ width: `${shelf.length ? (done / shelf.length) * 100 : 0}%` }} /></div>
      <div className="admin-tools"><input type="search" aria-label="Find a piece to count" placeholder="Find a piece" value={words} onChange={(e) => setWords(e.target.value)} /><label className="admin-tick"><input type="checkbox" checked={leftOnly} onChange={(e) => setLeftOnly(e.target.checked)} /> Only not counted this month</label></div>
      <ul className="admin-messages money-shelf">
        {shelf.filter((s) => s.name.toLowerCase().includes(find) && (!leftOnly || !isDone(s) || counted[s.key]?.now)).map((s) => {
          const typed = counted[s.key]?.now ?? "";
          const off = s.left !== null && /^\d+$/.test(typed) ? Number(typed) - s.left : 0;
          const set = (more: object) => setCounted({ ...counted, [s.key]: { now: typed, reason: counted[s.key]?.reason ?? "Counted", ...more } });
          return (
            <li key={s.key}>
              <div><strong>{s.name}{isDone(s) && <span className="stocktake-done"> ✓ counted</span>}</strong><span className="small">{s.left === null ? "Not counted yet" : `Should be ${s.left}`}{s.costCents !== null && `. Cost ${money(s.costCents)} each`}</span></div>
              <input inputMode="numeric" maxLength={5} aria-label={`Counted: ${s.name}`} placeholder="Count" value={typed} onChange={(e) => set({ now: e.target.value.replace(/\D/g, "") })} />
              {off !== 0 && <div className="money-off"><span>{off > 0 ? `${off} more than expected` : `${-off} missing`}</span><select className="pill" aria-label={`Why is ${s.name} different?`} value={counted[s.key].reason} onChange={(e) => set({ reason: e.target.value })}>{COUNT_REASONS.map((r) => <option key={r} value={r}>{r === "Counted" ? "Not sure why" : r}</option>)}</select></div>}
            </li>
          );
        })}
      </ul>
      {changed.length > 0 && <div className="admin-save"><button type="button" className="button" disabled={busy} onClick={() => void saveCounts()}>Save {changed.length} {changed.length === 1 ? "count" : "counts"}</button><button type="button" className="text-link" onClick={() => setCounted({})}>Clear</button></div>}

      <h2>Past counts</h2>
      {dates}
      {!past.length && <p>No counts on these days.</p>}
      <ul className="admin-messages">
        {past.map((p) => (
          <li key={p.day} className="money-row">
            <div><strong>{niceDay(p.day)}</strong><span className="small">{p.count} counted. {p.off.length ? p.off.map((m) => `${label(m.name, m.option)}: ${m.change > 0 ? "+" : "−"}${Math.abs(m.change)}, ${m.note === "Counted" ? "not sure why" : m.note.toLowerCase()}`).join("; ") : "Everything matched"}.</span></div>
          </li>
        ))}
      </ul>
    </>
  );
}
