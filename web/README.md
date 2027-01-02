# Website

Live sample: https://akriti.thebeautifularchitecture.workers.dev/

Static shop front built with Next.js, with one small piece of server code for the stylist chat, sign-in, orders and payment. Orders, payment and emails stay closed until they are [set up](../docs/accounts-and-orders.md#6-turning-it-on).

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

| Command | Does |
|---|---|
| `npm run build` | Creates the finished site in `out/` |
| `npm run preview` | Serves `out/` locally, without the chat's server code |
| `npm run shop` | After a build, runs the whole shop on your computer with its own database and pretend emails. Uses `wrangler.local.jsonc` |
| `npm run migration` | Makes a new database step after a change to `shop/schema.ts` |
| `npm run products` | Checks the product sheet. Also runs before `dev`, `build` and `typecheck` |
| `npm run lint`, `npm run typecheck`, `npm test` | Checks the code |

## Where things are

- `data/products.csv`: every product, price and photo name. **Edit this to change the shop** until the website is built from the admin page; see [data/README.md](data/README.md)
- `scripts/`: checks the product sheet, prepares photos into `generated/`, and can read them from Google
- `lib/products.ts`: the product type and shop sections
- `lib/taxonomy.ts`: collections, types, subtypes and the tags products can use, from `../docs/shop-structure-plan.md`
- `lib/feelings.ts`: the feeling tags and the everyday words that match them, from `../docs/stylist.md`
- `stylist/`: the chat's server code. **Edit `instructions.txt` to change how it speaks.** `chat.ts` checks each message and reply, `agent.ts` is the model-and-tools loop, `model.ts` connects to the AI model, `search.ts` is its catalogue search
- `shop/`: accounts, orders and payment. `handle.ts` answers each request, `schema.ts` describes the database, `auth.ts` is sign-in, `orders.ts` checks and saves orders, `stock.ts` counts pieces, `money.ts` is costs, stall sales, stocktakes and profit, `plan.ts` is shipments, prices and the overview, `offers.ts` is discount codes and gift cards, `reviews.ts` and `festivals.ts` are what they say, `payment.ts` is the only file that knows about Stripe, `email.ts` writes the emails, `env.ts` lists the settings
- `shop/admin.ts`, `components/Admin*.tsx`: the admin page. `scripts/database.ts` lets the build read what it published
- `migrations/`: the steps that build the database. Made by `npm run migration`; never edit an old one
- `components/Stylist.tsx`: the chat button and panel
- `scripts/screenshots.mjs`: retakes the pictures in the main README
- `lib/search.ts`, `lib/filters.ts`: search and the filter panel
- `lib/shopNames.ts`: the shop name in each language for the homepage panel, made by `scripts/shop-names.py`
- `lib/story.ts`: the titles shown above each part of a product's story
- `lib/bag.ts`, `lib/order.ts`: the shopping cart (called "bag" in the code) and the rules for customer details
- `lib/site.ts`, `lib/words.ts`: **the starting settings and page wording.** What is published on the admin page wins. `lib/settings.ts` checks them, and `shop/website.ts` keeps every version. See [settings](../docs/settings.md)
- `app/globals.css`: colours and layout, from `../docs/website-design-guide.md`
- `images/`: example photos. The number in a file name is its Pexels photo number; see `../docs/images/README.md` for the licence
- `components/SilkBackground.tsx`, `HangingEarring.tsx`, `Tilt.tsx`, `PhotoLens.tsx`: the moving velvet, swinging earring with the changing shop name, 3D tilt and magnifying lens. They stop for visitors who ask for reduced motion, except the lens

The cart is saved in the visitor's browser. To try ordering, signing in and the admin page (as `admin@example.com`), run `npm run build`, then `npm run shop`. Emails are saved as files, and their place is printed in the window.

## Hosting

Cloudflare builds and deploys `main` with these project settings: root directory `web`, build command `npm run build`, deploy command `npx wrangler d1 migrations apply akriti-shop --remote && npx wrangler deploy`. `wrangler.jsonc` tells it to serve `out/`, to send `/api/` requests to `stylist/worker.ts`, and which AI model to use (`STYLIST_MODEL`). Its `name` must match the Cloudflare project name.

## Before launch

- Set `PAGE_MINIMUM` in `lib/products.ts` to 4, so no type page looks empty.
- Fill in every [bracket].
- Replace every photo with our own stock. The current ones are examples, and `kasavu-border.jpg` and `set-mundu.jpg` have no recorded licence.
- Remove `robots` from `app/layout.tsx` so search engines can list the site.

## Later

A Python backend can go in `../api/`. It could take group quote requests.
