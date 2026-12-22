const express = require("express");
const cors = require("cors");
const expenseRoutes = require("./routes/expenseRoutes");
const errorHandler = require("./middleware/errorHandler");

// Keep middleware and routes separate from server startup for independent testing.
const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (request, response) => {
  response.json({ status: "ok" });
});

app.use("/api/expenses", expenseRoutes);

// Respond consistently when no route matches the request.
app.use((request, response) => {
  response.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Register the centralized error handler after all routes and middleware.
app.use(errorHandler);

module.exports = app;
