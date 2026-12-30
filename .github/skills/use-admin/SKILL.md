---
name: use-admin
description: Explain or change the shop's private admin page. Use when asked how to add a piece, set up a festival page, handle a review, make a discount code or gift card, publish, upload a spreadsheet, handle an order or refund, let someone in, or when changing the admin page itself.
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
| Answer a message | "Messages", reply by email, then "Mark as answered" |
| Refund an online payment | "Orders", open it, "Refund in full" |
| Let someone in, or remove them | The owner changes `ADMIN_EMAILS` in Cloudflare, and the Access list |

To change the page itself, edit `web/shop/admin.ts` and `web/components/Admin*.tsx`, then follow the `change-shop` skill. Checks on products belong in `web/scripts/sheet.ts`, because the form, the spreadsheet and the build all use it.
