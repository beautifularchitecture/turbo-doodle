# Product sheet

`products.csv` is the list of everything in the shop. Before each build, `scripts/products.ts` checks it and prepares the photos. If anything is wrong, the build stops, lists every problem with its row number, and the live site stays as it is.

**This repository is public. Never put costs, suppliers or customer details in this sheet.** Keep those in a separate private sheet that uses the same codes.

## Columns

| Column | What to put |
|---|---|
| Code | A short name that never changes, such as `red-jhumkas`. It is also the web address |
| Show | Yes or No. Use No for drafts; they are not checked |
| New arrival | Yes to show it on the home page |
| Example | Yes adds a note that the item is not for sale yet. Use No or leave it empty for real products |
| Name | What shoppers see |
| Collection, Type, Subtype | Where it sits in the shop. Subtype is empty if the type has none |
| Price | A number such as 15 or 15.50, in A$. TBC shows [price] |
| Stock | Ready, Pre-order or Sold out |
| Quantity | Optional, and only for uploads on the admin page: how many we have, such as `5`, or `S 2; M 3` when there are choices. Leave it empty to keep the number already there. It is not in the downloaded copy, so an old copy cannot undo a sale |
| Colour, Style, Occasion, Materials | From the lists in `lib/taxonomy.ts`. Put ; between two or more |
| Feeling | What the piece can help someone feel or achieve, from the list in `../../docs/stylist.md`. Put ; between them. The stylist chat uses it; shoppers do not see it. Choose about 5 to 11, and only what the product page supports |
| Short detail | One useful fact shown under the name |
| Description | One or two sentences |
| Headline, Who it is for, How it feels, What makes it special, Signs of fine work, How it is made, Types to know, How it flatters, The story behind it, When and where, Colours that go with it | The write-up on the product page. Optional, but fill in all eleven or none. See "Writing the story" |
| Photo, Photo description | The file name, and what the photo shows, for people who cannot see it |
| Worn photo, True size photo | Optional, each with a description |
| The tradition it belongs to | Optional last part, for items with a festival or family custom behind them, such as Onakkodi. Leave an empty line to start a new paragraph |
| Box photo | Optional, with a description. Only for items that really come in the box shown. The example boxes are 3D designs, not real boxes, so replace them with photos of your own |
| Choice name, Choices | Such as Size and `S; M; L`. Leave both empty if there is no choice |
| Care | How to look after it |
| Detail: … | One line each in the "Size and materials" table. Add a new column starting with `Detail: ` if you need another |

Leave Materials empty unless the supplier confirmed it in writing.

## Writing the story

The website shows warmer titles than the column names, such as "The feeling" for How it feels. They are in `web/lib/story.ts`.

- Two to four short sentences for each part. Describe the real item, so no two products read the same.
- Feelings and flattering effects are fine as "can" or "helps". Do not promise them.
- "How it is made" explains the craft in general. Say "traditionally" for steps this item may not have had, and never suggest handloom, hand painting or a protected place name unless the supplier has proved it.
- Do not say one of a kind, limited or handmade unless it is true of that item.
- Check history in a reliable source. Many popular jewellery stories are repeated without evidence; leave those out. Do not name other fashion brands.
- Real products need their own write-up. Rewrite the example text to match the new item.

## Photos

Upright, at least 1,200 pixels wide, saved as JPG, PNG or WebP. They are trimmed to 4:5 and made smaller for you. iPhone HEIC photos need converting first. Only use photos of the real item.

## Way 1: files in the project (used now)

1. Edit the sheet in Google Sheets or Excel. Download it as CSV; in Excel, choose "CSV UTF-8".
2. Replace `web/data/products.csv`, and add new photos to `web/data/photos/`.
3. Check it with `npm run products`, or open a pull request.
4. Look at the preview, then merge.

## Way 2: the admin page

Once the website is [built from it](../../docs/accounts-and-orders.md#turning-it-on), use the form at `/admin/`, or upload this sheet there. The website is then built from the database, and changes to this file do nothing.

## Way 3: straight from Google

The build reads a private Google Sheet and Drive folder instead of the files here. Set it up once:

1. In Google Cloud, create a project, turn on the **Google Drive API** and create a **service account**. Create a JSON key for it.
2. Share the Sheet and the photo folder with the service account's email address, as **Viewer**. The products must be on the first tab.
3. In Cloudflare, open `akriti`, then Settings, then Build, and add these build variables. Save the first as a secret.

| Name | Value |
|---|---|
| `GOOGLE_SERVICE_ACCOUNT` | The whole contents of the JSON key file |
| `PRODUCT_SHEET_ID` | The long code in the Sheet's web address, between `/d/` and `/edit` |
| `PRODUCT_PHOTOS_FOLDER_ID` | The long code at the end of the folder's web address |

Never put the key in the project, an email or a chat. To use it on your own computer, put the same three lines in `web/.env.local`, which git ignores, with the key on one line.

After changing the Sheet, run the latest `main` build again in Cloudflare. **It goes live as soon as the checks pass**, so set Show to No until a product is ready. Photos must be directly in the folder, not in folders inside it. The example photos are not read in this mode, so remove the example products first.

To go back to way 1, remove the three variables.
