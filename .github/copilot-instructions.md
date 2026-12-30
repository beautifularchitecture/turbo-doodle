# Akriti website

A small shop for jewellery, clothing, festival wear, T-shirts and bags in Sydney. `AGENTS.md` is the full list of rules; read it before a large change. If the two differ, follow `AGENTS.md`.

## Start and finish

- Read `docs/status.md` before you start. Update it before you stop, so Claude or a person can take over.
- Ready-made steps for common jobs are in `.github/skills/`.

## Where things are

- `web/`: the website. Next.js static export, React and TypeScript, hosted on Cloudflare. See `web/README.md`.
- `web/data/products.csv`: every product, until the admin page is turned on. See `web/data/README.md`.
- `web/stylist/`: the server code for the AI stylist chat, a Cloudflare Worker. See `docs/stylist.md`.
- `web/shop/`: accounts, orders, payment and the admin page. See `docs/accounts-and-orders.md`.
- `docs/`: the plan, design and business notes. Start at `docs/README.md`.

## After changing `web/`

Run these in `web/`, in this order. All must pass.

```bash
npm ci
npm test
npm run lint
npm run build
npm run typecheck
```

For a visible change, also look at it at 320, 390 and 1280 px wide.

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
