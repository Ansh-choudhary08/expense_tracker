import { useCallback, useEffect, useMemo, useState } from 'react';
import { ConfirmDialog } from './components/ConfirmDialog.jsx';
import { ExpenseForm } from './components/ExpenseForm.jsx';
import { ExpenseList } from './components/ExpenseList.jsx';
import { FilterBar } from './components/FilterBar.jsx';
import { Header } from './components/Header.jsx';
import { LoginPage } from './components/LoginPage.jsx';
import { SummaryPanel } from './components/SummaryPanel.jsx';
import { Toast } from './components/Toast.jsx';
import { useAuth } from './hooks/useAuth.js';
import { useExpenses } from './hooks/useExpenses.js';
import { useTheme } from './hooks/useTheme.js';
import { DEFAULT_CURRENCY_SYMBOL } from './utils/constants.js';
import { downloadExpensesCsv, parseRawCsvRows } from './utils/csv.js';

const CURRENCY_STORAGE_KEY = 'expense_tracker_currency_v1';

export default function App() {
  const { user, loading: authLoading, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  // Sync URL path with authentication state
  useEffect(() => {
    if (authLoading) return;

    if (!user && window.location.pathname !== '/login') {
      window.history.replaceState(null, '', '/login');
    } else if (user && window.location.pathname === '/login') {
      window.history.replaceState(null, '', '/');
    }
  }, [authLoading, user]);

  if (authLoading) {
    return (
      <div className="auth-loading" role="status" aria-live="polite">
        Loading your workspace...
      </div>
    );
  }

  if (!user) {
    return <LoginPage theme={theme} onToggleTheme={toggleTheme} />;
  }

  return (
    <ExpenseDashboard
      key={user.id}
      user={user}
      logout={logout}
      theme={theme}
      onToggleTheme={toggleTheme}
    />
  );
}

function ExpenseDashboard({ user, logout, theme, onToggleTheme }) {
  const [currencySymbol, setCurrencySymbol] = useState(() => {
    return localStorage.getItem(CURRENCY_STORAGE_KEY) || DEFAULT_CURRENCY_SYMBOL;
  });

  const [editingExpense, setEditingExpense] = useState(null);
  const [confirmState, setConfirmState] = useState(null);
  const [toast, setToast] = useState(null);

  // Filter & sort state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');

  const showToast = useCallback((message, type = 'info') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  const handleApiError = useCallback(
    (message) => {
      showToast(message, 'error');
    },
    [showToast]
  );

  const {
    expenses,
    loading: expensesLoading,
    addExpense,
    editExpense,
    removeExpense,
    importExpenses,
    clearExpenses,
  } = useExpenses({
    enabled: Boolean(user),
    onError: handleApiError,
  });

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleCurrencyChange = useCallback((symbol) => {
    setCurrencySymbol(symbol);
    localStorage.setItem(CURRENCY_STORAGE_KEY, symbol);
  }, []);

  const availableMonths = useMemo(() => {
    const monthSet = new Set();
    for (const exp of expenses) {
      if (exp.date && exp.date.length >= 7) {
        monthSet.add(exp.date.slice(0, 7));
      }
    }
    return Array.from(monthSet).sort((a, b) => b.localeCompare(a));
  }, [expenses]);

  const filteredExpenses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = expenses.filter((exp) => {
      if (query) {
        const titleMatch = exp.title.toLowerCase().includes(query);
        const noteMatch = (exp.note || '').toLowerCase().includes(query);
        if (!titleMatch && !noteMatch) return false;
      }

      if (selectedMonth !== 'all' && !exp.date.startsWith(selectedMonth)) {
        return false;
      }

      if (selectedCategory !== 'all' && exp.category !== selectedCategory) {
        return false;
      }

      if (startDate && exp.date < startDate) {
        return false;
      }

      if (endDate && exp.date > endDate) {
        return false;
      }

      return true;
    });

    return filtered.sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'amount') {
        comparison = a.amount - b.amount;
      } else if (sortBy === 'title') {
        comparison = a.title.localeCompare(b.title);
      } else {
        comparison = a.date.localeCompare(b.date);
        if (comparison === 0) {
          comparison = (a.createdAt || '').localeCompare(b.createdAt || '');
        }
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [expenses, searchQuery, selectedMonth, selectedCategory, startDate, endDate, sortBy, sortOrder]);

  const summary = useMemo(() => {
    const categoryTotals = {};
    let totalAmount = 0;

    for (const exp of filteredExpenses) {
      totalAmount += exp.amount;
      categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
    }

    return {
      totalAmount,
      count: filteredExpenses.length,
      categoryTotals,
    };
  }, [filteredExpenses]);

  const hasActiveFilters = Boolean(
    searchQuery.trim() ||
      selectedMonth !== 'all' ||
      selectedCategory !== 'all' ||
      startDate ||
      endDate
  );

  const handleResetFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedMonth('all');
    setSelectedCategory('all');
    setStartDate('');
    setEndDate('');
  }, []);

  const handleToggleSortOrder = useCallback(() => {
    setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'));
  }, []);

  const handleSubmitExpense = useCallback(
    async (payload) => {
      try {
        if (editingExpense) {
          await editExpense(editingExpense.id, payload);
          setEditingExpense(null);
          showToast('Expense updated.', 'success');
        } else {
          await addExpense(payload);
          showToast('Expense added.', 'success');
        }
        return true;
      } catch {
        // Error toast already shown by useExpenses onError
        return false;
      }
    },
    [editingExpense, editExpense, addExpense, showToast]
  );

  const handleCancelEdit = useCallback(() => {
    setEditingExpense(null);
  }, []);

  const handleRequestDelete = useCallback((expense) => {
    setConfirmState({
      type: 'delete',
      expense,
      title: 'Delete Expense',
      message: `Are you sure you want to delete "${expense.title}"? This action cannot be undone.`,
      confirmLabel: 'Delete',
    });
  }, []);

  const handleRequestClearAll = useCallback(() => {
    setConfirmState({
      type: 'clearAll',
      title: 'Clear All Data',
      message: `Remove all ${expenses.length} recorded expenses? This cannot be undone.`,
      confirmLabel: 'Clear All',
    });
  }, [expenses.length]);

  const handleConfirmDialog = useCallback(async () => {
    if (!confirmState) return;

    try {
      if (confirmState.type === 'delete' && confirmState.expense) {
        const targetId = confirmState.expense.id;
        await removeExpense(targetId);
        if (editingExpense?.id === targetId) {
          setEditingExpense(null);
        }
        showToast('Expense deleted.', 'success');
      } else if (confirmState.type === 'clearAll') {
        await clearExpenses();
        setEditingExpense(null);
        handleResetFilters();
        showToast('All expenses cleared.', 'info');
      }
    } catch {
      // Error toast already shown by useExpenses onError
    } finally {
      setConfirmState(null);
    }
  }, [confirmState, removeExpense, editingExpense, clearExpenses, handleResetFilters, showToast]);

  const handleExportCsv = useCallback(() => {
    if (expenses.length === 0) return;
    downloadExpensesCsv(expenses);
    showToast(`Exported ${expenses.length} expenses to CSV.`, 'success');
  }, [expenses, showToast]);

  const handleImportCsvFile = useCallback(
    (file) => {
      const reader = new FileReader();
      reader.onload = async () => {
        const text = typeof reader.result === 'string' ? reader.result : '';
        const rows = parseRawCsvRows(text);

        if (rows.length === 0) {
          showToast('The selected CSV file is empty.', 'error');
          return;
        }

        try {
          const { importedCount, skippedCount } = await importExpenses(rows);
          if (importedCount > 0) {
            const skippedMsg = skippedCount > 0 ? ` (${skippedCount} invalid skipped)` : '';
            showToast(
              `Imported ${importedCount} ${importedCount === 1 ? 'expense' : 'expenses'}${skippedMsg}.`,
              'success'
            );
          } else {
            showToast(`No valid rows found (${skippedCount} invalid skipped).`, 'error');
          }
        } catch {
          // Error toast already shown by useExpenses onError
        }
      };
      reader.onerror = () => {
        showToast('Failed to read the CSV file.', 'error');
      };
      reader.readAsText(file);
    },
    [importExpenses, showToast]
  );

  const handleLogout = useCallback(async () => {
    try {
      await logout();
    } catch (err) {
      showToast(err.message || 'Failed to log out.', 'error');
    }
  }, [logout, showToast]);

  return (
    <div className="app-shell">
      <Header
        user={user}
        onLogout={handleLogout}
        theme={theme}
        onToggleTheme={onToggleTheme}
        currencySymbol={currencySymbol}
        onCurrencyChange={handleCurrencyChange}
        onExportCsv={handleExportCsv}
        onImportCsvFile={handleImportCsvFile}
        onRequestClearAll={handleRequestClearAll}
        hasExpenses={expenses.length > 0}
      />

      <main className="app-main">
        <aside className="sidebar-column">
          <ExpenseForm
            key={editingExpense?.id ?? 'new'}
            editingExpense={editingExpense}
            onSubmitExpense={handleSubmitExpense}
            onCancelEdit={handleCancelEdit}
            currencySymbol={currencySymbol}
          />
          <SummaryPanel
            totalAmount={summary.totalAmount}
            count={summary.count}
            categoryTotals={summary.categoryTotals}
            currencySymbol={currencySymbol}
          />
        </aside>

        <section className="content-column" aria-label="Expenses workspace">
          <FilterBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            startDate={startDate}
            onStartDateChange={setStartDate}
            endDate={endDate}
            onEndDateChange={setEndDate}
            selectedMonth={selectedMonth}
            onMonthChange={setSelectedMonth}
            availableMonths={availableMonths}
            sortBy={sortBy}
            onSortByChange={setSortBy}
            sortOrder={sortOrder}
            onToggleSortOrder={handleToggleSortOrder}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={handleResetFilters}
          />

          {expensesLoading ? (
            <div className="card empty-state" role="status" aria-live="polite">
              Loading expenses...
            </div>
          ) : (
            <ExpenseList
              expenses={filteredExpenses}
              hasAnyExpenses={expenses.length > 0}
              currencySymbol={currencySymbol}
              editingId={editingExpense?.id ?? null}
              onEdit={setEditingExpense}
              onDelete={handleRequestDelete}
              onResetFilters={handleResetFilters}
            />
          )}
        </section>
      </main>

      <ConfirmDialog
        isOpen={Boolean(confirmState)}
        title={confirmState?.title ?? ''}
        message={confirmState?.message ?? ''}
        confirmLabel={confirmState?.confirmLabel ?? 'Confirm'}
        onConfirm={handleConfirmDialog}
        onCancel={() => setConfirmState(null)}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
