---
name: add-product
description: Add, change, hide or remove a product in the Akriti shop. Use when asked to add an item, change a price or stock, swap a photo or mark something sold out.
---

# Add or change a product

If `docs/status.md` says the shop is built from the admin page, products are in the database and editing the file does nothing. Follow the `use-admin` skill instead.

1. Read `web/data/README.md`. It explains every column, the writing style and the photo rules.
2. Ask the owner for anything missing: price, size in cm or mm, materials confirmed by the supplier, stock, care and photos. Do not invent it.
3. Edit `web/data/products.csv`. Keep its columns, quoting and line endings, and change only the rows you need.
4. Put new photos in `web/data/photos/`: upright, at least 1,200 pixels wide, JPG, PNG or WebP.
5. Choose about 5 to 11 feeling tags from `web/lib/feelings.ts`, only ones the product page supports. The stylist uses them.
6. To hide an item set Show to No. For a sold-out item set Stock to Sold out. Do not change its Code.
7. In `web/`, run `npm run products`. It lists every problem with its row number. Fix them all.
8. Follow the `check-website` skill, and look at the product page and its shop page.
