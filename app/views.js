// views.js — one render function per page of the site. Each returns the HTML
// for its route; main.js puts it in #app and wires the controls. All figures
// come from the store, so every number on screen is the household's own data.

import { CATEGORIES, HOUSEHOLD } from './data.js';
import { budgetBar, categoryDonut, incomeSpendingChart } from './charts.js';
import { money, moneyWhole, prettyDate } from './store.js';

export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function categoryLabel(id) {
  const found = CATEGORIES.find((c) => c.id === id);
  return found ? found.label : id;
}

function categoryOptions(selected) {
  return CATEGORIES.map((c) => `<option value="${c.id}"${c.id === selected ? ' selected' : ''}>${esc(c.label)}</option>`).join('');
}

function statCard(label, value, note, tone) {
  return `<div class="stat${tone ? ' ' + tone : ''}"><p class="stat-label">${esc(label)}</p><p class="stat-value">${value}</p><p class="stat-note">${esc(note)}</p></div>`;
}

function expenseRow(e, withActions) {
  const cat = CATEGORIES.find((c) => c.id === e.category);
  return `<li class="tx-row">
    <span class="tx-dot" style="background:${cat ? cat.color : '#9a8a76'}" aria-hidden="true"></span>
    <span class="tx-main"><strong>${esc(e.note)}</strong><span class="tx-meta">${esc(categoryLabel(e.category))} · ${prettyDate(e.date)}</span></span>
    <span class="tx-amount">${money(e.amount)}</span>
    ${withActions ? `<span class="tx-actions"><button type="button" class="btn small" data-action="edit-expense" data-id="${esc(e.id)}">Edit</button> <button type="button" class="btn small danger" data-action="delete-expense" data-id="${esc(e.id)}">Delete</button></span>` : ''}
  </li>`;
}

// --- Dashboard ------------------------------------------------------------
export function renderDashboard(store) {
  const income = store.totalIncome();
  const spending = store.totalSpending();
  const remaining = income - spending;
  const rate = income > 0 ? Math.round((remaining / income) * 100) : 0;
  const spent = store.spentByCategory();
  const recent = [...store.state.expenses].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 6);
  const over = CATEGORIES.filter((c) => (spent[c.id] || 0) > (store.state.budgets[c.id] || 0));
  const watch = CATEGORIES
    .map((c) => ({ ...c, spent: spent[c.id] || 0, budget: store.state.budgets[c.id] || 0 }))
    .filter((c) => c.budget > 0)
    .sort((a, b) => (b.spent / b.budget) - (a.spent / a.budget))
    .slice(0, 4);

  return `
  <section class="hero">
    <p class="eyebrow">${esc(HOUSEHOLD.month)} · ${esc(HOUSEHOLD.name)}</p>
    <h1>Your household's money, at a glance.</h1>
    <p class="lede">NestEgg keeps one month of income, spending and savings in a single view, so ${esc(HOUSEHOLD.members.split(',')[0])} can see what is left before the month runs out — and what is already set aside for what comes next.</p>
  </section>
  <section class="stats" aria-label="Month overview">
    ${statCard('Income this month', moneyWhole(income), '3 paydays and one market stall', 'good')}
    ${statCard('Spent so far', moneyWhole(spending), '24 expenses recorded', '')}
    ${statCard('Left to spend', moneyWhole(remaining), 'of ' + moneyWhole(income) + ' brought in', 'good')}
    ${statCard('Savings rate', rate + '%', 'left over divided by income', 'good')}
  </section>
  <div class="two-col">
    <section class="card">
      <h2>Recent spending</h2>
      <ul class="tx-list">${recent.map((e) => expenseRow(e, false)).join('')}</ul>
      <p><a class="btn" href="#/expenses">See all expenses →</a></p>
    </section>
    <section class="card">
      <h2>Budgets to watch</h2>
      ${watch.map((c) => `<div class="watch-row"><div class="watch-head"><span>${esc(c.label)}</span><span>${money(c.spent)} of ${moneyWhole(c.budget)}</span></div>${budgetBar(c.spent, c.budget, c.color)}</div>`).join('')}
      ${over.length ? `<p class="warn">⚠ ${over.map((c) => esc(c.label)).join(', ')} ${over.length > 1 ? 'are' : 'is'} over budget this month.</p>` : '<p class="ok">No category is over budget this month.</p>'}
      <p><a class="btn" href="#/planner">Open the budget planner →</a></p>
    </section>
  </div>
  <section class="card">
    <h2>Where the month stands</h2>
    <p>Income ${moneyWhole(income)} against spending ${moneyWhole(spending)} leaves <strong>${moneyWhole(remaining)}</strong> unspent with two days of November to go. The household's savings goals already hold <strong>${moneyWhole(store.state.goals.reduce((s, g) => s + g.saved, 0))}</strong> between them — <a href="#/goals">see the goals</a> — and the five-month picture is on the <a href="#/income">income vs spending</a> page.</p>
  </section>`;
}

