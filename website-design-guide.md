# Website Design Guide

For an online Indian jewellery store in Sydney. Give this file to a web designer, or use it as a brief for building the site.

> Text in [brackets] still needs your decision. Example products and prices are placeholders.

---

## 1. The idea

**White space, true size.**

The page is pure white and quiet. The jewellery supplies the colour and detail.

One feature makes the site memorable: a **fine measuring line beside each piece**, showing its real length in millimetres and its weight in grams. It looks precise and elegant, and it answers a real question: *how big and heavy is this on my ear?*

```text
         |-----
    o    |
   / \   |
  /___\  |  48 mm
   ooo   |  9 g each
         |-----
```

Use this line on main product images and the homepage. Do not use it as decoration elsewhere.

### Design rules

1. White is the main colour, not an empty space to fill.
2. One main action per screen.
3. Photos are larger than text.
4. Green means "you can act on this".
5. If an element does not help someone choose or buy, remove it.

---

## 2. Colours

The green comes from the palakka stone in Kerala jewellery. It is distinctive, festive and easy to read on white.

| Name | Hex | Use | Contrast on white |
|---|---|---|---|
| Pure White | `#FFFFFF` | Page background, cards, checkout | n/a |
| Mist | `#F5F7F6` | Image background, footer, quiet sections | n/a |
| Ink | `#17201D` | Headings, body text, prices | 16.7:1 |
| Stone Grey | `#59635F` | Secondary text | 6.2:1 |
| Palakka Green | `#0B5743` | Main buttons, links, selected items | 8.5:1 |
| Deep Green | `#073E30` | Button hover and press | 12.1:1 |
| Antique Brass | `#866526` | Measuring line only | 5.4:1 |
| Ruby | `#A11D3A` | Errors and sale prices only | 7.6:1 |

**Supporting tints**

| Name | Hex | Use |
|---|---|---|
| Hairline | `#DFE5E2` | Decorative dividers |
| Field Border | `#7C8783` | Input borders; 3.7:1 on white |
| Pale Green | `#E8F1ED` | Selected or success background |

All text colours above pass the WCAG AA level of 4.5:1 on white.

### Balance

- About 80% white and Mist
- About 15% Ink and Stone Grey
- About 5% green, brass and ruby

### Avoid

- Shiny gold gradients and glitter effects
- Mandala patterns behind text
- Gold body text
- More than one strong colour in the same section
- Colour as the only signal; add words such as "Sold out"

---

## 3. Fonts

| Role | Font | Why |
|---|---|---|
| Headings and logo text | **Marcellus** | Its carved, flared letters suit metalwork and stay clean |
| Everything else | **Figtree** | Clear on phones, friendly, easy to read in forms |

Backup fonts: Georgia for headings and Arial for body text.

### Sizes

| Element | Phone | Desktop | Weight | Line height |
|---|---|---|---|---|
| Homepage headline | 38 px | 64 px | 400 | 1.08 |
| Page title | 32 px | 44 px | 400 | 1.15 |
| Section heading | 26 px | 32 px | 400 | 1.2 |
| Product name on its page | 28 px | 36 px | 400 | 1.2 |
| Product name in a grid | 16 px | 17 px | 500 | 1.4 |
| Body text | 16 px | 17 px | 400 | 1.6 |
| Price on product page | 20 px | 22 px | 600 | 1.3 |
| Button | 16 px | 16 px | 600 | 1 |
| Small text | 14 px | 14 px | 400 | 1.5 |

### Rules

- Use sentence case: "Shop earrings", not "SHOP EARRINGS".
- Marcellus has one weight. Do not apply fake bold.
- Keep paragraphs under about 65 characters wide.
- Align prices and measurements using equal-width numbers.
- Never go below 14 px.

---

## 4. Buttons

| Type | Look | Use |
|---|---|---|
| Primary | Green fill, white text | One main action: "Add to bag" |
| Secondary | White fill, green outline and text | Second choice: "View size guide" |
| Text link | Green, underlined | Low-priority action |
| Disabled | Mist fill, grey text, clear reason | "Sold out" |

