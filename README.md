# Expense Tracker

A dynamic CRUD Expense Tracker built with React, Vite, plain CSS, and `localStorage` persistence—no backend required.

## Setup

```bash
cd expense-tracker
npm install
npm run dev
```

Other available scripts:

- `npm run build` — build for production
- `npm run preview` — preview the production build
- `npm test` — run Vitest unit tests
- `npm run lint` — run oxlint

## Features

- **Full CRUD**: Create, read, update (in-place with `updatedAt` timestamp), and delete expenses with confirmation dialogs.
- **Validation & Accessibility**: Inline field validation (non-empty title, positive amount, valid `YYYY-MM-DD` date), keyboard support (`Enter` to submit, `Escape` to cancel edit or close dialogs), `aria-*` attributes, and focus management.
- **Live Search, Filter & Sort**: Derived via `useMemo`—filter by title/note, month, category (`Food`, `Transport`, `Shopping`, `Bills`, `Entertainment`, `Health`, `Other`), and start/end date range; sort by date, amount, or title (ascending/descending).
- **Live Summary Panel**: Total spent, expense count, and per-category breakdown with visual progress bars that update live with active filters.
- **Configurable Currency & Theme**: `Intl.NumberFormat` currency formatting defaulting to `₹` (switchable between `₹`, `$`, `€`, `£`, `¥`) and persistent Light/Dark mode.
- **CSV Export & Import**: Export all expenses to `expenses.csv`; import CSV files with row-by-row validation that skips invalid rows and reports counts via toast notifications.
- **First-Run Sample Data & Clear All**: Seeds 4 sample expenses on first run and provides a confirmed "Clear all data" action.

## Project Structure

```text
expense-tracker/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── App.jsx
    ├── main.jsx
    ├── index.css
    ├── data/
    │   └── expenseStorage.js    # localStorage CRUD, seeding, bulk import, clear
    ├── hooks/
    │   ├── useExpenses.js       # Reducer-backed state synced with expenseStorage
    │   └── useTheme.js          # Light/dark theme persisted in localStorage
    ├── utils/
    │   ├── constants.js         # Categories, currency options, sort fields
    │   ├── formatters.js        # Intl currency, date, and month formatters
    │   ├── validation.js        # Expense & date validation helpers
    │   └── csv.js               # CSV serialization, download, and validated parser
    ├── components/
    │   ├── Header.jsx
    │   ├── ExpenseForm.jsx
    │   ├── ExpenseList.jsx
    │   ├── ExpenseItem.jsx
    │   ├── FilterBar.jsx
    │   ├── SearchBar.jsx
    │   ├── MonthSelector.jsx
    │   ├── SummaryPanel.jsx
    │   ├── EmptyState.jsx
    │   ├── Toast.jsx
    │   └── ConfirmDialog.jsx
    └── tests/
        ├── expenseStorage.test.js
        └── utils.test.js
```