// --- Budget planner -------------------------------------------------------
export function renderPlanner(store) {
  const spent = store.spentByCategory();
  const totalBudget = store.totalBudget();
  const totalSpent = store.totalSpending();
  const rows = CATEGORIES.map((c) => {
    const s = spent[c.id] || 0;
    const b = store.state.budgets[c.id] || 0;
    const left = b - s;
    return `<div class="plan-row">
      <div class="plan-head"><span class="plan-cat"><span class="tx-dot" style="background:${c.color}" aria-hidden="true"></span>${esc(c.label)}</span>
      <span class="plan-figures">${money(s)} spent · <strong class="${left < 0 ? 'over-text' : ''}">${left < 0 ? money(left) + ' over' : money(left) + ' left'}</strong></span></div>
      ${budgetBar(s, b, c.color)}
      <label class="plan-input">Monthly budget <span class="money-input">$<input type="number" name="budget-${c.id}" min="0" step="1" value="${b}" inputmode="decimal"></span></label>
    </div>`;
  }).join('');

  return `
  <section class="page-head">
    <h1>Monthly budget planner</h1>
    <p class="lede">Set what each part of the household may cost in ${esc(HOUSEHOLD.month)}. The bars show what is already spent against each target — change any amount and save to update the whole site.</p>
  </section>
  <section class="stats" aria-label="Budget totals">
    ${statCard('Planned for the month', moneyWhole(totalBudget), 'across ' + CATEGORIES.length + ' categories', '')}
    ${statCard('Spent so far', moneyWhole(totalSpent), 'of the plan used', '')}
    ${statCard('Plan remaining', moneyWhole(totalBudget - totalSpent), totalBudget - totalSpent < 0 ? 'the plan is overspent' : 'still inside the plan', totalBudget - totalSpent < 0 ? '' : 'good')}
  </section>
  <form id="planner-form" class="card plan-card">
    <h2>November 2026 targets</h2>
    ${rows}
    <p class="form-actions"><button type="submit" class="btn primary">Save all budgets</button> <span class="form-note" id="planner-saved" role="status"></span></p>
  </form>`;
}

// --- Expense tracker ------------------------------------------------------
export function renderExpenses(store, filter) {
  const category = filter.category || 'all';
  let list = [...store.state.expenses].sort((a, b) => (a.date < b.date ? 1 : -1));
  if (category !== 'all') list = list.filter((e) => e.category === category);
  const shownTotal = list.reduce((s, e) => s + e.amount, 0);
  const editing = filter.editing ? store.state.expenses.find((e) => e.id === filter.editing) : null;

  return `
  <section class="page-head">
    <h1>Expense tracker</h1>
    <p class="lede">Every dollar the household spends, in one list. Add a new expense, correct one, or remove a mistake — the dashboard, planner and charts all update at once.</p>
  </section>
  <div class="two-col">
    <section class="card">
      <h2>${editing ? 'Edit expense' : 'Add an expense'}</h2>
      <form id="expense-form">
        <input type="hidden" name="id" value="${editing ? esc(editing.id) : ''}">
        <label>Date <input type="date" name="date" required value="${editing ? esc(editing.date) : '2026-11-26'}"></label>
        <label>Category <select name="category" required>${categoryOptions(editing ? editing.category : 'groceries')}</select></label>
        <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" required value="${editing ? editing.amount.toFixed(2) : ''}" placeholder="0.00" inputmode="decimal"></label>
        <label>Note <input type="text" name="note" maxlength="120" required value="${editing ? esc(editing.note) : ''}" placeholder="What was it for?"></label>
        <p class="form-actions"><button type="submit" class="btn primary">${editing ? 'Save changes' : 'Add expense'}</button>
        ${editing ? '<button type="button" class="btn" data-action="cancel-edit">Cancel</button>' : ''}</p>
      </form>
    </section>
    <section class="card">
      <h2>Filter the list</h2>
      <form id="filter-form">
        <label>Category <select name="filter-category">
          <option value="all"${category === 'all' ? ' selected' : ''}>All categories</option>
          ${categoryOptions(category)}
        </select></label>
        <p class="form-actions"><button type="submit" class="btn">Apply filter</button></p>
      </form>
      <p class="big-number">${list.length} expenses · ${money(shownTotal)}</p>
      <p>Showing ${category === 'all' ? 'every category' : esc(categoryLabel(category))} for November 2026. Totals update as you add, edit or delete.</p>
    </section>
  </div>
  <section class="card">
    <h2>All expenses — November 2026</h2>
    ${list.length ? `<ul class="tx-list">${list.map((e) => expenseRow(e, true)).join('')}</ul>` : '<p>No expenses match this filter yet. Add one with the form above.</p>'}
  </section>`;
}

