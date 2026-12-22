import { useCallback, useEffect, useRef, useState } from "react";
import {
  createExpense,
  getExpenses,
  updateExpense,
} from "../api/expenses";
import ExpenseForm from "../components/ExpenseForm";
import ExpenseList from "../components/ExpenseList";

function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingExpense, setEditingExpense] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const successTimer = useRef(null);

  const fetchExpenses = useCallback(async () => {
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
  }, []);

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
      if (successTimer.current) {
        clearTimeout(successTimer.current);
      }
    };
  }, [fetchExpenses]);

  const handleSubmit = async (data) => {
    setSubmitting(true);
    try {
      if (editingExpense) {
        await updateExpense(editingExpense._id, data);
      } else {
        await createExpense(data);
      }

      setEditingExpense(null);
      setSuccessMessage(
        editingExpense ? "Expense updated successfully." : "Expense added successfully."
      );
      if (successTimer.current) {
        clearTimeout(successTimer.current);
      }
      successTimer.current = setTimeout(() => setSuccessMessage(""), 3000);
      await fetchExpenses();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="app-container">
      <h1>Expenses</h1>
      {successMessage && (
        <p className="success-message" role="status">
          {successMessage}
        </p>
      )}
      <ExpenseForm
        key={editingExpense?._id || "new"}
        initialValues={editingExpense}
        onSubmit={handleSubmit}
        onCancel={() => setEditingExpense(null)}
        submitting={submitting}
      />
      <ExpenseList
        expenses={expenses}
        loading={loading}
        error={error}
        onRetry={fetchExpenses}
        onEdit={setEditingExpense}
      />
    </main>
  );
}

export default Expenses;
