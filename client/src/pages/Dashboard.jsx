import { useEffect, useState } from "react";
import { getSummary } from "../api/expenses";
import CategoryChart from "../components/CategoryChart";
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

  if (loading) {
    return (
      <main className="app-container">
        <h1>Dashboard</h1>
        <p className="status-message">Loading dashboard...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="app-container">
        <h1>Dashboard</h1>
        <div className="error-state" role="alert">
          <p>{error}</p>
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
        <h1>Dashboard</h1>
        <p className="status-message">
          Add an expense to see your dashboard
        </p>
      </main>
    );
  }

  const newestFirstMonths = [...summary.byMonth].sort(
    (first, second) =>
      second.year - first.year || second.month - first.month
  );

  return (
    <main className="app-container">
      <h1>Dashboard</h1>
      <SummaryCards summary={summary} />
      <CategoryChart
        categories={summary.byCategory}
        allTimeTotal={summary.total.amount}
      />
      <section className="dashboard-section">
        <h2>Monthly spending</h2>
        {newestFirstMonths.length === 0 ? (
          <p className="status-message">No monthly spending to show.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Expenses</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {newestFirstMonths.map(({ year, month, total, count }) => (
                  <tr key={`${year}-${month}`}>
                    <td>{formatMonth(year, month)}</td>
                    <td>{count}</td>
                    <td>{formatCurrency(total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default Dashboard;
