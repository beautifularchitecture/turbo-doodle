# Where things are

Copilot, Claude and people all use this page. **Read it before you start. Update it before you stop.** Keep it to one screen: replace old lines, and leave history to git. This page is public, so no names, keys or customer details.

*Updated 2 January 2027.*

## Live now

- The shop with 35 example products, search, filters, cart and care guide
- A sample of everything that is still closed, so visitors can see it: codes `SAMPLE10` and `SAMPLE-GIFT`, a checkout, payment, an invoice and a review from the cart, and a payment from the gift card page. It takes no details, sends nothing, and goes away by itself when orders and online payment open
- A reviews section on every product, which says when there are none
- The gift card page, with the card and its amounts. No card can be bought yet
- Akriti, the AI stylist, phases 1 and 2: she suggests pieces, and each can go in the cart from the chat
- Accounts, with Google sign-in. Until "Publish app" is chosen in Google, only the listed test users can get in
- The admin page, for the people on the private list
- Running the business on the admin page: overview, inventory, stocktake, shipments, sales, accounts, prices and help, with charts. See [money.md](money.md)
- Settings, logos and page wording can be changed, previewed and published on the admin page, with earlier versions to go back to. See [settings.md](settings.md)
- Products are archived, not deleted
- Contact and group order forms. Messages wait under "Messages" on the admin page; no email announces them yet
- The first festival page, Vishu, set by the owner to show until 15 April 2027
- "Save for later" and the Saved pieces page

## Built, but closed

| Part | Opens when | Steps |
|---|---|---|
| Sign-in by emailed link | Email sending is set up | [Turning it on](accounts-and-orders.md#email-links-and-invoices) |
| Building the shop from the admin page | Steps 4 to 7 are done. Ask the owner: we cannot see this from here | [Admin steps](accounts-and-orders.md#turning-it-on) |
| Orders, invoices, stock numbers, "on its way" emails, discount codes, reviews and using gift cards | ABN, email sending, real products and policies are ready | [Turning it on](accounts-and-orders.md#orders) |
| Online payment, and buying gift cards | Orders are open, with a Stripe account and a delivery price | [Turning it on](accounts-and-orders.md#online-payment) |

## In progress

The database is connected and its tables are made. Google sign-in is connected; the owner still needs to [publish it](accounts-and-orders.md#google-sign-in), if that is not done. Connecting Stripe is left for later. Until the owner says steps 4 to 7 of the admin page are done, assume products still come from `web/data/products.csv`, and ask before changing one. No code is half done. When you stop part way, write here: the branch, what works, what does not, and the next step.

## Next

The owner's list is in [plan.md](plan.md#now-ready-to-launch). Do not start a later stylist phase unless asked.

## Not tested yet

Real Google sign-in from start to finish, real emails, a real Stripe payment, the "Publish" button on Cloudflare, Safari and real phones. Test each one when it opens.

## Decisions worth knowing

| Decision | Why |
|---|---|
| `npm test` fails if a page, setting, admin tab or payment event is missing from the documents | So the documents stay true, whoever makes the change |
| The accounts are simple records, and lodge no tax | It is enough for a small shop, and an accountant takes the files from there |
| What is published under "Settings" and "Text" wins over `web/lib/site.ts` and `web/lib/words.ts` | The owner changes them without code, and the files are a safe start |
| Legal wording, fonts and colours are not in those forms | One wrong change could break the law or spoil every page |
| Festival pages are read from the database, not built in | They must open and close by themselves |
| A gift card code is shown or emailed once, and kept scrambled | A code is as good as cash |
| Numbers in stock are in their own table, not with the product | Every order changes them, and they must not wait for "Publish" |
| The build token needs the D1 permission, and the deploy command updates the database first | Without them, every deploy fails |
| Stripe is only in `web/shop/payment.ts` | The payment company can change without touching the shop |
| The code says "bag" where the website says "cart" | Renaming it would empty saved carts |
| The website is plain files, rebuilt by "Publish" | Fast, free and safe if the database has a problem |
| `drizzle-kit` is not installed, only run with `npx` | Installing it brings a known security warning |
