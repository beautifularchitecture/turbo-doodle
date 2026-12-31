---
name: update-screenshots
description: Retake the website screenshots shown in the Akriti README. Use after a visible design change, or when asked to update the README pictures.
---

# Update the README screenshots

Run these in `web/`. Playwright is only for this task, so it is not saved in `package.json`.

```bash
npm install --no-save playwright && npx playwright install chromium
```

```bash
npm run build
```

```bash
node scripts/screenshots.mjs
```

It takes about a minute and replaces every picture in `docs/images/website/`, admin page included. It runs its own copy of the shop in an empty folder, with made-up customers, orders and costs, then removes it.

- **Never take pictures of the real admin page.** This repository is public, and that page holds real people and costs.
- The festival and the stylist's answer come from the live website. If it cannot be reached, those old pictures stay.
- Look at each picture before committing.
- For a new page or admin tab, add a `picture(...)` line to the script and the picture to `README.md`. If a feature changed, update the words too.
