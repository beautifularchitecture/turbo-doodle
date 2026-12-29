# Shop structure plan

How products are organised on the website, from the 35 examples to several hundred. **Status: built with example products**, except the items marked "later" in section 9. The working list is `web/lib/taxonomy.ts`; keep section 2 in step with it.

## 1. The idea

- **Pages** are for browsing and for Google: collection, then type and subtype once each has enough products.
- **Tags** are for details that cut across types, such as colour, style and occasion. They become filters.
- **Search** is for people who know what they want.

Each product has one collection, one type, at most one subtype, and as many tags as it needs.

## 2. Collections, types and subtypes

| Collection | Type | Subtypes |
|---|---|---|
| Jewellery | Earrings | Jhumkas, Chandbalis, Hoops, Studs, Drops, Ear chains and cuffs |
|  | Necklaces | Pendants, Chains, Chokers, Long necklaces |
|  | Bangles and bracelets | Bangles, Kada, Bracelets, Hand chains |
|  | Rings |  |
|  | Anklets and toe rings | Anklets, Toe rings |
|  | Hair and head | Maang tikkas, Hair pieces, Nose pins and rings |
|  | Waist belts and armlets | Waist belts, Armlets |
|  | Jewellery sets |  |
|  | Brooches and saree pins |  |
| Clothing | Kurtis and kurtas | Kurtis, Kurtas |
|  | Kurta sets |  |
|  | Dresses | A-line dresses, Midi dresses, Maxi dresses, Anarkalis |
|  | Tops and shirts |  |
|  | Pants and skirts |  |
|  | Dupattas and scarves | Dupattas, Scarves and stoles, Shawls |
|  | Men’s kurtas |  |
| T-shirts | Plain T-shirts |  |
|  | Printed T-shirts |  |
|  | Polos |  |
|  | Hoodies and sweatshirts |  |
| Festival wear | Sarees | Kasavu sarees, Woven sarees, Printed sarees, Embroidered sarees |
|  | Set mundu |  |
|  | Mundu |  |
|  | Lehengas |  |
|  | Blouses and fabric | Blouse fabric, Ready-made blouses |
| Bags | Totes |  |
|  | Slings |  |
|  | Potlis and pouches |  |
|  | Clutches |  |
|  | Handbags |  |
|  | Baskets |  |
|  | Purses and small cases |  |
|  | Backpacks |  |

This lists what the site could hold, not what we will stock. Types with no products stay hidden. Children's items are left out because the business sells adult jewellery and children's goods have extra safety rules.

## 3. Tags

