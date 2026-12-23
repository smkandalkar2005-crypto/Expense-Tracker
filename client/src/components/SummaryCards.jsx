import { CalendarIcon, TagIcon, WalletIcon } from "./Icons";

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
        <div className="summary-card-header">
          <h2>Spent This Month</h2>
          <span className="summary-icon">
            <CalendarIcon />
          </span>
        </div>
        <p className="summary-value">
          {formatCurrency(summary.thisMonth.amount)}
        </p>
        <p className="summary-meta">
          {formatMonth(summary.thisMonth.month)} · {summary.thisMonth.count}{" "}
          {summary.thisMonth.count === 1 ? "expense" : "expenses"}
        </p>
      </article>

      <article className="summary-card">
        <div className="summary-card-header">
          <h2>All-Time Spending</h2>
          <span className="summary-icon icon-emerald">
            <WalletIcon />
          </span>
        </div>
        <p className="summary-value">{formatCurrency(summary.total.amount)}</p>
        <p className="summary-meta">
          {summary.total.count}{" "}
          {summary.total.count === 1 ? "expense" : "expenses"} recorded
        </p>
      </article>

      <article className="summary-card">
        <div className="summary-card-header">
          <h2>Top Spending Category</h2>
          <span className="summary-icon icon-amber">
            <TagIcon />
          </span>
        </div>
        <p className="summary-value">{topCategory?.category || "-"}</p>
        <p className="summary-meta">
          {topCategory
            ? `${formatCurrency(topCategory.total)}${
                topCategory.count !== undefined
                  ? ` · ${topCategory.count} ${
                      topCategory.count === 1 ? "expense" : "expenses"
                    }`
                  : ""
              }`
            : "No category yet"}
        </p>
      </article>
    </section>
  );
}

export default SummaryCards;
