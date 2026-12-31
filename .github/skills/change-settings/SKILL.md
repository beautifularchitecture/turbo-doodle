---
name: change-settings
description: Change the shop's name, ABN, contact details, delivery price, gift card amounts or the stylist's name. Use when asked to rename the shop or edit its settings.
---

# Change a setting

Read `docs/settings.md` first. It lists every setting and what does not follow the file.

1. Change the value in `web/lib/site.ts`. Never type the shop's or stylist's name anywhere else in the website code: use `site.name` or `site.stylistName`.
2. Never put a password, key or private address there. The file is public.
3. Do not guess an ABN, price, contact or spelling. Ask the owner, and keep the square brackets until there is an answer.
4. For a new name, follow "Changing the shop's name" in `docs/settings.md`, in order.
5. Run the checks in the `check-website` skill, then update `docs/status.md`.