### Exact style

- Height: 52 px on main buttons, 44 px minimum elsewhere
- Side padding: 28 px
- Corner radius: 2 px, so edges look crisp but not harsh
- No shadow, gradient or arrow
- "Add to bag" is full width on phones

### States

| State | What changes |
|---|---|
| Hover | Green changes to Deep Green over 150 ms |
| Press | Stays Deep Green and moves down 1 px |
| Keyboard focus | 2 px Ink outline with a 3 px gap |
| Loading | "Adding..." and button cannot be pressed twice |
| Done | "Added to bag", then the bag summary opens |

### Button words

| Use | Avoid |
|---|---|
| Shop earrings | Discover more |
| Add to bag | Buy now! Limited time! |
| Request a group quote | Submit |
| Join the waitlist | Click here |

---

## 5. Layout and spacing

- Maximum page width: 1280 px
- Side margin: 20 px on phones, 32 px on tablets, 48 px on desktop
- Grid: 4 columns on phones, 8 on tablets, 12 on desktop
- Spacing steps: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 px
- Space between sections: 64 px on phones, 112 px on desktop
- Text is left-aligned; centre only the logo and very short messages
- Product images are square-cornered with no shadow
- Separate content with space first, then a hairline if still needed

---

## 6. Site map

```text
Home
Shop
  Earrings
  Necklaces
  Bangles and cuffs
  Rings
  Festival edit (seasonal: Vishu, Onam, Navratri, Diwali)
Group orders
Care and skin guide
About us
Help
  Size guide
  Delivery
  Returns
  Contact
```

**Main menu:** Shop, Group orders, Care guide, About
**Icons with text labels for screen readers:** Search, Account, Bag

Only show a category once it has at least four products.

---

## 7. Homepage

### Desktop wireframe

```text
+------------------------------------------------------------+
| [Logo]     Shop  Group orders  Care guide  About    Q  Bag |
+------------------------------------------------------------+
|                                                            |
|  Indian jewellery,                    [ Large photo of  ]  |
|  light enough                         [ one jhumka on   ]| |
|  for every day.                       [ pure white      ]| 48 mm
|                                       [                 ]| 9 g |
|  [Shop earrings]                                           |
|                                                            |
+------------------------------------------------------------+
|  Shop by type:  Earrings | Necklaces | Bangles | Rings      |
+------------------------------------------------------------+
|  Light everyday earrings                                   |
|  [photo]      [photo]      [photo]      [photo]            |
|  Name         Name         Name         Name               |
|  $00, 9 g     $00, 7 g     $00, 11 g    $00, 8 g           |
+------------------------------------------------------------+
|  [Wide photo of people wearing    Matching sets for groups |
|   coordinated jewellery]          [Request a group quote]  |
+------------------------------------------------------------+
|  Know what touches your skin                               |
|  Base metal, post and weight are listed for every piece.   |
|  Read the skin guide                                       |
+------------------------------------------------------------+
|  Delivery   Returns   Care   Contact   Social   ABN         |
+------------------------------------------------------------+
```

### Order on phones

1. Logo, menu, search and bag
2. Product photo with measuring line
3. Headline and "Shop earrings"
4. Product types in two columns
5. Four featured products in two columns
6. Group orders
7. Skin and care guide
8. Footer

### Before using this copy

- Say "light" only if the featured earrings meet your weight target.
- Publish the skin statement only when every product has those details.
- Do not use an automatic slideshow or an opening pop-up.

---

## 8. Shop page

- 2 products per row on phones, 3 on tablets and 4 on desktop
- Show photo, name, price, finish and weight
- Show a second photo of the item being worn on desktop hover
- Keep Filter and Sort visible while scrolling on phones
- Show the number of results and an easy "Clear filters" option
- Use "Show more products", not endless scrolling

**Filters**

