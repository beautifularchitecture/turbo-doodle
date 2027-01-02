---
name: use-admin
description: Explain or change the shop's private admin page. Use when asked how to add a piece, set up a festival page, do a stocktake, plan or receive a shipment, work out a price, decide what to reorder, record a sale or cost, see the profit, archive a piece, handle a review, change the shop's name, logo or page wording, make a discount code or gift card, publish, upload a spreadsheet, handle an order or refund, let someone in, or when changing the admin page itself.
---

# The admin page

Read section 9 of `docs/accounts-and-orders.md` first. An AI helper cannot open the real page or its database, so guide the owner through it. Never ask for a password, key or customer's details.

| To | Do this at `/admin/` |
|---|---|
| Add or change a piece | "Products", "Add a piece", or choose one. Fill in the form, then "Save" |
| Let customers see it | Tick "Show in the shop", save, then "Publish". It takes a few minutes |
| Add many pieces | "Upload a spreadsheet". The columns are in `web/data/README.md` |
| Hide a piece | Untick "Show in the shop", save, publish |
| Set how many we have | Open the piece, "How many you have", "Save". No need to publish |
| Send an order | "Orders", open it, choose "Sent", add the tracking number, then "Mark as sent". The customer is emailed once email is on |
| Set up a festival page | "Festivals", "Add a festival", choose the dates and pieces, tick "On", "Save". No need to publish. To stop it early, untick "On" |
| Handle a review | "Reviews". Show honest ones, good or bad, and reply if it helps. Never help hide one for being unhappy: it is against the law |
| Make a discount code | "Offers", "Add a code" |
| Sell or give a gift card | "Offers", "Make a gift card". Copy the code at once, because it shows only once |
| See where things stand | "Overview": where the money is, what to do next, and charts |
| Plan, pay for or receive stock | "Shipments". "Plan a shipment", "Mark as ordered", "Add a payment", then "It arrived" |
| Decide a price | "Prices". Explain the reasons it shows, and that it does not prove customers will pay. Never invent a supplier's price |
| See what we have, set some aside, or decide what to reorder | "Inventory" |
| Count the shelf | "Stocktake" |
| Add a stall sale, or see what sells | "Sales" |
| Add a cost or receipt, or see the profit | "Accounts" |
| Explain any of these step by step | "Help" on the page, and `docs/money.md`, which also explains the sums. It is not tax advice: send tax questions to the accountant |
| Take a product out for good | Open it, "Archive", then publish. Nothing is deleted. To return it, choose "Archived" in the list, open it, "Bring back" |
| Change the name, logo, ABN, contact details, delivery price or gift card amounts | "Settings", change it, check the preview, then "Publish". See `docs/settings.md` |
| Change the wording of a page | "Text", choose the page, change it, then "Publish" |
| Undo one of those | "Settings", "Earlier versions", "Bring back", then "Publish" |
| Answer a message | "Messages", reply by email, then "Mark as answered" |
| Refund an online payment | "Orders", open it, "Refund in full" |
| Let someone in, or remove them | The owner changes `ADMIN_EMAILS` in Cloudflare, and the Access list |

## Someone cannot get in

Check these in order. Ask for what the page says, never for the email address or a key.

| What they see | What to do |
|---|---|
| "This page is for the people who run the shop" | They are not signed in. Open `/account/`, choose "Continue with Google", then "Shop admin" |
| "(their email) cannot open this page" | That exact address is not in the `ADMIN_EMAILS` secret in Cloudflare, or the secret was saved but not deployed |
| A Google page saying access is blocked | "Publish app" is not chosen in Google yet, so add them as a test user |
| A Cloudflare page | The Access list is missing their address |

`/api/shop` on the live site shows `"messages":true` once Google sign-in and `ADMIN_EMAILS` are both saved.

## Change the page

To change the page itself, edit `web/shop/admin.ts` and `web/components/Admin*.tsx`, then follow the `change-shop` skill. Checks on products belong in `web/scripts/sheet.ts`, because the form, the spreadsheet and the build all use it.
