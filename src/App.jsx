import { useCallback, useEffect, useMemo, useState } from 'react';
import { ConfirmDialog } from './components/ConfirmDialog.jsx';
import { ExpenseForm } from './components/ExpenseForm.jsx';
import { ExpenseList } from './components/ExpenseList.jsx';
import { FilterBar } from './components/FilterBar.jsx';
import { Header } from './components/Header.jsx';
import { SummaryPanel } from './components/SummaryPanel.jsx';
import { Toast } from './components/Toast.jsx';
import { useExpenses } from './hooks/useExpenses.js';
import { useTheme } from './hooks/useTheme.js';
import { DEFAULT_CURRENCY_SYMBOL } from './utils/constants.js';
import { downloadExpensesCsv, parseExpensesCsv } from './utils/csv.js';

const CURRENCY_STORAGE_KEY = 'expense_tracker_currency_v1';

export default function App() {
  const { expenses, addExpense, editExpense, removeExpense, importExpenses, clearExpenses } =
    useExpenses();
  const { theme, toggleTheme } = useTheme();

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
    (payload) => {
      if (editingExpense) {
        editExpense(editingExpense.id, payload);
        setEditingExpense(null);
        showToast('Expense updated.', 'success');
      } else {
        addExpense(payload);
        showToast('Expense added.', 'success');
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

  const handleConfirmDialog = useCallback(() => {
    if (!confirmState) return;

    if (confirmState.type === 'delete' && confirmState.expense) {
      const targetId = confirmState.expense.id;
      removeExpense(targetId);
      if (editingExpense?.id === targetId) {
        setEditingExpense(null);
      }
      showToast('Expense deleted.', 'success');
    } else if (confirmState.type === 'clearAll') {
      clearExpenses();
      setEditingExpense(null);
      handleResetFilters();
      showToast('All expenses cleared.', 'info');
    }

    setConfirmState(null);
  }, [confirmState, removeExpense, editingExpense, clearExpenses, handleResetFilters, showToast]);

  const handleExportCsv = useCallback(() => {
    if (expenses.length === 0) return;
    downloadExpensesCsv(expenses);
    showToast(`Exported ${expenses.length} expenses to CSV.`, 'success');
  }, [expenses, showToast]);

  const handleImportCsvFile = useCallback(
    (file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const text = typeof reader.result === 'string' ? reader.result : '';
        const { validExpenses, skippedCount } = parseExpensesCsv(text);

        if (validExpenses.length > 0) {
          importExpenses(validExpenses);
          const skippedMsg = skippedCount > 0 ? ` (${skippedCount} invalid skipped)` : '';
          showToast(
            `Imported ${validExpenses.length} ${validExpenses.length === 1 ? 'expense' : 'expenses'}${skippedMsg}.`,
            'success'
          );
        } else {
          showToast(
            skippedCount > 0
              ? `No valid rows found (${skippedCount} invalid skipped).`
              : 'The selected CSV file is empty.',
            'error'
          );
        }
      };
      reader.onerror = () => {
        showToast('Failed to read the CSV file.', 'error');
      };
      reader.readAsText(file);
    },
    [importExpenses, showToast]
  );

  return (
    <div className="app-shell">
      <Header
        theme={theme}
        onToggleTheme={toggleTheme}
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

          <ExpenseList
            expenses={filteredExpenses}
            hasAnyExpenses={expenses.length > 0}
            currencySymbol={currencySymbol}
            editingId={editingExpense?.id ?? null}
            onEdit={setEditingExpense}
            onDelete={handleRequestDelete}
            onResetFilters={handleResetFilters}
          />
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
