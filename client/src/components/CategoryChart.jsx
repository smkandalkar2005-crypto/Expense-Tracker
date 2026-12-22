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
    return <p className="status-message">No category spending to show.</p>;
  }

  return (
    <section className="dashboard-section">
      <h2>Spending by category</h2>
      <div className="category-chart">
        {categories.map((category) => {
          const barWidth =
            largestCategory > 0
              ? (category.total / largestCategory) * 100
              : 0;
          const percentage =
            allTimeTotal > 0 ? (category.total / allTimeTotal) * 100 : 0;

          return (
            <div className="category-row" key={category.category}>
              <div className="category-label">
                <span>{category.category}</span>
                <span>{formatCurrency(category.total)}</span>
              </div>
              <div className="category-bar-track">
                <div
                  className="category-bar"
                  style={{ width: `${barWidth}%` }}
                />
              </div>
              <span className="category-percentage">
                {percentage.toFixed(1)}% of all-time spending
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default CategoryChart;
