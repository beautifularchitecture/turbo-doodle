# Akriti website

A small Next.js shop for jewellery, clothing, festival wear, T-shirts and bags in Sydney. `AGENTS.md` is the main list of rules. If this file differs from it, follow `AGENTS.md`.

## Start and finish

- Read `docs/status.md` and `AGENTS.md` before you start. Update `docs/status.md` before you stop, so Claude or a person can take over.
- Read the file in `.github/instructions/` that matches the files you change.
- Before a job that `.github/skills/` covers, such as adding a product or checking a pull request, read its `SKILL.md`.
- `CLAUDE.md` only points to `AGENTS.md`. Copilot and Claude share the same rules and status page.

## Where things are

- `web/`: the website. Next.js static export, React and TypeScript, hosted on Cloudflare. See `web/README.md`.
- `web/stylist/worker.ts`: the only server entry point. It answers `/api/*` and serves the built pages.
- `web/shop/`: accounts, orders, stock, offers, reviews, festivals, payment, money, shipments and the admin page. Nothing there is deleted: products are archived and records undone. `handle.ts` answers each request, and `env.ts` decides what is open. See `docs/accounts-and-orders.md`.
- `web/stylist/`: the AI stylist. `chat.ts` holds her firm rules and `instructions.txt` her wording. See `docs/stylist.md`.
- `web/lib/site.ts` and `web/lib/words.ts`: the starting settings and wording. What the owner publishes on the admin page wins over them, so ask before changing one. Never type the shop's or stylist's name elsewhere in the website code. See `docs/settings.md`.
- `web/generated/`: made by `web/scripts/products.ts` before every build. Never edit it.
- `docs/`: the plan, design and business notes. Start at `docs/README.md`.
- In the code the cart is called "bag". Customers always see "cart".

## Where products come from

The build uses the first of these that is set up:

1. The admin page's database, when `SHOP_ADDRESS` and `BUILD_KEY` are set in Cloudflare.
2. A private Google Sheet.
3. `web/data/products.csv`.

Check `docs/status.md` before changing a product. Once the database is in use, editing the spreadsheet file changes nothing in the shop: follow the `use-admin` skill. Festivals, reviews, discount codes, gift cards, stock numbers, costs and stall sales are always in the database.

## After changing `web/`

Use Node.js 22 or later. Run these in `web/`, in this order. All must pass.

```bash
npm ci
npm test
npm run lint
npm run build
npm run typecheck
```

| Also useful | What it does |
|---|---|
| `npm run dev` | Shows the pages while you work |
| `npm run preview` | Shows the built pages, without the server |
| `npm run shop` | Runs the whole shop with a local database and pretend emails. Build first |
| `npm run migration -- --name what-changed` | Makes a new database step after changing `web/shop/schema.ts` |
| `node --no-warnings --experimental-strip-types --test shop/stock.test.ts` | Runs one test file |

For a visible change, also look at it at 320, 390 and 1280 px wide.

## Always

- Merging to `main` changes the live site. Use a branch and a pull request, wait for its "check" to pass, and never merge or push to `main` without the owner's approval.
- The repository is public: no keys, suppliers, costs, customer details or personal details of the people behind the business.
- Never edit an old file in `web/migrations/`, or touch the real database without the owner's approval.
- Never trust the browser for a price, a total, stock or who someone is. Stripe is mentioned only in `web/shop/payment.ts`.
- Use Australian English, A$ and metric units, in short plain sentences.
- Text in [square brackets] is not decided yet. Do not invent it.
- Do not use the words "India" or "Indian" on the website.
- Make no unproven claims, such as hypoallergenic, waterproof, tarnish-proof, handmade or real gold. Say a piece "can" or "helps to" do something, never that it will.
- Nothing may limit Australian Consumer Law rights.
- Keep the design calm: one main gold button in each view, no pop-ups, no fake urgency.
- Every control needs a name, visible keyboard focus and a touch area of at least 44 by 44 px. Nothing scrolls sideways at 320 px.
- Update the documents in the same pull request as the feature: `docs/spec.md`, `docs/accounts-and-orders.md`, the matching skill, agent or instructions in `.github/`, and the privacy page if anything new is saved. `npm test` fails if a page, setting, admin tab or payment event is not written up, or if these files name a file or command that no longer exists.
