# Accounts and orders

How customers sign in, check out and find past orders. Agreed on 30 December 2026.

## 1. What the customer gets

| Part | What it does | Status |
|---|---|---|
| Guest checkout | Order with a name, email and delivery address. No account needed | Built, closed |
| Sign in with Google | One click, no password | Open |
| Create an account by email | Enter a name and email, then click a link we send. No password | Built, closed |
| Account page | Past orders, saved delivery details, sign out, delete account | Open |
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
| Reviews: the name they choose, stars and words | To show on the product page | The customer deletes the account |
| Gift cards: the buyer's name and email, the amount and what is left. The code is scrambled, so even we cannot read it | So the card can be used, replaced or refunded | Not removed yet, because cards never expire |
| Messages from the contact and group order forms | To answer them | One year, or sooner if deleted on the admin page |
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

**Where secrets go:** in Cloudflare, open the `akriti` project, then Settings, then **Runtime variables and secrets**. The other list, for builds, cannot be read by the live website. Use it only where a step says "build variable".

### Database

Done on 30 December 2026. The steps are kept in case we need them again.

1. In Cloudflare, open the API token used by the project's builds and add **Account, D1, Edit**. The standard one [does not include it](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/#api-token). Without it, every later deploy fails.
2. In Cloudflare, create a D1 database called `akriti-shop`, choosing Oceania for its location.
3. Put its ID in the `d1_databases` line in `web/wrangler.jsonc`. Done on 30 December 2026.
4. Change the deploy command to `npx wrangler d1 migrations apply akriti-shop --remote && npx wrangler deploy`. It creates the tables, and updates them after later changes.
5. Add a secret called `AUTH_SECRET` to the project: at least 32 random characters, from a password generator. Nobody needs to remember it. If it is replaced, customers sign in again and nothing is lost. Never put it in this repository.
6. Retry the last build. New settings do nothing until the website is built again. Then check that the database has tables.

### Google sign-in

**Connected on 31 December 2026.** Accounts are open on the live site. Step 5 decides who can use them.

