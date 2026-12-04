import { getTodayISO } from '../utils/formatters.js';

export const STORAGE_KEY = 'expense_tracker_items_v1';

function shiftDate(baseIso, deltaDays) {
  const [y, m, d] = baseIso.split('-').map(Number);
  const dt = new Date(y, m - 1, d + deltaDays);
  const year = dt.getFullYear();
  const month = String(dt.getMonth() + 1).padStart(2, '0');
  const day = String(dt.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createSeedExpenses() {
  const today = getTodayISO();
  const now = new Date().toISOString();

  return [
    {
      id: crypto.randomUUID(),
      title: 'Grocery & Fresh Produce',
      amount: 1240,
      category: 'Food',
      date: today,
      note: 'Weekly vegetables and dairy',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: crypto.randomUUID(),
      title: 'Metro & Cab Commute',
      amount: 320,
      category: 'Transport',
      date: shiftDate(today, -1),
      note: 'Office round trip',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: crypto.randomUUID(),
      title: 'Electricity & Fiber Bill',
      amount: 1850,
      category: 'Bills',
      date: shiftDate(today, -3),
      note: 'Monthly utility autopay',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: crypto.randomUUID(),
      title: 'Cinema Tickets',
      amount: 540,
      category: 'Entertainment',
      date: shiftDate(today, -6),
      note: 'Weekend evening show',
      createdAt: now,
      updatedAt: now,
    },
  ];
}

function writeExpenses(expenses) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

/**
 * Reads all expenses from localStorage.
 * Seeds sample expenses only on first run (when key has never been set).
 */
export function readExpenses() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw === null) {
    const seeded = createSeedExpenses();
    writeExpenses(seeded);
    return seeded;
  }

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Creates a new expense record and persists it to localStorage.
 */
export function createExpense({ title, amount, category, date, note = '' }) {
  const expenses = readExpenses();
  const now = new Date().toISOString();
  const newExpense = {
    id: crypto.randomUUID(),
    title: title.trim(),
    amount: Number(Number(amount).toFixed(2)),
    category,
    date,
    note: note.trim(),
    createdAt: now,
    updatedAt: now,
  };

  const next = [newExpense, ...expenses];
  writeExpenses(next);
  return newExpense;
}

/**
 * Updates an existing expense by id in place and sets updatedAt.
 * Returns the updated expense or null if not found.
 */
export function updateExpense(id, updates) {
  const expenses = readExpenses();
  let updatedItem = null;

  const next = expenses.map((item) => {
    if (item.id !== id) return item;
    updatedItem = {
      ...item,
      title: updates.title !== undefined ? updates.title.trim() : item.title,
      amount: updates.amount !== undefined ? Number(Number(updates.amount).toFixed(2)) : item.amount,
      category: updates.category ?? item.category,
      date: updates.date ?? item.date,
      note: updates.note !== undefined ? updates.note.trim() : item.note,
      updatedAt: new Date().toISOString(),
    };
    return updatedItem;
  });

  if (updatedItem) {
    writeExpenses(next);
  }
  return updatedItem;
}

/**
 * Deletes an expense by id from localStorage.
 * Returns true if an item was removed.
 */
export function deleteExpense(id) {
  const expenses = readExpenses();
  const next = expenses.filter((item) => item.id !== id);
  if (next.length === expenses.length) return false;
  writeExpenses(next);
  return true;
}

/**
 * Appends imported expenses to localStorage and returns the updated list.
 */
export function bulkImportExpenses(newExpenses) {
  const existing = readExpenses();
  const next = [...newExpenses, ...existing];
  writeExpenses(next);
  return next;
}

/**
 * Clears all expenses in localStorage without re-seeding.
 */
export function clearAllExpenses() {
  writeExpenses([]);
  return [];
}