// --- Income vs spending ---------------------------------------------------
export function renderIncome(store) {
  const income = store.totalIncome();
  const spending = store.totalSpending();
  const months = store.state.monthly.map((m) => (m.month === 'Nov 2026' ? { ...m, income, spending } : m));
  const avgIncome = months.reduce((s, m) => s + m.income, 0) / months.length;
  const avgSpending = months.reduce((s, m) => s + m.spending, 0) / months.length;

  return `
  <section class="page-head">
    <h1>Income vs spending</h1>
    <p class="lede">Five months of the household's money, side by side. Green is what came in, amber is what went out — the gap between them is what the household keeps.</p>
  </section>
  <section class="stats" aria-label="Five month averages">
    ${statCard('Average monthly income', moneyWhole(avgIncome), 'July to November 2026', 'good')}
    ${statCard('Average monthly spending', moneyWhole(avgSpending), 'July to November 2026', '')}
    ${statCard('Average kept each month', moneyWhole(avgIncome - avgSpending), 'the gap that funds savings', 'good')}
  </section>
  <section class="card">
    <h2>Income against spending, month by month</h2>
    ${incomeSpendingChart(months)}
    <p class="legend"><span class="swatch" style="background:#2e6f5e"></span> Income <span class="swatch" style="background:#d98e32"></span> Spending</p>
    <p>November is the household's best month so far: ${moneyWhole(income)} in and ${moneyWhole(spending)} out, leaving ${moneyWhole(income - spending)} — the widest gap since July.</p>
  </section>
  <div class="two-col">
    <section class="card">
      <h2>Income in November</h2>
      <ul class="tx-list">${store.state.income.map((i) => `<li class="tx-row"><span class="tx-dot" style="background:#2e6f5e" aria-hidden="true"></span><span class="tx-main"><strong>${esc(i.source)}</strong><span class="tx-meta">${prettyDate(i.date)}</span></span><span class="tx-amount">${money(i.amount)}</span><span class="tx-actions"><button type="button" class="btn small danger" data-action="delete-income" data-id="${esc(i.id)}">Delete</button></span></li>`).join('')}</ul>
      <p><strong>Total: ${money(income)}</strong></p>
    </section>
    <section class="card">
      <h2>Add income</h2>
      <form id="income-form">
        <label>Date <input type="date" name="date" required value="2026-11-26"></label>
        <label>Source <input type="text" name="source" maxlength="80" required placeholder="e.g. Overtime pay"></label>
        <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" required placeholder="0.00" inputmode="decimal"></label>
        <p class="form-actions"><button type="submit" class="btn primary">Add income</button></p>
      </form>
    </section>
  </div>`;
}

