const formatCurrency = (amount) =>
  Number(amount || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });

const formatMonth = (month) => {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(Date.UTC(year, monthNumber - 1, 1)).toLocaleDateString(
    "en-IN",
    { month: "long", year: "numeric", timeZone: "UTC" }
  );
};

function SummaryCards({ summary }) {
  const topCategory = summary.byCategory[0];

  return (
    <section className="summary-cards" aria-label="Expense summary">
      <article className="summary-card">
        <h2>Spent this month</h2>
        <p className="summary-value">
          {formatCurrency(summary.thisMonth.amount)}
        </p>
        <p>
          {formatMonth(summary.thisMonth.month)} · {summary.thisMonth.count}{" "}
          expenses
        </p>
      </article>
      <article className="summary-card">
        <h2>All-time total</h2>
        <p className="summary-value">{formatCurrency(summary.total.amount)}</p>
        <p>{summary.total.count} expenses</p>
      </article>
      <article className="summary-card">
        <h2>Top category</h2>
        <p className="summary-value">{topCategory?.category || "-"}</p>
        <p>{topCategory ? formatCurrency(topCategory.total) : "-"}</p>
      </article>
    </section>
  );
}

export default SummaryCards;
