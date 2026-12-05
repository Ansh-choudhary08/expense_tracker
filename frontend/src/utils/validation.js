import { CATEGORIES } from './constants.js';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Checks whether a string is a valid calendar date in YYYY-MM-DD format.
 */
export function isValidDate(dateStr) {
  if (typeof dateStr !== 'string' || !DATE_PATTERN.test(dateStr)) {
    return false;
  }
  const [year, month, day] = dateStr.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

/**
 * Validates an expense form payload and returns { valid, errors }.
 */
export function validateExpenseInput({ title, amount, category, date, note }) {
  const errors = {};

  if (typeof title !== 'string' || title.trim().length === 0) {
    errors.title = 'Title is required.';
  } else if (title.trim().length > 100) {
    errors.title = 'Title must be 100 characters or fewer.';
  }

  const parsedAmount = Number(amount);
  if (amount === '' || amount === null || amount === undefined || !Number.isFinite(parsedAmount)) {
    errors.amount = 'Amount must be a valid number.';
  } else if (parsedAmount <= 0) {
    errors.amount = 'Amount must be greater than 0.';
  }

  if (!CATEGORIES.includes(category)) {
    errors.category = 'Please select a valid category.';
  }

  if (!isValidDate(date)) {
    errors.date = 'Please enter a valid date (YYYY-MM-DD).';
  }

  if (note !== undefined && typeof note === 'string' && note.trim().length > 500) {
    errors.note = 'Note must be 500 characters or fewer.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
