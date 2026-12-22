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

// Apply supported query filters, search, sorting and pagination.
exports.getExpenses = async (request, response, next) => {
  try {
    const query = request.query;

    for (const value of Object.values(query)) {
      if (typeof value !== "string") {
        return response.status(400).json({
          success: false,
          message: "Query parameters must be plain strings",
        });
      }
    }

    const categoryValues = Expense.schema.path("category").enumValues;

    if (
      Object.prototype.hasOwnProperty.call(query, "category") &&
      !categoryValues.includes(query.category)
    ) {
      return response.status(400).json({
        success: false,
        message: "Invalid category",
      });
    }

    const pageValue = query.page === undefined ? "1" : query.page;
    const limitValue = query.limit === undefined ? "10" : query.limit;
    const positiveInteger = /^[1-9]\d*$/;

    if (!positiveInteger.test(pageValue) || !positiveInteger.test(limitValue)) {
      return response.status(400).json({
        success: false,
        message: "Page and limit must be positive integers",
      });
    }

    let page = Number(pageValue);
    let limit = Number(limitValue);

    if (!Number.isSafeInteger(page) || !Number.isSafeInteger(limit)) {
      return response.status(400).json({
        success: false,
        message: "Page and limit must be positive integers",
      });
    }

    limit = Math.min(limit, 100);

    const parseDate = (value, endOfDay) => {
      let date;

      if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        const [year, month, day] = value.split("-").map(Number);
        date = new Date(year, month - 1, day);

        if (
          date.getFullYear() !== year ||
          date.getMonth() !== month - 1 ||
          date.getDate() !== day
        ) {
          return null;
        }
      } else {
        const isoMatch = /^(\d{4})-(\d{2})-(\d{2})T/.exec(value);
        if (isoMatch) {
          const [, yearValue, monthValue, dayValue] = isoMatch;
          const year = Number(yearValue);
          const month = Number(monthValue);
          const day = Number(dayValue);
          const calendarDate = new Date(Date.UTC(year, month - 1, day));

          if (
            calendarDate.getUTCFullYear() !== year ||
            calendarDate.getUTCMonth() !== month - 1 ||
            calendarDate.getUTCDate() !== day
          ) {
            return null;
          }
        }

        date = new Date(value);
        if (Number.isNaN(date.getTime())) {
          return null;
        }
      }

      if (endOfDay) {
        date.setHours(23, 59, 59, 999);
      } else {
        date.setHours(0, 0, 0, 0);
      }

      return date;
    };

    let fromDate;
    let toDate;

    if (Object.prototype.hasOwnProperty.call(query, "from")) {
      fromDate = parseDate(query.from, false);
      if (!fromDate) {
        return response.status(400).json({
          success: false,
          message: "Invalid from date",
        });
      }
    }

    if (Object.prototype.hasOwnProperty.call(query, "to")) {
      toDate = parseDate(query.to, true);
      if (!toDate) {
        return response.status(400).json({
          success: false,
          message: "Invalid to date",
        });
      }
    }

    if (fromDate && toDate && fromDate > toDate) {
      return response.status(400).json({
        success: false,
        message: "From date cannot be after to date",
      });
    }

    const filter = {};

    if (Object.prototype.hasOwnProperty.call(query, "category")) {
      filter.category = query.category;
    }

    if (fromDate || toDate) {
      filter.date = {};
      if (fromDate) filter.date.$gte = fromDate;
      if (toDate) filter.date.$lte = toDate;
    }

    if (Object.prototype.hasOwnProperty.call(query, "search")) {
      const escapedSearch = query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.title = { $regex: escapedSearch, $options: "i" };
    }

    const skip = (page - 1) * limit;
    const skipIsSafe = Number.isSafeInteger(skip);
    const [expenses, total] = await Promise.all([
      skipIsSafe
        ? Expense.find(filter)
            .sort({ date: -1, createdAt: -1 })
            .skip(skip)
            .limit(limit)
        : Promise.resolve([]),
      Expense.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limit);

    response.status(200).json({
      success: true,
      count: expenses.length,
      total,
      page,
      limit,
      totalPages,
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
