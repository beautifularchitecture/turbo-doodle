---
name: update-packages
description: Update the npm packages of the Akriti website safely. Use for the monthly package update or when a security warning appears.
---

# Update the website packages

1. In `web/`, run `npm outdated` and `npm audit`.
2. Run `npm update` for small updates. Handle one large version jump at a time, and read its release notes first.
3. Keep `next` and `eslint-config-next` on the same version, and `react` and `react-dom` on the same version.
4. Do not run `npm audit fix --force`: it can move packages to versions that do not work together.
5. Follow the `check-website` skill. Also try the menu, search, filters, cart and chat window.
6. Commit `package.json` and `package-lock.json` together.
