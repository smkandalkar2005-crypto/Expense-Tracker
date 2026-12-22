import { useCallback, useEffect, useRef, useState } from "react";
import {
  createExpense,
  deleteExpense,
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
  const [deleteError, setDeleteError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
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

  const handleDelete = async (expense) => {
    const formattedAmount = Number(expense.amount).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
    });
    const confirmed = window.confirm(
      `Delete "${expense.title}" (${formattedAmount})?`
    );

    if (!confirmed) {
      return;
    }

    setDeletingId(expense._id);
    setDeleteError("");

    try {
      await deleteExpense(expense._id);
      setExpenses((currentExpenses) =>
        currentExpenses.filter((item) => item._id !== expense._id)
      );
      if (editingExpense?._id === expense._id) {
        setEditingExpense(null);
      }
      setSuccessMessage("Expense deleted successfully.");
      setDeleteError("");
      if (successTimer.current) {
        clearTimeout(successTimer.current);
      }
      successTimer.current = setTimeout(() => setSuccessMessage(""), 3000);
    } catch (requestError) {
      setDeleteError(requestError.message);
      if (requestError.message === "Expense not found") {
        if (editingExpense?._id === expense._id) {
          setEditingExpense(null);
        }
        await fetchExpenses();
      }
    } finally {
      setDeletingId(null);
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
      {deleteError && (
        <div className="error-state" role="alert">
          <p>{deleteError}</p>
        </div>
      )}
      <ExpenseList
        expenses={expenses}
        loading={loading}
        error={error}
        onRetry={fetchExpenses}
        onEdit={setEditingExpense}
        onDelete={handleDelete}
        deletingId={deletingId}
      />
    </main>
  );
}

export default Expenses;
