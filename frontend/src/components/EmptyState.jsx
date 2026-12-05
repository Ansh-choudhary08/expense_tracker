export function EmptyState({ hasAnyExpenses, onResetFilters }) {
  return (
    <div className="card empty-state" role="status">
      <p className="empty-icon" aria-hidden="true">
        {hasAnyExpenses ? '🔍' : '🧾'}
      </p>
      <h3 className="empty-title">
        {hasAnyExpenses ? 'No matching expenses' : 'No expenses recorded yet'}
      </h3>
      <p className="empty-description">
        {hasAnyExpenses
          ? 'Try adjusting your search query, month, category, or date range.'
          : 'Add your first expense using the form or import a CSV file.'}
      </p>
      {hasAnyExpenses && onResetFilters && (
        <button type="button" className="btn btn-secondary" onClick={onResetFilters}>
          Reset Filters
        </button>
      )}
    </div>
  );
}
