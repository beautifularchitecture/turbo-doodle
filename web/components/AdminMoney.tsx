"use client";

import { type FormEvent, type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { MoneyHelp } from "@/components/MoneyHelp";
import { centsFrom, COST_KINDS, type CostKind, COUNT_REASONS, type Money, PAYMENTS, type Piece } from "@/lib/money";
import { money, niceDay, today } from "@/lib/order";
import { call, ShopError } from "@/lib/shop";
import { shrink } from "@/lib/shrink";

const PARTS = ["Summary", "Sales", "Costs", "Stock"] as const;
/** Saves something, then shows the new numbers. Says whether it worked. */
type Run = (work: () => Promise<unknown>, done: string) => Promise<boolean>;
const post = (what: string, body: object) => call("POST", `/api/admin/money/${what}`, body);
const label = (name: string, option: string) => (option ? `${name}, ${option}` : name);
const plain = (cents: number) => (cents / 100).toFixed(2);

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

export function AdminMoney() {
  const [[from, to], setDates] = useState<[string, string]>(() => periods()["This financial year"]);
  const [part, setPart] = useState<(typeof PARTS)[number]>("Summary");
  const [data, setData] = useState<(Money & { from: string; to: string }) | null>(null);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState("");
  const [busy, setBusy] = useState(false);
  const asked = useRef(0);

  const load = useCallback(async () => {
    if (!from || !to || from > to) return;
    const turn = ++asked.current;
    const next = await call<Money>("GET", `/api/admin/money?from=${from}&to=${to}`);
    if (turn === asked.current) setData({ ...next, from, to });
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
  const isEmpty = !data.stock.length && !data.sales.length && !data.expenses.length && !data.moves.length;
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
  const shared = { data, run, busy, dates };
  return (
    <div className="money">
      <MoneyHelp open={isEmpty} />
      <div className="admin-tabs" role="group" aria-label="Part of Money">
        {PARTS.map((name) => <button key={name} type="button" className="pill" aria-pressed={part === name} onClick={() => { setPart(name); setMessage(""); setFailed(""); }}>{name}</button>)}
      </div>
      {part === "Summary" && dates}
      {part === "Summary" && <Summary data={data} from={data.from} to={data.to} onPart={setPart} />}
      {part === "Sales" && <Sales {...shared} />}
      {part === "Costs" && <Costs {...shared} />}
      {part === "Stock" && <Stock {...shared} />}
      <div className="money-says"><p role="status">{message}</p><p role="alert" className="problem">{failed}</p></div>
    </div>
  );
}

function Summary({ data, from, to, onPart }: { data: Money; from: string; to: string; onPart: (part: "Costs" | "Stock") => void }) {
  const { report: r } = data;
  const line = (name: string, cents: number, less = false) => cents !== 0 && <tr><th scope="row">{name}</th><td>{less ? `−${money(cents)}`.replace("−-", "+") : money(cents)}</td></tr>;
  const file = (what: string, name: string) => <a className="text-link" href={`/api/admin/money/${what}?from=${from}&to=${to}`} download>{name}</a>;
  return (
    <>
      <h2>Profit</h2>
      <p className="small">{niceDay(from)} to {niceDay(to)}. {r.sold} {r.sold === 1 ? "piece" : "pieces"} sold.</p>
      {r.noCost > 0 && <p className="money-warn">{r.noCost} {r.noCost === 1 ? "piece" : "pieces"} sold {r.noCost === 1 ? "has" : "have"} no cost yet, so this profit is too high. <button type="button" className="text-link" onClick={() => onPart("Stock")}>Add what they cost</button></p>}
      <table className="money-sum">
        <tbody>
          {line("Website sales", r.onlineCents)}
          {line("Stall and other sales", r.stallCents)}
          {line("Delivery that customers paid", r.deliveryCents)}
          {line("What the sold pieces cost us", r.pieceCostCents, true)}
          {line("Missing, damaged or given away", r.missingCents, true)}
          {(Object.keys(COST_KINDS) as CostKind[]).filter((k) => k !== "pieces" && r.costs[k]).map((k) => <tr key={k}><th scope="row">{COST_KINDS[k]}</th><td>−{money(r.costs[k]!)}</td></tr>)}
        </tbody>
        <tfoot><tr><th scope="row">{r.profitCents < 0 ? "Loss" : "Profit"}</th><td>{money(Math.abs(r.profitCents))}</td></tr></tfoot>
      </table>
      <p className="small">Before tax, and only as complete as what has been typed in.</p>

      <h2>Right now</h2>
      <dl className="money-now">
        <div><dt>Stock on the shelf, at what it cost us</dt><dd>{money(data.stockCents)}</dd></div>
        <div><dt>Unused gift cards</dt><dd>{money(data.giftCents)}</dd></div>
        {data.owed.map((o) => <div key={o.name}><dt>To pay back to {o.name}</dt><dd>{money(o.cents)}</dd></div>)}
        <div><dt>Sales in the last 12 months. GST starts at $75,000</dt><dd>{money(data.yearCents)}</dd></div>
      </dl>

      <h2>Files for the accountant</h2>
      <p className="small">For the days chosen above. They open in Excel, and hold no customer names. Stock is always today’s.</p>
      <p className="money-files">{file("sales", "Sales")}{file("costs", "Costs")}{file("stock", "Stock")}</p>
    </>
  );
}

function PieceSelect({ pieces, id, value, onChange }: { pieces: Piece[]; id: string; value: string; onChange: (value: string) => void }) {
  return (
    <select id={id} className="pill" value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="" disabled>Choose a piece</option>
      {pieces.flatMap((p) => (p.options.length ? p.options : [""]).map((o) => <option key={`${p.slug}|${o}`} value={`${p.slug}|${o}`}>{label(p.name, o)}</option>))}
    </select>
  );
}
const split = (value: string) => ({ slug: value.split("|")[0], option: value.split("|")[1] ?? "" });

/** Asks once more before it takes something back. */
function Undo({ what, onYes }: { what: string; onYes: () => void }) {
  const [asking, setAsking] = useState(false);
  if (!asking) return <button type="button" className="text-link" aria-label={`Undo ${what}`} onClick={() => setAsking(true)}>Undo</button>;
  return <span>Undo this? <button type="button" className="text-link" onClick={onYes}>Yes</button> <button type="button" className="text-link" onClick={() => setAsking(false)}>No</button></span>;
}

type Shared = { data: Money; run: Run; busy: boolean; dates: ReactNode };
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
        {kind === "pieces" && <p className="money-warn">This records who paid. For the profit to be right, also add the pieces under “Stock”, with what each one cost.</p>}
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

function Stock({ data, run, busy, dates }: Shared) {
  const [id, setId] = useState(() => crypto.randomUUID());
  const [piece, setPiece] = useState("");
  const [words, setWords] = useState("");
  const [counted, setCounted] = useState<Record<string, { now: string; reason: string }>>({});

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

  const shelf = data.pieces.flatMap((p) => (p.options.length ? p.options : [""]).map((option) => {
    const row = data.stock.find((s) => s.slug === p.slug && s.option === option);
    return { key: `${p.slug}|${option}`, slug: p.slug, option, name: label(p.name, option), left: row?.left ?? null, costCents: row?.costCents ?? null };
  }));
  const changed = shelf.filter((s) => /^\d{1,5}$/.test(counted[s.key]?.now ?? "") && Number(counted[s.key].now) !== s.left);
  async function saveCounts() {
    const saved: string[] = [];
    await run(async () => {
      try {
        for (const s of changed) {
          await post("count", { id: crypto.randomUUID(), day: today(), slug: s.slug, option: s.option, was: s.left, now: Number(counted[s.key].now), reason: counted[s.key].reason });
          saved.push(s.key);
        }
      } catch (error) {
        throw error instanceof ShopError ? new ShopError(`${changed[saved.length].name}: ${error.message}`, error.status) : error;
      }
    }, `${changed.length} ${changed.length === 1 ? "count" : "counts"} saved.`);
    setCounted((now) => Object.fromEntries(Object.entries(now).filter(([key]) => !saved.includes(key))));
  }
  const find = words.trim().toLowerCase();
  return (
    <>
      <h2>Add pieces that came in</h2>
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

      <h2>Stocktake</h2>
      <p className="small">Count what is on the shelf and type it beside the piece. Leave the rest empty. These are the same numbers the shop uses, so a piece at 0 shows as sold out.</p>
      <div className="admin-tools"><input type="search" aria-label="Find a piece to count" placeholder="Find a piece" value={words} onChange={(e) => setWords(e.target.value)} /></div>
      <ul className="admin-messages money-shelf">
        {shelf.filter((s) => s.name.toLowerCase().includes(find)).map((s) => {
          const typed = counted[s.key]?.now ?? "";
          const off = s.left !== null && /^\d+$/.test(typed) ? Number(typed) - s.left : 0;
          const set = (more: object) => setCounted({ ...counted, [s.key]: { now: typed, reason: counted[s.key]?.reason ?? "Counted", ...more } });
          return (
            <li key={s.key}>
              <div><strong>{s.name}</strong><span className="small">{s.left === null ? "Not counted yet" : `Should be ${s.left}`}{s.costCents !== null && `. Cost ${money(s.costCents)} each`}</span></div>
              <input inputMode="numeric" maxLength={5} aria-label={`Counted: ${s.name}`} placeholder="Count" value={typed} onChange={(e) => set({ now: e.target.value.replace(/\D/g, "") })} />
              {off !== 0 && <div className="money-off"><span>{off > 0 ? `${off} more than expected` : `${-off} missing`}</span><select className="pill" aria-label={`Why is ${s.name} different?`} value={counted[s.key].reason} onChange={(e) => set({ reason: e.target.value })}>{COUNT_REASONS.map((r) => <option key={r} value={r}>{r === "Counted" ? "Not sure why" : r}</option>)}</select></div>}
            </li>
          );
        })}
      </ul>
      {changed.length > 0 && <div className="admin-save"><button type="button" className="button" disabled={busy} onClick={() => void saveCounts()}>Save {changed.length} {changed.length === 1 ? "count" : "counts"}</button><button type="button" className="text-link" onClick={() => setCounted({})}>Clear</button></div>}

      <h2>What came in and what changed</h2>
      {dates}
      <p className="small">{money(data.boughtCents)} of pieces came in on the days chosen above.</p>
      <ul className="admin-messages">
        {data.moves.map((m) => (
          <li key={m.id} className="money-row">
            <div><strong>{label(m.name, m.option)}</strong><span className="small">{niceDay(m.day)}. {m.kind === "bought" ? `${m.change} came in, ${money(m.costCents!)} each` : m.change ? `${m.change > 0 ? "+" : "−"}${Math.abs(m.change)}` : ""}{m.note && `${m.kind === "bought" || m.change ? ". " : ""}${m.note}`}</span></div>
            {m.kind === "bought" && <div><Undo what={`${m.change} x ${label(m.name, m.option)}`} onYes={() => void run(() => post("undo", { kind: "bought", id: m.id }), "Undone.")} /></div>}
          </li>
        ))}
      </ul>
    </>
  );
}
