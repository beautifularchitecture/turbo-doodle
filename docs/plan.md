# Build plan

**Step 3: Build.** The work, in order. Dates for stock are in the [shipment schedule](business/shipment-schedule.md).

## Done

| Task | Finished |
|---|---|
| Products read from a checked spreadsheet | 27 December 2026 |
| Shop organised by type, with filters and search | 27 December 2026 |
| Realistic example prices and sizes, marked as examples | 27 December 2026 |
| Hanging earring and glass name panel on the homepage | 27 December 2026 |
| Order request form, built but closed | 27 December 2026 |
| Product stories, gift box designs and a new About page | 29 December 2026 |
| Red velvet and gold design on every page | 29 December 2026 |
| Front page for the repository, with the live link and screenshots | 29 December 2026 |
| Accounts, guest checkout, saved orders, invoices and Stripe payment, built but closed | 30 December 2026 |
| Sample payment page, until Stripe is connected | 30 December 2026 |
| Admin page: products, photos, publishing and orders, built but closed | 30 December 2026 |
| Rules, skills and one shared status page for Copilot and Claude | 30 December 2026 |
| Business buttons on the admin page: overview, inventory, shipments, accounts, prices, charts and help | 2 January 2027 |
| Products archived instead of deleted | 2 January 2027 |
| "Money" on the admin page: stock, stocktake, stall sales, costs, receipts, profit and files for the accountant | 31 December 2026 |
| Festival pages, reviews, discount codes and gift cards built, closed until the admin page and orders open | 31 December 2026 |
| One [settings file](settings.md) for the name, business details and prices | 31 December 2026 |
| [Settings, logos and page wording](settings.md) changed on the admin page | 2 January 2027 |
| Every step of buying shown as a sample, until orders open | 31 December 2026 |
| Gift card page with a card design and a sample payment | 31 December 2026 |
| AI stylist phase 1: chat, 52 feeling tags on every product, and a privacy page | 30 December 2026 |

## Now: ready to launch

| Task | Who | Done |
|---|---|---|
| Confirm the live Cloudflare address opens on a phone and a computer | Owner | [ ] |
| Check that the name "Akriti" is free to use | Owner | [ ] |
| Get the ABN, business name and web address, after seeing an accountant; see [setup](business/setup-abn-domain.md) | Owner | [ ] |
| Confirm contact details | Owner | [ ] |
| Confirm the About page wording, including who the experts are; write the delivery and change-of-mind policies | Owner | [ ] |
| Photograph real stock, starting with the Vishu samples | Owner, sellers | [ ] |
| Fill in the [product sheet](../web/data/README.md): names, prices, sizes and materials | Sellers | [ ] |
| Rewrite the product stories to match the real items; see [writing the story](../web/data/README.md) | Owner, Claude | [ ] |
| Get quotes for boxes made to the 3D designs in `web/images/box-*.webp`, add the cost to each item, and photograph the real ones. Replace or remove the designs before selling | Owner, sellers | [ ] |
| Finish the [admin page](accounts-and-orders.md#turning-it-on): Cloudflare Access, then steps 4 to 8 so "Publish" updates the shop | Owner | [ ] |
| Connect the database | Owner | [x] |
| Choose "Publish app" in Google, so everyone can sign in; see [the steps](accounts-and-orders.md#google-sign-in) | Owner | [ ] |
| Delete the unused `AUTH_SECRET` from the **build** variables in Cloudflare. Keep the one under "Runtime variables and secrets" | Owner | [ ] |
| Set up email sending, once we have our own web address | Owner | [ ] |
| Decide the delivery price, and open a Stripe account once we have the ABN | Owner | [ ] |
| Read the privacy page and confirm it says what we do | Owner | [ ] |
| Ask an accountant to check the invoice, how to record gift cards, and whether the accounts files are enough | Owner | [ ] |
| Add the stock we have and the costs so far to the [admin page](money.md#first-time) | Owner | [ ] |
| Try the stylist with real questions, and check its daily use and the plan in the Cloudflare dashboard | Owner | [ ] |
| Send a test order as a guest and signed in, then open orders | Claude, owner | [ ] |
| Replace example products and photos in the sheet | Owner, sellers | [ ] |
| Put real pieces on the Vishu page by early March 2027. The page itself is live | Owner | [ ] |
| Raise the smallest type page to 4 products | Claude | [ ] |
| Ask a fluent reader to check the shop name in each language on the homepage panel | Owner | [ ] |
| Test in Safari and on real phones | Owner, sellers | [ ] |

## Next

- Visitor numbers without following people: switch on Web Analytics for the `akriti` project in Cloudflare. Update the privacy page first
- Own web address connected

## Later

- Footwear collection, if the trial works
- AI stylist phase 3: tastes and saved pieces in an account
- AI stylist phase 4: a stronger paid model, only if the chat is popular
- "New in" page

## How each change is built

1. Read the intent and spec, then agree the change in a sentence or two.
2. Work on a branch, never directly on `main`.
3. Keep the change small and follow `AGENTS.md`.
4. Update the preview so the owner can see it.
5. Go to [review.md](review.md).
6. Update [status.md](status.md), so the next person or AI helper knows where things are.
