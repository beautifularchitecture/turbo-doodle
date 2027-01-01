"use client";

import { type FormEvent, useState } from "react";
import { PriceBar } from "@/components/MoneyCharts";
import { plain, type Run } from "@/components/MoneyParts";
import { centsFrom } from "@/lib/money";
import { money } from "@/lib/order";
import { payAtMost, type Plan, pricesFor, splitPrice } from "@/lib/plan";
import { call } from "@/lib/shop";

export function Prices({ plan, run, busy }: { plan: Plan; run: Run; busy: boolean }) {
  const { rules } = plan;
  const [buy, setBuy] = useState("");
  const [extra, setExtra] = useState("");
  const [sell, setSell] = useState("");
  const b = centsFrom(buy) || 0, x = centsFrom(extra) || 0, s = centsFrom(sell) || 0;
  const prices = pricesFor(b + x, rules), price = s || prices.sellCents, most = payAtMost(s, x, rules);
  const pieces = plan.pieces.filter((p, i, all) => p.costCents !== null && all.findIndex((q) => q.slug === p.slug) === i);
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const f = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    await run(() => call("POST", "/api/admin/plan/rules", { sellPercent: Number(f.sell), keepPercent: Number(f.keep), packCents: centsFrom(f.pack), feePercent: Number(f.fee), feeCents: centsFrom(f.fixed) }), "Saved. Every suggestion uses these now.");
  }
  return (
    <>
      <h2>Work out a price</h2>
      <p className="small">Type what the supplier asks to see what to sell it for. Or type only your selling price to see the most to pay.</p>
      <div className="admin-three">
        <div className="field"><label htmlFor="pr-buy">Supplier’s price each, A$</label><input id="pr-buy" inputMode="decimal" value={buy} onChange={(e) => setBuy(e.target.value)} /></div>
        <div className="field"><label htmlFor="pr-extra">Freight and duty each, A$</label><input id="pr-extra" inputMode="decimal" value={extra} onChange={(e) => setExtra(e.target.value)} /></div>
        <div className="field"><label htmlFor="pr-sell">Your selling price, A$ (optional)</label><input id="pr-sell" inputMode="decimal" value={sell} onChange={(e) => setSell(e.target.value)} /></div>
      </div>
      <div role="status">
        {(b > 0 || s > 0) && (
          <dl className="money-now price-says">
            {s > 0 && <div><dt>Pay the supplier at most</dt><dd>{most ? money(most) : "Too low to sell at a profit"}</dd></div>}
            {b > 0 && <div><dt>Suggested selling price</dt><dd>{money(prices.sellCents)}</dd></div>}
            {b > 0 && <div><dt>Never sell below</dt><dd>{money(prices.lowestCents)}</dd></div>}
          </dl>
        )}
      </div>
      {b > 0 && (
        <>
          <PriceBar priceCents={price} parts={splitPrice(price, b, x, rules)} />
          <h3>Why these prices</h3>
          <ul className="price-why">
            <li>Each one costs {money(b + x)} once it is here{x > 0 && `: ${money(b)} to the supplier and ${money(x)} to bring it`}.</li>
            {rules.sellPercent < 100 && <li>We expect {rules.sellPercent} of every 100 to sell at full price. Each one that sells must cover the rest, so it carries {money(Math.round((b + x) / (rules.sellPercent / 100)))}.</li>}
            <li>The gift box costs {money(rules.packCents)}, and the card fee is {rules.feePercent}% plus {money(rules.feeCents)}.</li>
            <li>We want to keep {rules.keepPercent}% of the price, for stalls, the website and profit. Then we round up to a whole dollar.</li>
            <li>Below {money(prices.lowestCents)}, the sale does not pay for the piece itself.</li>
          </ul>
        </>
      )}
      <p className="money-warn">These are sums, not proof that customers will pay it. Before you buy, look at what two or three other shops charge for something similar, and show a sample to a few people.</p>

      <h2>Your pieces</h2>
      {!pieces.length && <p>Nothing here yet. A piece appears once it has come in with its cost.</p>}
      <ul className="admin-messages">
        {pieces.map((p) => {
          const at = pricesFor(p.costCents!, rules), kept = p.priceCents === null ? null : splitPrice(p.priceCents, p.costCents!, 0, rules).keep;
          return (
            <li key={p.slug} className="money-row">
              <div><strong>{p.name}</strong><span className="small">Cost {money(p.costCents!)}. Suggested {money(at.sellCents)}. Never below {money(at.lowestCents)}.</span></div>
              <div><span>{p.priceCents === null ? "No price yet" : <><span className="price">{money(p.priceCents)}</span> <span className="small">{p.priceCents < at.lowestCents ? "You lose money on each sale" : kept! < 0 ? "Too low to cover pieces that do not sell" : `You keep about ${money(kept!)}`}</span></>}</span></div>
            </li>
          );
        })}
      </ul>
      <p className="small">Change a price under “Products”, then publish.</p>

      <details className="admin-part">
        <summary>Change how prices are worked out</summary>
        <p className="small">These are starting points. After a few sales, put in what really happened.</p>
        <form className="admin-form" onSubmit={save} noValidate key={JSON.stringify(rules)}>
          <div className="admin-three">
            <div className="field"><label htmlFor="ru-sell">Of every 100, how many sell at full price</label><input id="ru-sell" name="sell" inputMode="numeric" defaultValue={rules.sellPercent} /></div>
            <div className="field"><label htmlFor="ru-keep">How much of the price to keep, %</label><input id="ru-keep" name="keep" inputMode="numeric" defaultValue={rules.keepPercent} /></div>
            <div className="field"><label htmlFor="ru-pack">Gift box and packing each, A$</label><input id="ru-pack" name="pack" inputMode="decimal" defaultValue={plain(rules.packCents)} /></div>
            <div className="field"><label htmlFor="ru-fee">Card fee, %</label><input id="ru-fee" name="fee" inputMode="decimal" defaultValue={rules.feePercent} /></div>
            <div className="field"><label htmlFor="ru-fixed">Card fee, plus A$</label><input id="ru-fixed" name="fixed" inputMode="decimal" defaultValue={plain(rules.feeCents)} /></div>
          </div>
          <button type="submit" className="button" disabled={busy}>Save</button>
        </form>
      </details>
    </>
  );
}
