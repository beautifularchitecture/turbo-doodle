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
| Decide whether to connect Google Sheets and Drive | Owner | [ ] |
| Connect the database, then Google sign-in; see [turning it on](accounts-and-orders.md#6-turning-it-on) | Owner | [ ] |
| Set up email sending, once we have our own web address | Owner | [ ] |
| Decide the delivery price, and open a Stripe account once we have the ABN | Owner | [ ] |
| Read the privacy page and confirm it says what we do | Owner | [ ] |
| Ask an accountant to check the invoice | Owner | [ ] |
| Try the stylist with real questions, and check its daily use and the plan in the Cloudflare dashboard | Owner | [ ] |
| Send a test order as a guest and signed in, then open orders | Claude, owner | [ ] |
| Replace example products and photos in the sheet | Owner, sellers | [ ] |
| Raise the smallest type page to 4 products | Claude | [ ] |
| Ask a fluent reader to check the shop name in each language on the homepage panel | Owner | [ ] |
| Test in Safari and on real phones | Owner, sellers | [ ] |

## Next

- Admin page and products in the database; see the [admin plan](accounts-and-orders.md#9-next-the-admin-page)
  1. Product tables, and a one-time copy from the spreadsheet
  2. List of all items, with search and stock
  3. Add and edit form with photos, and the same checks as the spreadsheet
  4. "Publish" button, then retire the spreadsheet
  5. List of orders, with a status for each
- AI stylist phase 2: "Add to cart" on suggested pieces; see the [stylist plan](stylist.md#3-phase-2-shopping)
- Group order form that sends requests
- Own web address connected

## Later

- Footwear collection, if the trial works
- AI stylist phase 3: favourites and saved tastes
- AI stylist phase 4: a stronger paid model, only if the chat is popular
- Festival pages and "New in"
- Python backend for stock

## How each change is built

1. Read the intent and spec, then agree the change in a sentence or two.
2. Work on a branch, never directly on `main`.
3. Keep the change small and follow `AGENTS.md`.
4. Update the preview so the owner can see it.
5. Go to [review.md](review.md).
