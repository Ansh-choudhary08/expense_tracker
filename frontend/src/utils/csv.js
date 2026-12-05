import { CATEGORIES } from './constants.js';
import { validateExpenseInput } from './validation.js';

const CSV_HEADERS = ['id', 'title', 'amount', 'category', 'date', 'note', 'createdAt', 'updatedAt'];

function escapeCsvCell(value) {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Serializes an array of expense objects to a CSV string.
 */
export function expensesToCsv(expenses) {
  const rows = [CSV_HEADERS.join(',')];
  for (const exp of expenses) {
    rows.push(
      [
        escapeCsvCell(exp.id),
        escapeCsvCell(exp.title),
        escapeCsvCell(exp.amount),
        escapeCsvCell(exp.category),
        escapeCsvCell(exp.date),
        escapeCsvCell(exp.note ?? ''),
        escapeCsvCell(exp.createdAt),
        escapeCsvCell(exp.updatedAt),
      ].join(',')
    );
  }
  return rows.join('\r\n');
}

/**
 * Triggers a browser download of all expenses as a CSV file.
 */
export function downloadExpensesCsv(expenses, filename = 'expenses.csv') {
  const csvContent = expensesToCsv(expenses);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Parses a single CSV line respecting quoted fields and escaped quotes ("").
 */
function parseCsvLine(line) {
  const cells = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      cells.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current);
  return cells;
}

/**
 * Parses CSV text into raw row objects without filtering invalid rows.
 */
export function parseRawCsvRows(csvText) {
  if (typeof csvText !== 'string' || !csvText.trim()) {
    return [];
  }

  const lines = csvText
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0);

  if (lines.length === 0) {
    return [];
  }

  const headerCells = parseCsvLine(lines[0]).map((h) => h.trim().toLowerCase());
  const hasHeader =
    headerCells.includes('title') &&
    headerCells.includes('amount') &&
    headerCells.includes('date');

  const dataLines = hasHeader ? lines.slice(1) : lines;

  const colIndex = hasHeader
    ? {
        title: headerCells.indexOf('title'),
        amount: headerCells.indexOf('amount'),
        category: headerCells.indexOf('category'),
        date: headerCells.indexOf('date'),
        note: headerCells.indexOf('note'),
      }
    : { title: 0, amount: 1, category: 2, date: 3, note: 4 };

  return dataLines.map((line) => {
    const cells = parseCsvLine(line);
    const title = (cells[colIndex.title] ?? '').trim();
    const rawAmount = (cells[colIndex.amount] ?? '').trim();
    const rawCategory = colIndex.category >= 0 ? (cells[colIndex.category] ?? '').trim() : 'Other';
    const category = CATEGORIES.includes(rawCategory) ? rawCategory : rawCategory || 'Other';
    const date = (cells[colIndex.date] ?? '').trim();
    const note = colIndex.note >= 0 ? (cells[colIndex.note] ?? '').trim() : '';

    return {
      title,
      amount: rawAmount,
      category,
      date,
      note,
    };
  });
}

/**
 * Parses CSV text into validated expense records.
 * Supports either full exported headers or minimal (title,amount,category,date,note) headers.
 * Returns { validExpenses, skippedCount }.
 */
export function parseExpensesCsv(csvText) {
  const rawRows = parseRawCsvRows(csvText);
  if (rawRows.length === 0) {
    return { validExpenses: [], skippedCount: 0 };
  }

  const validExpenses = [];
  let skippedCount = 0;

  for (const row of rawRows) {
    const { valid } = validateExpenseInput({
      title: row.title,
      amount: row.amount,
      category: row.category,
      date: row.date,
    });

    if (!valid) {
      skippedCount += 1;
      continue;
    }

    const now = new Date().toISOString();
    validExpenses.push({
      id: crypto.randomUUID(),
      title: row.title,
      amount: Number(Number(row.amount).toFixed(2)),
      category: row.category,
      date: row.date,
      note: row.note,
      createdAt: now,
      updatedAt: now,
    });
  }

  return { validExpenses, skippedCount };
}
