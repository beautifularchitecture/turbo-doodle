---
applyTo: "web/**/*.{ts,tsx,css}"
---

# Website code

- The site is a static export: no server components that need a request, no API routes. The only server code starts at `web/stylist/worker.ts`: the chat in `web/stylist/`, and accounts, orders, payment and admin in `web/shop/`.
- Colours, fonts and spacing are variables at the top of `web/app/globals.css`. Use them. The reasons are in `docs/website-design-guide.md`.
- Reuse what is there before adding a component or a package. Add a package only if the owner agrees.
- Every control needs a name for screen readers, visible keyboard focus and a touch area of at least 44 by 44 px.
- Movement must stop for visitors who ask for reduced motion.
- Nothing may scroll sideways at 320 px wide.
- On phones, fixed items must stay clear of the "Add to cart" bar.
- `web/lib/shopNames.ts` and `web/generated/` are made by scripts. Do not edit them by hand.
