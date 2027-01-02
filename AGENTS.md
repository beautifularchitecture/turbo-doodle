# AGENTS.md

Planning documents for a small Sydney business selling India-made clothing, bags and fashion jewellery. The website code is in `web/` (Next.js static export plus one Cloudflare Worker for the chat, accounts, orders, payment and admin page; see `web/README.md`).

- `docs/status.md`: what is live, closed, in progress and next. **Read it before you start and update it before you stop**, so Copilot, Claude and people can take over from each other.
- `.github/`: short rules, skills and a reviewer for Copilot and Claude, and the checks that run on every pull request. This file is the main list of rules; keep `.github/copilot-instructions.md` in step with it. `CLAUDE.md` only points here. How to use them: `docs/maintain.md`.
- `README.md`: the public front page, with the live link and screenshots in `docs/images/website/`. Retake them after a visible design change with `web/scripts/screenshots.mjs`, which uses made-up data. Never picture the real admin page.
- `docs/README.md`: start here. The lifecycle documents are `intent.md` (plan), `spec.md` (design), `plan.md` (build), `review.md` (test), `deploy.md` and `maintain.md`. For large changes, update them in that order; run `review.md` before every merge.
- `docs/business/`: internal planning documents, not website copy. The next four entries are in it.
- `business-intent.md`: scope, roles (a Sydney coordinator and an India coordinator), costs, plan, open decisions.
- `business-model-maths.md`: cost, pricing and break-even formulas, and recurring costs.
- `setup-abn-domain.md`: ABN, business name and domain steps and prices.
- `shipment-schedule.md`: how to plan first, repeat and customer orders, with the year's shipments. Each shipment has its own plan, such as `shipment-1-vishu.md`. The repository is public: leave out names, family details and personal finances.
- `docs/domain/`: product knowledge. The next three entries are in it.
- `jewellery-guide.md`: general jewellery reference, not a commitment to stock or do everything in it. Part A is customer-facing website copy. Part B (from `# PART B`) is private.
- `bags-guide.md`, `womens-clothing-guide.md`, `festival-wear-guide.md`, `tshirts-guide.md`: the same format for the other products. Part B is private in each.
- `footwear-guide.md`: sourcing options in Jaipur, Ambala and Ambur, and the pre-order trial. Not on the website until samples pass.
- `docs/images/jewellery/`: openly licensed example photos, not our stock. Keep the guide's photo credits in step with them.
- `docs/shop-structure-plan.md`: collections, types, tags and search for the website shop. The working list is `web/lib/taxonomy.ts`.
- `docs/stylist.md`: the AI stylist chat: phases, technology, safeguards and the feeling tags. The working tag list is `web/lib/feelings.ts`; keep the two in step. The copy rules below also apply to `web/stylist/instructions.txt` and the chat's replies.
- `docs/accounts-and-orders.md`: accounts, orders, invoices, payment and the admin page, and how to turn each on. The code is in `web/shop/`.
- `docs/settings.md`: the settings and wording. The owner changes them on the admin page, and what is published there wins over the starting values in `web/lib/site.ts` and `web/lib/words.ts`. Ask before changing a starting value. Also how to change the shop's name. Never type the shop's or stylist's name anywhere else in the website code.
- `docs/money.md`: how to run stock, shipments, sales, accounts and prices on the admin page, and how the sums work. Keep `web/components/MoneyHelp.tsx` in step with it. Real costs, suppliers and receipts belong only in that private database. Never add a way to delete a product or record: archive or undo it.
- `web/data/products.csv`: the shop's product sheet, used until the website is built from the admin page; see `web/data/README.md`. It is public, so never add costs, suppliers or customer details.
- `web/`: run `npm test`, `npm run lint`, `npm run typecheck` and `npm run build` after changes. Customer-facing copy rules below apply here too.
- `docs/images/<product>/<type>/`: Pexels example photos, listed in `docs/images/sources.csv`. Not our stock. Read `docs/images/README.md` before using one.
- `docs/images/brand/`: the Akriti logo supplied by the owner. The website versions are `web/images/logo*.webp`, `web/images/tab-icon.png` and `web/images/apple-icon.png`.
- Photos directly inside `docs/images/` product folders, other than jewellery, have no recorded source or licence. Do not publish them until credited.

## Working safely

- Copilot and Claude share this file, `docs/status.md` and everything in `.github/`. Keep `.github/copilot-instructions.md` in step with this file. Never put a rule where only one of them reads it.
- Merging to `main` changes the live site. Work on a branch and open a pull request. Merge only when the owner says so.
- The repository is public. Never commit keys, passwords, supplier details, costs, customer details, or the names or personal details of the people behind the business. Keys are Cloudflare secrets; the code only knows their names. The chat's AI needs no key.
- Never edit an old file in `web/migrations/`, and never run anything against the real database without the owner's approval.
- Update the documents in the same pull request as the feature: `docs/spec.md` for what it does, `docs/accounts-and-orders.md` for settings and the admin page, the matching skill, agent or instructions in `.github/`, and the privacy page if anything new is saved. `npm test` fails if a page, setting, admin tab or payment event is not written up, or if these files name a file or command that no longer exists.
- Save work to a branch on GitHub before you stop, even if it is unfinished.
- Use Node.js 22 or later. Run `npm ci` in `web/` first.
- Do not start a planned phase or feature unless the owner asks for it.

## Editing rules

- Use Australian English, A$, and metric units.
- Square-bracket fields and the items under "To decide" are unresolved. Do not invent values for them.
- Food is out of scope. Footwear is only a small pre-order trial for Navratri and Diwali 2027.
- If costs, quantities or prices change, recalculate the totals and profit/shortfall figures in the Money section.
- Keep documents concise and in plain language, using the existing short sections and tables.

## Customer-facing copy

- Never include Part B or other internal material (suppliers, costs, testing, batch numbers).
- Part A is not ready to publish until brackets are filled and every statement matches actual stock. Its durability ratings are general guidance, not test results.
- Do not add claims such as hypoallergenic, waterproof, tarnish-proof, lead-free or real gold/silver/kundan. See "Claims to be careful with" in the guide for permitted wording and the evidence it needs.
- Nothing in returns or refund wording may limit Australian Consumer Law rights.
- Do not use the words "India" or "Indian" on the website; the owner wants room to add other countries. When publishing guide text, make it generic. This does not change origin labels on the goods, which must state where they were made, or a truthful answer to a customer who asks.
- Designs must be original or licensed.

## Legal and regulatory facts

- Verify thresholds, rules and shipping rates against current official sources before changing or relying on them. Cite the source, and update the guide's "Checked" date only after rechecking what it covers.
