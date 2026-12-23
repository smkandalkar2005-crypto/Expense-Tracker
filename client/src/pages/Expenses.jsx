import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  createExpense,
  deleteExpense,
  getExpenses,
  updateExpense,
} from "../api/expenses";
import ExpenseForm from "../components/ExpenseForm";
import ExpenseList from "../components/ExpenseList";
import Filters from "../components/Filters";
import {
  AlertCircleIcon,
  CheckCircleIcon,
  TrashIcon,
} from "../components/Icons";

const PAGE_SIZE = 10;

const formatCurrency = (amount) =>
  Number(amount).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });

function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    category: "",
    from: "",
    to: "",
    search: "",
  });
  const [appliedSearch, setAppliedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [editingExpense, setEditingExpense] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [expenseToDelete, setExpenseToDelete] = useState(null);
  const successTimer = useRef(null);
  const confirmDialogRef = useRef(null);

  const dateRangeError =
    filters.from && filters.to && filters.from > filters.to
      ? "The start date must be on or before the end date."
      : "";

  const queryFilters = useMemo(
    () => ({
      category: filters.category,
      from: filters.from,
      to: filters.to,
      search: appliedSearch,
    }),
    [appliedSearch, filters.category, filters.from, filters.to]
  );

  const hasFilters = Boolean(
    filters.category || filters.from || filters.to || filters.search.trim()
  );

  const refreshExpenses = useCallback(() => {
    setLoading(true);
    setRefreshKey((key) => key + 1);
  }, []);

  useEffect(() => {
    let ignore = false;

    if (dateRangeError) {
      return () => {
        ignore = true;
      };
    }

    const params = {
      ...Object.fromEntries(
        Object.entries(queryFilters).filter(([, value]) => value)
      ),
      page,
      limit: PAGE_SIZE,
    };

    Promise.resolve()
      .then(() => {
        if (ignore) {
          return null;
        }

        setLoading(true);
        return getExpenses(params);
      })
      .then((response) => {
        if (ignore || !response) {
          return;
        }

        const lastPage = Math.max(response.totalPages, 1);
        if (page > lastPage) {
          setLoading(true);
          setPage(lastPage);
          return;
        }

        setExpenses(response.data);
        setTotal(response.total);
        setTotalPages(lastPage);
        setError("");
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
  }, [dateRangeError, page, queryFilters, refreshKey]);

  useEffect(
    () => () => {
      if (successTimer.current) {
        clearTimeout(successTimer.current);
      }
    },
    []
  );

  useEffect(() => {
    const timeout = setTimeout(() => {
      setAppliedSearch(filters.search);
    }, 400);

    return () => clearTimeout(timeout);
  }, [filters.search]);

  useEffect(() => {
    const dialog = confirmDialogRef.current;
    if (!dialog) {
      return;
    }

    if (expenseToDelete && !dialog.open) {
      dialog.showModal();
    } else if (!expenseToDelete && dialog.open) {
      dialog.close();
    }
  }, [expenseToDelete]);

  const handleFilterChange = (name, value) => {
    setFilters((currentFilters) => ({ ...currentFilters, [name]: value }));
    setPage(1);
    setError("");
    setLoading(
      name === "search"
        ? false
        : !(name === "from"
            ? value && filters.to && value > filters.to
            : name === "to"
              ? filters.from && value && filters.from > value
              : filters.from && filters.to && filters.from > filters.to)
    );
  };

  const handleClearFilters = () => {
    setFilters({ category: "", from: "", to: "", search: "" });
    setAppliedSearch("");
    setPage(1);
    setError("");
    setLoading(true);
  };

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    setLoading(true);
  };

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
      refreshExpenses();
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestDelete = (expense) => {
    setExpenseToDelete(expense);
  };

  const handleCancelDelete = () => {
    setExpenseToDelete(null);
  };

  const handleConfirmDelete = async () => {
    const expense = expenseToDelete;
    if (!expense) {
      return;
    }

    setExpenseToDelete(null);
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
      refreshExpenses();
    } catch (requestError) {
      setDeleteError(requestError.message);
      if (requestError.message === "Expense not found") {
        if (editingExpense?._id === expense._id) {
          setEditingExpense(null);
        }
        refreshExpenses();
      }
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <main className="app-container">
      <header className="page-header">
        <h1>Expenses</h1>
        <p className="page-subtitle">
          Add, edit, filter, and manage your daily transactions.
        </p>
      </header>

      {successMessage && (
        <p className="success-message" role="status">
          <CheckCircleIcon />
          <span>{successMessage}</span>
        </p>
      )}

      <ExpenseForm
        key={editingExpense?._id || "new"}
        initialValues={editingExpense}
        onSubmit={handleSubmit}
        onCancel={() => setEditingExpense(null)}
        submitting={submitting}
      />

      <Filters
        filters={filters}
        onChange={handleFilterChange}
        onClear={handleClearFilters}
      />

      {dateRangeError && (
        <p className="filter-error" role="alert">
          <AlertCircleIcon />
          <span>{dateRangeError}</span>
        </p>
      )}

      {deleteError && (
        <div className="error-state" role="alert">
          <div className="error-state-content">
            <AlertCircleIcon />
            <p>{deleteError}</p>
          </div>
        </div>
      )}

      {!dateRangeError && (
        <ExpenseList
          expenses={expenses}
          loading={loading}
          error={error}
          onRetry={refreshExpenses}
          onEdit={setEditingExpense}
          onDelete={handleRequestDelete}
          deletingId={deletingId}
          page={page}
          totalPages={totalPages}
          total={total}
          onPageChange={handlePageChange}
          hasFilters={hasFilters}
        />
      )}

      <dialog
        ref={confirmDialogRef}
        className="confirm-dialog"
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
        onCancel={handleCancelDelete}
      >
        <div className="confirm-dialog-body">
          <span className="confirm-dialog-icon" aria-hidden="true">
            <TrashIcon />
          </span>
          <div className="confirm-dialog-content">
            <h3 id="delete-dialog-title">Delete expense</h3>
            <p id="delete-dialog-description">
              {expenseToDelete
                ? `Are you sure you want to delete "${expenseToDelete.title}" (${formatCurrency(
                    expenseToDelete.amount
                  )})? This action cannot be undone.`
                : ""}
            </p>
          </div>
        </div>
        <div className="confirm-dialog-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={handleCancelDelete}
          >
            Cancel
          </button>
          <button
            type="button"
            className="danger-solid-button"
            onClick={handleConfirmDelete}
          >
            <TrashIcon />
            Delete
          </button>
        </div>
      </dialog>
    </main>
  );
}

export default Expenses;
