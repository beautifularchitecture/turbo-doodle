---
name: change-stylist
description: Change how Akriti, the AI stylist chat, speaks, searches or looks. Use when asked to change her replies, instructions, feeling tags, portrait or AI model, or to turn the chat off.
---

# Change the AI stylist

Read `docs/stylist.md` first.

| To change | Edit |
|---|---|
| How she speaks | `web/stylist/instructions.txt` |
| Wording she must never use, or a fixed answer | `web/stylist/chat.ts`, with a test in `web/stylist/stylist.test.ts` |
| Which pieces a request finds | Feeling tags in `web/data/products.csv`, or `web/stylist/search.ts` |
| The list of feeling tags | `web/lib/feelings.ts` and `docs/stylist.md` together |
| The chat window | `web/components/Stylist.tsx` and the "Stylist chat" part of `web/app/globals.css` |
| The AI model | `STYLIST_MODEL` in `web/wrangler.jsonc`. Check its price and free allowance on Cloudflare first, and ask the owner |
| Her name | "Settings" on the admin page, or `stylistName` in `web/lib/site.ts` |
| Turn the chat off | "Settings" on the admin page, or `stylistOpen: false` in `web/lib/site.ts` |

Then:

1. Run the checks in the `check-website` skill.
2. Go through the "AI stylist" list in `docs/review.md`. The real AI answers only on Cloudflare, so ask those questions on the live site straight after the change goes live. Send at most 10 messages a minute.
3. If a live reply is wrong, set `stylistOpen` to `false` with the owner's approval while you fix it.
