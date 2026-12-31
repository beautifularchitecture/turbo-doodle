# Akriti

**Live sample website: [akriti.thebeautifularchitecture.workers.dev](https://akriti.thebeautifularchitecture.workers.dev/)**

This is a start-up business idea for a group of elders in Sydney: a small shop for jewellery, clothing, festival wear, T-shirts and bags, chosen piece by piece. Akriti means "form".

[![The homepage: gold lettering and a swinging earring on red velvet](docs/images/website/home.webp)](https://akriti.thebeautifularchitecture.workers.dev/)

> **This is a sample.** The business is not registered yet and orders are not open. The products, prices and photos are examples, not real stock.

## Have a look

| | |
|---|---|
| [![Five collections on red velvet](docs/images/website/collections.webp)](https://akriti.thebeautifularchitecture.workers.dev/)<br>**[Collections](https://akriti.thebeautifularchitecture.workers.dev/)** on the homepage | [![The shop page with filters and products](docs/images/website/shop.webp)](https://akriti.thebeautifularchitecture.workers.dev/shop/)<br>**[Shop](https://akriti.thebeautifularchitecture.workers.dev/shop/)**, with filters and search |
| [![A product page for pearl-drop earrings](docs/images/website/product.webp)](https://akriti.thebeautifularchitecture.workers.dev/product/pearl-drop-earrings/)<br>**[A product](https://akriti.thebeautifularchitecture.workers.dev/product/pearl-drop-earrings/)** and the story behind it | [![The About us page](docs/images/website/about.webp)](https://akriti.thebeautifularchitecture.workers.dev/about/)<br>**[About us](https://akriti.thebeautifularchitecture.workers.dev/about/)** and how pieces are checked |

On a phone:

<img src="docs/images/website/phone.webp" alt="The homepage on a phone" width="260">

## What works now

- 35 example products, each with its own story, sizes and materials
- Search, filters, saved pieces and a shopping cart
- The shop name on the homepage in 10 languages, starting with Ākṛti in English, then Hindi and Punjabi
- Akriti, an AI stylist: tell her how you want to look or feel, and she suggests pieces you can add to your cart. She is not a real person, and we do not store the chat
- Accounts with Google sign-in, contact and group order forms, and a private admin page with stock, sales, costs and profit
- Sign-in by emailed link, guest checkout, invoices, stock numbers, and card payment are built. They stay closed until the business is ready
- Festival pages, customer reviews, discount codes and gift cards are built too, and appear when there is something to show
- A care guide and a page for group orders

## What is in this repository

| Folder | What is in it |
|---|---|
| [web/](web/README.md) | The website (Next.js), and how to run it on your computer |
| [docs/](docs/README.md) | The plan, design and business notes |
| [docs/status.md](docs/status.md) | What is live, what is closed and what is next |
| [docs/accounts-and-orders.md](docs/accounts-and-orders.md) | Accounts, orders, payment and the admin page |
| [docs/stylist.md](docs/stylist.md) | The AI stylist: phases, technology and feeling tags |
| [docs/website-design-guide.md](docs/website-design-guide.md) | Colours, lettering and layout |
| [docs/images/](docs/images/README.md) | Example photos and where they came from |
| [AGENTS.md](AGENTS.md), [.github/](docs/maintain.md#using-copilot-or-claude) | Rules and ready-made tasks for GitHub Copilot and Claude |

The website updates by itself on Cloudflare when a change is merged into `main`.
