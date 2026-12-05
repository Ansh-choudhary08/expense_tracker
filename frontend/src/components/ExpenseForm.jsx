import { useEffect, useRef, useState } from 'react';
import { CATEGORIES } from '../utils/constants.js';
import { getTodayISO } from '../utils/formatters.js';
import { validateExpenseInput } from '../utils/validation.js';

function createInitialForm(editingExpense) {
  if (editingExpense) {
    return {
      title: editingExpense.title,
      amount: String(editingExpense.amount),
      category: editingExpense.category,
      date: editingExpense.date,
      note: editingExpense.note ?? '',
    };
  }
  return {
    title: '',
    amount: '',
    category: CATEGORIES[0],
    date: getTodayISO(),
    note: '',
  };
}

export function ExpenseForm({ editingExpense, onSubmitExpense, onCancelEdit, currencySymbol }) {
  const [form, setForm] = useState(() => createInitialForm(editingExpense));
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const titleInputRef = useRef(null);

  useEffect(() => {
    if (editingExpense) {
      titleInputRef.current?.focus();
    }
  }, [editingExpense]);

  // Escape cancels editing when editingExpense is active
  useEffect(() => {
    if (!editingExpense) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCancelEdit();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [editingExpense, onCancelEdit]);

  const handleChange = (field) => (event) => {
    const value = event.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const { valid, errors: nextErrors } = validateExpenseInput(form);
    if (!valid) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const saved = await onSubmitExpense({
        title: form.title,
        amount: Number(form.amount),
        category: form.category,
        date: form.date,
        note: form.note,
      });

      if (saved !== false && !editingExpense) {
        setForm(createInitialForm(null));
        setErrors({});
        titleInputRef.current?.focus();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const isEditing = Boolean(editingExpense);

  return (
    <section className="card form-card" aria-labelledby="expense-form-heading">
      <div className="card-header">
        <h2 id="expense-form-heading" className="card-title">
          {isEditing ? 'Edit Expense' : 'Add New Expense'}
        </h2>
        {isEditing && (
          <span className="badge badge-editing" role="status">
            Editing mode (Esc to cancel)
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} noValidate className="expense-form">
        <div className="form-group">
          <label htmlFor="expense-title">Title</label>
          <input
            ref={titleInputRef}
            id="expense-title"
            name="title"
            type="text"
            placeholder="e.g., Coffee & Snacks"
            value={form.title}
            onChange={handleChange('title')}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'expense-title-error' : undefined}
            required
          />
          {errors.title && (
            <span id="expense-title-error" className="field-error" role="alert">
              {errors.title}
            </span>
          )}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="expense-amount">Amount ({currencySymbol})</label>
            <input
              id="expense-amount"
              name="amount"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              value={form.amount}
              onChange={handleChange('amount')}
              aria-invalid={Boolean(errors.amount)}
              aria-describedby={errors.amount ? 'expense-amount-error' : undefined}
              required
            />
            {errors.amount && (
              <span id="expense-amount-error" className="field-error" role="alert">
                {errors.amount}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="expense-category">Category</label>
            <select
              id="expense-category"
              name="category"
              value={form.category}
              onChange={handleChange('category')}
              aria-invalid={Boolean(errors.category)}
              aria-describedby={errors.category ? 'expense-category-error' : undefined}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && (
              <span id="expense-category-error" className="field-error" role="alert">
                {errors.category}
              </span>
            )}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="expense-date">Date</label>
          <input
            id="expense-date"
            name="date"
            type="date"
            value={form.date}
            onChange={handleChange('date')}
            aria-invalid={Boolean(errors.date)}
            aria-describedby={errors.date ? 'expense-date-error' : undefined}
            required
          />
          {errors.date && (
            <span id="expense-date-error" className="field-error" role="alert">
              {errors.date}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="expense-note">Note (optional)</label>
          <input
            id="expense-note"
            name="note"
            type="text"
            placeholder="Add extra details..."
            value={form.note}
            onChange={handleChange('note')}
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting
              ? isEditing
                ? 'Saving...'
                : 'Adding...'
              : isEditing
                ? 'Save Changes'
                : 'Add Expense'}
          </button>
          {isEditing && (
            <button type="button" className="btn btn-secondary" onClick={onCancelEdit} disabled={submitting}>
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
