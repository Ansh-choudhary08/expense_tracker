import { EmptyState } from './EmptyState.jsx';
import { ExpenseItem } from './ExpenseItem.jsx';

export function ExpenseList({
  expenses,
  hasAnyExpenses,
  currencySymbol,
  editingId,
  onEdit,
  onDelete,
  onResetFilters,
}) {
  if (expenses.length === 0) {
    return <EmptyState hasAnyExpenses={hasAnyExpenses} onResetFilters={onResetFilters} />;
  }

  return (
    <section className="expense-list" aria-label="Expense list">
      {expenses.map((expense) => (
        <ExpenseItem
          key={expense.id}
          expense={expense}
          currencySymbol={currencySymbol}
          isEditing={expense.id === editingId}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </section>
  );
}
