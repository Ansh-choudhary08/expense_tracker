import { useCallback, useEffect, useReducer, useState } from 'react';
import {
  bulkImportExpenses,
  clearAllExpenses,
  createExpense,
  deleteExpense,
  readExpenses,
  updateExpense,
} from '../data/expenseStorage.js';

function expenseReducer(state, action) {
  switch (action.type) {
    case 'INIT':
      return action.payload;
    case 'ADD':
      return [action.payload, ...state];
    case 'UPDATE':
      return state.map((item) => (item.id === action.payload.id ? action.payload : item));
    case 'DELETE':
      return state.filter((item) => item.id !== action.payload);
    case 'PREPEND_MANY':
      return [...action.payload, ...state];
    case 'CLEAR':
      return [];
    default:
      return state;
  }
}

/**
 * Custom hook that wraps API-backed expenseStorage CRUD operations and keeps React state in sync.
 */
export function useExpenses({ enabled = true, onError } = {}) {
  const [expenses, dispatch] = useReducer(expenseReducer, []);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!enabled) {
      dispatch({ type: 'CLEAR' });
      return undefined;
    }

    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const items = await readExpenses();
        if (active) dispatch({ type: 'INIT', payload: items });
      } catch (err) {
        if (active) {
          onError?.(err.message || 'Failed to load expenses.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [enabled, onError]);

  const addExpense = useCallback(
    async (input) => {
      try {
        const created = await createExpense(input);
        dispatch({ type: 'ADD', payload: created });
        return created;
      } catch (err) {
        onError?.(err.message || 'Failed to add expense.');
        throw err;
      }
    },
    [onError]
  );

  const editExpense = useCallback(
    async (id, updates) => {
      try {
        const updated = await updateExpense(id, updates);
        if (updated) {
          dispatch({ type: 'UPDATE', payload: updated });
        }
        return updated;
      } catch (err) {
        onError?.(err.message || 'Failed to update expense.');
        throw err;
      }
    },
    [onError]
  );

  const removeExpense = useCallback(
    async (id) => {
      try {
        const removed = await deleteExpense(id);
        if (removed) {
          dispatch({ type: 'DELETE', payload: id });
        }
        return removed;
      } catch (err) {
        onError?.(err.message || 'Failed to delete expense.');
        throw err;
      }
    },
    [onError]
  );

  const importExpenses = useCallback(
    async (rows) => {
      try {
        const result = await bulkImportExpenses(rows);
        if (result?.expenses?.length > 0) {
          dispatch({ type: 'PREPEND_MANY', payload: result.expenses });
        }
        return result;
      } catch (err) {
        onError?.(err.message || 'Failed to import expenses.');
        throw err;
      }
    },
    [onError]
  );

  const clearExpenses = useCallback(async () => {
    try {
      await clearAllExpenses();
      dispatch({ type: 'CLEAR' });
    } catch (err) {
      onError?.(err.message || 'Failed to clear expenses.');
      throw err;
    }
  }, [onError]);

  return {
    expenses,
    loading: enabled ? loading : false,
    addExpense,
    editExpense,
    removeExpense,
    importExpenses,
    clearExpenses,
  };
}
