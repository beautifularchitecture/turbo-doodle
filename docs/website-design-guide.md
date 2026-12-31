# Website Design Guide

For an online store in Sydney selling India-made jewellery, clothing, festival wear and bags. Give this file to a web designer, or use it as a brief for building the site.

**See it live:** [sample website](https://akriti.thebeautifularchitecture.workers.dev/). This guide was checked against it on 31 December 2026. The working values are in `web/app/globals.css`. Parts marked **Not built yet** are plans.

> Text in [brackets] still needs your decision. Example products and prices are placeholders.

---

## 1. The idea

**Red velvet, soft gold and true to size.**

The site opens on red velvet, then settles into a light, unhurried blush page. Large photos do the work. Everything else stays out of the way.

The feeling should be **clean, elegant, peaceful and calm**. That comes from four things: generous empty space, one deep velvet red with soft gold instead of many bright colours, light serif headings, and photos taken in soft daylight.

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

1. Velvet frames the page; products sit on the light part. Leave empty space empty.
2. Photos are larger than text. Use real photos, never drawings or clip art.
3. One main action per screen.
4. Gold buttons and red links mean "you can act on this".
5. If an element does not help someone choose or buy, remove it.

---

## 2. Colours

Deep velvet red and soft gold on a light blush. The homepage opens on moving red velvet. Every other page has a still velvet band behind the menu and heading, with a fine gold line under it. Products always sit on the light part, so they show their true colours. Nothing is pure black.

| Name | Hex | Use | Contrast on white |
|---|---|---|---|
| Pure White | `#FFFFFF` | Input fields, choice buttons, secondary buttons and the filter panel | n/a |
| Blush | `#FBF1EA` | Page background | n/a |
| Deep Blush | `#F6E8DF` | Photo spaces, notes, type buttons, selected background | n/a |
| Velvet | `#5A0E1F` | Text links, secondary button text | 13.8:1 |
| Light Velvet | `#7A1A2E` | Selected items | 10.4:1 |
| Dark Velvet | `#430A17` | Footer, text on gold buttons | 16.4:1 |
| Cream | `#FBEED3` | Small text on Velvet; at least 7.5:1 | Not for white |
| Warm Charcoal | `#23211C` | Headings, body text, prices | 16.1:1 |
| Stone | `#645E52` | Secondary text | 6.4:1 |
| Soft Gold | `#A98647` | Fine lines, button edges and large step numbers | 3.4:1 |
| Light Gold | `#F3DBA4` | Headings on Velvet; at least 5.7:1 | Not for white |
| Gold fill | `#F0DBA3` to `#C39A4B` | Main buttons, with Dark Velvet text; at least 6.2:1 | Not for text |
| Clay | `#9A4A3C` | Error messages only | 6.1:1 |

**Supporting tints**

| Name | Hex | Use |
|---|---|---|
| Hairline | `#EBE4D6` | Decorative dividers |
| Field Border | `#857D6D` | Input borders; 4.1:1 on white |
| Velvet folds | `#86172C` | Base colour of the velvet band at the top of pages |

All text colours pass the WCAG AA level of 4.5:1 on white, Blush and Deep Blush. Soft Gold does not, so the measurements beside the line use Stone.

### Balance

- Shop and product pages: about 70% Blush and white
- About 27% Velvet, Warm Charcoal and Stone
- About 3% gold and Clay

The products bring the strong colour. The page should not compete with them.

### Avoid

- Pure black, bright green, gold gradients anywhere except main buttons and the shop name, and glitter effects
- Mandala patterns behind text
- Gold body text
- More than one strong colour in the same section
- Colour as the only signal; add words such as "Sold out"

---

## 3. Fonts

| Role | Font | Why |
|---|---|---|
| Shop name in the menu bar and footer: "Akriti" only | **Cormorant Garamond** semi-bold (600) | Matches the headings, and everyone can read it |
| Shop name in other languages, homepage panel only | **Amita** for Hindi, **Noto Serif** and **Noto Naskh Arabic**, saved as shapes; Cormorant Garamond for English | Free to use, and one suits each script |
| Headings | **Cormorant Garamond** | Light, graceful and calm at large sizes |
| Everything else | **Jost** | Slim, classic shapes in the spirit of fashion lettering, and still clear in forms |

Backup fonts: Georgia for the shop name and headings and Arial for body text.

### Logo

| Version | Where | Size |
|---|---|---|
| Feather alone, beside the name | Header, browser tab and phone home screen | 46 px high; 38 px on phones up to 430 px wide and 34 px up to 374 px |
| Full round logo | Footer (148 px), labels, packaging and stall signs | 96 px or larger; the border blurs when smaller |

The full-size file is `docs/images/brand/akriti-logo.webp` (1,024 px). Ask for a vector file (SVG or PDF) before printing it large. Do not stretch or recolour it.

### Sizes

| Element | Phone | Desktop | Weight | Line height |
|---|---|---|---|---|
| Homepage headline and shop page titles | 40 px | 72 px | 400 | 1.0 |
| Other page titles, such as About us | 34 px | 52 px | 400 | 1.05 |
| Section heading | 30 px | 42 px | 400 | 1.1 |
| Large statement, once per page | 34 px | 52 px | 400 | 1.04 |
| Collection name on its photo | 21 px | 26 px | 500 | 1.2 |
| Product name on its page | 32 px | 44 px | 400 | 1.06 |
| Story headline on a product page | 30 px | 46 px | 400 | 1.1 |
| Story part title | 24 px | 24 px | 500 | 1.2 |
| Product name in a grid (Jost) | 16 px | 16 px | 500 | 1.4 |
| Body text | 17 px | 17 px | 400 | 1.6 |
| Price on product page | 22 px | 22 px | 500 | 1.6 |
| Button, in capitals with 10% spacing | 14 px | 14 px | 500 | 1.3 |
| Menu, in capitals with 9% spacing from 1000 px wide | 15 px | 14 px | 400 | 1.6 |
| Small text | 15 px | 15 px | 400 | 1.5 |

### Rules

- Sound assured and unhurried. Start from a real detail, such as a colour, a shape or a movement, and let it do the work. Avoid plain labels such as "simple" or "handy", and avoid empty ones such as "luxury" or "exclusive".
- Use sentence case: "Shop the collection", not "Shop The Collection". The style sheet turns buttons and the wide menu into spaced capitals. Write their words normally, and use capitals nowhere else.
- Use Cormorant Garamond at 24 px or larger. Its thin strokes are hard to read when small. The only exceptions are the shop name and the collection names on photos, which are heavier.
- Never use it for prices, buttons, forms or care instructions.
- Keep paragraphs under about 65 characters wide.
- Align prices and measurements using equal-width numbers.
- Never go below 14 px.

---

## 4. Buttons

| Type | Look | Use |
|---|---|---|
| Primary | Gold fill, Dark Velvet text | One main action: "Add to cart" |
| Secondary | White fill, gold outline, Velvet text | Second choice: "Request a group quote" |
| Text link | Velvet, thin underline | Low-priority action: "View all" |
| Disabled | Deep Blush fill, Stone text, clear reason | "Sold out" |

### Exact style

- Height: 48 px on main buttons, 44 px minimum elsewhere
- Side padding: 32 px
- Fully rounded ends (26 px radius)
- Medium weight text, not bold
- A soft gold gradient and a light shadow on main buttons; no arrow
- "Add to cart" fills its column. On phones it stays in a bar at the bottom of the screen, beside the price

### States

| State | What changes |
|---|---|
| Hover | A band of light crosses once in 900 ms, with a soft gold ring. No band for people who ask for less motion |
| Link hover | Text looks bolder and a thin gold line draws in; nothing beside it moves |
| Press | The shadow disappears |
| Keyboard focus | 2 px Warm Charcoal outline with a 3 px gap |
| Done | "Added to cart. View cart" appears under the button |
| Placing an order | The button fades and cannot send twice |

### Button words

| Use | Avoid |
|---|---|
| Shop the collection | Discover more |
| Add to cart | Buy now! Limited time! |
| Request a group quote | Submit |
| Place order | Click here |

---

## 5. Layout and spacing

- Maximum width for content: 1280 px. The velvet and the new arrivals row run the full width of the screen
- Side margin: 20 px on phones, about 5% of the screen on larger sizes
- Grid gaps: 14 px on phones, 28 px on desktop
- Spacing steps: 4, 8, 12, 16, 24, 32, 48, 64, 96, 120 px
- Space between sections: 72 px on phones, 120 px on desktop
- Text is left-aligned; centre only very short messages
- Photos have 22 px rounded corners; those that tilt have a faint shadow
- Separate content with space first, then a soft tint, then a hairline if still needed

### What makes it feel special

1. **Red velvet:** slow-moving folds behind the top of the homepage and the collections. It fades to a light blush (`#FBF1EA`) beside the festival photo. The pointer presses into the cloth.
2. **Hanging earring:** one cut-out earring swings side to side, without turning, on a fine thread in front of a frosted glass panel holding the shop name. The name changes language every 4 seconds with a one-second fade, so more of Sydney feels welcome. Every name has the same gold letters and is centred on the panel. Its reflection copies its movement: soft in the panel, clear in the letters.
3. **Staggered collections:** the second and fourth photos sit up to 52 px lower than the others. Each photo tilts in 3D and its glass label floats above it.
4. **Curved row:** new arrivals turn towards the shopper as they scroll sideways.
5. **Magnifying lens:** on a product page, a round glass lens shows fine detail.
6. **Signature box:** each example product shows a 3D design of a gift box in matching colours.

**Order of names:** English (written Ākṛti), Hindi, Punjabi, Tamil, Malayalam, Gujarati, Telugu, Bengali, Sinhala, Arabic, then English again.

The Hindi name also serves Nepali. For people who ask for less motion, the English name stays still. A fluent reader should check each spelling before launch.

### Frosted glass rules

- Use glass only over a photo or the velvet, where there is something to blur: menu bar (nearly solid, so the links stay readable), Shop and Search panels, name panel, collection labels, festival panel, stock labels. The closing statement on the homepage also uses it.
- Text on glass is Warm Charcoal. Check it is easy to read over the darkest part of the photo.
- Keep long text, prices and forms on Blush or white.

The wireframes below show the order of content. The finished look is on the live site.

If a page feels busy, remove something before making anything smaller.

---

## 6. Site map

```text
Home
Shop
  Jewellery (earrings, necklaces, bangles and bracelets, rings, anklets, sets)
  Clothing (kurtis and kurtas, kurta sets, dupattas and scarves)
  T-shirts (plain, polos)
  Festival wear (sarees, set mundu, lehengas, blouses and fabric)
  Bags (totes, slings, potlis and pouches, handbags, baskets)
Product (one page for each item)
Group orders
Festival (one page for each, only between its dates)
Gift cards
Care guide (one page for everything)
About
Help
  Size guide
  Delivery
  Returns
  Contact
Privacy
Cart
Saved pieces
Account
Stylist chat (on every page)
```

**Menu bar:** Shop, Group orders, Care guide, About, Search, Cart. Shop opens a panel of collections and types; Search opens a panel with suggestions. On phones the four page links sit on a second line, so no menu button is needed, and Search shows as an icon.

**Footer:** full logo, collections, any festival showing now, gift cards, delivery, returns, saved pieces, care guide, contact, privacy and ABN.

**Festival band:** while a festival is showing, the homepage has one photo and one gold button on the velvet, between the top and the collections. No countdowns.

**Reviews:** white cards under the product story, with thin brass stars. Show the average and the number of reviews in words. Without a review, one plain line says so. Never show a made-up review.

**Gift card:** the page shows a red velvet card with the feather, the name and the chosen amount in gold.

**Codes:** the cart keeps "Discount code or gift card" folded away, so people without one do not feel they are missing out. It is open while the codes are only samples.

**Not built yet:** a care page for each product type.

A type shows once it has a product. Before launch, raise this to four products. The [shop structure plan](shop-structure-plan.md) has the full list of types, tags and filters.

---

## 7. Homepage

### Desktop wireframe

```text
+------------------------------------------------------------+
|:( Logo    Shop  Group orders  Care  About  Search  Cart  ):|
|::::::::::::::::::::::::::::::::::::::::::::::::|:::::::::::|
|:: Beautiful things,          +-----------------|--------+::|
|:: quietly made               |  Akriti       [ear-      |::|
|::                            |  on glass     ring]      |::|
|:: [Shop the collection]      +--------------------------+::|
|::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::|
|:: Our collections                                        ::|
|:: [photo]             [photo]             [photo]        ::|
|:: Jewellery  [photo]  T-shirts   [photo]  Bags           ::|
|::            Clothing            Festival wear           ::|
|::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::|
|:: [ Festival photo                                     ] ::|
|.. [ +------------------------+                         ] ..|
|.. [ | Celebrate as one       |                         ] ..|
|.. [ | [Request a group quote]|                         ] ..|
|.. [ +------------------------+                         ] ..|
|                                                            |
|  Newly chosen                                    View all  |
|  [photo]     [photo]     [photo]     [photo]   (scrolls) > |
|  Name, detail and price under each photo                   |
|                                                            |
|  +------------------------------------------------------+  |
|  | Beauty with nothing to hide        [earring] |       |  |
|  | Every piece measured.              [       ] | 68 mm |  |
|  | Every material named.              [       ] | 14 g  |  |
|  | Read the care guide                [       ] | each  |  |
|  +------------------------------------------------------+  |
|::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::|
|:: Logo and name           Shop links          Help links ::|
|:: ABN                                                    ::|
+------------------------------------------------------------+
```

Areas marked `:` are Velvet with gold and Cream text. Areas marked `.` fade from Velvet to Blush. The rest is Blush.

### Order on phones

1. Logo, search and cart, then the four page links
2. Headline and "Shop the collection"
3. Hanging earring in front of the glass name panel
4. Five collections in two columns; the fifth, Bags, is full width
5. Festival photo and group orders
6. New arrivals in a row that scrolls sideways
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
- Tabs for the collections, then small buttons for the types, each with its number of pieces
- Keep Filters and Sort visible while scrolling on phones
- Show the number of results, each chosen filter as a button that removes it, and "Clear all"
- Use "Show more" after 24 products, not endless scrolling
- End with a link to group orders
- **Not built yet:** a second photo, worn or carried, when pointing at a product

**Detail to show under the name**

| Product | Detail |
|---|---|
| Jewellery | Finish and length |
| Clothing | Fabric and sizes |
| Festival wear | Fabric and length |
| Bags | Material and size |

**Filters**

Price, type, colour, style, occasion, material, size and availability, on every shop page. Filters for one collection only, such as weight or closure, are **not built yet**; see the [shop structure plan](shop-structure-plan.md).

Only show filters that have enough products to be useful.

---

## 9. Product page

```text
+------------------------------------------------------------+
|:: Shop / Jewellery / Earrings / Drops / Product name     ::|
+-------------------------------+----------------------------+
|                               | Product name               |
|  [ Large photo with lens ]    | $00.00                     |
|                               | Short plain description    |
|                               | (note, if only an example) |
|                               | Colour or size             |
|                               | Ready to ship, or date     |
|  [True size] |  [Worn] [Box]  | (       Add to cart      ) |
|                               |                            |
|                               | Size and materials         |
|                               | (open, see table below)    |
|                               | + Care                     |
|                               | + Delivery                 |
|                               | + Returns                  |
+-------------------------------+----------------------------+
|             Every piece has a story behind it              |
|                      Story headline                        |
|  Part one                     Part two                     |
|  (ten or eleven parts)                                     |
+------------------------------------------------------------+
|  Beautiful together: [photo] [photo] [photo] [photo]       |
+------------------------------------------------------------+
```

**Always show, without a click**

| Product | Details |
|---|---|
| Jewellery | Weight, length, base metal, post material, nickel status |
| Clothing | Fibre content, lining, garment measurements for each size |
| Festival wear | Fabric, border type, length and width, blouse piece included or not |
| Bags | Material, size, handle drop, closure |

The full lists are in the product guides: [jewellery](domain/jewellery-guide.md), [women's clothing](domain/womens-clothing-guide.md), [festival wear](domain/festival-wear-guide.md), [T-shirts](domain/tshirts-guide.md) and [bags](domain/bags-guide.md). Those guides also hold private information, so do not send them to a designer without removing Part B.

- Show price, options, stock status and "Add to cart" without a long scroll.
- Put a size chart link beside the size choice for clothing. **Not built yet.**
- Show the true size photo only when there is one. The worn photo says "Photo to come" until it is added.
- Keep the add button at the bottom of the screen on phones.
- For a pre-order, show the expected dispatch date **above** the button.
- The last small photo is the gift box, labelled "Signature box". Show it only for items that come in that box.
- Below the photos and details, show the write-up: "Every piece has a story behind it", a centred headline, then ten short titled parts in two columns, or one on phones. Some items have an eleventh, the tradition, which fills the last row.
- Show no more than four related products, closest type first and never sold out.
- Use only genuine customer reviews. If there are none, show no review section.
- Only show a "tested" detail if you hold a matching report.

---

## 10. Cart and checkout

The cart shows each item's photo, option, price and quantity, then the total before delivery. Checkout follows on the same page:

1. A signed-in customer sees their saved details filled in. A guest sees one quiet line, "Have an account? Sign in", and is never made to use it.
2. Name, email, delivery address, then an optional phone number and note. Nothing else.
3. One gold button. It says "Continue to payment", or "Place order" while online payment is off, with one line above it that says what happens next.
4. The invoice, with the order number and what happens next.

Until orders open, the button is switched off with the words "Orders are not open yet."

With online payment on, delivery and the full total show in the cart before the button. Payment happens on Stripe's page, then the customer comes back to a short thank-you page.

### Accounts

- **Menu:** a fine outline of a person between Search and the cart, 1.5 px like Search. On wide screens it says "Sign in" beside it. Once signed in, it becomes the first letter of the person's name in a velvet circle, with their first name beside it. Phones show the icon or the letter only.
- **Sign-in:** one white card on the blush background. "Continue with Google" comes first, then an email box and a gold "Email me a sign-in link" button. "New here? Create an account" swaps in a name box. Until emails can be sent, only the Google button shows.
- **Account page:** a greeting with the customer's name, then orders as a simple list, delivery details, and sign out. "Delete my account" is a plain link at the end and asks once more before it acts.
- **Invoice:** a white sheet with the feather logo and gold name, thin lines and no coloured boxes. It prints on one page without the menu, footer or stylist.
- **Google button:** keep Google's own "G" in its own colours on white, as [Google's rules](https://developers.google.com/identity/branding-guidelines) ask.

Do not use fake countdowns, false low-stock messages, pre-ticked extras or hidden fees. If ready stock and pre-order items are mixed, say whether they will ship together.

---

### AI stylist

- **Button:** only the stylist's round portrait with a thin gold ring and a small gold chat mark, in the bottom right corner of every page. It stays in one place. On mouse-over she appears in full, standing on the bottom edge of the screen, with "Talk to Akriti" across the front. With the keyboard, the round portrait grows and the words appear beside it. A click or tap opens the chat. Screen readers always hear the name. On phones it sits above the "Add to cart" bar.
- **Portrait:** `web/images/stylist-portrait.webp` and, in full, `stylist-full.webp`: a persona made with Google Gemini for this shop, wearing gold-tone jhumkas on a velvet red background. She is not a real person, and the privacy page says so. Do not use a real person's photo here: it would suggest that they are replying.
- **Panel:** 400 px wide on a computer, so the shop stays in view; the full screen on a phone. A velvet top with the gold title, then the chat on Blush.
- **Messages:** the visitor's on Deep Blush, to the right. The stylist's on white, to the left. Suggested pieces follow as small cards with a photo, name, detail and price.
- **To start:** four example questions to tap, such as "I want to look taller".
- **Always visible:** one quiet line under the message box, "Akriti is an AI and can make mistakes. We do not store your chat", with the privacy link and a way to clear the chat.
- **Waiting:** "Looking through the collection…" in words. No sound, no pop-up and no opening by itself.
- Works with a keyboard. Escape closes it.

---

## 11. Group order page

This page could be your strongest difference from other stores. It covers matching jewellery, festival wear, T-shirts and custom bags.

**Headline:** Celebrate as one

**Steps**
1. Tell us the event, quantity and date.
2. Approve a sample and quote.
3. Pay the deposit, then we order.

**Built now:** the steps above, then contact details and a list of what to send us.

**The form is built, and opens with the admin page.**

**Form fields:** name, email or phone, group type, product, quantity, date needed, budget and optional photo.

**Button:** Request a group quote
**Success message:** "Request received. We'll reply within [X] business days."

---

## 12. Photography

Photos decide whether this site looks professional. Spend time here before anything else.

**The look:** soft daylight, white or very pale surroundings, one clear subject and plenty of empty space.

| Photo | Shape | Requirement |
|---|---|---|
| Hanging piece on the homepage | Tall cut-out with a clear background | One striking piece, shown whole. The close-up with the measuring line uses it too |
| Festival photo | Landscape; cropped to fit the screen | Festival fabric close up, or people wearing matching pieces |
| Collection photo | Upright 3:4 | One typical item for each collection |
| Product photo | Upright 4:5 | One item on white or a very pale surface with a soft natural shadow |
| True size | Upright, about 3:5 | Item fills the full height, with the measuring line beside it |
| Worn or carried | Upright, about 3:5 | On an adult, close enough to judge scale |
| Signature box | Upright, about 3:5 | The real box the item comes in |

- Take photos at least 2000 px on the longest side.
- Keep the camera angle, light, distance and crop the same for every product.
- Use soft window light and a sheet of white card to brighten the shadows.
- Steam clothing and festival wear first.
- Show accurate colours. Do not hide marks through editing.
- Use models with a range of ages and skin tones, with written consent.
- Do not copy photos from suppliers unless you have permission.
- The example photos in this project's `images/` folders are not our stock. The website uses some of them to show the layout. Replace them all before launch.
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

**Icons:** simple 1.5 px outlines, 24 px size, Warm Charcoal. The site uses three: Search, a person for the account, and a small shopping bag filled with gold for the cart, with the number of items in a velvet circle. The cart has no word beside it; screen readers and mouse-over say "Cart". Call it "cart", not "bag", because the shop sells bags. Close and the menu links are words. Avoid emoji and decorative icons.

**Movement**
- The Shop and Search panels drop down in 220 ms.
- The filter panel slides in from the side in 260 ms, or up from the bottom on phones.
- The hover shadow on buttons fades in over 350 ms.
- Tilt, swing and lens follow the shopper's pointer or finger. The velvet and earring also drift gently.
- Nothing flashes, bounces or gets in the way of buying.
- Turn movement off for people who choose reduced motion on their device.

---

## 14. Words and tone

Clear, warm and unhurried. Sound like a helpful person at a market stall. Use short sentences and no exclamation marks.

| Moment | Write |
|---|---|
| Empty cart | "Your cart is empty. Shop the collection" |
| No results in the shop | "No pieces match. Try fewer filters or a simpler word, such as “earrings” or “saree”." |
| Nothing found in search | "Nothing found yet. Try a simpler word, such as “earrings”." |
| Sold out | "This piece is sold out." |
| Wrong email or phone | "Enter an email like name@example.com, or a phone number with its area code." |
| Order not sent | "We could not confirm that your order was sent. Your cart and details are still here. Please try again." |
| Stylist, first message | "Tell me how you would like to look or feel, or who it is for, and I will find a piece." |
| Stylist cannot be reached | "I could not reply just now. Please try again, or browse the shop." |
| Payment fails | Stripe's own page says so. The order stays unpaid, and can be paid again from the cart |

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

The main values, copied from `web/app/globals.css`. If they differ, that file is right.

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
  --problem: #9A4A3C;
  --hairline: #EBE4D6;
  --field-border: #857D6D;

  --gold: linear-gradient(135deg, #F0DBA3, #D8B66A 55%, #C39A4B);

  --font-heading: "Cormorant Garamond", Georgia, serif;
  --font-body: "Jost Variable", Arial, sans-serif;

  --radius: 22px;
  --gutter: max(5vw, 20px);
  --gap: clamp(14px, 2.2vw, 28px);
  --section: clamp(88px, 11vw, 150px);
}

body {
  margin: 0;
  background: var(--blush);
  color: var(--ink);
  font: 400 1.0625rem/1.65 var(--font-body);
}

h1, h2, h3 {
  font-family: var(--font-heading);
  font-weight: 400;
  text-wrap: balance;
}

h1 { font-size: clamp(2.875rem, 6.6vw, 5.25rem); line-height: 1; }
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

.field input, .field textarea {
  min-height: 50px;
  padding: 12px 18px;
  border: 1px solid var(--field-border);
  border-radius: 14px;
  background: var(--white);
  color: var(--ink);
  font: inherit;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation: none !important;
    transition: none !important;
  }
}
```

---

## 17. How it is built

The site is our own code in `web/`, saved as plain web pages and hosted free on Cloudflare. See the [specification](spec.md) for why and the [website README](../web/README.md) for how to run it.

---

## 18. Build order

**Done:** Home, Shop, Product, Cart, Group orders, Care guide, About, Help, Privacy and the stylist chat, all with example content.

**Before launch:** follow "Now: ready to launch" in the [build plan](plan.md). Also ask five people to find a gift under [A$ amount], check its size and add it to the cart. Fix anything that makes them stop or ask for help.

## 19. Final check

- [ ] Is the product the first thing people notice?
- [ ] Can a visitor tell what you sell within five seconds?
- [ ] Is there only one filled button in each view?
- [ ] Are size and materials easy to find for every type of product?
- [ ] Do all product photos share the same light, angle and crop?
- [ ] Does the page still feel calm on a phone?
- [ ] Is every product claim true and supported?
- [ ] Can one more decorative item be removed?
