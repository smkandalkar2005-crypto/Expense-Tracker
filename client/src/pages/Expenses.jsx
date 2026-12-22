import { useEffect, useState } from "react";
import { getExpenses } from "../api/expenses";
import ExpenseList from "../components/ExpenseList";

function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchExpenses = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getExpenses({ limit: 100 });
      setExpenses(response.data);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;

    getExpenses({ limit: 100 })
      .then((response) => {
        if (!ignore) {
          setExpenses(response.data);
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
  }, []);

  return (
    <main className="app-container">
      <h1>Expenses</h1>
      <ExpenseList
        expenses={expenses}
        loading={loading}
        error={error}
        onRetry={fetchExpenses}
      />
    </main>
  );
}

export default Expenses;
