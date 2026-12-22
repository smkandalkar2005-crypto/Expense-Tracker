const Expense = require("../models/Expense");

// Only copy supported fields so clients cannot create unexpected expense properties.
exports.createExpense = async (request, response, next) => {
  try {
    const { title, amount, category, date, notes } = request.body;
    const expense = await Expense.create({ title, amount, category, date, notes });

    response.status(201).json({ success: true, data: expense });
  } catch (error) {
    next(error);
  }
};

// Return expenses newest first without adding filters or pagination yet.
exports.getExpenses = async (request, response, next) => {
  try {
    const expenses = await Expense.find().sort({ date: -1 });

    response.status(200).json({
      success: true,
      count: expenses.length,
      data: expenses,
    });
  } catch (error) {
    next(error);
  }
};

// Return a single expense or report when the ObjectId is valid but unmatched.
exports.getExpenseById = async (request, response, next) => {
  try {
    const expense = await Expense.findById(request.params.id);

    if (!expense) {
      return response.status(404).json({
        success: false,
        message: "Expense not found",
      });
    }

    response.status(200).json({ success: true, data: expense });
  } catch (error) {
    next(error);
  }
};

// Update only fields supplied by the client and validate them against the schema.
exports.updateExpense = async (request, response, next) => {
  try {
    const updates = {};
    const allowedFields = ["title", "amount", "category", "date", "notes"];

    allowedFields.forEach((field) => {
      if (Object.prototype.hasOwnProperty.call(request.body, field)) {
        updates[field] = request.body[field];
      }
    });

    const expense = await Expense.findByIdAndUpdate(
      request.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!expense) {
      return response.status(404).json({
        success: false,
        message: "Expense not found",
      });
    }

    response.status(200).json({ success: true, data: expense });
  } catch (error) {
    next(error);
  }
};

// Delete an existing expense by id.
exports.deleteExpense = async (request, response, next) => {
  try {
    const expense = await Expense.findByIdAndDelete(request.params.id);

    if (!expense) {
      return response.status(404).json({
        success: false,
        message: "Expense not found",
      });
    }

    response.status(200).json({
      success: true,
      message: "Expense deleted",
    });
  } catch (error) {
    next(error);
  }
};
