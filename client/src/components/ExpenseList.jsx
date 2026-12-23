import {
  AlertCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  EditIcon,
  InboxIcon,
  TrashIcon,
} from "./Icons";

function ExpenseList({
  expenses,
  loading,
  error,
  onRetry,
  onEdit,
  onDelete,
  deletingId,
  page,
  totalPages,
  total,
  onPageChange,
  hasFilters,
}) {
  if (loading) {
    return (
      <div className="state-card" role="status">
        <div className="loading-spinner" aria-hidden="true" />
        <p>Loading expenses...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-state" role="alert">
        <div className="error-state-content">
          <AlertCircleIcon />
          <p>{error}</p>
        </div>
        <button type="button" onClick={onRetry}>
          Retry
        </button>
      </div>
    );
  }

  const renderPagination = () => (
    <div className="pagination">
      <div className="pagination-info">
        <span>
          Page <strong>{page}</strong> of <strong>{totalPages}</strong>
        </span>
        <span aria-hidden="true">·</span>
        <span>
          <strong>{total}</strong> {total === 1 ? "expense" : "expenses"} total
        </span>
      </div>
      <div className="pagination-controls">
        <button
          type="button"
          className="secondary-button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
        >
          <ChevronLeftIcon />
          Previous
        </button>
        <button
          type="button"
          className="secondary-button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
        >
          Next
          <ChevronRightIcon />
        </button>
      </div>
    </div>
  );

  if (expenses.length === 0) {
    return (
      <div className="table-wrapper empty-table-state">
        <div className="state-card">
          <InboxIcon />
          <strong>
            {hasFilters ? "No expenses match your filters" : "No expenses yet"}
          </strong>
          <p>
            {hasFilters
              ? "Try adjusting or clearing your filters to see more results."
              : "Use the form above to record your first expense."}
          </p>
        </div>
        {renderPagination()}
      </div>
    );
  }

  return (
    <div
      className="table-wrapper"
      tabIndex={0}
      role="region"
      aria-label="Expenses list"
    >
      <table className="expenses-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Category</th>
            <th className="col-numeric">Amount</th>
            <th>Date</th>
            <th>Notes</th>
            <th className="col-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          {expenses.map((expense) => (
            <tr key={expense._id}>
              <td className="col-title" data-label="Title">
                {expense.title}
              </td>
              <td data-label="Category">
                <span
                  className="category-badge"
                  data-category={expense.category}
                >
                  <span className="category-dot" aria-hidden="true" />
                  {expense.category}
                </span>
              </td>
              <td className="col-numeric col-amount" data-label="Amount">
                {Number(expense.amount).toLocaleString("en-IN", {
                  style: "currency",
                  currency: "INR",
                })}
              </td>
              <td className="col-date" data-label="Date">
                {new Date(expense.date).toLocaleDateString("en-IN", {
                  timeZone: "UTC",
                  year: "numeric",
                  month: "short",
                  day: "2-digit",
                })}
              </td>
              <td className="col-notes" data-label="Notes">
                {expense.notes || "-"}
              </td>
              <td className="col-actions" data-label="Actions">
                <div className="action-buttons">
                  <button
                    type="button"
                    className="icon-action-button"
                    onClick={() => onEdit(expense)}
                    disabled={deletingId === expense._id}
                    aria-label={`Edit ${expense.title}`}
                  >
                    <EditIcon />
                    Edit
                  </button>
                  <button
                    type="button"
                    className="delete-button"
                    onClick={() => onDelete(expense)}
                    disabled={deletingId === expense._id}
                    aria-label={`Delete ${expense.title}`}
                  >
                    <TrashIcon />
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {renderPagination()}
    </div>
  );
}

export default ExpenseList;
