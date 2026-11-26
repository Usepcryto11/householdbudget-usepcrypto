// store.js — the household's budget state: the sample records from data.js,
// plus any edits the household makes, kept in localStorage with an in-memory
// fallback when storage is unavailable. Nothing is sent anywhere.

import { BUDGETS, EXPENSES, GOALS, INCOME, MONTHLY } from './data.js';

const STORAGE_KEY = 'nestegg-state-v1';

let memoryCopy = null;
let storageWorks = true;

function loadSaved() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    storageWorks = false;
    return memoryCopy;
  }
}

function saveState(state) {
  if (storageWorks) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return;
    } catch {
      storageWorks = false;
    }
  }
  memoryCopy = state;
}

function freshState() {
  return {
    budgets: { ...BUDGETS },
    expenses: EXPENSES.map((e) => ({ ...e })),
    income: INCOME.map((i) => ({ ...i })),
    goals: GOALS.map((g) => ({ ...g })),
    monthly: MONTHLY.map((m) => ({ ...m })),
  };
}

export const store = {
  state: null,

  load() {
    const saved = loadSaved();
    this.state = saved && saved.expenses ? saved : freshState();
    return this.state;
  },

  save() {
    saveState(this.state);
  },

  reset() {
    this.state = freshState();
    saveState(this.state);
  },

  // --- figures -----------------------------------------------------------
  totalIncome() {
    return this.state.income.reduce((sum, i) => sum + i.amount, 0);
  },

  totalSpending() {
    return this.state.expenses.reduce((sum, e) => sum + e.amount, 0);
  },

  spentByCategory() {
    const spent = {};
    for (const e of this.state.expenses) {
      spent[e.category] = (spent[e.category] || 0) + e.amount;
    }
    return spent;
  },

  totalBudget() {
    return Object.values(this.state.budgets).reduce((sum, b) => sum + b, 0);
  },

  // --- expenses ----------------------------------------------------------
  addExpense(expense) {
    expense.id = 'exp-' + Date.now().toString(36);
    this.state.expenses.push(expense);
    this.save();
  },

  updateExpense(id, fields) {
    const row = this.state.expenses.find((e) => e.id === id);
    if (row) Object.assign(row, fields);
    this.save();
  },

  deleteExpense(id) {
    this.state.expenses = this.state.expenses.filter((e) => e.id !== id);
    this.save();
  },

  // --- income ------------------------------------------------------------
  addIncome(entry) {
    entry.id = 'inc-' + Date.now().toString(36);
    this.state.income.push(entry);
    this.save();
  },

  deleteIncome(id) {
    this.state.income = this.state.income.filter((i) => i.id !== id);
    this.save();
  },

  // --- budgets -----------------------------------------------------------
  setBudget(category, amount) {
    this.state.budgets[category] = amount;
    this.save();
  },

  // --- goals -------------------------------------------------------------
  addToGoal(id, amount) {
    const goal = this.state.goals.find((g) => g.id === id);
    if (goal) goal.saved = Math.min(goal.target, goal.saved + amount);
    this.save();
  },

  setGoalTarget(id, target) {
    const goal = this.state.goals.find((g) => g.id === id);
    if (goal) {
      goal.target = target;
      if (goal.saved > target) goal.saved = target;
    }
    this.save();
  },

  addGoal(goal) {
    goal.id = 'goal-' + Date.now().toString(36);
    this.state.goals.push(goal);
    this.save();
  },
};

export function money(amount) {
  return '$' + Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function moneyWhole(amount) {
  return '$' + Math.round(Number(amount)).toLocaleString('en-US');
}

export function prettyDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
