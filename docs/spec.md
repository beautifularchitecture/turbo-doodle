# Specification

**Step 2: Design.** What the [live sample website](https://akriti.thebeautifularchitecture.workers.dev/) does. Checked against it on 30 December 2026. The look is in the [website design guide](website-design-guide.md); collections, types and filters are in the [shop structure plan](shop-structure-plan.md).

## What it does now

| Part | What it does |
|---|---|
| Menu bar, on every page | Links to every main part, a Shop panel listing collections and types, and search with suggestions |
| Home, `/` | Main message on moving red velvet with a swinging earring and the shop name shown in one language after another, any festival showing now, five collections, group orders, new arrivals, and a close-up with real measurements |
| Shop, `/shop/` | A page for each collection, type and subtype, with filters, sorting and search |
| Product, `/product/` | Photos with a magnifier, the gift box, options, materials, measurements and care, then a write-up: who it is for, how it feels, what makes it special, signs of fine work, how it is made, types to know, how it flatters, its story, when and where, matching colours and, for some items, the tradition it belongs to |
| Cart, `/cart/` | Saves choices in the visitor's own browser. While orders are closed, sample codes work and a sample checkout shows made-up details, payment, an invoice and a review. It sends nothing. Checkout, as a guest or signed in, is built but closed |
| Payment done, `/order-paid/` | Where Stripe sends the customer after paying. Built but closed |
| Saved pieces, `/favourites/` | Pieces the visitor saved for later, in their own browser |
| Festival, `/festival/` | One page for each festival, shown only between its dates. None is set up yet |
| Gift cards, `/gift-cards/` | Shows the card and a choice of amount. Until online payment opens it leads to a sample payment and asks for no details. Buying one is built but closed |
| Account, `/account/` | Sign in with Google or an emailed link, see past orders and invoices, review pieces they were sent, and save delivery details. Open with Google; the emailed link is built but closed |
| Group orders, `/group-orders/` | Explains the steps and what to send us. Its form is open, and the contact details are still in [brackets] |
| Admin, `/admin/` | Private. Where we run the shop. Open to the people on the list |
| AI stylist | A chat on every page that suggests our pieces by feeling, occasion, colour and price. See [stylist.md](stylist.md) |
| Care guide `/care/`, Help `/help/`, About `/about/`, Privacy `/privacy/` | Care, delivery, returns, contact (with a form), who we are, how we check each piece, and what happens to information people type |

Products are examples with made-up prices and details. The shop and product pages say so, until "Example" is set to No in the product sheet. **Orders are closed**, so nothing can be bought yet.

## How it is built

| Choice | Why |
|---|---|
| Next.js, saved as plain web pages | Fast, free to host and little to break |
| Cloudflare hosting | Free for a site like this |
| Products kept in one spreadsheet, `web/data/products.csv`, until the website is built from the admin page. Then they are in the database | Anyone can edit either one. The same checks cover both |
| The build checks the sheet | A mistake stops the build, and the live site stays as it is |
| Can read a private Google Sheet and Drive folder | Ready to connect; see the [product sheet guide](../web/data/README.md) |
| One small piece of server code, for the stylist chat, sign-in and orders | It keeps the AI model, prices and customer details away from the visitor's browser |
| Cloudflare Workers AI for the chat | Free within a daily allowance; no key to look after |
| Cloudflare D1 database for customers and orders, through Drizzle | Free at our size, and can move to another database later |
| Sign-in without passwords | Nothing for a thief to steal, and nothing to forget |

## Rules every page follows

- Works from 320 px phones to large screens, with no sideways scrolling.
- Works with a keyboard, and stops moving effects for people who ask for less motion.
- Australian English, prices in A$, sizes in metric.
- Follows the customer-facing copy rules in `AGENTS.md`.

## Accounts and orders

The full design and setup steps are in [accounts-and-orders.md](accounts-and-orders.md).

- An account is optional. Guests give a name, email and delivery address, and can add a phone number and note.
- The server works out prices and stock from our own product sheet. Examples and sold-out pieces can never be ordered.
- Every order is saved with a number, shown as an invoice, and emailed to the customer and to us.
- Signing in shows every order made with that email, including earlier guest orders.
- If sending fails, the cart and details stay, and the customer can try again without ordering twice.
- Payment is on Stripe's own page. An order counts as paid only when Stripe confirms it.

## Admin page

- Only people on a private list can open it, after signing in with Google. The server checks every request.
- It opens on Overview. The shop buttons are Products, Orders, Messages, Festivals, Reviews and Offers. The business buttons are Inventory, Stocktake, Shipments, Sales, Accounts, Prices and Help. The website buttons are Settings and Text.
- Products are archived, never deleted, and can be brought back.
- A mistake can be saved in a draft but never published.
- See [the admin page](accounts-and-orders.md#9-the-admin-page).

## AI stylist

- The stylist is an AI called Akriti, with an AI-made portrait in the bottom right corner of every page. Clicking her opens the chat. The chat always says she is an AI.
- The chat cannot take an order, a payment or personal details.
- It suggests pieces found by our own search of the product sheet, up to three at a time, and leaves out sold-out pieces. Each one has an "Add to cart" button, after any size or colour is picked.
- Each product has feeling tags, such as Elongating, Calm or Giftable. The full list of 52 is in [stylist.md](stylist.md#6-feeling-tags).
- If the AI is unavailable or its free allowance is used up, the chat still shows pieces that match the tags.
- The chat stays in the visitor's browser tab until they clear it or close the tab. We keep no copy.

## Stock, saved pieces and messages

- The admin page can hold how many we have of each piece, or of each size. An order takes them out at once, so the last one cannot be sold twice. No number means no limit. Pre-orders are not counted.
- At 0 the shop shows "Sold out" without a new build. It never shows how many are left, to avoid pressure.
- Cancelling, a refund before sending, or an online payment not finished within an hour puts the pieces back.
- Marking an order as sent emails the customer once, with the tracking number if there is one.
- "Save for later" keeps pieces in the visitor's own browser, on the Saved pieces page.
- Contact and group order forms go to the admin page. Sold-out pieces link to the contact form.

## Running the business

- Buttons on the admin page for inventory, stocktakes, shipments, sales, accounts and prices. Only people on the admin list can see them. See [how to use them](money.md).
- One set of numbers: a website order, a stall sale, a stocktake, a shipment or a piece set aside changes the same stock.
- Each piece shows how many are on the way, for sale, set aside, ordered but not sent, sold and missing.
- A shipment goes from planned to ordered to arrived, or is cancelled. Its payments are also costs, and its pieces join the stock at their share of the whole cost.
- Money paid for stock counts in the profit when each piece sells, or as a loss if its shipment is cancelled.
- Suggested prices always show their reasons and say they are not proof of what customers will pay.
- Charts show money in and out, profit, what sells, where, and what offers cost. The same numbers are also in words or a table.
- Profit is sales, less what the sold pieces cost, missing pieces, money lost on cancelled shipments and other costs. It is before tax.
- Nothing is erased: a mistake is undone and kept. Files for the accountant hold no customer names.
- Costs, suppliers and receipts stay in the private database, never in this repository.

## Settings and wording

- The owner changes the name, logos, business details, prices and page wording in a form, with a preview of the real page.
- Nothing reaches customers before "Publish". Every published version is kept and can be brought back.
- A mistake, such as an ABN with a wrong number, is refused with a plain reason. Only plain text is accepted.
- Returns, privacy, safety and gift card terms, fonts and colours are not in the form.
- With nothing published, the website uses `web/lib/site.ts` and `web/lib/words.ts`. A changed gold name on the homepage shows in simple letters until it is drawn.
- The database tables are `website`, with the one being edited, and `website_publishes`, with each version. The build reads the newest and writes it to `web/generated/`.

## Festival pages

- The owner makes one on the admin page: a name, a short introduction, a photo, the pieces, and the first and last day to show it.
- It shows by itself on those days in Sydney, on its own page, on the homepage and in the footer. Changes work at once, without "Publish".
- It can name a last day to order. That line goes away by itself afterwards.

## Reviews

- Only a signed-in customer whose order was sent can review a piece in it, once for each order.
- A person reads each review before it shows. It can be hidden only for rude or unlawful words, private details, or not being about the piece. Being unhappy is not a reason, because the ACCC says [not to remove genuine negative reviews](https://www.accc.gov.au/business/advertising-and-promotions/online-reviews-for-product-and-services). We can answer in public instead.
- A product page says so when it has no reviews yet. Deleting an account deletes its reviews.

## Discount codes and gift cards

- One discount code and one gift card can be used on an order. The server works out both again when the order is placed.
- A discount comes off the pieces, not delivery. It can have dates, a smallest order, a number of uses and "once for each email address".
- A gift card pays for pieces and delivery, and keeps what is left. It never expires and has no fees. The law asks for [at least three years](https://www.accc.gov.au/business/advertising-and-promotions/gift-cards) and no later fees.
- Stripe cannot take less than 50 cents, so a gift card leaves at least that much to pay when it cannot pay for everything.
- Cancelling, refunding or not finishing a payment gives the code its use back and puts the money back on the card.

## Planned

| Part | Needed before it is built |
|---|---|
| Open sign-in by emailed link | Email sending set up |
| Open orders | Accounts' database and email; ABN; real products; delivery and returns policies |
| Stylist phase 3: favourites and tastes | Open accounts, and a wider privacy notice |
| Stylist phase 4: stronger paid model | Enough use to justify it, and a monthly limit |
| Open online payment | Open orders; a Stripe account; the delivery price |
| Open discount codes, gift cards and reviews | Open orders. Buying a gift card online also needs online payment |
| Footwear collection | Samples passed, and real photos, sizes in cm and prices |
| Build the shop from the admin page | `BUILD_KEY`, `SHOP_ADDRESS` and the deploy hook set; see [the steps](accounts-and-orders.md#turning-it-on) |

## Concerns

- The stylist is an AI and can word something wrongly, even with our checks. Read some replies after launch and improve its instructions.
- The delivery, change-of-mind, size chart, ABN and contact details still show as [brackets] on the live site.
- The About page says "one-off pieces". Change it if we stock several of the same item, as the [shipment plan](business/shipment-1-vishu.md) expects.
- Stock is counted only for pieces with a number on the admin page. Confirm the others before taking money.
- A festival page is filled in by the visitor's browser, so Google may show it less well than a product page.
- Two photos have no recorded licence: `kasavu-border.jpg` and `set-mundu.jpg`.
- The logo's source and permission to use it need confirming.
- The site has not been tested in Safari or on a real phone.
