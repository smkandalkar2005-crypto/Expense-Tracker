require("dotenv").config();
const mongoose = require("mongoose");
const Expense = require("../models/Expense");

const createDate = (date) => new Date(`${date}T12:00:00Z`);

const data = [
  { title: "Lunch", amount: 150, category: "Food", date: createDate("2026-12-01") },
  { title: "Auto rickshaw", amount: 80, category: "Transport", date: createDate("2026-12-03") },
  { title: "December rent", amount: 12000, category: "Rent", date: createDate("2026-12-05") },
  { title: "Electricity bill", amount: 1800, category: "Bills", date: createDate("2026-12-08") },
  { title: "Groceries", amount: 2200, category: "Food", date: createDate("2026-12-12") },
  { title: "Jeans", amount: 2500, category: "Shopping", date: createDate("2026-12-15") },
  { title: "Pharmacy", amount: 450, category: "Health", date: createDate("2026-12-18") },
  { title: "Dinner with friends", amount: 900, category: "Food", date: createDate("2026-12-20") },
  { title: "November rent", amount: 12000, category: "Rent", date: createDate("2026-11-05") },
  { title: "Bus pass", amount: 500, category: "Transport", date: createDate("2026-11-10") },
  { title: "Movie night", amount: 600, category: "Other", date: createDate("2026-11-22") },
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Expense.deleteMany({}); // wipes the collection, so use a dev database only
  await Expense.insertMany(data);
  console.log(`Seeded ${data.length} expenses`);
  await mongoose.disconnect();
})().catch((error) => {
  console.error(error);
  process.exit(1);
});