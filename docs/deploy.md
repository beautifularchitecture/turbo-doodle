# Deploy

**Step 5: Deploy.** How a change goes live.

## Steps

1. Finish [review.md](review.md).
2. Open a pull request from the branch to `main`.
3. The owner approves the merge.
4. Cloudflare builds `main` and updates the live site, usually in about a minute.
5. Open the live site, refresh, and check the page that changed.

Merging to `main` changes the live site, so merge only what is ready.

## Cloudflare settings

| Setting | Value |
|---|---|
| Live address | https://akriti.thebeautifularchitecture.workers.dev/ |
| Project | `akriti` |
| Branch | `main` |
| Root directory | `web` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |

## If something goes wrong

| Problem | Do this |
|---|---|
| Live site is broken | In Cloudflare, open the project's deployments and roll back to the last good one. Then undo the change with a new pull request |
| `main` build failed | The old site stays live. Read the build log and fix the cause |
| Build says the product sheet has problems | Fix the rows it lists, then build again |
| Branch build failed, `main` is fine | Known issue: every branch build has failed since Cloudflare was connected. The live site is not affected. Read a log to find the cause, or turn off branch builds |
| Old version still shows | Refresh, or open a private window |

## Before the first public launch

- [ ] Every "Now" task in [plan.md](plan.md) is done
- [ ] No example products are left in the [product sheet](../web/data/README.md)
- [ ] ABN and business name are registered, before taking any money
- [ ] Every [bracket] on the site is filled in
- [ ] `PAGE_MINIMUM` in `web/lib/products.ts` is 4
- [ ] `robots` is removed from `web/app/layout.tsx`, so search engines can list the site
- [ ] Web address is connected; see [setup](business/setup-abn-domain.md)
- [ ] A test order works from start to finish
