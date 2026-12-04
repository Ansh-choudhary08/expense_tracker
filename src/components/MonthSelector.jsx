import { formatMonthLabel } from '../utils/formatters.js';

export function MonthSelector({ months, selectedMonth, onChange }) {
  return (
    <div className="month-selector">
      <label htmlFor="month-select">Month</label>
      <select
        id="month-select"
        value={selectedMonth}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="all">All Months</option>
        {months.map((monthKey) => (
          <option key={monthKey} value={monthKey}>
            {formatMonthLabel(monthKey)}
          </option>
        ))}
      </select>
    </div>
  );
}
