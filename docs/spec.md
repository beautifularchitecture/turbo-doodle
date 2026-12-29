# Specification

**Step 2: Design.** What the [live sample website](https://akriti.thebeautifularchitecture.workers.dev/) does. Checked against it on 29 December 2026. The look is in the [website design guide](website-design-guide.md); collections, types and filters are in the [shop structure plan](shop-structure-plan.md).

## What it does now

| Part | What it does |
|---|---|
| Menu bar | Links to every main part, a Shop panel listing collections and types, and search with suggestions |
| Home | Main message on moving red velvet with a swinging earring and the shop name shown in one language after another, five collections, group orders, new arrivals, and a close-up with real measurements |
| Shop | A page for each collection, type and subtype, with filters, sorting and search |
| Product | Photos with a magnifier, the gift box, options, materials, measurements and care, then a write-up: who it is for, how it feels, what makes it special, signs of fine work, how it is made, types to know, how it flatters, its story, when and where, matching colours and, for some items, the tradition it belongs to |
| Bag | Saves choices in the visitor's own browser. The order request form is built but closed |
| Group orders | Explains the steps and what to send us. It has no form yet, and the contact details are still in [brackets] |
| Care guide, Help, About | Care, delivery, returns, contact, who we are and how we check each piece |

Products are examples with made-up prices and details. The shop and product pages say so, until "Example" is set to No in the product sheet. **Orders are closed**, so nothing can be bought yet.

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

## Order requests

- The customer sends their bag with a name, email or phone, suburb and an optional note. No payment is taken.
- The form goes straight from their browser to a form service (Web3Forms), which emails us. We keep no copy on the website.
- It opens when a form key is added to `web/lib/site.ts`. Products marked as examples can never be ordered.
- Someone could change the figures in their browser, so check stock and prices before confirming.
- If sending fails, the bag and details stay, and the customer can try again.

## Planned

| Part | Needed before it is built |
|---|---|
| Open order requests | Form key; real products; privacy notice; delivery and returns policies |
| Online payment | Payment provider chosen; ABN; returns and delivery policies |
| Group order form that sends requests | Where requests go, and a privacy notice |
| Footwear collection | Samples passed, and real photos, sizes in cm and prices |
| Admin page, live stock and orders | Online payment without checking each order, or more orders than we can track by hand |

A Python backend can be added later for stock, forms and payments.

## Concerns

- The delivery, change-of-mind, size chart, ABN and contact details still show as [brackets] on the live site.
- The About page says "one-off pieces". Change it if we stock several of the same item, as the [shipment plan](business/shipment-1-vishu.md) expects.
- Stock does not change by itself when something sells. Confirm each order before taking money.
- Two photos have no recorded licence: `kasavu-border.jpg` and `set-mundu.jpg`.
- The logo's source and permission to use it need confirming.
- The site has not been tested in Safari or on a real phone.
