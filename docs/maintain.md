# Maintain

**Step 6: Maintain.** Keep the website and range correct after launch.

## Regular checks

| When | Check | Who |
|---|---|---|
| Every week | Site opens; stock and prices are right; messages answered | Sellers |
| Every month | Try a search, a filter and an order on a phone; read the main pages for mistakes | Sellers |
| Every month | Update website packages, then run [review.md](review.md) | AI helper, approved by the owner |
| Every month | Ask the stylist five real questions; check its daily AI use, and that its model is still offered, in the Cloudflare dashboard | Sellers, AI helper |
| After each shipment | Update the [product sheet](../web/data/README.md): add new products, mark sold-out ones; fill in the [shipment record](business/shipment-schedule.md) | Owner |
| Every three months | Check [recurring costs](business/business-model-maths.md#13-recurring-costs), profit, returns and faults | Owner |
| Before each import | Recheck label, duty and biosecurity rules | Owner |

## Using GitHub Copilot

Copilot reads the rules in this repository by itself. Say what you want in plain words, then look at the result before you approve the merge.

| Ask for | It follows |
|---|---|
| "Add these earrings to the shop" | `.github/skills/add-product` |
| "Change how Akriti replies" | `.github/skills/change-stylist` |
| "Check this change is ready to go live" | `.github/skills/check-website` |
| "Update the README screenshots" | `.github/skills/update-screenshots` |
| "Update the website packages" | `.github/skills/update-packages` |
| A second opinion: choose the **website-reviewer** agent | `.github/agents/website-reviewer.agent.md` |

- **Rules for everyone:** [AGENTS.md](../AGENTS.md) is the main list. `.github/copilot-instructions.md` is the short version, and `.github/instructions/` adds rules for one kind of file. If a rule changes, change it in `AGENTS.md` first.
- **Checks:** `.github/workflows/check-website.yml` runs the checks on every pull request. Do not merge if it is red.
- **Copilot on GitHub:** `.github/workflows/copilot-setup-steps.yml` gets its computer ready. It cannot open the live site unless its network settings allow it.
- **No hooks:** the pull request checks cover the same rules, and they also cover changes made without Copilot.

## When there is a problem

| How bad | Example | Do this |
|---|---|---|
| Urgent | Site down, wrong price, unsafe product | Take the item or change down today, then fix it |
| Soon | A filter or link is broken | Fix this week |
| Later | A small look or wording point | Add it to [plan.md](plan.md) |

For a possible safety problem, follow "If a customer reports a problem" in the product guide.

## Record

| Date | What happened | What we did | New idea needed? |
|---|---|---|---|
| | | | |

## Back to the start

If a check shows that something should change, write it as a new idea in [intent.md](intent.md).
