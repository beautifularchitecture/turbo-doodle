# Specification

**Step 2: Design.** What the [live sample website](https://akriti.thebeautifularchitecture.workers.dev/) does. Checked against it on 30 December 2026. The look is in the [website design guide](website-design-guide.md); collections, types and filters are in the [shop structure plan](shop-structure-plan.md).

## What it does now

| Part | What it does |
|---|---|
| Menu bar | Links to every main part, a Shop panel listing collections and types, and search with suggestions |
| Home | Main message on moving red velvet with a swinging earring and the shop name shown in one language after another, five collections, group orders, new arrivals, and a close-up with real measurements |
| Shop | A page for each collection, type and subtype, with filters, sorting and search |
| Product | Photos with a magnifier, the gift box, options, materials, measurements and care, then a write-up: who it is for, how it feels, what makes it special, signs of fine work, how it is made, types to know, how it flatters, its story, when and where, matching colours and, for some items, the tradition it belongs to |
| Cart | Saves choices in the visitor's own browser. The order request form is built but closed |
| Group orders | Explains the steps and what to send us. It has no form yet, and the contact details are still in [brackets] |
| AI stylist | A chat on every page that suggests our pieces by feeling, occasion, colour and price. See [stylist.md](stylist.md) |
| Care guide, Help, About, Privacy | Care, delivery, returns, contact, who we are, how we check each piece, and what happens to information people type |

Products are examples with made-up prices and details. The shop and product pages say so, until "Example" is set to No in the product sheet. **Orders are closed**, so nothing can be bought yet.

## How it is built

| Choice | Why |
|---|---|
| Next.js, saved as plain web pages | Fast, free to host and little to break |
| Cloudflare hosting | Free for a site like this |
| Products kept in one spreadsheet, `web/data/products.csv` | Anyone can edit it; no database needed for a small range; easy to import into a database later |
| The build checks the sheet | A mistake stops the build, and the live site stays as it is |
| Can read a private Google Sheet and Drive folder | Ready to connect; see the [product sheet guide](../web/data/README.md) |
| One small piece of server code, only for the stylist chat | It keeps the AI model and its limits away from the visitor's browser |
| Cloudflare Workers AI for the chat | Free within a daily allowance; no key to look after |
| No customer accounts or database | Nothing private to protect yet |

## Rules every page follows

- Works from 320 px phones to large screens, with no sideways scrolling.
- Works with a keyboard, and stops moving effects for people who ask for less motion.
- Australian English, prices in A$, sizes in metric.
- Follows the customer-facing copy rules in `AGENTS.md`.

## Order requests

- The customer sends their cart with a name, email or phone, suburb and an optional note. No payment is taken.
- The form goes straight from their browser to a form service (Web3Forms), which emails us. We keep no copy on the website.
- It opens when a form key is added to `web/lib/site.ts`. Products marked as examples can never be ordered.
- Someone could change the figures in their browser, so check stock and prices before confirming.
- If sending fails, the cart and details stay, and the customer can try again.

## AI stylist

- The stylist is an AI called Akriti, with an AI-made portrait in the bottom right corner of every page. Clicking her opens the chat. The chat always says she is an AI.
- Phase 1 is a chat only. It cannot take an order, a payment or personal details.
- It suggests pieces found by our own search of the product sheet, up to three at a time, and leaves out sold-out pieces.
- Each product has feeling tags, such as Elongating, Calm or Giftable. The full list of 52 is in [stylist.md](stylist.md#6-feeling-tags).
- If the AI is unavailable or its free allowance is used up, the chat still shows pieces that match the tags.
- The chat stays in the visitor's browser tab until they clear it or close the tab. We keep no copy.

## Planned

| Part | Needed before it is built |
|---|---|
| Open order requests | Form key; real products; order details added to the privacy page; delivery and returns policies |
| Stylist phase 2: add to cart, order request and dummy invoice with an empty ABN, [ ] | Open order requests |
| Stylist phase 3: sign-in, favourites and tastes | Database, sign-in method and a wider privacy notice |
| Stylist phase 4: stronger paid model | Enough use to justify it, and a monthly limit |
| Online payment | Payment provider chosen; ABN; returns and delivery policies |
| Group order form that sends requests | Where requests go, and a privacy notice |
| Footwear collection | Samples passed, and real photos, sizes in cm and prices |
| Admin page, live stock and orders | Online payment without checking each order, or more orders than we can track by hand |

A Python backend can be added later for stock, forms and payments.

## Concerns

- The stylist is an AI and can word something wrongly, even with our checks. Read some replies after launch and improve its instructions.
- The delivery, change-of-mind, size chart, ABN and contact details still show as [brackets] on the live site.
- The About page says "one-off pieces". Change it if we stock several of the same item, as the [shipment plan](business/shipment-1-vishu.md) expects.
- Stock does not change by itself when something sells. Confirm each order before taking money.
- Two photos have no recorded licence: `kasavu-border.jpg` and `set-mundu.jpg`.
- The logo's source and permission to use it need confirming.
- The site has not been tested in Safari or on a real phone.
