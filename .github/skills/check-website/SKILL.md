---
name: check-website
description: Check that a change to the Akriti website is ready to go live. Use before opening or merging a pull request, or when asked to test, review or deploy the site.
---

# Check the website

1. In `web/`, run `npm ci`, `npm test`, `npm run lint`, `npm run build`, then `npm run typecheck`. Run typecheck after the build, not at the same time. Fix every failure; never skip or delete a test to make it pass.
2. For a visible change, run `npm run preview` and open the changed pages at 320, 390 and 1280 px wide. The chat opens in this preview but cannot reply. For accounts, orders or the admin page use `npm run shop`.
3. Go through `docs/review.md`. Skip lines that do not apply.
4. Update any document the change makes wrong. If the look changed, follow the `update-screenshots` skill.
5. Update `docs/status.md`.
6. Open a pull request that says what changed and what you checked. Say plainly what you could not check.
7. Stop there. The owner approves the merge, which changes the live site.
8. After the merge, wait about two minutes, then open the live site and check the changed page. `docs/deploy.md` explains how to undo a bad change.
