/** The same steps are in docs/money.md. */
export function MoneyHelp({ open }: { open: boolean }) {
  return (
    <details className="admin-part money-help" open={open}>
      <summary>How to use this</summary>
      <p>You need three habits. The shop does the sums.</p>
      <ol>
        <li><strong>When pieces arrive,</strong> open Stock and add them, with what each one cost.</li>
        <li><strong>When you sell away from the website,</strong> open Sales and add it the same day. Website orders add themselves.</li>
        <li><strong>When anyone spends money for the shop,</strong> open Costs and add it, with a photo of the receipt.</li>
      </ol>
      <h3>Once a month</h3>
      <p>Count the shelf under Stock, then look at Summary. It shows what is left after everything is paid for.</p>
      <h3>An example</h3>
      <p>You buy 10 pairs of earrings. They cost $80, and freight was $20, so each pair cost $10. You sell 4 at a stall for $35 each, which is $140. The stall cost $30. Your profit is $140 less $40 for the 4 pairs, less $30 for the stall: <strong>$70</strong>. The other 6 pairs are stock worth $60, not a loss.</p>
      <h3>Questions</h3>
      <dl>
        <dt>I made a mistake</dt><dd>Choose “Undo” beside it, then add it again. A wrong count is fixed by counting again.</dd>
        <dt>Where do I put a bill for pieces I bought?</dt><dd>Two places. Under Stock, so we know what each one cost. Under Costs, as “Pieces for the shop”, so we know who paid. Only the first counts in the profit, so nothing is counted twice.</dd>
        <dt>Someone paid with their own money</dt><dd>Put their name in “Who paid”. Summary shows what we owe them until you mark it paid back.</dd>
        <dt>We paid in rupees</dt><dd>Type the Australian dollars that left the bank.</dd>
        <dt>What about gift cards?</dt><dd>One counts as a sale when it is used. Until then it shows as “Unused gift cards”.</dd>
        <dt>Is this my tax return?</dt><dd>No. Download the files under Summary and give them to your accountant.</dd>
      </dl>
    </details>
  );
}
