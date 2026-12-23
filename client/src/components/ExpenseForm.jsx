import { useEffect, useState } from "react";
import { AlertCircleIcon } from "./Icons";

const categories = [
  "Food",
  "Transport",
  "Rent",
  "Bills",
  "Shopping",
  "Health",
  "Other",
];

const getLocalDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getInitialFormValues = (initialValues) => ({
  title: initialValues?.title || "",
  amount: initialValues?.amount === undefined ? "" : String(initialValues.amount),
  category: initialValues?.category || "",
  date: initialValues?.date
    ? String(initialValues.date).slice(0, 10)
    : getLocalDate(),
  notes: initialValues?.notes || "",
});

const validate = (values, today) => {
  const errors = {};
  const title = values.title.trim();
  const amount = Number(values.amount);

  if (title.length < 2 || title.length > 100) {
    errors.title = "Title must be between 2 and 100 characters.";
  }
  if (
    values.amount === "" ||
    !Number.isFinite(amount) ||
    amount <= 0 ||
    amount > 10000000
  ) {
    errors.amount = "Amount must be greater than 0 and no more than 10,000,000.";
  }
  if (!categories.includes(values.category)) {
    errors.category = "Choose a category.";
  }
  if (!values.date) {
    errors.date = "Date is required.";
  } else if (values.date > today) {
    errors.date = "Date cannot be in the future.";
  }
  if (values.notes.length > 300) {
    errors.notes = "Notes cannot exceed 300 characters.";
  }

  return errors;
};

function ExpenseForm({ initialValues, onSubmit, onCancel, submitting }) {
  const [values, setValues] = useState(() =>
    getInitialFormValues(initialValues)
  );
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [today, setToday] = useState(getLocalDate);

  useEffect(() => {
    const updateToday = () => setToday(getLocalDate());
    window.addEventListener("focus", updateToday);
    return () => window.removeEventListener("focus", updateToday);
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    const nextValues = { ...values, [name]: value };
    setValues(nextValues);
    setFieldErrors(validate(nextValues, today));
    setSubmitError(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const errors = validate(values, today);
    setFieldErrors(errors);
    setSubmitError(null);

    if (Object.keys(errors).length > 0) {
      return;
    }

    try {
      await onSubmit({
        title: values.title.trim(),
        amount: Number(values.amount),
        category: values.category,
        date: values.date,
        notes: values.notes,
      });

      // Reset only after a successful creation.
      if (!initialValues) {
        setValues(getInitialFormValues(null));
        setFieldErrors({});
        setSubmitError(null);
      }
    } catch (error) {
      setSubmitError(
        Array.isArray(error.details) && error.details.length > 0
          ? error.details
          : error.message || "Something went wrong. Please try again."
      );
    }
  };

  return (
    <form className="expense-form" onSubmit={handleSubmit} noValidate>
      <div className="form-header">
        <h2>{initialValues ? "Edit expense" : "Add expense"}</h2>
        <span
          className={`form-mode-badge${initialValues ? " editing" : ""}`}
        >
          {initialValues ? "Editing" : "New entry"}
        </span>
      </div>

      {submitError && (
        <div className="form-error" role="alert">
          <AlertCircleIcon />
          {Array.isArray(submitError) ? (
            <ul>
              {submitError.map((message, index) => (
                <li key={`${message}-${index}`}>{message}</li>
              ))}
            </ul>
          ) : (
            <p>{submitError}</p>
          )}
        </div>
      )}

      <div className="form-field">
        <label htmlFor="expense-title">Title</label>
        <input
          id="expense-title"
          name="title"
          type="text"
          minLength={2}
          maxLength={100}
          placeholder="e.g., Grocery shopping"
          value={values.title}
          onChange={handleChange}
          aria-invalid={Boolean(fieldErrors.title)}
          aria-describedby={fieldErrors.title ? "expense-title-error" : undefined}
        />
        {fieldErrors.title && (
          <span id="expense-title-error" className="field-error" role="alert">
            {fieldErrors.title}
          </span>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="expense-amount">Amount (INR)</label>
        <input
          id="expense-amount"
          name="amount"
          type="number"
          min="0"
          max="10000000"
          step="0.01"
          placeholder="0.00"
          value={values.amount}
          onChange={handleChange}
          aria-invalid={Boolean(fieldErrors.amount)}
          aria-describedby={fieldErrors.amount ? "expense-amount-error" : undefined}
        />
        {fieldErrors.amount && (
          <span id="expense-amount-error" className="field-error" role="alert">
            {fieldErrors.amount}
          </span>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="expense-category">Category</label>
        <select
          id="expense-category"
          name="category"
          value={values.category}
          onChange={handleChange}
          aria-invalid={Boolean(fieldErrors.category)}
          aria-describedby={
            fieldErrors.category ? "expense-category-error" : undefined
          }
        >
          <option value="">Select a category</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
        {fieldErrors.category && (
          <span id="expense-category-error" className="field-error" role="alert">
            {fieldErrors.category}
          </span>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="expense-date">Date</label>
        <input
          id="expense-date"
          name="date"
          type="date"
          max={today}
          value={values.date}
          onChange={handleChange}
          aria-invalid={Boolean(fieldErrors.date)}
          aria-describedby={fieldErrors.date ? "expense-date-error" : undefined}
        />
        {fieldErrors.date && (
          <span id="expense-date-error" className="field-error" role="alert">
            {fieldErrors.date}
          </span>
        )}
      </div>

      <div className="form-field form-field-full">
        <label htmlFor="expense-notes">Notes (optional)</label>
        <textarea
          id="expense-notes"
          name="notes"
          maxLength={300}
          rows={3}
          placeholder="Add details such as merchant or context..."
          value={values.notes}
          onChange={handleChange}
          aria-invalid={Boolean(fieldErrors.notes)}
          aria-describedby={fieldErrors.notes ? "expense-notes-error" : undefined}
        />
        {fieldErrors.notes && (
          <span id="expense-notes-error" className="field-error" role="alert">
            {fieldErrors.notes}
          </span>
        )}
      </div>

      <div className="form-actions">
        <button type="submit" disabled={submitting}>
          {submitting
            ? "Saving..."
            : initialValues
              ? "Update expense"
              : "Add expense"}
        </button>
        {initialValues && (
          <button
            type="button"
            className="secondary-button"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default ExpenseForm;
