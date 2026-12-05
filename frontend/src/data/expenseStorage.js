import { apiRequest } from '../api/client.js';

/**
 * Fetches all expenses for the authenticated user from the API.
 */
export async function readExpenses() {
  const data = await apiRequest('/api/expenses');
  return Array.isArray(data?.expenses) ? data.expenses : [];
}

/**
 * Creates a new expense via the API.
 */
export async function createExpense({ title, amount, category, date, note = '' }) {
  const data = await apiRequest('/api/expenses', {
    method: 'POST',
    body: {
      title: title.trim(),
      amount: Number(Number(amount).toFixed(2)),
      category,
      date,
      note: note.trim(),
    },
  });
  return data.expense;
}

/**
 * Updates an existing expense by id via the API.
 */
export async function updateExpense(id, updates) {
  const data = await apiRequest(`/api/expenses/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: updates,
  });
  return data.expense;
}

/**
 * Deletes an expense by id via the API.
 */
export async function deleteExpense(id) {
  await apiRequest(`/api/expenses/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  return true;
}

/**
 * Uploads parsed CSV rows to /api/expenses/bulk for server-side validation and insertion.
 */
export async function bulkImportExpenses(rows) {
  return apiRequest('/api/expenses/bulk', {
    method: 'POST',
    body: { expenses: rows },
  });
}

/**
 * Clears all expenses for the authenticated user via the API.
 */
export async function clearAllExpenses() {
  await apiRequest('/api/expenses', { method: 'DELETE' });
  return [];
}
