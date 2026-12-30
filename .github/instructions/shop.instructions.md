---
applyTo: "web/{shop,migrations}/**"
---

# Accounts, orders, payment and admin

- Never trust the browser: work out prices, stock, totals and who someone is on the server.
- Everything stays closed until its settings exist. Keep `whatIsOpen` in `web/shop/env.ts` in charge of that.
- Everything under `/api/admin/` checks `isAdmin` first. Add each new address to the list in `web/shop/admin.test.ts`.
- Stripe is mentioned only in `web/shop/payment.ts`.
- Never write customer details, keys or emails to the logs.
- Saving something new about a customer means changing the privacy page, `web/app/privacy/page.tsx`, in the same pull request.
- After changing `schema.ts`, make a new migration. Never edit an old one.
- Every rule has a test beside it. Follow the `change-shop` skill.
