import { CATEGORIES } from '../utils/constants.js';
import { formatCurrency } from '../utils/formatters.js';

export function SummaryPanel({ totalAmount, count, categoryTotals, currencySymbol }) {
  const activeCategories = CATEGORIES.filter((cat) => (categoryTotals[cat] || 0) > 0);

  return (
    <section className="card summary-card" aria-labelledby="summary-heading">
      <div className="card-header">
        <h2 id="summary-heading" className="card-title">
          Summary
        </h2>
        <span className="summary-count">
          {count} {count === 1 ? 'expense' : 'expenses'}
        </span>
      </div>

      <div className="summary-total-box">
        <span className="summary-total-label">Total Spent</span>
        <strong className="summary-total-value">
          {formatCurrency(totalAmount, currencySymbol)}
        </strong>
      </div>

      {activeCategories.length > 0 && (
        <div className="category-breakdown">
          <h3 className="breakdown-heading">By Category</h3>
          <ul className="breakdown-list">
            {activeCategories.map((category) => {
              const amount = categoryTotals[category] || 0;
              const pct = totalAmount > 0 ? Math.round((amount / totalAmount) * 100) : 0;

              return (
                <li key={category} className="breakdown-item">
                  <div className="breakdown-meta">
                    <span className={`category-dot cat-${category.toLowerCase()}`} aria-hidden="true" />
                    <span className="breakdown-name">{category}</span>
                    <span className="breakdown-amount">
                      {formatCurrency(amount, currencySymbol)}
                    </span>
                  </div>
                  <div className="breakdown-bar-track" aria-hidden="true">
                    <div
                      className={`breakdown-bar-fill cat-${category.toLowerCase()}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
