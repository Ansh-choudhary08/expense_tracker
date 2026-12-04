import { beforeEach, describe, expect, it } from 'vitest';
import {
  STORAGE_KEY,
  bulkImportExpenses,
  clearAllExpenses,
  createExpense,
  deleteExpense,
  readExpenses,
  updateExpense,
} from '../data/expenseStorage.js';

describe('expenseStorage CRUD', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('seeds sample expenses on first run', () => {
    const items = readExpenses();
    expect(items.length).toBeGreaterThanOrEqual(3);
    expect(items.length).toBeLessThanOrEqual(5);
    expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull();
  });

  it('creates, updates, and deletes an expense', () => {
    clearAllExpenses();
    expect(readExpenses()).toEqual([]);

    const created = createExpense({
      title: 'Book',
      amount: 499,
      category: 'Shopping',
      date: '2026-12-03',
      note: 'Design patterns',
    });

    expect(created.id).toBeTruthy();
    expect(readExpenses()).toHaveLength(1);

    const updated = updateExpense(created.id, { title: 'Tech Book', amount: 550 });
    expect(updated.title).toBe('Tech Book');
    expect(updated.amount).toBe(550);

    const removed = deleteExpense(created.id);
    expect(removed).toBe(true);
    expect(readExpenses()).toHaveLength(0);
  });

  it('bulk imports expenses and clearAllExpenses does not re-seed', () => {
    clearAllExpenses();
    bulkImportExpenses([
      {
        id: 'imp-1',
        title: 'Train Ticket',
        amount: 120,
        category: 'Transport',
        date: '2026-12-01',
        note: '',
        createdAt: '2026-12-01T00:00:00.000Z',
        updatedAt: '2026-12-01T00:00:00.000Z',
      },
    ]);
    expect(readExpenses()).toHaveLength(1);

    clearAllExpenses();
    expect(readExpenses()).toEqual([]);
  });
});
