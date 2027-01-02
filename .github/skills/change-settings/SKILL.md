---
name: change-settings
description: Change the shop's name, logo, ABN, contact details, delivery price, gift card amounts, the stylist's name or the wording of a page. Use when asked to rename the shop, edit its settings or text, or explain the Settings and Text parts of the admin page.
---

# Change a setting

Read `docs/settings.md` first. The owner can do most of this without you: `/admin/`, "Settings" or "Text", then "Publish". Offer that first.

**What is published there wins over the files.** You cannot see it, so ask the owner before changing a starting value, or your change may not show.

1. Change a setting in `web/lib/site.ts`, or wording in `web/lib/words.ts`. Never type the shop's or stylist's name anywhere else in the website code: use `site.name` or `site.stylistName`.
2. Never put a password, key or private address there. The file is public.
3. Do not guess an ABN, price, contact or spelling. Ask the owner, and keep the square brackets until there is an answer.
4. For a new name, follow "Changing the shop's name" in `docs/settings.md`, in order.
5. To let the owner edit another setting, add it to `web/lib/settings.ts`. For another piece of wording, add it to `web/lib/words.ts` and show it with a component from `web/components/Words.tsx`, which also makes the preview work. Keep returns, privacy, safety and gift card terms out: they carry legal meaning.
6. Never rename or reuse a key: saved changes are found by it.
7. Run the checks in the `check-website` skill, then update `docs/status.md`.
