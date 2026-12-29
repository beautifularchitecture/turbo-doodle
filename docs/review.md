# Review

**Step 4: Test.** Check every change before it goes live. Skip lines that do not apply.

## Automatic checks

Run in `web/`. All must pass.

```bash
npm run products
```

```bash
npm test
```

```bash
npm run lint
```

```bash
npm run typecheck
```

```bash
npm run build
```

## Look and use

- [ ] Checked at 320, 390 and 1280 px wide, with nothing cut off or scrolling sideways
- [ ] Menu, search, filters, product page and bag still work
- [ ] Works with a keyboard
- [ ] Still calm: one main button in each view

## Words and claims

- [ ] No suppliers, costs, batch details or Part B content
- [ ] "India" and "Indian" do not appear
- [ ] No claims such as hypoallergenic, waterproof, tarnish-proof or real gold without proof
- [ ] Nothing limits Australian Consumer Law rights
- [ ] No unfilled [brackets] on pages that are open to customers

## Products

- [ ] The item passed both checks promised on the About page: an AI check of its details, and a close look by a person. Keep a note of who checked it and when, outside this public repository
- [ ] Photos show the real item
- [ ] "Example" is No for real products only, and nothing marked as an example can be bought
- [ ] Price, size in cm or mm, materials, care and stock are correct
- [ ] Photos and designs are ours or licensed

## Safety

- [ ] No passwords, keys, names, family details or personal finances in the public repository
- [ ] No new service that collects customer details without a privacy notice

## Decision

| Result | Do this |
|---|---|
| Everything passes | Owner approves the merge |
| Something fails | Fix it and check again |
| Not sure about a legal or safety point | Stop and check the official source |

The person or AI tool that made a change should not be its only reviewer. The owner looks at the preview before approving.