| Tag group | Starting list | Used for |
|---|---|---|
| Colour | White, cream, grey, black, red, pink, orange, yellow, green, blue, purple, brown, gold tone, silver tone, multicolour | All |
| Material | Brass, alloy, cotton, linen, silk, jute, cane | All |
| Style | Oxidised, kundan-style, temple-style, meenakari-style, beaded, block print, chikankari-style, embroidered, mirror work, printed, striped, woven, plain | All |
| Occasion | Everyday, celebrations, wedding, Vishu, Onam, Navratri, Diwali | All |
| Feeling | The 52 in [stylist.md](stylist.md#6-feeling-tags), such as elongating, calm, regal and giftable | All. Used by the stylist chat, not shown as a filter |
| Size | [sizes stocked] | Clothing and T-shirts |
| Availability | Ready to ship, pre-order, sold out | All |

- Use only tags on this list. Add a new one here first, so "gold tone" and "golden" never both appear.
- A material tag must match the supplier's written details. If unsure, leave it off.
- "Gold tone" and "silver tone" describe colour. Never shorten them to "gold" or "silver".
- Jute is a material, so a jute tote sits in Totes with a jute tag.

## 4. Search and filters

**Search box:** in the menu on every page. It suggests matching types and products while someone types, allows small spelling mistakes, and works together with the filters.

**On every page**

| Filter | Choices |
|---|---|
| Type and subtype | From section 2 |
| Price | From and to, in A$. Later: quick choices such as "Under A$[amount]" for gifts |
| Colour | Colour swatches with names |
| Style or design | From section 3 |
| Occasion | From section 3 |
| Material | From section 3 |
| Size | Sizes of items that are not sold out |
| Availability | Ready to ship, pre-order, sold out. Sold-out items also show with a label |

**Extra filters for each collection** (later, except size and material, which are built)

| Collection | First | Later, if useful |
|---|---|---|
| Earrings | Weight (light, medium, heavy), post or hook | Post material, length in cm |
| Other jewellery | Bangle size, ring size or adjustable | Necklace length, single piece or set |
| Clothing | Size in stock, fabric, sleeve length | Length, pockets, lined, what is included (pants, dupatta) |
| T-shirts | Size in stock, fit, fabric | Print method, suits group orders |
| Festival wear | Border style, blouse piece included | Length in metres, fabric, for women or men |
| Bags | Size (small, medium, large), closure, material | Strap type, inside pocket, fits a laptop or A4 |

**Sort by:** featured (best match when searching), name, price low to high, price high to low. Later: newest.

**Easy to miss, and worth having**

- **Size means in stock:** choosing M should show only items with an M available now. For now it leaves out only items that are fully sold out, because the sheet has one stock setting for each item.
- **Arrives before a festival:** show what can arrive in time for Onam or Diwali. Needs reliable delivery times first.
- **New in:** items added in the last 30 days.
- **Numbers beside each choice:** "Red (6)", and no choice that leads to zero results.
- **Chosen filters shown as small buttons:** each can be removed with one tap.
- **No results:** suggest the closest items and offer to clear the filters.
- **Saved searches with no results:** a private list of what people wanted but could not find. It helps decide what to buy next. Do not record who searched.

**Rules**

- Show at most six filters at first, with the rest under "More filters". Later: the panel now shows every filter that has a choice to make.
- Price, size, weight and post material filters need real figures for every product. Hide a filter until they are filled in.
- Post material needs the supplier's written details. Do not label any filter "hypoallergenic" or "for sensitive skin".

## 5. Web addresses

| Page | Address |
|---|---|
| Collection | `/shop/jewellery/` |
| Type | `/shop/jewellery/earrings/` |
| Subtype | `/shop/jewellery/earrings/jhumkas/` |
| Festival edit, in season | `/shop/onam/` |
| Product | `/product/gold-tone-jhumkas/` |
| Filtered view | `/shop/jewellery/earrings/?style=Oxidised` |

A product's address leaves out its type, so links still work if it moves. Filtered views can be shared but are not separate pages for Google.

## 6. How shoppers find things

- **Menu:** Shop opens a panel listing the five collections and the types that have pages.
- **Festival edits:** a seasonal page collects everything tagged for one festival, from any collection.
- **Group orders:** every shop page ends with a link, for families, clubs, teams and events.
- **Collection page:** links to its types, then all its products.
- **Type page:** a short introduction, links to its subtypes, filters, then products.
- **Product page:** a trail such as Shop / Jewellery / Earrings, and "Beautiful together": four items, closest type first.
- **Filters:** a panel that slides up on phones and in from the side on computers. See section 4.
- **Search:** checks name, type, subtype and tags. It also understands other spellings, such as "jhumka", "jhumki" and "sari".

## 7. Rules as the range grows

| When | Do this |
|---|---|
| A type or subtype has 1 to 3 products | Show it as a filter on the page above it |
| It reaches 4 products | It gets its own page and menu link |
| It sells out | Keep the product listed as sold out, so the page and its links still work |
| A filter would give only one choice | Hide it |
| A page has more than 24 products | Add "Show more" |
| The range passes about 300 products, or someone without code needs to add them | Move products to an admin system or the Python backend |

The site currently shows a page from the first product, so the examples can be seen. Set `PAGE_MINIMUM` in `web/lib/products.ts` to 4 before launch.

The limits of 4, 24 and 300 are starting points to adjust, not fixed rules.

## 8. Example products

The site has 35 example products, listed with their types and tags in `web/data/products.csv`. Replace them with real stock.

## 9. Build order

**Built:** all types and tags, a page for each type and subtype, the Shop menu, filters, sorting, "Show more" and search with suggestions. Price and size filters appear by themselves once products have real prices and sizes.

**Later:** quick price choices, sorting by newest, "More filters", festival edits, extra filters for each collection, "New in", "Arrives before a festival", and the private list of searches with no results. The last one needs a backend.

## 10. To decide

- Are the type names in section 2 the ones to use?
- Which types will be in the first order?
- What price points suit the quick choices, such as gifts?
- Who will add products: the owner, the partner or both?
