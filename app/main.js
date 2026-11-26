// main.js — the site's entry point: reads the hash route, renders the page
// for it, and wires every control on that page to the store. Re-rendering
// after each change keeps every page showing the same figures.

import { store } from './store.js';
import {
  renderBreakdown,
  renderDashboard,
  renderExpenses,
  renderGoals,
  renderIncome,
  renderPlanner,
} from './views.js';

const app = document.getElementById('app');
const navLinks = [...document.querySelectorAll('.site-nav a')];

let expenseFilter = { category: 'all', editing: null };

function route() {
  const hash = window.location.hash || '#/';
  const path = hash.replace(/^#\/?/, '').split('/')[0] || 'dashboard';
  return ['dashboard', 'planner', 'expenses', 'income', 'goals', 'breakdown'].includes(path) ? path : 'dashboard';
}

function render() {
  const current = route();
  navLinks.forEach((a) => a.classList.toggle('active', a.dataset.route === current));
  let html;
  if (current === 'planner') html = renderPlanner(store);
  else if (current === 'expenses') html = renderExpenses(store, expenseFilter);
  else if (current === 'income') html = renderIncome(store);
  else if (current === 'goals') html = renderGoals(store);
  else if (current === 'breakdown') html = renderBreakdown(store);
  else html = renderDashboard(store);
  app.innerHTML = html;
  wire(current);
  window.scrollTo(0, 0);
}

function formValues(form) {
  const data = {};
  new FormData(form).forEach((value, key) => { data[key] = String(value).trim(); });
  return data;
}

function wire(current) {
  // Planner: save every budget amount at once.
  const plannerForm = document.getElementById('planner-form');
  if (plannerForm) {
    plannerForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const values = formValues(plannerForm);
      for (const key of Object.keys(values)) {
        if (key.startsWith('budget-')) {
          const amount = Number(values[key]);
          if (Number.isFinite(amount) && amount >= 0) store.setBudget(key.slice(7), amount);
        }
      }
      const note = document.getElementById('planner-saved');
      if (note) note.textContent = 'Saved — every page now uses the new budgets.';
    });
  }

  // Expenses: add or edit, filter, and the row buttons.
  const expenseForm = document.getElementById('expense-form');
  if (expenseForm) {
    expenseForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const values = formValues(expenseForm);
      const amount = Number(values.amount);
      if (!values.date || !values.note || !Number.isFinite(amount) || amount <= 0) return;
      const fields = { date: values.date, category: values.category, amount, note: values.note };
      if (values.id) store.updateExpense(values.id, fields);
      else store.addExpense(fields);
      expenseFilter.editing = null;
      render();
    });
  }
  const filterForm = document.getElementById('filter-form');
  if (filterForm) {
    filterForm.addEventListener('submit', (event) => {
      event.preventDefault();
      expenseFilter.category = formValues(filterForm)['filter-category'] || 'all';
      render();
    });
  }

  // Income: add an entry.
  const incomeForm = document.getElementById('income-form');
  if (incomeForm) {
    incomeForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const values = formValues(incomeForm);
      const amount = Number(values.amount);
      if (!values.date || !values.source || !Number.isFinite(amount) || amount <= 0) return;
      store.addIncome({ date: values.date, source: values.source, amount });
      render();
    });
  }

  // Goals: add money, change a target, start a new goal.
  document.querySelectorAll('.goal-form').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const amount = Number(formValues(form).amount);
      if (Number.isFinite(amount) && amount > 0) store.addToGoal(form.dataset.goal, amount);
      render();
    });
  });
  document.querySelectorAll('.goal-target-form').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const target = Number(formValues(form).target);
      if (Number.isFinite(target) && target > 0) store.setGoalTarget(form.dataset.goal, target);
      render();
    });
  });
  const goalForm = document.getElementById('goal-form');
  if (goalForm) {
    goalForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const values = formValues(goalForm);
      const target = Number(values.target);
      const saved = Number(values.saved) || 0;
      if (!values.name || !Number.isFinite(target) || target <= 0) return;
      store.addGoal({ name: values.name, target, saved: Math.min(saved, target), note: values.note || 'A new goal for the household.' });
      render();
    });
  }

  // Row buttons are handled by a single delegated listener, attached once
  // below, so re-renders keep working without stacking listeners.
}

app.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  const id = button.dataset.id;
  if (action === 'delete-expense') {
    if (window.confirm('Delete this expense?')) {
      store.deleteExpense(id);
      expenseFilter.editing = null;
      render();
    }
  } else if (action === 'edit-expense') {
    expenseFilter.editing = id;
    render();
    const form = document.getElementById('expense-form');
    if (form) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else if (action === 'cancel-edit') {
    expenseFilter.editing = null;
    render();
  } else if (action === 'delete-income') {
    if (window.confirm('Delete this income entry?')) {
      store.deleteIncome(id);
      render();
    }
  }
});

store.load();
window.addEventListener('hashchange', render);
render();
