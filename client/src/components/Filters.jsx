const categories = [
  "Food",
  "Transport",
  "Rent",
  "Bills",
  "Shopping",
  "Health",
  "Other",
];

function Filters({ filters, onChange, onClear }) {
  return (
    <section className="filters-panel" aria-label="Filter expenses">
      <div className="filter-field">
        <label htmlFor="filter-category">Category</label>
        <select
          id="filter-category"
          value={filters.category}
          onChange={(event) => onChange("category", event.target.value)}
        >
          <option value="">All</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>
      <div className="filter-field">
        <label htmlFor="filter-from">From</label>
        <input
          id="filter-from"
          type="date"
          value={filters.from}
          onChange={(event) => onChange("from", event.target.value)}
        />
      </div>
      <div className="filter-field">
        <label htmlFor="filter-to">To</label>
        <input
          id="filter-to"
          type="date"
          value={filters.to}
          onChange={(event) => onChange("to", event.target.value)}
        />
      </div>
      <div className="filter-field search-field">
        <label htmlFor="filter-search">Search title</label>
        <input
          id="filter-search"
          type="search"
          value={filters.search}
          onChange={(event) => onChange("search", event.target.value)}
          placeholder="Search expenses"
        />
      </div>
      <button type="button" className="secondary-button" onClick={onClear}>
        Clear filters
      </button>
    </section>
  );
}

export default Filters;
