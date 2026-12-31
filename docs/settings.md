# Settings

The shop's public settings are in one file: [`web/lib/site.ts`](../web/lib/site.ts). Change a value there and merge it. Every page, email and invoice follows.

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
2. Change `name`, `spelling`, `say`, `meaning` and `names`. Have someone who reads each language check its spelling.
3. Draw the homepage names again with `web/scripts/shop-names.py`. The steps are at the top of that file. The tests fail until it is done.
4. Decide whether the stylist changes her name too.
5. Follow the list below, then retake the README pictures.

These do not follow the settings file:

| What | What to do |
|---|---|
| Gift box pictures, `web/images/box-*.webp` | The old name is printed on them. Make new ones, or empty "Box photo" for each product |
| Logo | Nothing. It is only the feather |
| Web address | Change it in Cloudflare, then in [Google sign-in](accounts-and-orders.md#google-sign-in), then `address`. Old links stop working unless they are forwarded |
| Products already copied into the admin page | Look for the old name in their wording, and publish |
| These documents, the README and the rules for Copilot and Claude | Find the old name and replace it |
| Internal names in `web/wrangler.jsonc` and `web/wrangler.local.jsonc` | Leave the database name alone: customers never see it |
