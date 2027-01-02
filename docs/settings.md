# Settings

Change the shop's settings, wording and logos on the [admin page](accounts-and-orders.md#9-the-admin-page), under "Website". No code is needed.

1. Open "Settings" for the name, logos, ABN, contact details and prices, or "Text" for the wording of each page.
2. Change the form. The preview beside it shows the real page with your change.
3. Press "Publish". Customers see it a few minutes later. "Save for later" keeps it without showing anyone.
4. To undo it, open "Earlier versions", press "Bring back", then "Publish". Each setting also has a link to go back to how it started.

Publishing reaches the website only after steps 4 to 7 of [turning on the admin page](accounts-and-orders.md#turning-it-on). Until then, or to change anything else, ask Copilot or Claude.

**Not in the form, on purpose:** returns, privacy, safety and gift card terms, because they carry legal meaning. Fonts and colours too, because one wrong choice can spoil every page. Ask Copilot or Claude for those, and look at the preview.

## The starting values

Settings start in [`web/lib/site.ts`](../web/lib/site.ts) and wording in [`web/lib/words.ts`](../web/lib/words.ts). **What was published on the admin page wins over both.** If a change to these files does not show, look at the admin page first.

| Setting | What it changes |
|---|---|
| `name` | The menu, footer, page titles, invoices, emails and gift card |
| `spelling`, `say`, `meaning` | The line about the name on the About page |
| `names` | The gold name on the homepage, in each language |
| `description` | The line search engines show |
| `abn`, `contact`, `city` | The footer, Help page and invoices. Orders stay closed while the ABN is in brackets |
| `address` | Where the screenshot script finds the live site. It does not move the site |
| `deliveryCents` | One delivery price for every order. Online payment stays closed without it |
| `giftCardCents` | The amounts a gift card can be bought for |
| `stylistName` | The AI stylist's name in the chat, her instructions and the privacy page |
| `stylistOpen` | `false` hides the chat |

**Never put a password or key in this file.** It is public. Those stay in Cloudflare; see [accounts and orders](accounts-and-orders.md).

## Changing the shop's name

1. Check that the new name is free: [setup](business/setup-abn-domain.md).
2. On the admin page, under "Settings", change the name, its spelling, sound and meaning, and the gold names. Clear any that no longer fit. Have someone who reads each language check its spelling, then publish.
3. A changed gold name shows in simple gold letters at once. For the glass letters, ask Copilot or Claude to put the names in `names` in `web/lib/site.ts` and draw them with `web/scripts/shop-names.py`. The steps are at the top of that file. The tests fail if the two differ.
4. Decide whether the stylist changes her name too.
5. Follow the list below, then retake the README pictures.

These do not follow the settings:

| What | What to do |
|---|---|
| Wording | Under "Text", write `{name}` where the shop's name belongs, and it follows by itself |
| Gift box pictures, `web/images/box-*.webp` | The old name is printed on them. Make new ones, or empty "Box photo" for each product |
| Logo | Nothing, because it is only the feather. To use another, choose it under "Settings" |
| Web address | Change it in Cloudflare, then in [Google sign-in](accounts-and-orders.md#google-sign-in), then `address`. Old links stop working unless they are forwarded |
| Products already copied into the admin page | Look for the old name in their wording, and publish |
| These documents, the README and the rules for Copilot and Claude | Find the old name and replace it |
| Internal names in `web/wrangler.jsonc` and `web/wrangler.local.jsonc` | Leave the database name alone: customers never see it |