1. Sign in to [Google Cloud](https://console.cloud.google.com/auth/overview) with the shop's own Google account, not a personal one. Create a project called "Akriti" and choose "Get started". Use the shop's email address for support, because customers may see it, and choose "External". Leave the logo out, because Google must [check the app first](https://support.google.com/cloud/answer/13461325?hl=en).
2. Under "Clients", create a client of the type "Web application".
3. Add this redirect address exactly: `https://akriti.thebeautifularchitecture.workers.dev/api/auth/callback/google`. Add a second one when we have our own web address.
4. Save its two values in Cloudflare as the secrets `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. Google [shows the second one only once](https://support.google.com/cloud/answer/15549257?hl=en).
5. Under "Audience", choose "Publish app". If it is disabled, fill in "Branding" first: the name, support email, home page, `/privacy/` page, authorised domain `thebeautifularchitecture.workers.dev` and contact email. Until then, [only listed test users can sign in](https://support.google.com/cloud/answer/10311615).
6. Sign in on the live site to test it. A new redirect address can take from five minutes to a few hours to work.

Accounts open to customers as soon as the two secrets are saved. Orders and payment stay closed.

### Email links and invoices

1. Connect our own web address and set it up for sending in Cloudflare Email Service.
2. Move to the paid Workers plan. The free one [sends only to our own confirmed addresses](https://developers.cloudflare.com/email-service/platform/pricing/).
3. In `web/wrangler.jsonc`, turn on the `send_email` line, and set `EMAIL_FROM` and `SHOP_EMAIL`.

### Orders

1. Finish the launch list in [deploy.md](deploy.md#before-the-first-public-launch), including the ABN, real products, and the delivery and returns policies.
2. Set `ORDERS_OPEN` to `yes` in `web/wrangler.jsonc`. The server still refuses orders while the ABN under "Settings" is in brackets.

### Online payment

**Not connected yet: left for later on 30 December 2026.** Until orders open, the cart leads to a sample checkout, `web/components/SampleCheckout.tsx`, with a sample payment, `web/components/SamplePayment.tsx`. The sample codes are in `web/lib/sample.ts`. The boxes hold a made-up person and card, and cannot be changed, so nobody can type in a real one. Keep it that way. Real card details are only ever typed on Stripe's own page.

1. Do everything under "Orders" first. A Stripe account asks for business details such as the ABN.
2. In Stripe, create a webhook to `https://akriti.thebeautifularchitecture.workers.dev/api/payment-news` for these events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.expired` and `charge.refunded`. The third one puts pieces back on sale when nobody pays within an hour.
3. Save two secrets in Cloudflare: `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`. Use Stripe's test keys first, and place a test order.
4. Set the delivery price under "Settings" on the admin page, and publish. It is one price for every order. Payment stays closed without it.

**To decide:** the delivery price, and whether pre-order pieces are paid in full when ordered.

**Refunds:** use "Refund in full" on the [admin page](#9-the-admin-page), or refund in Stripe. Either way the order is marked as refunded. A part refund does not change the order.

### Discount codes, gift cards and reviews

There is nothing extra to switch on.

- **Discount codes** and gift cards made on the admin page can be used as soon as orders are open.
- **Buying a gift card online** opens with online payment. Until then the page shows the card and a sample payment. The amounts are $5, $10 and $15, chosen by the owner. They are `giftCardCents` in `web/lib/site.ts`.
- **Reviews** can be written once an order is marked as sent. Customers need to sign in.

**Ask the accountant** how to record gift cards, because the money arrives before the sale.

### Settings for testing only

These are in `web/wrangler.local.jsonc` or typed on the command line. Never set the first three on the live site.

| Setting | What it does |
|---|---|
| `ALLOW_EXAMPLES` | Lets example products be ordered, and skips the ABN check |
| `TEST_DELIVERY_CENTS` | A pretend delivery price |
| `STRIPE_TEST_ADDRESS` | A stand-in for Stripe |
| `SHOP_LIMIT`, `EMAIL_LIMIT` | How many tries one visitor gets each minute. These are also on the live site |

### Contact and group order forms

They open by themselves when the admin page can be used, because that is where messages appear. They are also emailed to the shop once email is on.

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

## 9. The admin page

A private page at `/admin/` where we see every item, change it, and follow orders. Open since 31 December 2026 to the people on the list. The shop is built from it only after steps 4 to 7 below.

| Part | What it does |
|---|---|
| All pieces | Every product with its photo, price, stock and whether it is a draft. Search, and show only drafts, sold-out pieces or ones that need fixing |
| Add or change | A form for everything the spreadsheet holds, with lists to choose from. It says what is wrong as you type |
| Photos | Choose one from a phone or computer. It is made smaller for you |
| How many we have | One number for each piece or size. Orders take from it, and at 0 the shop shows "Sold out". It changes at once, without publishing. Leave it empty for no limit |
| Publish | Nothing else changes for customers until you press it. If something needs fixing, it says what, and the live site stays as it is |
| Spreadsheet | Upload one to add many pieces at once. Download a copy of everything at any time |
| Festivals | A page for one festival, with dates, a photo and pieces. It opens and closes by itself, and changes at once |
| Reviews | Read each one, then show it. Reply in public if you like. Hide one only for the reasons listed |
| Offers | Discount codes, and gift cards. Make a gift card for a stall sale or a thank you; its code shows only once. Replace a lost code, or refund an unused card bought online |
| Orders | The newest 90, with address, status and a full refund for online payments. "Sent" takes a tracking number and emails the customer once. Cancelled and refunded are final, and put unsent pieces back on sale |
| Overview | The first page: where the money is, what needs doing, and charts |
| Inventory, Stocktake, Shipments, Sales, Accounts and Prices | The business side, sharing one set of numbers with the shop. See [the guide](money.md) |
| Help | How to use the business side, step by step |
| Archive | Takes a piece out of the shop after the next "Publish", and keeps its details, sales and stock. Choose "Archived" in the list to bring it back. Nothing is deleted |
| Settings | The name, logos, ABN, contact details, delivery price, gift card amounts and the stylist, with a preview. See [settings](settings.md) |
| Text | The wording of the homepage, About, Care guide, Group orders, Help and Gift cards. Every published version is kept and can be brought back |
| Messages | From the contact and group order forms. Reply by email, mark as answered, or delete |

**How it works**

- **Products** are in the database. The first time, "Copy them in" fills it from `web/data/products.csv`. The spreadsheet, the form and the website build all use the same checks, in `web/scripts/sheet.ts`.
- **"Publish"** saves a whole copy of the products and rebuilds the website from it, so the shop stays plain, fast files. Prices at checkout are always the published ones.
- **History:** every published copy is kept, with who published it and when. Each piece shows who last changed it in the database.
- **Photos** are kept in the database, so no extra storage service is needed. The free database holds 500 MB, which is several hundred photos.
- **Two people at once:** if someone else changed a piece after you opened it, your save is refused, so no work is lost.

**Who can open it**

1. Our server checks the person's email address against a private list, on every request. The list is a Cloudflare secret, never in this repository.
2. People on the list can only sign in with Google, not by an emailed link, and must sign in again after a week.
3. Cloudflare Access asks them to prove who they are before the page even opens.

### Turning it on

Do "Database" and "Google sign-in" in section 6 first. Secrets are added in Cloudflare, in the `akriti` project's settings.

1. Add the secret `ADMIN_EMAILS`: the Google address of each person who runs the shop, with commas between them. Everyone on it can change prices, publish and refund, so keep it short. To add someone later, type the whole list again, because Cloudflare hides the saved one, then deploy.
2. In Cloudflare Zero Trust, create an Access application for our web address with the paths `admin*` and `api/admin*`. Allow only the same email addresses. See [Cloudflare's steps](https://developers.cloudflare.com/workers/configuration/cloudflare-access/#protect-a-specific-hostname-custom-domain-or-path).
3. Open `/account/`, sign in with Google, and choose "Shop admin".
4. Press "Copy them in", then "Publish". The page says the website will not update yet.
5. Make up a long password of at least 32 characters. Save it as the secret `BUILD_KEY`, and again as a secret **build** variable called `BUILD_KEY`.
6. Add a build variable `SHOP_ADDRESS` with the value `https://akriti.thebeautifularchitecture.workers.dev`. From now on the website is built from the database, not the spreadsheet file.
7. Under Settings, Builds, create a [deploy hook](https://developers.cloudflare.com/workers/ci-cd/builds/deploy-hooks/) for `main`. Save its address as the secret `DEPLOY_HOOK`. Treat it like a password.
8. Change one price, press "Publish", and check the live site a few minutes later.

To go back to the spreadsheet file, download a copy, save it as `web/data/products.csv`, and remove the two build variables. Photos added on the admin page must be added again to `web/data/photos/`.

**Later, if we need it:** people who can save drafts but not publish.

*Checked 30 December 2026.*
