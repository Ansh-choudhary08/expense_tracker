import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  bulkImportExpenses,
  clearAllExpenses,
  createExpense,
  deleteExpense,
  readExpenses,
  updateExpense,
} from '../data/expenseStorage.js';

function mockJsonResponse(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get: () => 'application/json',
    },
    json: async () => body,
  };
}

describe('expenseStorage API wrapper', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('reads expenses from /api/expenses with credentials included', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockJsonResponse({
        expenses: [{ id: '1', title: 'Lunch', amount: 150, category: 'Food', date: '2026-12-04' }],
      })
    );
    vi.stubGlobal('fetch', fetchMock);

    const items = await readExpenses();
    expect(items).toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/expenses',
      expect.objectContaining({ credentials: 'include' })
    );
  });

  it('creates, updates, deletes, bulk imports, and clears expenses', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        mockJsonResponse({
          expense: { id: 'e1', title: 'Book', amount: 499, category: 'Shopping', date: '2026-12-04' },
        }, 201)
      )
      .mockResolvedValueOnce(
        mockJsonResponse({
          expense: { id: 'e1', title: 'Tech Book', amount: 550, category: 'Shopping', date: '2026-12-04' },
        })
      )
      .mockResolvedValueOnce(mockJsonResponse({ ok: true, id: 'e1' }))
      .mockResolvedValueOnce(mockJsonResponse({ importedCount: 1, skippedCount: 1, expenses: [] }, 201))
      .mockResolvedValueOnce(mockJsonResponse({ ok: true, deletedCount: 1 }));

    vi.stubGlobal('fetch', fetchMock);

    const created = await createExpense({
      title: '  Book ',
      amount: 499,
      category: 'Shopping',
      date: '2026-12-04',
      note: ' Design ',
    });
    expect(created.id).toBe('e1');

    const updated = await updateExpense('e1', { title: 'Tech Book', amount: 550 });
    expect(updated.title).toBe('Tech Book');

    expect(await deleteExpense('e1')).toBe(true);

    const bulk = await bulkImportExpenses([{ title: 'A', amount: 10, category: 'Food', date: '2026-12-04' }]);
    expect(bulk.importedCount).toBe(1);
    expect(bulk.skippedCount).toBe(1);

    expect(await clearAllExpenses()).toEqual([]);
  });
});