| Filter | Options |
|---|---|
| Type | Studs, jhumkas, hoops, necklaces, cuffs |
| Weight per earring | Under 5 g, 5 to 10 g, 10 to 15 g |
| Post material | Titanium, tested nickel-free, other |
| Finish | Oxidised, matte gold, gold-plated, enamel |
| Occasion | Everyday, festival, wedding, dance |
| Price | Under $25, $25 to $50, over $50 |
| Availability | Ready to ship, pre-order |

The weight and post filters fit your brand especially well. Make them easy to see.

---

## 9. Product page

```text
+-------------------------------+----------------------------+
|                               | Product name               |
|  [ Large photo with       ]|  | $00                        |
|  [ measuring line         ]|  | Short plain description    |
|                               |                            |
|  [Worn] [Back] [Close-up]     | Finish:  (Gold) (Silver)   |
|                               | [        Add to bag      ] |
|                               | Ready to ship from Sydney  |
|                               |                            |
|                               | Weight       9 g each      |
|                               | Length       48 mm         |
|                               | Base metal   Brass         |
|                               | Post         Titanium      |
|                               | Nickel       Tested, report|
|                               |                            |
|                               | + Care                     |
|                               | + Delivery and returns     |
+-------------------------------+----------------------------+
```

- Show price, options, stock status and "Add to bag" without a long scroll.
- Keep material and weight details open. Do not hide them.
- Keep the add button at the bottom of the screen on phones.
- For a pre-order, show the expected dispatch date **above** the button.
- Show no more than four related products.
- Use only genuine customer reviews. If there are none, show no review section.
- Only show a "tested" detail if you hold a matching report.

---

## 10. Bag and checkout

1. Bag shows photo, option, quantity, price and delivery estimate.
2. Guest checkout is available.
3. Full costs appear before the final step.
4. Ask only for details needed to deliver the order.
5. Show security, delivery and returns links in plain text.
6. Confirmation page gives the order number and what happens next.

Do not use fake countdowns, false low-stock messages, pre-ticked extras or hidden fees. If ready stock and pre-order items are mixed, say whether they will ship together.

---

## 11. Group order page

This page could be your strongest difference from other stores.

**Headline:** Matching sets for your group

**Steps**
1. Tell us the event, quantity and date.
2. Approve a sample and quote.
3. Pay the deposit, then we order.

**Form fields:** name, email or phone, group type, quantity, date needed, budget and optional photo.

**Button:** Request a group quote
**Success message:** "Request received. We'll reply within [X] business days."

---

## 12. Photography

| Photo | Requirement |
|---|---|
| Main | One piece on pure white with a soft natural shadow |
| Size | Same photo with the brass measuring line |
| Worn | On an adult, close enough to judge scale |
| Back | Shows post, clasp or closure |
| Detail | Shows texture, enamel or stones |

- Use square images, at least 2000 x 2000 px, for product photos.
- Keep the camera angle, light and crop the same.
- Use soft window light or one soft light and a white reflector.
- Show accurate colours. Do not hide marks through editing.
- Use models with a range of ages and skin tones, with written consent.
- Do not copy photos from suppliers unless you have permission.
- Compress images for the web, ideally below about 250 KB each.

---

## 13. Icons and movement

**Icons:** simple 1.5 px outlines, 24 px size, Ink colour. Use them for search, bag, menu and close only. Avoid emoji and decorative icons.

**Movement**
- When a product page opens, the measuring line draws once in 500 ms.
- The bag slides open in 200 ms.
- Buttons change colour in 150 ms.
- Nothing else moves by itself.
- Turn movement off for people who choose reduced motion on their device.

---

## 14. Words and tone

Clear, warm and exact. Sound like a helpful person at a market stall.

| Moment | Write |
|---|---|
| Empty bag | "Your bag is empty. Shop earrings" |
| No results | "No pieces match these filters. Clear filters" |
| Sold out | "Sold out. Join the waitlist" |
| Wrong email | "Enter an email address like name@example.com" |
| Payment fails | "Payment did not go through. Check your card details or try another method." |

Avoid "luxury", "authentic", "hypoallergenic", "tarnish-proof" and "handmade" unless you can support them.

---

