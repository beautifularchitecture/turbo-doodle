# Specification

**Step 2: Design.** What the website does. The look is in the [website design guide](website-design-guide.md); collections, types and filters are in the [shop structure plan](shop-structure-plan.md).

## What it does now

| Part | What it does |
|---|---|
| Home | Main message, collections, group orders, new arrivals |
| Shop | A page for each collection, type and subtype, with filters, sorting and search |
| Product | Photos with a magnifier, options, materials, measurements and care |
| Bag | Saves choices in the visitor's own browser |
| Group orders | Explains how to ask for a quote |
| Care guide, Help, About | Care, delivery, returns, contact and our story |

Products are examples with made-up prices and details. The shop and product pages say so, until "Example" is set to No in the product sheet. **Checkout is switched off**, so nothing can be bought yet.

## How it is built

| Choice | Why |
|---|---|
| Next.js, saved as plain web pages | Fast, free to host and little to break |
| Cloudflare hosting | Free for a site like this |
| Products kept in one spreadsheet, `web/data/products.csv` | Anyone can edit it; no database needed for a small range; easy to import into a database later |
| The build checks the sheet | A mistake stops the build, and the live site stays as it is |
| Can read a private Google Sheet and Drive folder | Ready to connect; see the [product sheet guide](../web/data/README.md) |
| No customer accounts or server | Nothing private to protect yet |

## Rules every page follows

- Works from 320 px phones to large screens, with no sideways scrolling.
- Works with a keyboard, and stops moving effects for people who ask for less motion.
- Australian English, prices in A$, sizes in metric.
- Follows the customer-facing copy rules in `AGENTS.md`.

## Planned

| Part | Needed before it is built |
|---|---|
| Online payment | Payment provider chosen; ABN; returns and delivery policies |
| Group order form that sends requests | Where requests go, and a privacy notice |
| Footwear collection | Samples passed, and real photos, sizes in cm and prices |
| Admin page, live stock and orders | Online payment without checking each order, or more orders than we can track by hand |

A Python backend can be added later for stock, forms and payments.

## Concerns

- Stock does not change by itself when something sells. Confirm each order before taking money.
- Two photos have no recorded licence: `kasavu-border.jpg` and `set-mundu.jpg`.
- The logo's source and permission to use it need confirming.
- The site has not been tested in Safari or on a real phone.
