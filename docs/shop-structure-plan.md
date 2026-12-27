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
| | T-shirts and polos | T-shirts, polos |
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
| Size | [sizes stocked] | Clothing |
| Availability | Ready to ship, pre-order, sold out | All |

- Use only tags on this list. Add a new one here first, so "gold tone" and "golden" never both appear.
- A material tag must match the supplier's written details. If unsure, leave it off.
- "Gold tone" and "silver tone" describe colour. Never shorten them to "gold" or "silver".
- Jute is a material, so a jute tote sits in Totes with a jute tag.
- Price can become a filter once prices are set.
- Fit details such as size in cm, weight, post material and closure stay on the product page. Make one a filter only if shoppers ask for it.

## 4. Web addresses

| Page | Address |
|---|---|
| Collection | `/shop/jewellery/` |
| Type | `/shop/jewellery/earrings/` |
| Subtype | `/shop/jewellery/earrings/jhumkas/` |
| Festival edit, in season | `/shop/onam/` |
| Product | `/product/gold-tone-jhumkas/` |
| Filtered view | `/shop/jewellery/earrings/?style=oxidised` |

A product's address leaves out its type, so links still work if it moves. Filtered views can be shared but are not separate pages for Google.

## 5. How shoppers find things

- **Menu:** Shop opens a panel listing the four collections and the types that have pages.
- **Festival edits:** a seasonal page collects everything tagged for one festival, from any collection.
- **Collection page:** links to its types, then all its products.
- **Type page:** a short introduction, links to its subtypes, filters, then products.
- **Product page:** a trail such as Shop / Jewellery / Earrings, and "You may also like" from the same type.
- **Filters:** a panel on phones and a row on computers. Show the number of results and a clear button.
- **Search:** checks name, type, subtype and tags. It also understands other spellings, such as "jhumka", "jhumki" and "sari".

## 6. Rules as the range grows

| When | Do this |
|---|---|
| A type or subtype has 1 to 3 products | Show it as a filter on the page above it |
| It reaches 4 products | It gets its own page and menu link |
| It drops below 4 | Keep the page, so links and Google results still work |
| A filter would give only one choice | Hide it |
| A page has more than 24 products | Add "Show more" |
| The range passes about 300 products, or someone without code needs to add them | Move products to an admin system or the Python backend |

The limits of 4, 24 and 300 are starting points to adjust, not fixed rules.

## 7. The 15 example products

| Product | Type | Subtype |
|---|---|---|
| Pearl-drop earrings | Earrings | Drops |
| Silver-tone drops | Earrings | Drops |
| Gold-tone jhumkas | Earrings | Jhumkas |
| Round pendants | Necklaces | Pendants |
| Printed kurti | Kurtis and kurtas | Kurtis |
| Embroidered kurta set | Kurta sets | |
| White T-shirt | T-shirts and polos | T-shirts |
| Polo shirt | T-shirts and polos | Polos |
| Painted kasavu saree | Sarees | |
| Patterned border saree | Sarees | |
| Printed set mundu | Set mundu | |
| Open-weave tote | Totes | |
| Beaded potli | Potlis | |
| Woven basket bag | Handbags and baskets | |
| Patterned handbag | Handbags and baskets | |

## 8. Build order

1. Add type, subtype and tags to each product, with a check that rejects unknown ones.
2. Type and subtype pages, the product page trail and related pieces.
3. Shop menu panel.
4. Tag filters that can be shared as a link.
5. Search.
6. Festival edits and "Show more", when the range needs them.

Steps 1 to 5 can be built with the example products. No type has four examples yet, so type pages would need a lower limit while testing.

## 9. To decide

- Are the type names in section 2 the ones to use?
- Should T-shirts sit in Clothing, or have their own collection because they are mostly group orders?
- Which types will be in the first order?
- Who will add products: the owner, the partner or both?
