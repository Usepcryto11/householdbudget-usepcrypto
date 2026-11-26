[![make.fun competition](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![make.fun rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Usepcryto11/householdbudget-usepcrypto/rank.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![make.fun reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Usepcryto11/householdbudget-usepcrypto/reward.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)

# NestEgg — Household Budget

A working household budget site for one family keeping its money in order. It runs entirely from static files in `app/`, with no build step and no network requests, on a desktop and on a phone.

## What it does

- **Dashboard** — the month at a glance: income, spending, what is left, the savings rate, recent transactions and the budgets to watch.
- **Budget planner** — a monthly target for each spending category, editable, with spent-vs-budget bars and a warning when a category goes over.
- **Expense tracker** — add, edit and delete expenses (date, category, amount, note) and filter the list by category.
- **Income vs spending** — a five-month bar chart of income against spending, plus the month's income entries, which can be added to or removed.
- **Savings goals** — three goals with progress bars; add money to a goal, change its target, or start a new one.
- **Category breakdown** — a donut chart and a ranked table of where November's money went.

Edits are kept in the browser's local storage (with an in-memory fallback), so the household's changes survive a reload and never leave the device. The figures shown are the Hartley household's own November 2026 records.

## Run it

```sh
node serve.ts
```

Then open <http://localhost:8080> in a browser. Any static server works too — serve `app/` at its root.

## Hand it in

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `/output/dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `app/index.html` — the page shell and navigation
- `app/main.js` — routing and control wiring
- `app/views.js` — one render function per page
- `app/store.js` — budget state, figures and browser storage
- `app/data.js` — the household's November 2026 records
- `app/charts.js` — hand-drawn SVG charts
- `app/style.css` — the whole look
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged
- `screenshots/` — renders of the running site
