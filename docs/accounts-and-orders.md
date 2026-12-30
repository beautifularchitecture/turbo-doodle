# Accounts and orders

How customers sign in, check out and find past orders. Agreed on 30 December 2026.

## 1. What the customer gets

| Part | What it does | Status |
|---|---|---|
| Guest checkout | Order with a name, email and delivery address. No account needed | Built, closed |
| Sign in with Google | One click, no password | Built, closed |
| Create an account by email | Enter a name and email, then click a link we send. No password | Built, closed |
| Account page | Past orders, saved delivery details, sign out, delete account | Built, closed |
| Invoice | A page to view and print for each order, and the same details by email | Built, closed |
| Payment | Pay by card on Stripe's own page | Built, closed |

**Why no passwords:** a stolen password list is the biggest risk a small shop can carry. With an emailed link or Google there is none to steal or forget.

**How we recognise a guest:** every order is saved with its own number, name and email. If that person later signs in with the same email, their earlier orders appear in their account. Signing in proves the email is theirs, so nobody else can see them.

## 2. Pages

| Page | Address |
|---|---|
| Sign in or create an account, then the account itself | `/account/` |
| One order, as an invoice | `/account/order/` |
| Cart and checkout | `/cart/` |

An outline of a person in the menu bar opens the account page. The look is in the [website design guide](website-design-guide.md#accounts).

## 3. How an order works

1. The customer checks out as a guest or signed in.
2. Our server looks up every price itself. It ignores prices sent by the browser, and refuses examples and sold-out pieces.
3. The order is saved.
4. **With online payment on:** the customer pays on Stripe's page. Stripe tells our server when the money is confirmed, and only then is the order marked paid and emailed. An unfinished payment stays in the database as "unpaid" and is not treated as an order.
5. **With online payment off:** the order is emailed straight away, and we reply with the delivery cost and how to pay.

If the email fails, the order is still saved and the customer still sees the invoice.

## 4. What we save

| Saved | Why | Until |
|---|---|---|
| Name and email | To sign in and send order messages | The customer deletes the account |
| Delivery details | To fill in the next checkout | The customer removes them or deletes the account |
| Orders: items, prices, name, email, phone, address, note | To deliver, refund and keep tax records | Five years, the [ATO's general rule](https://www.ato.gov.au/businesses-and-organisations/preparing-lodging-and-paying/record-keeping-for-business/overview-of-record-keeping-rules-for-business). Old orders are removed by hand for now |
| Sign-in records: time, internet address and browser | To keep the account safe | Signing out, or 30 days without a visit |

Never saved: passwords, card details or stylist chats.

## 5. Technology

| Part | Choice | Why |
|---|---|---|
| Database | Cloudflare D1 | Free for a small shop, and already part of our hosting |
| Database code | Drizzle | Like JPA for TypeScript. The tables are described in `web/shop/schema.ts`, and changes become numbered files in `web/migrations/`. Moving to Postgres or MySQL later means changing the table file and the connection, not the shop's rules |
| Sign-in | Better Auth | Well-used open-source library, so we do not write our own security |
| Email | Cloudflare Email Service | No key to look after. Needs our own web address and the paid Workers plan |
| Payment | Stripe's own checkout page | Card details never reach our website. Everything about Stripe is in one file, `web/shop/payment.ts` |

The code is in `web/shop/`. It runs in the same Cloudflare Worker as the stylist.

## 6. Turning it on

Everything stays closed until its settings exist, and the pages say so. **Do the steps in this order.**

### Database

1. In Cloudflare, open the API token used by the project's builds and add **Account, D1, Edit**. The standard one [does not include it](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/#api-token). Without it, every later deploy fails.
2. In Cloudflare, create a D1 database called `akriti-shop`, choosing Oceania for its location.
3. Put its ID in the `d1_databases` lines in `web/wrangler.jsonc`, and take away the `//` in front of them.
4. Change the deploy command to `npx wrangler d1 migrations apply akriti-shop --remote && npx wrangler deploy`. It creates the tables, and updates them after later changes.
5. Add a secret called `AUTH_SECRET` to the project: at least 32 random characters, from a password manager. Never put it in this repository.

### Google sign-in

1. In [Google Cloud](https://console.cloud.google.com/), create an OAuth client of the type "Web application".
2. Add this redirect address exactly: `https://akriti.thebeautifularchitecture.workers.dev/api/auth/callback/google`. Add a second one when we have our own web address.
3. Save its two values in Cloudflare as the secrets `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.

Google needs only the database, so it can open first.

### Email links and invoices

1. Connect our own web address and set it up for sending in Cloudflare Email Service.
2. Move to the paid Workers plan. The free one [sends only to our own confirmed addresses](https://developers.cloudflare.com/email-service/platform/pricing/).
3. In `web/wrangler.jsonc`, turn on the `send_email` line, and set `EMAIL_FROM` and `SHOP_EMAIL`.

### Orders

1. Finish the launch list in [deploy.md](deploy.md#before-the-first-public-launch), including the ABN, real products, and the delivery and returns policies.
2. Set `ORDERS_OPEN` to `yes` in `web/wrangler.jsonc`. The server still refuses orders while the ABN in `web/lib/site.ts` is in brackets.

### Online payment

1. Do everything under "Orders" first. A Stripe account asks for business details such as the ABN.
2. In Stripe, create a webhook to `https://akriti.thebeautifularchitecture.workers.dev/api/payment-news` for these events: `checkout.session.completed`, `checkout.session.async_payment_succeeded` and `charge.refunded`.
3. Save two secrets in Cloudflare: `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`. Use Stripe's test keys first, and place a test order.
4. Set the delivery price in `web/lib/site.ts` as `deliveryCents`. It is one price for every order. Payment stays closed without it.

**To decide:** the delivery price, and whether pre-order pieces are paid in full when ordered.

**Refunds** are made in Stripe. A full refund marks the order as refunded by itself. A part refund does not change the order.

**Changing payment company:** write the same functions for the new company in `web/shop/payment.ts`, save its keys, and change the name on the checkout and privacy pages. Orders, invoices and the database stay the same. Refund older payments in Stripe.

## 7. The invoice

It shows the word "Invoice", our name and ABN, contact details, a unique number, the date, the buyer, and each item with its quantity and price. These follow the [business.gov.au list](https://business.gov.au/finance/payments-and-invoicing/how-to-invoice).

- We are not registered for GST, so it must not say "Tax invoice". It says "No GST has been charged."
- The total is before delivery unless online payment is on.
- Ask an accountant to check it before the first sale.

## 8. Safety

- Emailed links work once and expire after 10 minutes. Only a scrambled copy is kept in the database.
- Sign-in and orders are limited to a few tries a minute for each connection and email address.
- A customer can open only their own orders.
- An order email never repeats the customer's note or address, so the form cannot be used to send messages to strangers.
- A payment counts only if Stripe signed the message, recently, and the amount matches the order.
- Only the owner should have access to the Cloudflare account, with two-step sign-in turned on.
- If customer details are ever exposed, follow the [OAIC's steps](https://www.oaic.gov.au/privacy/notifiable-data-breaches).

## 9. Next: the admin page

Agreed on 30 December 2026. Not built yet. It needs the database and Google sign-in from section 6.

| Part | What it does |
|---|---|
| All items | Every product with its photo, price, stock and whether it is live or a draft. Search and filter |
| Add or edit | A form for everything the spreadsheet holds: name, type, price, sizes, materials, care, story, tags and photos. Choices come from lists, so spelling cannot go wrong |
| Checks | The same rules as `web/scripts/sheet.ts`, shown beside the field that needs fixing |
| Publish | Changes stay as drafts until someone presses "Publish" |
| Orders | Every order, with a status: new, confirmed, paid, sent, refunded |

**How it will work**

- **Who can open it:** only people on a short list of email addresses, saved in Cloudflare and not in this public repository. They sign in with Google. The server checks the list on every request.
- **Products:** move from `web/data/products.csv` into the database with a one-time copy that is checked item by item. The spreadsheet stays as a backup, and the admin page can save a fresh copy at any time.
- **Photos:** kept in Cloudflare R2, its file storage. Turning it on [needs a payment method on the account](https://developers.cloudflare.com/r2/get-started/), with a free allowance.
- **The shop stays plain, fast files.** "Publish" rebuilds the site from the database, in about a minute. If a check fails, the live site stays as it is. The server reads live prices and stock from the database at checkout.
- **History:** each change records who made it and when.

**To decide:** who can use it, and whether sellers can publish or only save drafts.

*Checked 30 December 2026.*
