import { useEffect, useState } from "react";
import { getSummary } from "../api/expenses";
import CategoryChart from "../components/CategoryChart";
import { AlertCircleIcon, InboxIcon } from "../components/Icons";
import SummaryCards from "../components/SummaryCards";

const formatCurrency = (amount) =>
  Number(amount || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });

const formatMonth = (year, month) =>
  new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    getSummary()
      .then((response) => {
        if (!ignore) {
          setSummary(response.data);
        }
      })
      .catch((requestError) => {
        if (!ignore) {
          setError(requestError.message);
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [retryKey]);

  const retry = () => {
    setLoading(true);
    setError("");
    setRetryKey((key) => key + 1);
  };

  const renderHeader = () => (
    <header className="page-header">
      <h1>Dashboard</h1>
      <p className="page-subtitle">
        Overview of your spending habits, categories, and monthly totals.
      </p>
    </header>
  );

  if (loading) {
    return (
      <main className="app-container">
        {renderHeader()}
        <div className="state-card" role="status">
          <div className="loading-spinner" aria-hidden="true" />
          <p>Loading dashboard...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="app-container">
        {renderHeader()}
        <div className="error-state" role="alert">
          <div className="error-state-content">
            <AlertCircleIcon />
            <p>{error}</p>
          </div>
          <button type="button" onClick={retry}>
            Retry
          </button>
        </div>
      </main>
    );
  }

  if (!summary || summary.total.count === 0) {
    return (
      <main className="app-container">
        {renderHeader()}
        <div className="state-card">
          <InboxIcon />
          <strong>No spending data yet</strong>
          <p>Add an expense to see your dashboard summary and breakdowns.</p>
        </div>
      </main>
    );
  }

  const newestFirstMonths = [...summary.byMonth].sort(
    (first, second) =>
      second.year - first.year || second.month - first.month
  );

  return (
    <main className="app-container">
      {renderHeader()}
      <SummaryCards summary={summary} />
      <div className="dashboard-grid">
        <CategoryChart
          categories={summary.byCategory}
          allTimeTotal={summary.total.amount}
        />
        <section className="dashboard-section" aria-labelledby="monthly-spending-heading">
          <div className="section-header">
            <h2 id="monthly-spending-heading">Monthly spending</h2>
            <p className="section-subtitle">
              Recorded expense totals ordered from newest to oldest.
            </p>
          </div>
          {newestFirstMonths.length === 0 ? (
            <div className="state-card">
              <InboxIcon />
              <p>No monthly spending to show.</p>
            </div>
          ) : (
            <div
              className="table-wrapper"
              tabIndex={0}
              role="region"
              aria-labelledby="monthly-spending-heading"
            >
              <table>
                <thead>
                  <tr>
                    <th>Month</th>
                    <th className="col-numeric">Expenses</th>
                    <th className="col-numeric">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {newestFirstMonths.map(({ year, month, total, count }) => (
                    <tr key={`${year}-${month}`}>
                      <td className="col-title">{formatMonth(year, month)}</td>
                      <td className="col-numeric">{count}</td>
                      <td className="col-numeric col-amount">
                        {formatCurrency(total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default Dashboard;
