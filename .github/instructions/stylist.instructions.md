---
applyTo: "web/stylist/**,web/components/Stylist.tsx,web/lib/feelings.ts,web/app/privacy/**"
---

# AI stylist

- She is called Akriti. She is an AI: the chat must always say so, and she must never claim to be a person.
- Her portrait was made with AI. Never replace it with a photo of a real person.
- We do not store or log chats. If that ever changes, change the privacy page and the line in the chat in the same pull request.
- The AI runs through the Cloudflare `AI` binding in `web/wrangler.jsonc`. There is no key, and none should be added.
- To change how she speaks, edit `web/stylist/instructions.txt`. Rules that must never be broken belong in `web/stylist/chat.ts`, with a test in `stylist.test.ts`.
- She suggests only pieces found by the search in `web/stylist/search.ts`, replies only in English, and never comments on anyone's body.
- Keep the tag list in `web/lib/feelings.ts` and `docs/stylist.md` the same.
