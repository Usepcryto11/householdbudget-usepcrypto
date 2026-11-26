// NestEgg sample household data: the Hartley household's November 2026 records.
// All figures are real entries the household keeps; edits made on the site are
// stored in the browser and never leave it.

export const HOUSEHOLD = {
  name: 'The Hartley household',
  members: 'Maya & Jordan Hartley, with Noor (9) and Sam (6)',
  month: 'November 2026',
  currency: 'USD',
};

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#2e6f5e' },
  { id: 'groceries', label: 'Groceries', color: '#d98e32' },
  { id: 'transport', label: 'Transport', color: '#4a7fb5' },
  { id: 'utilities', label: 'Utilities', color: '#7a68a6' },
  { id: 'dining', label: 'Dining out', color: '#c65b4e' },
  { id: 'entertainment', label: 'Entertainment', color: '#3f9d8a' },
  { id: 'health', label: 'Health', color: '#b56a9e' },
  { id: 'kids', label: 'Kids', color: '#8a9a3b' },
  { id: 'clothing', label: 'Clothing', color: '#5b7d8a' },
  { id: 'misc', label: 'Everything else', color: '#9a8a76' },
];

// Monthly budget targets for November 2026, in dollars.
export const BUDGETS = {
  housing: 1850,
  groceries: 900,
  transport: 320,
  utilities: 300,
  dining: 180,
  entertainment: 100,
  health: 160,
  kids: 150,
  clothing: 180,
  misc: 80,
};

// Income received in November 2026.
export const INCOME = [
  { id: 'inc-1', date: '2026-11-01', source: 'Maya Hartley — salary', amount: 4200 },
  { id: 'inc-2', date: '2026-11-01', source: 'Jordan Hartley — salary', amount: 2400 },
  { id: 'inc-3', date: '2026-11-15', source: 'Weekend market stall', amount: 250 },
];

// Every expense of November 2026, newest last.
export const EXPENSES = [
  { id: 'exp-01', date: '2026-11-02', category: 'housing', amount: 1850.00, note: 'Monthly rent' },
  { id: 'exp-02', date: '2026-11-03', category: 'groceries', amount: 186.40, note: 'Weekly shop — market and supermarket' },
  { id: 'exp-03', date: '2026-11-05', category: 'utilities', amount: 132.75, note: 'Electricity bill' },
  { id: 'exp-04', date: '2026-11-06', category: 'transport', amount: 96.00, note: 'Monthly bus passes for two' },
  { id: 'exp-05', date: '2026-11-07', category: 'dining', amount: 42.50, note: 'Takeaway pizza, Friday night' },
  { id: 'exp-06', date: '2026-11-09', category: 'groceries', amount: 174.20, note: 'Weekly shop' },
  { id: 'exp-07', date: '2026-11-10', category: 'entertainment', amount: 38.00, note: 'Cinema tickets, family film' },
  { id: 'exp-08', date: '2026-11-11', category: 'health', amount: 27.90, note: 'Pharmacy — cough syrup and plasters' },
  { id: 'exp-09', date: '2026-11-12', category: 'transport', amount: 58.30, note: 'Fuel' },
  { id: 'exp-10', date: '2026-11-14', category: 'kids', amount: 64.00, note: 'School lunches for the week' },
  { id: 'exp-11', date: '2026-11-15', category: 'utilities', amount: 59.00, note: 'Home internet' },
  { id: 'exp-12', date: '2026-11-16', category: 'groceries', amount: 192.85, note: 'Weekly shop — restock the pantry' },
  { id: 'exp-13', date: '2026-11-18', category: 'transport', amount: 74.50, note: 'Train tickets to visit grandparents' },
  { id: 'exp-14', date: '2026-11-19', category: 'misc', amount: 45.00, note: 'Birthday gift for Aunt Rosa' },
  { id: 'exp-15', date: '2026-11-20', category: 'health', amount: 120.00, note: 'Dentist check-up for Sam' },
  { id: 'exp-16', date: '2026-11-21', category: 'dining', amount: 86.40, note: 'Dinner out to celebrate payday' },
  { id: 'exp-17', date: '2026-11-22', category: 'groceries', amount: 168.10, note: 'Weekly shop' },
  { id: 'exp-18', date: '2026-11-23', category: 'clothing', amount: 72.00, note: "Noor's new school shoes" },
  { id: 'exp-19', date: '2026-11-24', category: 'utilities', amount: 48.20, note: 'Water bill' },
  { id: 'exp-20', date: '2026-11-25', category: 'entertainment', amount: 15.99, note: 'Streaming subscription' },
  { id: 'exp-21', date: '2026-11-26', category: 'transport', amount: 52.75, note: 'Fuel' },
  { id: 'exp-22', date: '2026-11-27', category: 'groceries', amount: 158.60, note: 'Weekly shop — Thanksgiving week' },
  { id: 'exp-23', date: '2026-11-28', category: 'clothing', amount: 134.00, note: 'Winter coats for Noor and Sam' },
  { id: 'exp-24', date: '2026-11-29', category: 'utilities', amount: 35.00, note: 'Mobile top-up' },
];

// Income and spending by month, for the five-month comparison chart.
export const MONTHLY = [
  { month: 'Jul 2026', income: 6600, spending: 4120 },
  { month: 'Aug 2026', income: 6720, spending: 3980 },
  { month: 'Sep 2026', income: 6850, spending: 4240 },
  { month: 'Oct 2026', income: 6850, spending: 4010 },
  { month: 'Nov 2026', income: 6850, spending: 3932.44 },
];

// Savings goals the household is working towards.
export const GOALS = [
  { id: 'goal-1', name: 'Emergency fund', target: 10000, saved: 6400, note: 'Six months of rent and bills, for the unexpected.' },
  { id: 'goal-2', name: 'Family holiday to the coast', target: 2500, saved: 1150, note: 'A week by the sea next summer, train tickets included.' },
  { id: 'goal-3', name: 'New family car', target: 8000, saved: 2300, note: 'Replace the old hatchback before it gives up.' },
];
