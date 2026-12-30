# Website

Live sample: https://akriti.thebeautifularchitecture.workers.dev/

Static shop front built with Next.js, with one small piece of server code for the stylist chat. It has no payments or database yet.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

| Command | Does |
|---|---|
| `npm run build` | Creates the finished site in `out/` |
| `npm run preview` | Serves `out/` locally, without the chat's server code |
| `npm run products` | Checks the product sheet. Also runs before `dev`, `build` and `typecheck` |
| `npm run lint`, `npm run typecheck`, `npm test` | Checks the code |

## Where things are

- `data/products.csv`: every product, price and photo name. **Edit this to change the shop**; see [data/README.md](data/README.md)
- `scripts/`: checks the product sheet, prepares photos into `generated/`, and can read them from Google
- `lib/products.ts`: the product type and shop sections
- `lib/taxonomy.ts`: collections, types, subtypes and the tags products can use, from `../docs/shop-structure-plan.md`
- `lib/feelings.ts`: the feeling tags and the everyday words that match them, from `../docs/stylist.md`
- `stylist/`: the chat's server code. **Edit `instructions.txt` to change how it speaks.** `chat.ts` checks each message and reply, `agent.ts` is the model-and-tools loop, `model.ts` connects to the AI model, `search.ts` is its catalogue search
- `components/Stylist.tsx`: the chat button and panel
- `scripts/screenshots.mjs`: retakes the pictures in the main README
- `lib/search.ts`, `lib/filters.ts`: search and the filter panel
- `lib/shopNames.ts`: the shop name in each language for the homepage panel, made by `scripts/shop-names.py`
- `lib/story.ts`: the titles shown above each part of a product's story
- `lib/bag.ts`, `lib/order.ts`: the shopping cart (called "bag" in the code) and the order request
- `lib/site.ts`: business name, ABN and contact details
- `app/globals.css`: colours and layout, from `../docs/website-design-guide.md`
- `images/`: example photos. The number in a file name is its Pexels photo number; see `../docs/images/README.md` for the licence
- `components/SilkBackground.tsx`, `HangingEarring.tsx`, `Tilt.tsx`, `PhotoLens.tsx`: the moving velvet, swinging earring with the changing shop name, 3D tilt and magnifying lens. They stop for visitors who ask for reduced motion, except the lens

The cart is saved in the visitor's browser. Its order request form is closed until `orderFormKey` is set in `lib/site.ts`. To try the form without sending anything, run `NEXT_PUBLIC_ORDER_PREVIEW=1 npm run dev`.

## Hosting

Cloudflare builds and deploys `main` with these project settings: root directory `web`, build command `npm run build`, deploy command `npx wrangler deploy`. `wrangler.jsonc` tells it to serve `out/`, to send `/api/` requests to `stylist/worker.ts`, and which AI model to use (`STYLIST_MODEL`). Its `name` must match the Cloudflare project name.

## Before launch

- Set `PAGE_MINIMUM` in `lib/products.ts` to 4, so no type page looks empty.
- Fill in every [bracket].
- Replace every photo with our own stock. The current ones are examples, and `kasavu-border.jpg` and `set-mundu.jpg` have no recorded licence.
- Remove `robots` from `app/layout.tsx` so search engines can list the site.

## Later

A Python backend can go in `../api/`. It would supply products and stock, take group quote requests and create the checkout. Card details should go straight to a payment provider such as Stripe or Square, never through our own server.
