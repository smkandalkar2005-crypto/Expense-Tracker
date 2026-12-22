const Expense = require("../models/Expense");

const cases = {
  valid: { title: "Lunch", amount: 150, category: "Food" },
  shortTitle: { title: "A", amount: 150, category: "Food" },
  zeroAmount: { title: "Lunch", amount: 0, category: "Food" },
  negativeAmount: { title: "Lunch", amount: -5, category: "Food" },
  hugeAmount: { title: "Lunch", amount: 99999999, category: "Food" },
  badCategory: { title: "Lunch", amount: 150, category: "Games" },
  futureDate: {
    title: "Lunch",
    amount: 150,
    category: "Food",
    date: new Date(Date.now() + 3 * 86400000),
  },
  today: { title: "Lunch", amount: 150, category: "Food", date: new Date() },
  longNotes: {
    title: "Lunch",
    amount: 150,
    category: "Food",
    notes: "x".repeat(301),
  },
};

const runTests = async () => {
  for (const [name, data] of Object.entries(cases)) {
    const expense = new Expense(data);

    try {
      await expense.validate();
      console.log(name.padEnd(15), "accepted");
    } catch (err) {
      const messages = Object.values(err.errors)
        .map((error) => error.message)
        .join("; ");

      console.log(name.padEnd(15), "REJECTED: " + messages);
    }
  }
};

runTests();