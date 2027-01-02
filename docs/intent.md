# Intent

**Step 1: Plan.** What we want from the [website](https://akriti.thebeautifularchitecture.workers.dev/) and why. Business goals and money are in [business-intent.md](business/business-intent.md).

## Goal

A calm, elegant online shop where people in Australia can see our real products, check size and material, and buy or ask for a group order.

## Why

- Show products to more people than friends and market stalls reach.
- Answer size, material and care questions before they are asked.
- Take pre-orders, so less money is tied up in stock.

## Who it is for

- People buying jewellery, outfits and bags for celebrations and gifts
- Families, clubs and associations ordering matching pieces
- Our sellers, who can share a link instead of sending photos

## It must

- Show real photos, prices, measurements and materials.
- Work well on phones.
- Be honest: no claim without proof, and no limits on consumer rights.
- Cost little to run.
- Leave room for more products and countries.

## It must not

- Show suppliers, costs or batch details.
- Name India, except where a label or an honest answer to a customer needs it.
- Store card details or passwords.
- Make anyone create an account to buy.

## How we will know it works

| Measure | Target |
|---|---|
| Orders and group requests each month | [number] |
| A visitor can say what we sell within five seconds | 5 out of 5 people asked |
| Faults that stop someone ordering | 0 |

## To decide

- Final business name and web address
- The delivery price

## New idea

Copy this for each large change.

```text
What we want:
Why, and who asked:
Limits (money, time, rules):
How we will know it worked:
Decision: go ahead / not now / no
```

### Matching footwear

- **What we want:** flats that match our outfits and bags.
- **Why:** customers could buy a whole matching set.
- **Limits:** pre-orders only, with sizes paid for by deposit.
- **How we will know:** samples pass, and deposits cover every pair.
- **Decision:** go ahead as a small trial for Navratri and Diwali 2027. Not on the website until samples pass. See the [footwear guide](domain/footwear-guide.md).

### Accounts, guest checkout and saved orders

- **What we want:** customers can sign in with Google or by email, or check out as a guest. We keep every order, so we can refund it and see what someone bought before.
- **Why:** the owner asked for it. Orders and invoices need a reliable record, and returning customers should not type everything again.
- **Limits:** no passwords or card details kept by us. An account is always optional. Guests' orders are matched to their account later by email. Keep the database easy to change.
- **How we will know:** a test customer orders as a guest, signs in with the same email, and finds that order and its invoice.
- **Decision:** go ahead. Built. Accounts are open with Google sign-in; orders stay closed until their settings and the launch list are done. Replaces order requests by email, below. See [accounts and orders](accounts-and-orders.md).

### Online payment

- **What we want:** customers pay by card when they order.
- **Why:** the owner asked for it. It saves chasing payments, and refunds have a clear record.
- **Limits:** card details never touch our website. The payment company can be changed later without rebuilding the shop.
- **How we will know:** a test payment marks the order paid, sends the invoice, and a refund marks it refunded.
- **Decision:** go ahead with Stripe. Built, and closed until the ABN, delivery price and Stripe account are ready. See [online payment](accounts-and-orders.md#online-payment).

### Admin page, with products in the database

- **What we want:** a private page where we see every item in the shop and add or change its details, photos, price and stock. Products move from the spreadsheet into the database.
- **Why:** the owner asked for it. A form is easier and safer than a spreadsheet, and stock and orders can then work together.
- **Limits:** only named people can open it. The same checks as today: a mistake must not reach the live site. No costs or supplier details, unless we decide that separately. The shop stays fast.
- **How we will know:** a seller adds a real product with photos from a phone, and it goes live without touching a file.
- **Decision:** go ahead. Built and open. A spreadsheet can still be uploaded to add many pieces at once. See [the admin page](accounts-and-orders.md#9-the-admin-page).

### Change the website's name and words without code

- **Problem:** the name may change, and every small change of wording needed a person or AI to edit code.
- **For:** the owner.
- **It must:** show the change before it is published, keep every version, and refuse mistakes.
- **It must not:** change legal wording, or let one click spoil the look of every page.
- **Decided on 2 January 2027:** settings, logos and wording are in the form. Fonts and colours stay with Copilot or Claude.

### Stock, sales and costs

- **What we want:** one private place to see what we have, what we sold, what we spent and what is left over.
- **Why:** the owner does not know accounting and wants it inside the admin page, not in another program.
- **Limits:** plain words, no tax and no bank link. Costs and names stay in the private database.
- **How we will know:** someone new can add a delivery, a stall sale and a cost from the help alone, and the profit matches a sum done by hand.
- **Decision:** go ahead. Built on the admin page, first as "Money" and now as separate buttons, with shipments and prices added. See [how to use it](money.md).

### Festival pages, reviews, discount codes and gift cards

- **What we want:** a page for each festival that opens and closes by itself, reviews from real customers, discount codes and gift cards.
- **Why:** the owner asked for it. People shop for an occasion, trust other buyers, and like to give a choice.
- **Limits:** no fake urgency. Reviews only from people who bought the piece, and honest bad ones stay. Gift cards never expire. Until orders open, each step shows only as a clearly marked sample, and never a made-up review.
- **How we will know:** a festival page opens on its day without help, and a test order with a code and a gift card adds up, then gives both back when cancelled.
- **Decision:** go ahead. Built. Each part opens with the admin page, orders or online payment. See [the specification](spec.md#festival-pages).

### Look after the website with Copilot or Claude

- **What we want:** either AI helper can change the website, and each can see where the other stopped.
- **Why:** the owner uses both.
- **Limits:** one set of rules, so they cannot disagree. The owner still approves what goes live.
- **How we will know:** one helper starts a change and the other finishes it without a new explanation.
- **Decision:** go ahead. The shared rules are in [AGENTS.md](../AGENTS.md) and the shared state is in [status.md](status.md).

### Order requests by email

- **What we want:** a customer fills their cart, sends it with their contact details, and we get an email.
- **Why:** the owner asked for it. We can take orders before online payment or a backend exists.
- **Limits:** no payment on the website and no monthly cost. Collect only what is needed to reply. Not open until products are real and there is a privacy notice.
- **How we will know:** a test order arrives by email with the right items, total and contact details.
- **Decision:** built on 27 December 2026, never opened, and replaced by saved orders on 30 December 2026.

### Product stories

- **What we want:** each product page says who the item is for, how it feels, what makes it special, how it is made, how to recognise fine work, the types to know, how it flatters, the history of the style, when and where to use it, which colours go with it, and the festival customs it belongs to.
- **Why:** the owner wants every item to feel special, and to give shoppers reasons to choose it.
- **Limits:** true statements only. No "one of a kind", "handmade" or promised effects without proof.
- **How we will know:** every product has its own write-up, and the claims match the item.
- **Decision:** go ahead. Live on the 35 example products since 29 December 2026; real products need their own.

### Gift boxes

- **What we want:** every item comes in a premium box, shown with its photos.
- **Why:** the owner wants the range to feel premium and ready to give.
- **Limits:** [box cost for each item] must be added to the prices. Customers must receive the box they are shown.
- **How we will know:** real boxes are chosen, costed and photographed before anything is sold.
- **Decision:** designs shown on the example products only, live since 29 December 2026. Each matches its product's colours.

### Red velvet and gold

- **What we want:** deep red velvet, gold buttons and a gold shop name on every page, in place of the plain white design.
- **Why:** [owner's reason].
- **Limits:** products stay on a light background so their colours look true. Text stays easy to read. Moving effects stop for people who ask for less motion.
- **How we will know:** a visitor can still say what we sell within five seconds.
- **Decision:** go ahead. Live since 29 December 2026. See the [website design guide](website-design-guide.md).

### Shop name in many languages

- **What we want:** the homepage panel shows the shop name in one language after another, with the same gold letters and reflection.
- **Why:** the owner wants everyone in Sydney to feel considered, not only people who read Hindi.
- **Order:** English as Ākṛti, Hindi, Punjabi, Tamil, Malayalam, Gujarati, Telugu, Bengali, Sinhala, Arabic.
- **Limits:** calm fades, free fonts, and no movement for people who ask for less.
- **How we will know:** a fluent reader confirms each spelling, and visitors notice their own language.
- **Decision:** go ahead. The menu bar and footer show only "Akriti", so no one language stands out on every page.

### AI stylist

- **What we want:** a chat that finds pieces by how someone wants to look or feel, such as taller, calm, confident or festive.
- **Why:** people often know the feeling they want, not the name of the item. It is like asking a helpful person in a shop.
- **Limits:** free to run. Suggests only our own pieces. No sign-in and no saved chats at first. Honest, kind and never promises an effect.
- **How we will know:** visitors open the pieces it suggests, and every suggestion is really in the shop.
- **Decision:** go ahead with phase 1, the chat. Phase 2 adds the cart; phase 3 favourites and tastes; phase 4 a stronger model. See the [stylist plan](stylist.md).

### Products from a spreadsheet

- **What we want:** add a product or change a price without a developer.
- **Why:** the owner and sellers look after the range. An admin page for products is more than a small range needs.
- **Limits:** no monthly cost. No costs, suppliers or customer details in the sheet. Mistakes must not reach the live site.
- **How we will know:** a seller fills in a real product, and it goes live with no code changes.
- **Decision:** live since 27 December 2026, until the website is built from the admin page above. Google Sheets and Drive can be connected later. See the [product sheet guide](../web/data/README.md).
