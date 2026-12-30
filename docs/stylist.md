# AI stylist

A chat on the website that helps people find a piece by how they want to look or feel, such as "I want to feel taller" or "something calm for work". It suggests only items from our own [product sheet](../web/data/README.md).

## 1. Phases

| Phase | What the customer gets | What it needs | Status |
|---|---|---|---|
| 1. Chat | Ask in their own words and see matching pieces, with a reason for each. No sign-in | Free Cloudflare AI model, a feeling tag on every product, a privacy page | Built |
| 2. Shopping | Add suggested pieces to the cart from the chat, send them as an order request, and get a dummy invoice | Order requests open; see [spec.md](spec.md#order-requests) | Planned |
| 3. Accounts | Sign in, save favourites, and let the stylist remember tastes | A database, a sign-in method and a wider privacy notice | Planned |
| 4. Stronger model | Better conversation, if many people use the chat | A paid model and a monthly spending limit | Only if needed |

Each phase is approved on its own. Finishing one does not start the next.

## 2. Phase 1: chat

**How a reply is made**

1. The customer writes a message. The page sends the last few messages to our own address, `/api/stylist`.
2. The AI model reads our instructions and asks for a search, such as feeling "Elongating", under A$40.
3. Our code searches the product sheet and returns up to five pieces.
4. The model writes a short reply and names the pieces it chose.
5. Our code checks that each piece exists, removes wording we do not allow, and sends the reply with the pieces as cards.

**Technology**

| Part | Choice | Why |
|---|---|---|
| Model | `@cf/zai-org/glm-4.7-flash` on Cloudflare Workers AI | On the free plan, can use tools, and among the cheapest there |
| Server code | One small Cloudflare Worker in `web/stylist/`. Every other page stays a plain file | Free, and nothing extra to host |
| Agent loop | Our own short TypeScript loop: model, tools, reply. It works like LangChain or Deep Agents without adding either | One tool does not need a framework. The model and tools can be swapped |
| Tool | One: search the catalogue | The model can only suggest what the search finds |
| Instructions | `web/stylist/instructions.txt`, in plain English | The owner can change how the stylist speaks without touching code |
| Memory | The visitor's own browser tab, cleared when it closes | No customer chats for us to store or protect |

**Free allowance:** Cloudflare gives 10,000 "neurons" (its unit of AI use) a day at no charge, reset at midnight UTC. We estimate a reply uses about 40, so roughly 250 replies a day. Check the real figure in the Cloudflare dashboard after launch. On the free Workers plan, use stops at the limit. **On the paid Workers plan, use above the limit is charged**, so check which plan the account is on.

**When the AI is not available**, because the allowance is used up or there is a fault, the chat still searches our tags and shows matching pieces with a plain message.

**Safeguards**

- At most 10 messages a minute from one connection (approximate), 500 characters a message and three model calls a reply.
- The stylist is called Akriti and has a portrait made with AI, not a photo of a real person. The privacy page says so. The chat always says she is an AI and can make mistakes. Check details on the product page.
- It never comments on someone's body, and says a piece "can" or "helps to" do something. It never promises.
- It follows the [customer-facing copy rules](../AGENTS.md): no unproven claims, suppliers, costs or limits on Australian Consumer Law rights.
- It understands other languages but replies only in English, because its Hindi had mistakes. Allow another language only after a fluent reader has checked real replies.
- Questions about where something is made get a fixed answer from our code: check the label, or ask us. The AI is not allowed to answer them, because in testing it made up an origin.
- It cannot take orders, payments or personal details, and asks people not to share them.
- It is told only what is already public on the product pages, plus the tags below.

**Privacy:** messages go to Cloudflare to write the reply. Cloudflare says it does not keep them after replying or train models on them. We do not store them, or use them for anything except the reply. The chat says so under the message box. The [privacy page](https://akriti.thebeautifularchitecture.workers.dev/privacy/) says so.

## 3. Phase 2: shopping and dummy invoice

- An "Add to cart" button on each suggested piece. The customer picks any size first.
- "Send as an order request" uses the existing form. No payment is taken.
- A **dummy invoice** the customer can view and print. It is a sample, not a tax invoice.

| On the dummy invoice | Value |
|---|---|
| Title | Dummy invoice |
| Note | "This is not a tax invoice. No payment is due." |
| Business name | Akriti |
| ABN | [ ] |
| Number and date | A sample number and the day it was made |
| Items | Name, size, quantity, price each and line total |
| Total | Before delivery, in A$. No GST line, because we are not registered |

Leave the ABN brackets empty until the ABN is registered. Replace the dummy invoice with a real one, checked by an accountant, before taking money.

**To decide:** whether to send a confirmation email. It needs our own web address and an email service.

## 4. Phase 3: accounts

- Sign-in is optional. The chat and cart keep working without it.
- Save favourites and a short list of tastes, such as "likes silver tone, small earrings". Do not save whole chats.
- The customer can see, change and delete everything saved.
- Never save card details.
- Suggested storage: Cloudflare D1, a small database. **To decide:** the sign-in method.

## 5. Phase 4: stronger model

Change the model name in `web/wrangler.jsonc`. A model from another company also needs a short connector in `web/stylist/model.ts`, its key saved in Cloudflare and never in this repository, and an update to the privacy page. Set a monthly limit first.

## 6. Feeling tags

What a piece can help someone feel or achieve. Each product has one or more, in the Feeling column of the product sheet. The working list, with the everyday words that match each tag, is `web/lib/feelings.ts`.

| Group | Feeling | What it means |
|---|---|---|
| Shape and line | Elongating | Helps the whole figure look taller or longer |
|  | Neck-lengthening | Draws the eye down from the face, so the neck can look longer |
|  | Streamlined | Gives a clean, narrow outline |
|  | Face-framing | Brings attention to the face or balances its shape |
|  | Waist-defining | Draws attention to the waist |
|  | Balanced | Evens out proportions |
|  | Softening | Softens angles, sharp tailoring or strong colour |
| Confidence | Confident | Helps you feel sure of yourself |
|  | Powerful | Has presence and authority |
|  | Bold | Strong colour or shape that does not hide |
|  | Statement | One piece that carries the whole outfit |
|  | Dramatic | Dark, large or theatrical |
|  | Regal | Rich and ceremonial, like court jewellery |
|  | Polished | Neat and finished |
|  | Professional | Suits work and formal meetings |
| Grace | Elegant | Composed and beautifully simple |
|  | Graceful | Moves or drapes softly |
|  | Refined | Small, careful detail |
|  | Romantic | Tender, floral or rosy |
|  | Delicate | Fine and light to look at |
|  | Timeless | Will not look dated |
| Calm | Calm | Quiet colours and shapes that feel restful |
|  | Subtle | Noticed slowly, never loud |
|  | Minimal | Plain, with nothing extra |
|  | Effortless | Looks good with little thought |
|  | Comfortable | Easy to wear for a long day |
|  | Carefree | Relaxed, for slow days outdoors |
| Joy | Joyful | Lifts the mood with colour or movement |
|  | Playful | Light-hearted, with a swing, tassel or surprise |
|  | Radiant | Brings warmth or glow near the skin |
|  | Sparkling | Catches the light with stones or beads |
|  | Vibrant | Full of strong colour |
|  | Warm | Reds, golds, browns and corals |
|  | Fresh | Clear, cool or light |
|  | Youthful | Lively and light in spirit |
| Celebration and heritage | Festive | Made for celebrations |
|  | Ceremonial | Suits formal rites and family occasions |
|  | Bridal | Suits the bride, her family or guests |
|  | Traditional | Keeps a long-standing style |
|  | Nostalgic | Feels like something from a family jewellery box |
|  | Dance-ready | Swings, chimes or opens as you move |
| Character | Distinctive | People will ask about it |
|  | Artistic | Looks drawn, painted or sculpted |
|  | Modern | Clean and of today |
|  | Bohemian | Free-spirited, textured and natural |
|  | Natural | Cane, jute, cotton or earthy colours |
| Practical and thoughtful | Versatile | Works with many outfits or in many ways |
|  | Practical | Does a real job well |
|  | Hands-free | Leaves both hands free |
|  | Travel-ready | Packs easily or does several jobs on a trip |
|  | Giftable | An easy choice for someone else |
|  | Group-ready | Suits matching teams, clubs or families |

**Rules for tagging**

- Tag only what the product page can support. "Elongating" needs a real reason, such as a long vertical line.
- Choose about 5 to 11 for each product. A piece tagged with everything matches nothing well.
- Use only names on this list. Add a new one here and in `web/lib/feelings.ts` first.
- The tags are style opinions, not promises or health claims.

## 7. How we will know it works

- Someone asks for a feeling, and sees at least one fitting piece they can open.
- Every suggested piece is in our shop.
- The site still costs nothing to run.

## Sources

- Price, free allowance and which models need a paid plan: https://developers.cloudflare.com/workers-ai/platform/pricing/
- The model: https://developers.cloudflare.com/workers-ai/models/glm-4.7-flash/
- What Cloudflare does with messages: https://developers.cloudflare.com/workers-ai/platform/data-usage/
- Limit on messages: https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/

*Checked 30 December 2026.*
