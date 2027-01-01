# Running the business: stock, shipments, sales, accounts and prices

How to use the business buttons on the [admin page](accounts-and-orders.md#9-the-admin-page). They share one set of numbers with the shop, so everything is typed once. This is not tax advice and lodges nothing. The same steps are on the page, under "Help".

```mermaid
flowchart LR
  P[Prices<br>what to pay and charge] --> A[1. Plan<br>a shipment]
  A --> B[2. Pay<br>money on its way]
  B --> C[3. Receive<br>onto the shelf, at its true cost]
  C --> D[4. Sell<br>website and stalls]
  D --> E[5. Check<br>stocktake and profit]
  E --> A
```

| Button | What it does |
|---|---|
| Overview | Where the money is, what to do next, and the last six months as charts |
| Inventory | Where every piece is, setting some aside, what to reorder, and the history |
| Stocktake | Count the shelf, see what is missing and its worth, and past counts |
| Shipments | Plan, order, pay for and receive stock |
| Sales | Add stall sales, and see charts by piece, place and offer |
| Accounts | Profit, costs and receipts, all money in and out, what we have and owe, and files for the accountant |
| Prices | What to pay, what to charge, and why |
| Help | These steps |

## Step by step

**Before you start: work out a price.** Open "Prices". Type the supplier's price and the freight for one piece. Read the suggested price, the lowest price and the reasons. Compare with other shops. To sell for less, type that price and see the most to pay the supplier.

1. **Plan.** Open "Shipments", "Plan a shipment". Add the day it is needed, the freight, and each piece. Look at what is left if only half sells. Nothing is ordered or paid.
2. **Order and pay.** Order from the supplier, then choose "Mark as ordered". Choose "Add a payment" each time money leaves the bank, in Australian dollars.
3. **Receive.** Count the good pieces and choose "It arrived". They go on the shelf with their share of every cost.
4. **Sell.** Website orders add themselves. Add stall sales under "Sales" the same day, and other spending under "Accounts", "Costs".
5. **Check, once a month.** Count under "Stocktake". Look at "Inventory" for what to reorder, and "Accounts" for the profit.

## Where a piece can be

| Status | Meaning |
|---|---|
| On the way | In a shipment marked as ordered |
| For sale | On the shelf. This is the number the shop uses, and at 0 it says "Sold out" |
| Set aside | Ours, but not for sale, such as for a customer, a photo or a repair. "Put back" sells it again |
| Ordered, not sent | In a website order. It left "For sale" when the order was made |
| Sold | In a paid or sent order, or a stall sale |
| Missing | A count was lower than expected |

## Nothing is deleted

- A product is **archived**. It leaves the shop after the next "Publish", and its details, sales and stock stay. Under "Products", choose "Archived", open it, then "Bring back".
- A wrong entry is **undone**. It leaves the sums and stays in the database. Fix a wrong count by counting again.
- Changing a number on the product form or with a spreadsheet is kept as a count.

The tax office asks businesses to [keep most records for five years](https://www.ato.gov.au/business/record-keeping-for-business/overview-of-record-keeping-rules-for-business/).

## An example

You buy 10 pairs of earrings for $80, and freight is $20, so each pair cost $10. You sell 4 at a stall for $35 each. The stall cost $30.

| | |
|---|---:|
| Stall sales, 4 x $35 | $140 |
| What the sold pieces cost us, 4 x $10 | −$40 |
| Stalls and events | −$30 |
| **Profit** | **$70** |

The other 6 pairs are stock worth $60. They are not a loss.

## How prices are worked out

`suggested price = (cost here ÷ share that sells + gift box + fixed card fee) ÷ (1 − card fee − share to keep)`, up to the next dollar

`lowest price = (cost here + gift box + fixed card fee) ÷ (1 − card fee)`

| Starting point | Value | Where it comes from |
|---|---:|---|
| Share that sells at full price | 75% | The reorder line in the [shipment schedule](business/shipment-schedule.md#4-decide-what-to-reorder) |
| Share of the price to keep | 30% | Our choice. It pays for stalls, the website and profit |
| Gift box and packing | $1.50 | A guess. Replace it with the real cost |
| Card fee | 1.65% + $0.30 | [Recurring costs](business/business-model-maths.md#13-recurring-costs) |

Example: a piece that costs $10 here should sell for $23, and never below $12.00. Change the starting points at the bottom of "Prices". They are sums, not proof that customers will pay: compare with other shops and show a sample first.

## How the other sums work

- **Stock is not a loss.** Money paid for a shipment shows as "On its way", then "On the shelf". It counts in the profit only when a piece sells.
- **Broken or missing on arrival:** the good pieces share the whole cost of the shipment.
- **Freight and duty** are shared by value, so a dearer piece carries more.
- **A cancelled shipment:** what was paid counts as a loss. If some comes back, undo that payment.
- **What a piece cost** is the average of everything that came in, for all its sizes together. A new delivery changes the average for earlier sales too.
- **Reorder advice** follows the [shipment schedule](business/shipment-schedule.md#4-decide-what-to-reorder), using the last eight weeks.
- **A discount** comes off the sale. **Delivery** that customers pay is added; what we pay to post it goes under "Costs".
- **Gift cards** count as a sale when they are used. Until then they are something we owe.
- **Refunded and cancelled orders** are left out.
- **Card fees are not read from Stripe.** Add them once a month under "Costs".

## First time

1. Under "Inventory", use "Add pieces that came in" for stock you already have, with what each one cost. Pieces without a cost make the profit look too high, and "Overview" says so.
2. Add the costs so far under "Accounts", "Costs", such as registration and samples.
3. Plan the next shipment.

## What it does not do

- Tax, GST returns or wages
- Read the bank account, so add the bank balance yourself
- Order from a supplier or pay anyone
- Take a gift card at a stall
- Share the profit between people

Move to a paid program such as Xero if we register for GST or typing becomes a chore. The files can go with us.

**Ask the accountant:** whether these files are enough, how to record gift cards, and how to value stock at the end of the year. Small businesses [can skip the year-end stocktake](https://www.ato.gov.au/businesses-and-organisations/income-deductions-and-concessions/income-and-deductions-for-business/accounting-for-trading-stock/simpler-trading-stock-rules) if their stock changed by $5,000 or less. We still count, to find mistakes.

*Tax office pages read from search results on 31 December 2026.*
