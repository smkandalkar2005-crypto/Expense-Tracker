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
