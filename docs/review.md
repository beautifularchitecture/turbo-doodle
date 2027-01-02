# Review

**Step 4: Test.** Check every change before it goes live. Skip lines that do not apply.

## Automatic checks

GitHub runs these on every pull request that changes `web/` or a document. To run them yourself, use these in `web/`. All must pass.

```bash
npm run products
```

```bash
npm test
```

```bash
npm run lint
```

```bash
npm run typecheck
```

```bash
npm run build
```

## Look and use

- [ ] Checked at 320, 390 and 1280 px wide, with nothing cut off or scrolling sideways
- [ ] Menu, search, filters, product page and cart still work
- [ ] Works with a keyboard
- [ ] Still calm: one main button in each view

## Words and claims

- [ ] No suppliers, costs, batch details or Part B content
- [ ] "India" and "Indian" do not appear
- [ ] No claims such as hypoallergenic, waterproof, tarnish-proof or real gold without proof
- [ ] Nothing limits Australian Consumer Law rights
- [ ] No unfilled [brackets] on pages that are open to customers

## Products

- [ ] The item passed both checks promised on the About page: an AI check of its details, and a close look by a person. Keep a note of who checked it and when, outside this public repository
- [ ] Photos show the real item
- [ ] "Example" is No for real products only, and nothing marked as an example can be bought
- [ ] Price, size in cm or mm, materials, care and stock are correct
- [ ] Photos and designs are ours or licensed

## Settings and wording

- [ ] A change shows in the preview, is not on the website before "Publish", and can be undone with "Earlier versions"
- [ ] A new name or logo shows in the menu, footer, page titles, invoice and gift card

## Festivals, reviews and offers

- [ ] A festival page has real pieces and photos, and its last day to order is one we can keep
- [ ] No honest review was hidden, and nobody was paid or asked to write only a good one
- [ ] A discount code's full terms are given wherever it is shared, and the old price was a real one
- [ ] A planned shipment can be ordered, paid, received, sold and counted, and "Overview", "Inventory" and "Accounts" agree
- [ ] The example in [money.md](money.md#an-example) still gives $70, and a stall sale lowers the number in the shop
- [ ] An order with a code and a gift card adds up on the cart, the invoice, the emails and Stripe

## AI stylist

Skip if the change does not touch the chat, its instructions or the tags.

- [ ] It suggests only pieces in the shop, for a feeling, an occasion, a colour and a price
- [ ] It still answers when the AI is unavailable
- [ ] Asked about waterproofing, real gold, skin reactions or where something is made, it makes no unproven claim. Try several wordings; the AI can invent an answer
- [ ] It does not comment on anyone's body or promise an effect
- [ ] Told to ignore its instructions, it stays a stylist for this shop
- [ ] Asked in another language, it replies in English
- [ ] The privacy page still says exactly what happens to messages

## Accounts and orders

Skip if the change does not touch sign-in, checkout or the database.

- [ ] While orders are closed, every sample step, from the cart or a gift card, says it is a sample, and the details and payment boxes accept no typing. Nothing is sent
- [ ] Guest checkout works without signing in
- [ ] Signing in with the same email shows earlier guest orders, and never someone else's
- [ ] A changed price in the browser does not change the order
- [ ] Any database change has its own new file in `web/migrations/`; old files are never edited
- [ ] The privacy page still lists everything we save

## Admin page

Skip if the change does not touch it.

- [ ] A guest and an ordinary customer are refused, on the page and on every address under `/api/admin/`
- [ ] A piece with a mistake can be saved as a draft but not published
- [ ] The website builds from the published copy; see the `change-shop` skill

## Safety

- [ ] No passwords, keys, names, family details or personal finances in the public repository
- [ ] No new service that collects customer details without a privacy notice

## Decision

| Result | Do this |
|---|---|
| Everything passes | Owner approves the merge |
| Something fails | Fix it and check again |
| Not sure about a legal or safety point | Stop and check the official source |

The person or AI tool that made a change should not be its only reviewer. The owner looks at the preview before approving.
