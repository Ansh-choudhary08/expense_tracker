import { describe, expect, it } from 'vitest';
import { expensesToCsv, parseExpensesCsv } from '../utils/csv.js';
import { formatCurrency, formatDate, formatMonthLabel } from '../utils/formatters.js';
import { isValidDate, validateExpenseInput } from '../utils/validation.js';

describe('formatters', () => {
  it('formats currency with default ₹ symbol and configurable symbols', () => {
    expect(formatCurrency(1234.5)).toBe('₹1,234.50');
    expect(formatCurrency(1234.5, '$')).toBe('$1,234.50');
    expect(formatCurrency(100000, '₹')).toBe('₹1,00,000.00');
  });

  it('formats ISO dates and month labels', () => {
    expect(formatDate('2026-12-03')).toBe('03 Dec 2026');
    expect(formatMonthLabel('2026-12')).toBe('December 2026');
  });
});

describe('validation', () => {
  it('validates calendar dates strictly', () => {
    expect(isValidDate('2026-12-03')).toBe(true);
    expect(isValidDate('2026-02-30')).toBe(false);
    expect(isValidDate('12/03/2026')).toBe(false);
  });

  it('returns field errors for invalid expense input', () => {
    const result = validateExpenseInput({
      title: '   ',
      amount: -10,
      category: 'InvalidCat',
      date: 'bad-date',
    });

    expect(result.valid).toBe(false);
    expect(result.errors.title).toBeTruthy();
    expect(result.errors.amount).toBeTruthy();
    expect(result.errors.category).toBeTruthy();
    expect(result.errors.date).toBeTruthy();
  });

  it('passes valid expense input', () => {
    const result = validateExpenseInput({
      title: 'Lunch',
      amount: '250.5',
      category: 'Food',
      date: '2026-12-03',
    });

    expect(result.valid).toBe(true);
    expect(result.errors).toEqual({});
  });
});

describe('csv helpers', () => {
  it('serializes expenses to CSV and parses valid rows while skipping invalid ones', () => {
    const sample = [
      {
        id: '1',
        title: 'Coffee, Large',
        amount: 180,
        category: 'Food',
        date: '2026-12-03',
        note: 'With "oat" milk',
        createdAt: '2026-12-03T10:00:00.000Z',
        updatedAt: '2026-12-03T10:00:00.000Z',
      },
    ];

    const csv = expensesToCsv(sample);
    const withInvalidRow = `${csv}\r\n2,,0,Food,2026-12-03,Missing title,,`;
    const { validExpenses, skippedCount } = parseExpensesCsv(withInvalidRow);

    expect(validExpenses).toHaveLength(1);
    expect(validExpenses[0].title).toBe('Coffee, Large');
    expect(validExpenses[0].note).toBe('With "oat" milk');
    expect(skippedCount).toBe(1);
  });
});
