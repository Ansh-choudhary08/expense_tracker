import { formatCurrency, formatDate } from '../utils/formatters.js';

export function ExpenseItem({ expense, currencySymbol, isEditing, onEdit, onDelete }) {
  const categorySlug = expense.category.toLowerCase();

  return (
    <article className={`expense-item ${isEditing ? 'is-editing' : ''}`}>
      <div className="expense-main">
        <div className="expense-top">
          <h3 className="expense-title">{expense.title}</h3>
          <span className={`category-badge cat-${categorySlug}`}>{expense.category}</span>
        </div>

        <div className="expense-meta">
          <time dateTime={expense.date}>{formatDate(expense.date)}</time>
          {expense.note && <p className="expense-note">{expense.note}</p>}
        </div>
      </div>

      <div className="expense-aside">
        <strong className="expense-amount">
          {formatCurrency(expense.amount, currencySymbol)}
        </strong>
        <div className="expense-actions">
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            onClick={() => onEdit(expense)}
            aria-label={`Edit ${expense.title}`}
          >
            Edit
          </button>
          <button
            type="button"
            className="btn btn-sm btn-danger"
            onClick={() => onDelete(expense)}
            aria-label={`Delete ${expense.title}`}
          >
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}
