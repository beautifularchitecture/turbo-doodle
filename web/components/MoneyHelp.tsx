"use client";

import { Flow, PriceBar } from "@/components/MoneyCharts";
import { money } from "@/lib/order";
import { type Part, pricesFor, type Rules, splitPrice } from "@/lib/plan";

/** The same steps are in docs/money.md. */
export function MoneyHelp({ rules, onPart }: { rules: Rules; onPart: (part: Part) => void }) {
  const go = (part: Part, words: string) => <button type="button" className="text-link" onClick={() => onPart(part)}>{words}</button>;
  const sell = pricesFor(1000, rules).sellCents;
  return (
    <div className="money-help">
      <h2>How to use this</h2>
      <p>Money goes round in five steps. Each step feeds the next, so you type everything once.</p>
      <Flow onPart={onPart} stages={[
        { name: "1. Plan", big: "What to buy", small: "see the likely profit first", part: "shipments" },
        { name: "2. Pay", big: "Money goes out", small: "deposit, balance, freight", part: "shipments" },
        { name: "3. Receive", big: "Onto the shelf", small: "with its true cost", part: "shipments" },
        { name: "4. Sell", big: "Money comes back", small: "stock goes down by itself", part: "sales" },
        { name: "5. Check", big: "Count and profit", small: "once a month", part: "stocktake" },
      ]} />

      <h3>Before you start: work out a price</h3>
      <ol>
        <li>Open {go("prices", "Prices")}. Type what the supplier asks for one piece, and its share of freight and duty.</li>
        <li>Read the suggested selling price, the lowest price, and the reasons.</li>
        <li>Look at what other shops charge. If yours must be lower, type that price to see the most to pay the supplier.</li>
      </ol>
      <h3>Step 1. Plan the shipment</h3>
      <ol>
        <li>Open {go("shipments", "Shipments")} and choose “Plan a shipment”.</li>
        <li>Give it a name and the day you need it in Sydney. The dates to order and send are counted back for you.</li>
        <li>Add the freight, then each piece: how many, the supplier’s price, and yours.</li>
        <li>Look at what is left if only half sells. If you could not afford that, buy less.</li>
        <li>Choose “Save plan”. Nothing is ordered or paid.</li>
      </ol>
      <h3>Step 2. Order and pay</h3>
      <ol>
        <li>Order from the supplier yourself, then choose “Mark as ordered”.</li>
        <li>Each time money leaves the bank, choose “Add a payment”. Type the Australian dollars, even if the bill was in rupees.</li>
        <li>{go("overview", "Overview")} now shows what is on its way and what is still to pay.</li>
      </ol>
      <h3>Step 3. When it arrives</h3>
      <ol>
        <li>Count the good pieces, then choose “It arrived”.</li>
        <li>Check the numbers and the final cost, then choose “Put them in stock”. The shop and the profit both use them from now on.</li>
      </ol>
      <h3>Step 4. Sell</h3>
      <ol>
        <li>Website orders add themselves.</li>
        <li>After a stall, open {go("sales", "Sales")} and add what you sold the same day.</li>
        <li>Put stall fees, boxes and other spending under {go("accounts", "Accounts")}, “Costs”, with a photo of the receipt.</li>
      </ol>
      <h3>Step 5. Check, once a month</h3>
      <ol>
        <li>Open {go("stocktake", "Stocktake")}, count the shelf, and type each number. It shows anything missing and what it was worth.</li>
        <li>Open {go("inventory", "Inventory")} to see what is selling and what to reorder.</li>
        <li>Open {go("accounts", "Accounts")} to see your profit, what you own and what you owe. “Overview” lists anything that needs you.</li>
      </ol>

      <h3>An example</h3>
      <p>You buy 10 pairs of earrings for $80, and freight is $20, so each pair costs $10. You sell 4 at a stall for $35 each, which is $140. The stall cost $30. Your profit is $140 less $40 for the 4 pairs, less $30 for the stall: <strong>$70</strong>. The other 6 pairs are stock worth $60, not a loss.</p>
      <p>What should a pair sell for? With today’s rules, {money(sell)} or more:</p>
      <PriceBar priceCents={sell} parts={splitPrice(sell, 800, 200, rules)} />

      <h3>Questions</h3>
      <dl>
        <dt>I made a mistake</dt><dd>Choose “Undo” beside it, then add it again. A wrong count is fixed by counting again.</dd>
        <dt>Can something be lost by mistake?</dt><dd>No. Products are archived, and wrong entries are undone. Both are kept, and an archived piece can be brought back under Products, “Archived”.</dd>
        <dt>Why is money on its way not a loss?</dt><dd>It turned into pieces you can sell. It counts in the profit only when each piece sells, or if you cancel the shipment and do not get the money back.</dd>
        <dt>I already have stock from before</dt><dd>Under Inventory, use “Add pieces that came in”, with what each one cost.</dd>
        <dt>A piece is not in the shop yet</dt><dd>Plan it as “Something new”. Before it arrives, add it under Products without showing it, then choose it in the shipment.</dd>
        <dt>Someone paid with their own money</dt><dd>Put their name in “Who paid”. Accounts shows what we owe them until you mark it paid back.</dd>
        <dt>What about gift cards?</dt><dd>One counts as a sale when it is used. Until then it shows as “Unused gift cards”.</dd>
        <dt>Does it read my bank account?</dt><dd>No. It knows only what you type and what the website sells.</dd>
        <dt>Is this my tax return?</dt><dd>No. Download the files under Accounts and give them to your accountant.</dd>
      </dl>
    </div>
  );
}
