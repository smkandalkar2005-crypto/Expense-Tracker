const express = require("express");
const {
  createExpense,
  getExpenses,
} = require("../controllers/expenseController");

// Keep expense route paths relative to /api/expenses.
const router = express.Router();

router.post("/", createExpense);
router.get("/", getExpenses);

module.exports = router;
