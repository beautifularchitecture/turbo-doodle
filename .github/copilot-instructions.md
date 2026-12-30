# Akriti website

A small Next.js shop for jewellery, clothing, festival wear, T-shirts and bags in Sydney. `AGENTS.md` is the main rules file. If another instructions file differs, follow `AGENTS.md`.

## Start here

- Read `AGENTS.md`, `docs/status.md` and `docs/README.md` before a large or handoff-sensitive change.
- Read the matching file under `.github/instructions/` before editing a file in `web/`, `docs/`, or product data.
- Read the matching ready-made task under `.github/skills/` before a named job such as adding a product, changing the shop or stylist, updating screenshots, or checking a pull request.
- `CLAUDE.md` points at the shared rules in `AGENTS.md`; Copilot and Claude use the same handoff state in `docs/status.md`.
- Use Node.js 22 or later.

## Big picture

- `web/` is a Next.js 16, React 19 and TypeScript site. `next.config.ts` enables a static export in `out/`; most pages are plain generated files.
- `web/stylist/worker.ts` is the only Cloudflare Worker entry point. It serves `/api/*` and otherwise passes assets to the static export.
- The shop, accounts, stock, orders, offers, reviews, festivals and admin API are in `web/shop/`. `web/shop/handle.ts` routes and gates `/api/` requests; `web/shop/env.ts` decides which features are open from Cloudflare settings.
- `web/stylist/` handles the AI stylist. `worker.ts` combines it with the shop API, `chat.ts` enforces chat rules, and `instructions.txt` controls its wording.
- Product display data comes from `web/generated/`, produced from `web/data/products.csv` or a private Google Sheet by `web/scripts/products.ts`. Do not edit generated files by hand.
- `web/lib/taxonomy.ts`, `web/lib/feelings.ts`, `web/lib/products.ts` and `docs/` are linked sources of truth for shop structure, chat feelings, product types and lifecycle documentation.
- The visitor's bag uses the key `bag` in browser storage and is called "bag" in code even though the customer-facing UI says "cart".
- Stripe is isolated in `web/shop/payment.ts`. Server-side price, stock and buyer checks remain authoritative; never trust browser totals.
- Database changes belong in `web/shop/schema.ts` plus a newly generated file in `web/migrations/`. Never edit an old migration or touch the real database without approval.

## Build and checks

Run web commands from `web/`. Use Node.js 22 or later.

```bash
npm ci
npm run dev
npm run products
npm test
npm run lint
npm run build
npm run typecheck
npm run preview
npm run shop
npm run migration
```

- `npm ci` restores the locked dependencies.
- `npm run dev` starts the Next.js preview. Predev checks the product sheet.
- `npm run products` validates and generates product data.
- `npm test` runs all tests in `scripts/*.test.ts`, `stylist/*.test.ts` and `shop/*.test.ts`.
- Run one test file with `node --no-warnings --experimental-strip-types --test scripts/products.test.ts`, changing the path for another file.
- Run one named test with `node --no-warnings --experimental-strip-types --test --test-name-pattern="the test name" scripts/products.test.ts`.
- `npm run lint` runs ESLint across the project.
- `npm run build` runs the product check before creating the static export in `out/`.
- `npm run typecheck` generates Next.js route types, then runs `tsc --noEmit`.
- `npm run preview` serves the static export locally.
- `npm run shop` applies local migrations and serves the whole shop with its local database and pretend emails.
- `npm run migration` creates a new SQLite migration after a `shop/schema.ts` change.

After changing `web/`, run in this order: `npm ci`, `npm test`, `npm run lint`, `npm run build`, `npm run typecheck`. Product generation is also a precheck for build and typecheck. For a visible change, inspect it at 320, 390 and 1280 px wide; use `npm run shop` for accounts, orders or admin work.

## Repository conventions

- Keep customer-facing copy in Australian English, with A$, metric units and short plain sentences.
- Do not use "India" or "Indian" on the website. Origin labels for goods must remain truthful where applicable.
- Do not invent unresolved bracketed fields, prices, stock numbers, materials, suppliers or customer details.
- Do not make unproven claims such as hypoallergenic, waterproof, tarnish-proof, handmade or real gold/silver. Use cautious wording such as "can" or "helps to" only where supported.
- Keep accessibility and the existing visual system: visible keyboard focus, at least 44 by 44 px controls, reduced-motion support, no sideways scrolling at 320 px, and variables from `web/app/globals.css`.
- Keep the shop calm: one main gold button per view, no pop-ups and no fake urgency.
- Keep taxonomies and generated files in sync with their documentation. `web/lib/feelings.ts` must match `docs/stylist.md`.
- Keep AI chat safeguards in `web/stylist/chat.ts`, not only in prompts. Suggestions must come from real catalogue search results.
- Keep feature settings behind `whatIsOpen` in `web/shop/env.ts`. Closed features must stay closed when their required settings are absent.
- `npm test` also checks links and the documentation of pages, settings, admin tabs and payment events. Update the relevant docs with code changes.

## Working and handoff

- Work on a branch. Read `docs/status.md` before starting and update it before stopping. Add the branch, what works, what remains, and the next step under "In progress" when work is unfinished.
- Merging to `main` changes the live site. Do not merge without the owner's approval.
- Update `docs/spec.md`, `docs/accounts-and-orders.md`, the matching `.github/skills/` entry and the privacy page when a feature makes those documents wrong or saves new customer data.
- Never commit keys, supplier details, costs, customer details or personal details. Cloudflare secrets belong in the deployment environment.
- Use `docs/review.md` before a merge and `.github/skills/check-website/SKILL.md` for the release checklist.
- A small change needs only the documents it makes incorrect. A large change follows the lifecycle in `docs/README.md` from intent to maintain.

## Always

- Merging to `main` changes the live site. Use a branch and a pull request, and never merge without the owner's approval.
- The repository is public: no keys, suppliers, costs, customer details or personal details of the people behind the business.
- Never edit an old file in `web/migrations/`, or touch the real database without the owner's approval.
- Use Australian English, A$ and metric units, in short plain sentences.
- Text in [square brackets] is not decided yet. Do not invent it.
- Do not use the words "India" or "Indian" on the website.
- Make no unproven claims, such as hypoallergenic, waterproof, tarnish-proof, handmade or real gold. Say a piece "can" or "helps to" do something, never that it will.
- Nothing may limit Australian Consumer Law rights.
- Keep the design calm: one main gold button in each view, no pop-ups, no fake urgency.
- Update the documents in the same pull request as the feature: `docs/spec.md`, `docs/accounts-and-orders.md`, the matching skill, agent or instructions in `.github/`, and the privacy page if anything new is saved. `npm test` fails if a page, setting, admin tab or payment event is not written up, or if these files name a file or command that no longer exists.
