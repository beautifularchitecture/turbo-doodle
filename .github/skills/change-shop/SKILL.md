---
name: change-shop
description: Change accounts, sign-in, checkout, orders, invoices, emails, the database, the admin page or the payment company. Use for any change in web/shop or web/migrations.
---

# Change accounts, orders or payment

Read `docs/accounts-and-orders.md` and `.github/instructions/shop.instructions.md` first.

| To change | Edit |
|---|---|
| What we save | `web/shop/schema.ts`, then the database steps below |
| Rules for name, address, phone | `web/lib/order.ts`, used by both the page and the server |
| Checking and saving orders | `web/shop/orders.ts` |
| Discount codes and gift cards | `web/shop/offers.ts`. Gift cards must never expire or have later fees |
| Reviews | `web/shop/reviews.ts`, and the rules in `web/lib/review.ts`. Never add a way to hide a review for being unhappy |
| Festival pages | `web/shop/festivals.ts` |
| Stock counts | `web/shop/stock.ts` |
| Money: costs, stall sales, stocktake, profit | `web/shop/money.ts` and `web/lib/money.ts`, the page in `web/components/AdminMoney.tsx`, and its help in `web/components/MoneyHelp.tsx`. Never erase a record, and keep one set of stock numbers. If a sum changes, change the help and `docs/money.md` too |
| Shipments, prices, reorder advice, piece statuses | `web/shop/plan.ts` and the sums in `web/lib/plan.ts`, with tests in `web/shop/plan.test.ts`. The pages are `web/components/MoneyShipments.tsx` and `web/components/MoneyPrices.tsx` |
| Admin charts | `web/components/MoneyCharts.tsx`. Keep each colour for the same thing, keep the numbers in words or a table beside it, and use no chart library |
| Admin buttons | `TABS` in `web/components/AdminView.tsx`, with its name in `docs/accounts-and-orders.md` and the `use-admin` skill |
| Emails | `web/shop/email.ts` |
| Invoice | `web/components/Invoice.tsx`. It must not say "Tax invoice" while we are not registered for GST |
| Sign-in | `web/shop/auth.ts`, and the page in `web/components/SignIn.tsx`. The name in the menu is in `web/components/Header.tsx` |
| Admin page | See the `use-admin` skill |

## The database

1. Edit `schema.ts`. Adding is safe. Removing or renaming loses real orders, so ask the owner first. Order records must be kept for five years.
2. In `web/`, run `npm run migration -- --name what-changed`. Read the new file in `migrations/`.
3. Commit both. The next deploy updates the real database.

## A different payment company

1. Ask the owner which one, and check on its website that it accepts our products and what it charges.
2. In `web/shop/payment.ts`, write `start` (it takes an order or a gift card), `refund` and `readNews` for it, and point `payments` at it. Checking that a message really came from the company is the part that must be right.
3. Change the names of the keys in `web/shop/env.ts`, the name on the checkout and privacy pages, and the steps in `docs/accounts-and-orders.md`.
4. Copy the Stripe tests in `web/shop/shop.test.ts` and `admin.test.ts`: wrong signature, old message, wrong amount, same message twice, refund twice.

## Check it

1. Follow the `check-website` skill.
2. Run `npm run build`, then `npm run shop`, and open the address it prints. Place an order as a guest, sign in, and open the invoice. Emails are saved as files, and the window shows where. `admin@example.com` can open `/admin/`.
3. To test building from the published products, copy `web/` to another folder and run `npm run shop` there. In the real folder run `SHOP_ADDRESS=<that address> BUILD_KEY=<the one in wrangler.local.jsonc> npm run build`. Using one folder for both stops the shop half way.
4. Real Google sign-in, emails and payments work only on Cloudflare. Say so, and ask the owner to try them.