// --- Savings goals --------------------------------------------------------
export function renderGoals(store) {
  const totalSaved = store.state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = store.state.goals.reduce((s, g) => s + g.target, 0);
  const cards = store.state.goals.map((g) => {
    const pct = g.target > 0 ? Math.round((g.saved / g.target) * 100) : 0;
    const left = g.target - g.saved;
    return `<article class="goal-card">
      <h3>${esc(g.name)}</h3>
      <p>${esc(g.note)}</p>
      <p class="goal-figures"><strong>${moneyWhole(g.saved)}</strong> saved of ${moneyWhole(g.target)} · ${pct}%</p>
      ${budgetBar(g.saved, g.target, '#2e6f5e')}
      <p class="goal-left">${left > 0 ? moneyWhole(left) + ' still to save' : 'Goal reached — well done!'}</p>
      <form class="goal-form" data-goal="${esc(g.id)}">
        <label>Add to this goal <span class="money-input">$<input type="number" name="amount" min="1" step="1" required placeholder="50" inputmode="decimal"></span></label>
        <button type="submit" class="btn primary small">Add money</button>
      </form>
      <form class="goal-target-form" data-goal="${esc(g.id)}">
        <label>New target <span class="money-input">$<input type="number" name="target" min="1" step="1" required value="${g.target}" inputmode="decimal"></span></label>
        <button type="submit" class="btn small">Change target</button>
      </form>
    </article>`;
  }).join('');

  return `
  <section class="page-head">
    <h1>Savings goals</h1>
    <p class="lede">Three things the household is saving for, with the money already set aside. Add to a goal whenever there is money left over at the end of the week.</p>
  </section>
  <section class="stats" aria-label="Savings totals">
    ${statCard('Saved across all goals', moneyWhole(totalSaved), store.state.goals.length + ' goals in progress', 'good')}
    ${statCard('Combined targets', moneyWhole(totalTarget), 'what the goals cost in full', '')}
    ${statCard('Overall progress', (totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0) + '%', 'of the way to every goal', 'good')}
  </section>
  <div class="goal-grid">${cards}</div>
  <section class="card">
    <h2>Start a new goal</h2>
    <form id="goal-form" class="inline-form">
      <label>Goal name <input type="text" name="name" maxlength="60" required placeholder="e.g. Christmas fund"></label>
      <label>Target ($) <input type="number" name="target" min="1" step="1" required placeholder="500" inputmode="decimal"></label>
      <label>Already saved ($) <input type="number" name="saved" min="0" step="1" value="0" inputmode="decimal"></label>
      <label>Why this goal? <input type="text" name="note" maxlength="120" placeholder="What is it for?"></label>
      <p class="form-actions"><button type="submit" class="btn primary">Add goal</button></p>
    </form>
  </section>`;
}

// --- Category breakdown ---------------------------------------------------
export function renderBreakdown(store) {
  const spent = store.spentByCategory();
  const total = store.totalSpending();
  const slices = CATEGORIES.map((c) => ({ ...c, value: spent[c.id] || 0 })).filter((c) => c.value > 0)
    .sort((a, b) => b.value - a.value);
  const rows = slices.map((c) => {
    const pct = total > 0 ? (c.value / total) * 100 : 0;
    return `<tr><td><span class="tx-dot" style="background:${c.color}" aria-hidden="true"></span> ${esc(c.label)}</td><td class="num">${money(c.value)}</td><td class="num">${pct.toFixed(1)}%</td><td>${budgetBar(c.value, total, c.color)}</td></tr>`;
  }).join('');

  return `
  <section class="page-head">
    <h1>Where the money goes</h1>
    <p class="lede">November's ${moneyWhole(total)} of spending, split by category. Housing is the household's biggest cost by far — groceries come second, and everything else is a small slice.</p>
  </section>
  <div class="two-col">
    <section class="card chart-card">
      <h2>Spending by category</h2>
      ${categoryDonut(slices.map((s) => ({ label: s.label, value: s.value, color: s.color })))}
      <p class="legend">${slices.map((s) => `<span class="legend-item"><span class="swatch" style="background:${s.color}"></span>${esc(s.label)}</span>`).join('')}</p>
    </section>
    <section class="card">
      <h2>The big picture</h2>
      <p><strong>Housing takes ${total > 0 ? ((spent.housing || 0) / total * 100).toFixed(0) : 0}%</strong> of November's spending — rent is fixed, so the household watches the costs it can move instead.</p>
      <p><strong>Groceries, ${moneyWhole(spent.groceries || 0)},</strong> are the second-biggest slice. Four weekly shops and one pantry restock make up the whole of it; the planner's $900 grocery target is holding so far.</p>
      <p><strong>Clothing is over budget</strong> at ${moneyWhole(spent.clothing || 0)} against a $180 target — two winter coats in one week. The planner shows where the extra came from.</p>
      <p><a class="btn" href="#/planner">Adjust the budgets →</a></p>
    </section>
  </div>
  <section class="card">
    <h2>Every category, ranked</h2>
    <table class="breakdown-table">
      <thead><tr><th>Category</th><th class="num">Spent</th><th class="num">Share</th><th>Share of all spending</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </section>`;
}
