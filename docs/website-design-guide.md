# Website Design Guide

For an online store in Sydney selling India-made jewellery, clothing, festival wear and bags. Give this file to a web designer, or use it as a brief for building the site.

**Preview:** [Calm white store design](https://claude.ai/artifact/YELENyFNpNWbSCUiV1K6rP) (private; the owner must share it before others can open it). If the preview and this guide differ, follow this guide.

> Text in [brackets] still needs your decision. Example products and prices are placeholders.

---

## 1. The idea

**White, quiet and true to size.**

The page is white, soft and unhurried. Large photos do the work. Everything else stays out of the way.

The feeling should be **clean, elegant, peaceful and calm**. That comes from four things: generous white space, one deep velvet red with soft gold instead of many bright colours, light serif headings, and photos taken in soft daylight.

One feature makes the site memorable: a **fine measuring line beside the product**, showing its real size. It answers a real question: *how big is this on me?*

```text
+-----------+ --+
|           |   |
|  [photo]  |   |  [00] mm
|           |   |  [0] g each
+-----------+ --+
```

Use the line on the homepage close-up and on product pages. Do not use it as decoration elsewhere.

| Product | What the line or label shows |
|---|---|
| Jewellery | Length in mm and weight in g |
| Clothing | Garment length in cm |
| Festival wear | Length and width in m |
| Bags | Height, width and handle drop in cm |

### Design rules

1. White is the main colour, not an empty space to fill.
2. Photos are larger than text. Use real photos, never drawings or clip art.
3. One main action per screen.
4. Velvet red or gold buttons, and red links, mean "you can act on this".
5. If an element does not help someone choose or buy, remove it.

---

## 2. Colours

Deep velvet red and soft gold on a light blush. The homepage opens on moving red velvet. Every other page has a still velvet band behind the menu and heading, with a fine gold line under it. Products always sit on the light part, so they show their true colours. Nothing is pure black.

| Name | Hex | Use | Contrast on white |
|---|---|---|---|
| Pure White | `#FFFFFF` | Page background, cards, checkout | n/a |
| Blush | `#FBF1EA` | Page background | n/a |
| Deep Blush | `#F6E8DF` | Photo spaces, notes, type buttons, selected background | n/a |
| Velvet | `#5A0E1F` | Main buttons, text links | 13.8:1 |
| Light Velvet | `#7A1A2E` | Selected items, button hover | 10.4:1 |
| Dark Velvet | `#430A17` | Footer, text on gold buttons | 16.4:1 |
| Cream | `#FBEED3` | Small text on Velvet; at least 7.5:1 | Not for white |
| Warm Charcoal | `#23211C` | Headings, body text, prices | 16.1:1 |
| Stone | `#645E52` | Secondary text | 6.4:1 |
| Soft Gold | `#A98647` | Fine lines, button edges and large step numbers | 3.4:1 |
| Light Gold | `#F3DBA4` | Headings and button text on Velvet; at least 5.7:1 | Not for white |
| Gold fill | `#F0DBA3` to `#C39A4B` | The one button on the homepage velvet | Not for text |
| Clay | `#9A4A3C` | Errors and sale prices only | 6.1:1 |

**Supporting tints**

| Name | Hex | Use |
|---|---|---|
| Hairline | `#EBE4D6` | Decorative dividers |
| Field Border | `#857D6D` | Input borders; 4.1:1 on white |
| Pearl | `#F3F1EC` | Photo space while a picture loads |
| Blush | `#F1EEEC` | Photo space while a picture loads |

All text colours pass the WCAG AA level of 4.5:1 on white, Blush and Deep Blush. Soft Gold does not, so the measurements beside the line use Stone.

### Balance

- Shop and product pages: about 70% Blush and white
- About 27% Velvet, Warm Charcoal and Stone
- About 3% gold and Clay

The products bring the strong colour. The page should not compete with them.

### Avoid

- Pure black, bright green, gold gradients anywhere except the homepage button and name, and glitter effects
- Mandala patterns behind text
- Gold body text
- More than one strong colour in the same section
- Colour as the only signal; add words such as "Sold out"

---

## 3. Fonts

| Role | Font | Why |
|---|---|---|
| Shop name in Hindi only (आकृति), with "Akriti" beside it in Cormorant Garamond semi-bold (600) | **Amita** | Brush-like letters with an Indian character |
| Headings | **Cormorant Garamond** | Light, graceful and calm at large sizes |
| Everything else | **Figtree** | Clear on phones, friendly, easy to read in forms |

Backup fonts: Georgia for the shop name and headings and Arial for body text.

### Logo

| Version | Where | Size |
|---|---|---|
| Feather alone, beside the name | Header, browser tab and phone home screen | 46 px high, less on narrow phones |
| Full round logo | Footer, labels, packaging and stall signs | 96 px or larger; the border blurs when smaller |

The full-size file is `docs/images/brand/akriti-logo.webp` (1,024 px). Ask for a vector file (SVG or PDF) before printing it large. Do not stretch or recolour it.

### Sizes

| Element | Phone | Desktop | Weight | Line height |
|---|---|---|---|---|
| Homepage headline | 46 px | 84 px | 400 | 1.0 |
| Page title | 36 px | 52 px | 400 | 1.1 |
| Section heading | 34 px | 50 px | 400 | 1.1 |
| Large statement, once per page | 40 px | 66 px | 400 | 1.04 |
| Collection name | 30 px | 30 px | 500 | 1.2 |
| Product name on its page | 32 px | 40 px | 500 | 1.15 |
| Product name in a grid (Figtree) | 16 px | 17 px | 500 | 1.5 |
| Body text | 16 px | 17 px | 400 | 1.65 |
| Price on product page | 20 px | 22 px | 500 | 1.3 |
| Button | 16 px | 17 px | 500 | 1 |
| Small text | 15 px | 15 px | 400 | 1.5 |

### Rules

- Sound assured and unhurried. Start from a real detail, such as a colour, a shape or a movement, and let it do the work. Avoid plain labels such as "simple" or "handy", and avoid empty ones such as "luxury" or "exclusive".
- Use sentence case: "Shop the collection", not "SHOP THE COLLECTION".
- Use Cormorant Garamond only at 26 px or larger. Its thin strokes are hard to read when small.
- Never use it for prices, buttons, forms or care instructions.
- Keep paragraphs under about 65 characters wide.
- Align prices and measurements using equal-width numbers.
- Never go below 14 px.

---

## 4. Buttons

| Type | Look | Use |
|---|---|---|
| Primary | Velvet fill, fine gold edge, Light Gold text. On the homepage velvet: gold fill, Dark Velvet text | One main action: "Add to bag" |
| Secondary | White fill, gold outline, Velvet text | Second choice: "Request a group quote" |
| Text link | Velvet, thin underline | Low-priority action: "View all" |
| Disabled | Deep Blush fill, Stone text, clear reason | "Sold out" |

### Exact style

- Height: 52 px on main buttons, 44 px minimum elsewhere
- Side padding: 34 px
- Fully rounded ends (26 px radius)
- Medium weight text, not bold
- A soft velvet sheen and a light shadow on main buttons; no arrow
- "Add to bag" is full width on phones

### States

| State | What changes |
|---|---|
| Hover | A band of light crosses once in 900 ms, with a soft gold ring. No band for people who ask for less motion |
| Link hover | Text looks bolder and a thin gold line draws in; nothing beside it moves |
| Press | Darkens slightly |
| Keyboard focus | 2 px Soft Charcoal outline with a 3 px gap |
| Loading | "Adding..." and button cannot be pressed twice |
| Done | "Added to bag", then the bag summary opens |

### Button words

| Use | Avoid |
|---|---|
| Shop the collection | Discover more |
| Add to bag | Buy now! Limited time! |
| Request a group quote | Submit |
| Join the waitlist | Click here |

---

## 5. Layout and spacing

- The festival photo runs to the left edge of the screen
- Maximum width for other content: 1280 px
- Side margin: 20 px on phones, about 5% of the screen on larger sizes
- Grid gaps: 14 px on phones, 28 px on desktop
- Spacing steps: 4, 8, 12, 16, 24, 32, 48, 64, 96, 150 px
- Space between sections: about 90 px on phones, 150 px on desktop
- Text is left-aligned; centre only very short messages
- Photos have 22 px rounded corners and a faint shadow
- Separate content with space first, then a soft tint, then a hairline if still needed

### What makes it feel special

1. **Red velvet:** slow-moving folds behind the top of the homepage and the collections. It fades to a light blush (`#FBF1EA`) beside the festival photo. The pointer presses into the cloth.
2. **Hanging earring:** one cut-out earring swings side to side, without turning, on a fine thread in front of a frosted glass panel holding the name आकृति. Its reflection copies its movement: soft in the panel, clear in the letters.
3. **Staggered collections:** the second and fourth photos sit about 50 px lower than the others. Each photo tilts in 3D and its glass label floats above it.
4. **Curved row:** new arrivals turn towards the shopper as they scroll sideways.
5. **Magnifying lens:** on a product page, a round glass lens shows fine detail.

### Frosted glass rules

- Use glass only over a photo or the velvet, where there is something to blur: menu bar, collection labels, festival panel, stock labels.
- Text on glass is Soft Charcoal. Check it is easy to read over the darkest part of the photo.
- Keep long text, prices and forms on plain white.

The wireframes below show the order of content. The finished look is in `web/`.

If a page feels busy, remove something before making anything smaller.

---

## 6. Site map

```text
Home
Shop
  Jewellery (earrings, necklaces, bangles, rings)
  Clothing (kurtis, kurta sets, dresses)
  T-shirts (plain, printed, polos)
  Festival wear (kasavu sarees, set mundu)
  Bags (totes, potlis, jute, slings)
  Festival edit (seasonal: Vishu, Onam, Navratri, Diwali)
Group orders
Care guide
  One page for each product type
About us
Help
  Size guide
  Delivery
  Returns
  Contact
```

**Main menu:** Shop, Group orders, Care guide, About, Bag. On phones, use a menu button and keep Bag visible.
**Also include:** Search and Account, with text labels for screen readers.

Only show a category once it has at least four products. The [shop structure plan](shop-structure-plan.md) has the full list of types, tags and filters.

---

## 7. Homepage

### Desktop wireframe

```text
+------------------------------------------------------------+
| [Logo]          Shop  Group orders  Care guide  About  Bag |
|                                          ..................|
|  Beautiful things,                +---------------------+..|
|  quietly made                     |                     |..|
|                                   |    [Main photo]     |..|
|                            +------+--+                  |..|
|  [Shop the collection]     | [Detail]|                  |..|
|                            |         |------------------+  |
|                            +---------+                     |
|  Our collections                                           |
|  [photo]                     [photo]                       |
|  Jewellery     [photo]       Festival wear   [photo]       |
|                Clothing                      Bags          |
+--------------------------------+                           |
|       [Festival photo]         |                           |
|                         +------+                           |
|                         |  Celebrate as one                |
|                         |  [Request a group quote]         |
+-------------------------+                                  |
|  Newly chosen                                    View all  |
|  [photo]       [photo]       [photo]         [photo]       |
|  Name          Name          Name            Name          |
|  $00           $00           $00             $00           |
|............................................................|
|.. Every piece measured.          [Close-up] |            ..|
|.. Every material named.          [ photo  ] | 00 mm      ..|
|............................................................|
|  Business name          Shop links          Help links     |
|  ABN                                                       |
+------------------------------------------------------------+
```

Dotted areas are Deep Blush. The top of every page and the footer are Velvet with gold and Cream text.

### Order on phones

1. Logo, menu, search and bag
2. Headline and "Shop the collection"
3. Main photo with the detail photo overlapping it
4. Four collections in two columns
5. Festival photo and group orders
6. Four new arrivals in two columns
7. Close-up with measuring line
8. Footer

### Before using this copy

- Do not mention batch sizes or how stock is bought or brought in. Customers do not need it.
- Use "Every piece measured. Every material named." only when it is true for every product.
- Show only the collections you sell at launch.
- Do not use an automatic slideshow or an opening pop-up.

---

## 8. Shop page

- 2 products per row on phones, 3 on tablets and 4 on desktop
- Photos in the same upright 4:5 shape
- Show photo, name, one useful detail and price
- Show a second photo of the item being worn or carried on desktop hover
- Keep Filter and Sort visible while scrolling on phones
- Show the number of results and an easy "Clear filters" option
- Use "Show more products", not endless scrolling

**Detail to show under the name**

| Product | Detail |
|---|---|
| Jewellery | Finish and weight |
| Clothing | Fabric and sizes in stock |
| Festival wear | Fabric and length |
| Bags | Material and size |

**Filters**

| Collection | Filters |
|---|---|
| All | Price, occasion, ready to ship or pre-order |
| Jewellery | Type, finish, post material, weight per earring |
| Clothing | Type, size, fabric, colour |
| Festival wear | Type, border style, blouse piece included |
| Bags | Type, material, closure |

Only show filters that have enough products to be useful.

---

## 9. Product page

```text
+-------------------------------+----------------------------+
|                               | Product name               |
|  [ Large photo ]              | $00                        |
|                               | Short plain description    |
|                               |                            |
|  [Worn] [Detail] [True size]  | Colour or size             |
|                               | (       Add to bag       ) |
|                               | Ready to ship from Sydney  |
|                               |                            |
|                               | Size and materials         |
|                               | (open, see table below)    |
|                               |                            |
|                               | + Care                     |
|                               | + Delivery and returns     |
+-------------------------------+----------------------------+
```

**Always show, without a click**

| Product | Details |
|---|---|
| Jewellery | Weight, length, base metal, post material, nickel status |
| Clothing | Fibre content, lining, garment measurements for each size |
| Festival wear | Fabric, border type, length and width, blouse piece included or not |
| Bags | Material, size, handle drop, closure |

The full lists are in the product guides: [jewellery](domain/jewellery-guide.md), [women's clothing](domain/womens-clothing-guide.md), [festival wear](domain/festival-wear-guide.md), [T-shirts](domain/tshirts-guide.md) and [bags](domain/bags-guide.md). Those guides also hold private information, so do not send them to a designer without removing Part B.

- Show price, options, stock status and "Add to bag" without a long scroll.
- Put a size chart link beside the size choice for clothing.
- Keep the add button at the bottom of the screen on phones.
- For a pre-order, show the expected dispatch date **above** the button.
- The last small photo is the gift box. Show it only for items that come in that box.
- Below the photos and details, show the write-up: "Every piece has a story behind it", a centred headline, then ten short titled parts in two columns, or one on phones. Some items have an eleventh, the tradition, which fills the last row.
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

This page could be your strongest difference from other stores. It covers matching jewellery, festival wear, T-shirts and custom bags.

**Headline:** Celebrate as one

**Steps**
1. Tell us the event, quantity and date.
2. Approve a sample and quote.
3. Pay the deposit, then we order.

**Form fields:** name, email or phone, group type, product, quantity, date needed, budget and optional photo.

**Button:** Request a group quote
**Success message:** "Request received. We'll reply within [X] business days."

---

## 12. Photography

Photos decide whether this site looks professional. Spend time here before anything else.

**The look:** soft daylight, white or very pale surroundings, one clear subject and plenty of empty space.

| Photo | Shape | Requirement |
|---|---|---|
| Main homepage photo | Tall, about 3:5 | One striking piece, shown whole, on a plain background |
| Homepage detail photo | Square | Fabric, border or texture that contrasts with the main photo |
| Festival photo | Landscape, about 5:4 | Festival fabric close up, or people wearing matching pieces |
| Collection photo | Upright 3:4 | One typical item for each collection |
| Product photo | Upright 4:5 | One item on white with a soft natural shadow |
| True size | Upright 4:5 | Item fills the full height, with the measuring line beside it |
| Worn or carried | Upright 4:5 | On an adult, close enough to judge scale |
| Detail | Upright 4:5 | Clasp, fabric, print, border or stitching |

- Take photos at least 2000 px on the longest side.
- Keep the camera angle, light, distance and crop the same for every product.
- Use soft window light and a sheet of white card to brighten the shadows.
- Steam clothing and festival wear first.
- Show accurate colours. Do not hide marks through editing.
- Use models with a range of ages and skin tones, with written consent.
- Do not copy photos from suppliers unless you have permission.
- The example photos in this project's `images/` folders are not our stock. The preview uses some of them, with colours softened, to show the layout. Replace them all before launch.
- Compress images for the web, ideally below about 250 KB each, or 400 KB for the main photo.

### Using AI images

| Use | Allowed? |
|---|---|
| Main or festival photo while designing | Yes |
| Main or festival photo on the live site | Only if it does not show or suggest products you do not sell |
| Cleaning up the background of your own product photo | Yes, if colour, shape and detail stay true |
| Photo of an item for sale | No. Use the real item, so buyers are not misled |

Check the AI tool's terms allow business use. Do not make an image of a real person without their consent.

---

## 13. Icons and movement

**Icons:** simple 1.5 px outlines, 24 px size, Soft Charcoal. Use them for search, bag, menu and close only. Avoid emoji and decorative icons.

**Movement**
- The bag slides open in 250 ms.
- Buttons change colour in 200 ms.
- Tilt, swing and lens follow the shopper's pointer or finger. The velvet and earring also drift gently.
- Nothing flashes, bounces or gets in the way of buying.
- Turn movement off for people who choose reduced motion on their device.

---

## 14. Words and tone

Clear, warm and unhurried. Sound like a helpful person at a market stall. Use short sentences and no exclamation marks.

| Moment | Write |
|---|---|
| Empty bag | "Your bag is empty. Shop the collection" |
| No results | "No pieces match these filters. Clear filters" |
| Sold out | "Sold out. Join the waitlist" |
| Wrong email | "Enter an email address like name@example.com" |
| Payment fails | "Payment did not go through. Check your card details or try another method." |

Avoid "luxury", "authentic", "hypoallergenic", "tarnish-proof", "eco-friendly" and "handmade" unless you can support them.

---

## 15. Accessibility and speed

- [ ] Whole site works with a keyboard
- [ ] Focus outline is always visible
- [ ] Every product image has useful alt text
- [ ] Every form field has a visible label
- [ ] Touch areas are at least 44 x 44 px
- [ ] Text placed over a photo is avoided, or stays easy to read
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
  --blush: #FBF1EA;
  --mist: #F6E8DF;
  --ink: #23211C;
  --stone: #645E52;
  --velvet: #5A0E1F;
  --velvet-light: #7A1A2E;
  --velvet-dark: #430A17;
  --cream: #FBEED3;
  --gold-light: #F3DBA4;
  --brass: #A98647;
  --clay: #9A4A3C;
  --hairline: #EBE4D6;
  --field-border: #857D6D;

  --font-heading: "Cormorant Garamond", Georgia, serif;
  --font-body: "Figtree", Arial, sans-serif;

  --page-width: 1280px;
  --button-radius: 26px;
  --field-radius: 6px;
}

body {
  margin: 0;
  background: var(--white);
  color: var(--ink);
  font: 400 1.0625rem/1.65 var(--font-body);
}

h1, h2, h3 {
  font-family: var(--font-heading);
  font-weight: 400;
  text-wrap: balance;
}

h1 { font-size: clamp(2.875rem, 6.6vw, 5.5rem); line-height: 1; }
h2 { font-size: clamp(2.125rem, 4vw, 3.125rem); line-height: 1.1; }

.photo { display: block; width: 100%; object-fit: cover; background: var(--mist); }
.photo--product { aspect-ratio: 4 / 5; }
.photo--collection { aspect-ratio: 3 / 4; }

.measure { color: var(--stone); }
.measure-line {
  width: 9px;
  border: 1px solid var(--brass);
  border-left: 0;
}

.price, .measure { font-variant-numeric: tabular-nums; }

/* Buttons: see "Buttons" in web/app/globals.css */

:focus-visible { outline: 2px solid var(--ink); outline-offset: 3px; }

input, select, textarea {
  min-height: 48px;
  padding: 0 14px;
  border: 1px solid var(--field-border);
  border-radius: var(--field-radius);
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
| Fonts | Look for Cormorant Garamond and Figtree. If unavailable, choose another light serif for headings and a simple sans serif for text; custom font uploads need a paid plan |
| Buttons | Choose filled primary, outlined secondary and fully rounded corners |
| Large photos | Crop to the shapes in the photography section before uploading |
| Measuring line | Add it to the product photo, so no custom code is needed |
| Material details | Put them at the top of each product description |
| Filters | Check what your plan supports; use categories if filters are unavailable |
| Custom web address | Needs a paid plan |

Start with the free plan while testing. Upgrade when sales justify it, or when you need your own web address. Check current plan features before paying.

---

## 18. Build order

1. Choose the business name and logo.
2. Photograph 8 to 12 products in one consistent style, plus the main and festival photos.
3. Build Home, Shop, Product, Group orders, Care, About and Help.
4. Add the filled-in delivery, returns and privacy information.
5. Place test orders on a phone and laptop.
6. Ask five people to find a gift under [A$ amount], check its size and buy it.
7. Fix anything that makes them stop or ask for help.
8. Launch.

## 19. Final check

- [ ] Is the product the first thing people notice?
- [ ] Can a visitor tell what you sell within five seconds?
- [ ] Is there only one filled button in each view?
- [ ] Are size and materials easy to find for every type of product?
- [ ] Do all product photos share the same light, angle and crop?
- [ ] Does the page still feel calm on a phone?
- [ ] Is every product claim true and supported?
- [ ] Can one more decorative item be removed?
