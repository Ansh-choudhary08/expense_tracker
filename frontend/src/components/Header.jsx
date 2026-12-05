import { useRef } from 'react';
import { CURRENCY_OPTIONS } from '../utils/constants.js';

export function Header({
  user,
  onLogout,
  theme,
  onToggleTheme,
  currencySymbol,
  onCurrencyChange,
  onExportCsv,
  onImportCsvFile,
  onRequestClearAll,
  hasExpenses,
}) {
  const fileInputRef = useRef(null);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      onImportCsvFile(file);
      // Reset so selecting the same file again still triggers onChange
      event.target.value = '';
    }
  };

  return (
    <header className="app-header">
      <div className="header-brand">
        <span className="brand-badge" aria-hidden="true">
          {currencySymbol}
        </span>
        <div>
          <h1 className="app-title">Expense Tracker</h1>
          <p className="app-subtitle">Track daily spending, filter insights &amp; export CSV</p>
        </div>
      </div>

      <div className="header-actions">
        <div className="currency-picker">
          <label htmlFor="currency-select" className="sr-only">
            Currency symbol
          </label>
          <select
            id="currency-select"
            value={currencySymbol}
            onChange={(e) => onCurrencyChange(e.target.value)}
            aria-label="Currency symbol"
            className="select-compact"
          >
            {CURRENCY_OPTIONS.map((sym) => (
              <option key={sym} value={sym}>
                {sym}
              </option>
            ))}
          </select>
        </div>

        <input
          ref={fileInputRef}
          id="csv-import-input"
          type="file"
          accept=".csv,text/csv"
          onChange={handleFileChange}
          className="sr-only"
          aria-label="Import expenses from CSV"
        />
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => fileInputRef.current?.click()}
        >
          Import CSV
        </button>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={onExportCsv}
          disabled={!hasExpenses}
        >
          Export CSV
        </button>

        <button
          type="button"
          className="btn btn-danger-outline"
          onClick={onRequestClearAll}
          disabled={!hasExpenses}
        >
          Clear all data
        </button>

        <button
          type="button"
          className="btn btn-icon"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
        </button>

        {user && (
          <div className="user-pill">
            <span className="user-name" title={user.email}>
              {user.name}
            </span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
