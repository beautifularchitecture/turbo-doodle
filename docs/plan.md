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
| Get a Web3Forms key for the email address that should receive orders | Owner | [ ] |
| Add order requests to the privacy page, naming the form service | Owner, Claude | [ ] |
| Try the stylist with real questions, and check its daily use and the plan in the Cloudflare dashboard | Owner | [ ] |
| Add the key, send a test order, then open order requests | Claude, owner | [ ] |
| Replace example products and photos in the sheet | Owner, sellers | [ ] |
| Raise the smallest type page to 4 products | Claude | [ ] |
| Ask a fluent reader to check the shop name in each language on the homepage panel | Owner | [ ] |
| Test in Safari and on real phones | Owner, sellers | [ ] |

## Next

- AI stylist phase 2; see the [stylist plan](stylist.md#3-phase-2-shopping-and-dummy-invoice)
  1. "Add to cart" on suggested pieces
  2. Send the cart as an order request, once orders are open
  3. A dummy invoice to view and print, with the ABN left as [ ]
- Group order form that sends requests
- Online payment
- Own web address connected

## Later

- Footwear collection, if the trial works
- AI stylist phase 3: sign-in, favourites and saved tastes
- AI stylist phase 4: a stronger paid model, only if the chat is popular
- Festival pages and "New in"
- Python backend for stock and orders

## How each change is built

1. Read the intent and spec, then agree the change in a sentence or two.
2. Work on a branch, never directly on `main`.
3. Keep the change small and follow `AGENTS.md`.
4. Update the preview so the owner can see it.
5. Go to [review.md](review.md).
