# Shop structure plan

How products are organised on the website, from the first 15 to several hundred. **Status: plan only, not built.**

## 1. The idea

- **Pages** are for browsing and for Google: collection, then type and subtype once each has enough products.
- **Tags** are for details that cut across types, such as colour, style and occasion. They become filters.
- **Search** is for people who know what they want.

Each product has one collection, one type, at most one subtype, and as many tags as it needs.

## 2. Collections, types and subtypes

| Collection | Type | Subtypes |
|---|---|---|
| Jewellery | Earrings | Jhumkas, chandbalis, hoops, studs, drops |
| | Necklaces | Pendants, chokers, chains, long haram |
| | Bangles and bracelets | Bangles, kada, bracelets |
| | Rings | |
| | Anklets and toe rings | Anklets, toe rings |
| | Hair and head | Maang tikkas, hair pieces |
| | Jewellery sets | |
| Clothing | Kurtis and kurtas | Kurtis, kurtas |
| | Kurta sets | |
| | Dresses | |
| T-shirts | Plain T-shirts | |
| | Printed T-shirts | |
| | Polos | |
| Festival wear | Sarees | |
| | Set mundu | |
| | Mundu | |
| | Blouse fabric | |
| Bags | Totes | |
| | Slings | |
| | Potlis | |
| | Handbags and baskets | |

This lists what the site could hold, not what we will stock. Types with no products stay hidden.

## 3. Tags

| Tag group | Starting list | Used for |
|---|---|---|
| Colour | White, cream, black, red, pink, orange, yellow, green, blue, purple, brown, gold tone, silver tone, multicolour | All |
| Material | Brass, alloy, cotton, linen, silk, jute, cane | All |
| Style | Oxidised, kundan-style, temple, Kerala, meenakari, AD/CZ, contemporary, block print, chikankari-style, embroidered, mirror work, plain | All |
| Occasion | Everyday, wedding, Vishu, Onam, Navratri, Diwali | All |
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
| Price | Lowest to highest, plus quick choices such as "Under A$[amount]" for gifts |
| Colour | Colour swatches with names |
| Style or design | From section 3 |
| Occasion | From section 3 |
| Availability | Ready to ship, pre-order. Sold-out items hidden unless chosen |

**Extra filters for each collection**

| Collection | First | Later, if useful |
|---|---|---|
| Earrings | Weight (light, medium, heavy), post or hook | Post material, length in cm |
| Other jewellery | Bangle size, ring size or adjustable | Necklace length, single piece or set |
| Clothing | Size in stock, fabric, sleeve length | Length, pockets, lined, what is included (pants, dupatta) |
| T-shirts | Size in stock, fit, fabric | Print method, suits group orders |
| Festival wear | Border style, blouse piece included | Length in metres, fabric, for women or men |
| Bags | Size (small, medium, large), closure, material | Strap type, inside pocket, fits a laptop or A4 |

**Sort by:** featured, newest, price low to high, price high to low, name.

**Easy to miss, and worth having**

- **Size means in stock:** choosing M shows only items with an M available now.
- **Arrives before a festival:** show what can arrive in time for Onam or Diwali. Needs reliable delivery times first.
- **New in:** items added in the last 30 days.
- **Numbers beside each choice:** "Red (6)", and no choice that leads to zero results.
- **Chosen filters shown as small buttons:** each can be removed with one tap.
- **No results:** suggest the closest items and offer to clear the filters.
- **Saved searches with no results:** a private list of what people wanted but could not find. It helps decide what to buy next. Do not record who searched.

**Rules**

- Show at most six filters at first, with the rest under "More filters".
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
| Filtered view | `/shop/jewellery/earrings/?style=oxidised` |

A product's address leaves out its type, so links still work if it moves. Filtered views can be shared but are not separate pages for Google.

## 6. How shoppers find things

- **Menu:** Shop opens a panel listing the five collections and the types that have pages.
- **Festival edits:** a seasonal page collects everything tagged for one festival, from any collection.
- **T-shirts:** the collection page also links to Group orders, for clubs, teams and events.
- **Collection page:** links to its types, then all its products.
- **Type page:** a short introduction, links to its subtypes, filters, then products.
- **Product page:** a trail such as Shop / Jewellery / Earrings, and "You may also like" from the same type.
- **Filters:** a panel that slides up on phones, and a row on computers. See section 4.
- **Search:** checks name, type, subtype and tags. It also understands other spellings, such as "jhumka", "jhumki" and "sari".

## 7. Rules as the range grows

| When | Do this |
|---|---|
| A type or subtype has 1 to 3 products | Show it as a filter on the page above it |
| It reaches 4 products | It gets its own page and menu link |
| It drops below 4 | Keep the page, so links and Google results still work |
| A filter would give only one choice | Hide it |
| A page has more than 24 products | Add "Show more" |
| The range passes about 300 products, or someone without code needs to add them | Move products to an admin system or the Python backend |

The limits of 4, 24 and 300 are starting points to adjust, not fixed rules.

## 8. The 15 example products

| Product | Type | Subtype |
|---|---|---|
| Pearl-drop earrings | Earrings | Drops |
| Silver-tone drops | Earrings | Drops |
| Gold-tone jhumkas | Earrings | Jhumkas |
| Round pendants | Necklaces | Pendants |
| Printed kurti | Kurtis and kurtas | Kurtis |
| Embroidered kurta set | Kurta sets | |
| White T-shirt | Plain T-shirts | |
| Polo shirt | Polos | |
| Painted kasavu saree | Sarees | |
| Patterned border saree | Sarees | |
| Printed set mundu | Set mundu | |
| Open-weave tote | Totes | |
| Beaded potli | Potlis | |
| Woven basket bag | Handbags and baskets | |
| Patterned handbag | Handbags and baskets | |

## 9. Build order

1. Add the T-shirts collection to the shop, homepage, menu and footer. Add type, subtype and tags to each product, with a check that rejects unknown ones.
2. Type and subtype pages, the product page trail and related pieces.
3. Shop menu panel.
4. Filters and sorting that can be shared as a link. Start with type, colour, style, occasion and availability. Add price and size once they are known.
5. Search box with suggestions.
6. Festival edits and "Show more", when the range needs them.

Steps 1 to 5 can be built with the example products. No type has four examples yet, so type pages would need a lower limit while testing.

## 10. To decide

- Are the type names in section 2 the ones to use?
- Which types will be in the first order?
- What price points suit the quick choices, such as gifts?
- Who will add products: the owner, the partner or both?
