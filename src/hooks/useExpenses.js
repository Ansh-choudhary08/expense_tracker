import { useCallback, useEffect, useReducer } from 'react';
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
    case 'SET_ALL':
      return action.payload;
    case 'CLEAR':
      return [];
    default:
      return state;
  }
}

/**
 * Custom hook that wraps expenseStorage CRUD operations and keeps React state in sync.
 */
export function useExpenses() {
  const [expenses, dispatch] = useReducer(expenseReducer, [], () => readExpenses());

  // Keep multiple tabs/windows in sync if localStorage changes externally
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === 'expense_tracker_items_v1') {
        dispatch({ type: 'INIT', payload: readExpenses() });
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const addExpense = useCallback((input) => {
    const created = createExpense(input);
    dispatch({ type: 'ADD', payload: created });
    return created;
  }, []);

  const editExpense = useCallback((id, updates) => {
    const updated = updateExpense(id, updates);
    if (updated) {
      dispatch({ type: 'UPDATE', payload: updated });
    }
    return updated;
  }, []);

  const removeExpense = useCallback((id) => {
    const removed = deleteExpense(id);
    if (removed) {
      dispatch({ type: 'DELETE', payload: id });
    }
    return removed;
  }, []);

  const importExpenses = useCallback((validExpenses) => {
    const next = bulkImportExpenses(validExpenses);
    dispatch({ type: 'SET_ALL', payload: next });
    return next;
  }, []);

  const clearExpenses = useCallback(() => {
    clearAllExpenses();
    dispatch({ type: 'CLEAR' });
  }, []);

  return {
    expenses,
    addExpense,
    editExpense,
    removeExpense,
    importExpenses,
    clearExpenses,
  };
}
