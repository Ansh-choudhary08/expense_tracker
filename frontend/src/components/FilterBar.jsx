import { CATEGORIES, SORT_FIELDS } from '../utils/constants.js';
import { MonthSelector } from './MonthSelector.jsx';
import { SearchBar } from './SearchBar.jsx';

export function FilterBar({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  startDate,
  onStartDateChange,
  endDate,
  onEndDateChange,
  selectedMonth,
  onMonthChange,
  availableMonths,
  sortBy,
  onSortByChange,
  sortOrder,
  onToggleSortOrder,
  hasActiveFilters,
  onResetFilters,
}) {
  return (
    <section className="card filter-card" aria-label="Search, filter, and sort expenses">
      <div className="filter-top-row">
        <SearchBar value={searchQuery} onChange={onSearchChange} />
        <MonthSelector
          months={availableMonths}
          selectedMonth={selectedMonth}
          onChange={onMonthChange}
        />
      </div>

      <div className="filter-controls">
        <div className="filter-field">
          <label htmlFor="filter-category">Category</label>
          <select
            id="filter-category"
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-field">
          <label htmlFor="filter-start-date">From</label>
          <input
            id="filter-start-date"
            type="date"
            value={startDate}
            onChange={(e) => onStartDateChange(e.target.value)}
          />
        </div>

        <div className="filter-field">
          <label htmlFor="filter-end-date">To</label>
          <input
            id="filter-end-date"
            type="date"
            value={endDate}
            onChange={(e) => onEndDateChange(e.target.value)}
          />
        </div>

        <div className="filter-field">
          <label htmlFor="sort-by">Sort by</label>
          <div className="sort-group">
            <select
              id="sort-by"
              value={sortBy}
              onChange={(e) => onSortByChange(e.target.value)}
            >
              {SORT_FIELDS.map((field) => (
                <option key={field.value} value={field.value}>
                  {field.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn-secondary btn-sort-dir"
              onClick={onToggleSortOrder}
              aria-label={`Sort direction: ${sortOrder === 'asc' ? 'Ascending' : 'Descending'}. Click to toggle.`}
              title={sortOrder === 'asc' ? 'Ascending' : 'Descending'}
            >
              {sortOrder === 'asc' ? '↑ Asc' : '↓ Desc'}
            </button>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="filter-reset">
            <button type="button" className="btn btn-secondary" onClick={onResetFilters}>
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
