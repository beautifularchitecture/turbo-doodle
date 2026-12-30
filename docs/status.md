# Where things are

Copilot, Claude and people all use this page. **Read it before you start. Update it before you stop.** Keep it to one screen: replace old lines, and leave history to git. This page is public, so no names, keys or customer details.

*Updated 31 December 2026.*

## Live now

- The shop with 35 example products, search, filters, cart and care guide
- A sample payment page, opened from the cart. It takes no card and no order, and goes away by itself when orders open
- Akriti, the AI stylist, phases 1 and 2: she suggests pieces, and each can go in the cart from the chat
- "Save for later" and the Saved pieces page

## Built, but closed

| Part | Opens when | Steps |
|---|---|---|
| Accounts | Google sign-in is connected | [Turning it on](accounts-and-orders.md#6-turning-it-on) |
| Admin page | The same, plus the list of people | [Admin steps](accounts-and-orders.md#turning-it-on) |
| Contact and group order forms | The admin page is on | Nothing more to do |
| Festival pages | The admin page is on | "Festivals" on the admin page |
| Orders, invoices, stock numbers, "on its way" emails, discount codes, reviews and using gift cards | ABN, email sending, real products and policies are ready | [Turning it on](accounts-and-orders.md#orders) |
| Online payment, and buying gift cards | Orders are open, with a Stripe account and a delivery price | [Turning it on](accounts-and-orders.md#online-payment) |

## In progress

The database is connected and its tables are made. The owner has left [Google sign-in](accounts-and-orders.md#google-sign-in) and connecting Stripe for later.

The `copilot/repository-instructions` branch updates `.github/copilot-instructions.md` from the existing repository rules and workflows. The handoff file is complete; review and push it, then get owner approval before merging.

## Next

The owner's list is in [plan.md](plan.md#now-ready-to-launch). Do not start a later stylist phase unless asked.

## Not tested yet

Real Google sign-in, real emails, a real Stripe payment, the "Publish" button on Cloudflare, Safari and real phones. Test each one when it opens.

## Decisions worth knowing

| Decision | Why |
|---|---|
| `npm test` fails if a page, setting, admin tab or payment event is missing from the documents | So the documents stay true, whoever makes the change |
| Festival pages are read from the database, not built in | They must open and close by themselves |
| A gift card code is shown or emailed once, and kept scrambled | A code is as good as cash |
| Numbers in stock are in their own table, not with the product | Every order changes them, and they must not wait for "Publish" |
| The build token needs the D1 permission, and the deploy command updates the database first | Without them, every deploy fails |
| Stripe is only in `web/shop/payment.ts` | The payment company can change without touching the shop |
| The code says "bag" where the website says "cart" | Renaming it would empty saved carts |
| The website is plain files, rebuilt by "Publish" | Fast, free and safe if the database has a problem |
| `drizzle-kit` is not installed, only run with `npx` | Installing it brings a known security warning |
