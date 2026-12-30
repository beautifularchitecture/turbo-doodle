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

Start the preview and leave it running:

```bash
npm run preview
```

In a second terminal, in `web/`:

```bash
node scripts/screenshots.mjs
```

It replaces the six pictures in `docs/images/website/`. Look at each one before committing. If a page or feature changed, update the words in `README.md` too.
