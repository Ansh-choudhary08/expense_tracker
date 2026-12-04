export function SearchBar({ value, onChange }) {
  return (
    <div className="search-bar">
      <label htmlFor="expense-search" className="sr-only">
        Search expenses by title or note
      </label>
      <input
        id="expense-search"
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search by title or note..."
        aria-label="Search expenses by title or note"
      />
      {value && (
        <button
          type="button"
          className="btn-clear-inline"
          onClick={() => onChange('')}
          aria-label="Clear search"
        >
          ×
        </button>
      )}
    </div>
  );
}
