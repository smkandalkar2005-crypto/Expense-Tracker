function ExpenseList({
  expenses,
  loading,
  error,
  onRetry,
  onEdit,
  onDelete,
  deletingId,
}) {
  if (loading) {
    return <p className="status-message">Loading expenses...</p>;
  }

  if (error) {
    return (
      <div className="error-state" role="alert">
        <p>{error}</p>
        <button type="button" onClick={onRetry}>
          Retry
        </button>
      </div>
    );
  }

  if (expenses.length === 0) {
    return <p className="status-message">No expenses yet</p>;
  }

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Title</th>
            <th>Category</th>
            <th>Amount</th>
            <th>Date</th>
            <th>Notes</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {expenses.map((expense) => (
            <tr key={expense._id}>
              <td>{expense.title}</td>
              <td>{expense.category}</td>
              <td>
                {Number(expense.amount).toLocaleString("en-IN", {
                  style: "currency",
                  currency: "INR",
                })}
              </td>
              <td>
                {new Date(expense.date).toLocaleDateString("en-IN", {
                  timeZone: "UTC",
                  year: "numeric",
                  month: "short",
                  day: "2-digit",
                })}
              </td>
              <td>{expense.notes || "-"}</td>
              <td>
                <button
                  type="button"
                  onClick={() => onEdit(expense)}
                  disabled={deletingId === expense._id}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="delete-button"
                  onClick={() => onDelete(expense)}
                  disabled={deletingId === expense._id}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ExpenseList;
