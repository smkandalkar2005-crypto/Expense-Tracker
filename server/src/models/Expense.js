const mongoose = require("mongoose");

const expenseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: [2, "Title must be at least 2 characters long"],
      maxlength: [100, "Title cannot exceed 100 characters"],
    },

    amount: {
      type: Number,
      required: [true, "Amount is required"],
      validate: {
        validator: (value) => value > 0,
        message: "Amount must be greater than 0",
      },
      max: [10000000, "Amount cannot exceed 10,000,000"],
    },

    category: {
      type: String,
      required: [true, "Category is required"],
      enum: {
        values: [
          "Food",
          "Transport",
          "Rent",
          "Bills",
          "Shopping",
          "Health",
          "Other",
        ],
        message: "Invalid expense category",
      },
    },

    date: {
      type: Date,
      required: [true, "Expense date is required"],
      default: Date.now,
      validate: {
        validator: function (value) {
          const endOfToday = new Date();
          endOfToday.setHours(23, 59, 59, 999);

          return value <= endOfToday;
        },
        message: "Expense date cannot be in the future",
      },
    },

    notes: {
      type: String,
      trim: true,
      maxlength: [300, "Notes cannot exceed 300 characters"],
    },
  },
  {
    timestamps: true,
  }
);

// Index dates in descending order to support recent-expense queries.
expenseSchema.index({ date: -1 });

module.exports = mongoose.model("Expense", expenseSchema);