## 15. Accessibility and speed

- [ ] Whole site works with a keyboard
- [ ] Focus outline is always visible
- [ ] Every product image has useful alt text
- [ ] Every form field has a visible label
- [ ] Touch areas are at least 44 x 44 px
- [ ] Text can be enlarged to 200% without breaking
- [ ] Errors use words as well as colour
- [ ] Main content loads within 2.5 seconds on mobile
- [ ] Page does not jump while images load
- [ ] Tested on a small phone, large phone, tablet and laptop

---

## 16. Code for a designer or developer

```css
:root {
  --white: #FFFFFF;
  --mist: #F5F7F6;
  --ink: #17201D;
  --grey: #59635F;
  --green: #0B5743;
  --green-deep: #073E30;
  --green-pale: #E8F1ED;
  --brass: #866526;
  --ruby: #A11D3A;
  --hairline: #DFE5E2;
  --field-border: #7C8783;

  --font-heading: "Marcellus", Georgia, serif;
  --font-body: "Figtree", Arial, sans-serif;

  --page-width: 1280px;
  --radius: 2px;
}

body {
  margin: 0;
  background: var(--white);
  color: var(--ink);
  font: 400 1rem/1.6 var(--font-body);
}

h1, h2, h3 {
  font-family: var(--font-heading);
  font-weight: 400;
  text-wrap: balance;
}

h1 { font-size: clamp(2.375rem, 5vw, 4rem); line-height: 1.08; }

.price, .measure { font-variant-numeric: tabular-nums; }

.button {
  min-height: 52px;
  padding: 0 28px;
  border: 1px solid var(--green);
  border-radius: var(--radius);
  background: var(--green);
  color: var(--white);
  font: 600 1rem/1 var(--font-body);
  cursor: pointer;
  transition: background-color 150ms ease;
}

.button:hover { background: var(--green-deep); }
.button:active { background: var(--green-deep); transform: translateY(1px); }

.button--secondary { background: var(--white); color: var(--green); }
.button--secondary:hover,
.button--secondary:active { background: var(--green-pale); }

.button:disabled {
  border-color: var(--hairline);
  background: var(--mist);
  color: var(--grey);
  cursor: not-allowed;
  transform: none;
}

:focus-visible { outline: 2px solid var(--ink); outline-offset: 3px; }

input, select, textarea {
  min-height: 48px;
  padding: 0 14px;
  border: 1px solid var(--field-border);
  border-radius: var(--radius);
  background: var(--white);
  color: var(--ink);
  font: inherit;
}

textarea { padding-block: 12px; }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation: none !important;
    transition: none !important;
  }
}
```

---

## 17. Building it in Square Online

| Design item | How to do it |
|---|---|
| Colours | Set them in Site design; if a colour is unavailable, use the closest one |
| Fonts | Look for Marcellus and Figtree; custom font uploads need a paid plan |
| Buttons | Choose filled primary, outlined secondary and sharp or slightly rounded corners |
| Measuring line | Add it to the product photo, so no custom code is needed |
| Material details | Put them at the top of each product description |
| Weight and post filters | Check what your plan supports; use categories if filters are unavailable |
| Custom web address | Needs a paid plan |

Start with the free plan while testing. Upgrade when sales justify it, or when you need your own web address. Check current plan features before paying.

---

## 18. Build order

1. Choose the business name and logo.
2. Photograph 8 to 12 products in one consistent style.
3. Build Home, Shop, Product, Group orders, Care, About and Help.
4. Add the filled-in delivery, returns and privacy information.
5. Place test orders on a phone and laptop.
6. Ask five people to find an earring under 10 g and buy it.
7. Fix anything that makes them stop or ask for help.
8. Launch.

## 19. Final check

- [ ] Is the product the first thing people notice?
- [ ] Can a visitor tell what you sell within five seconds?
- [ ] Is there only one green filled button in each view?
- [ ] Are weight, size, base metal and post material easy to find?
- [ ] Is every product claim true and supported?
- [ ] Can one more decorative item be removed?
