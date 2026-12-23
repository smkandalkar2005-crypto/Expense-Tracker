import { InboxIcon } from "./Icons";

const formatCurrency = (amount) =>
  Number(amount || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });

function CategoryChart({ categories, allTimeTotal }) {
  const largestCategory = Math.max(
    0,
    ...categories.map((category) => category.total)
  );

  if (categories.length === 0) {
    return (
      <section className="dashboard-section" aria-labelledby="category-spending-heading">
        <div className="section-header">
          <h2 id="category-spending-heading">Spending by category</h2>
        </div>
        <div className="state-card">
          <InboxIcon />
          <p>No category spending to show.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="dashboard-section" aria-labelledby="category-spending-heading">
      <div className="section-header">
        <h2 id="category-spending-heading">Spending by category</h2>
        <p className="section-subtitle">
          Breakdown across all recorded expenses.
        </p>
      </div>
      <div className="category-chart">
        {categories.map((category) => {
          const barWidth =
            largestCategory > 0
              ? (category.total / largestCategory) * 100
              : 0;
          const percentage =
            allTimeTotal > 0 ? (category.total / allTimeTotal) * 100 : 0;

          return (
            <div
              className="category-row"
              data-category={category.category}
              key={category.category}
            >
              <div className="category-label">
                <span className="category-name">
                  <span className="category-dot" aria-hidden="true" />
                  {category.category}
                </span>
                <span className="category-amount">
                  {formatCurrency(category.total)}
                </span>
              </div>
              <div
                className="category-bar-track"
                role="progressbar"
                aria-label={`${category.category} spending share`}
                aria-valuenow={Number(percentage.toFixed(1))}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="category-bar"
                  style={{ width: `${barWidth}%` }}
                />
              </div>
              <div className="category-meta">
                <span>{percentage.toFixed(1)}% of all-time spending</span>
                {category.count !== undefined && (
                  <span>
                    {category.count}{" "}
                    {category.count === 1 ? "expense" : "expenses"}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default CategoryChart;
