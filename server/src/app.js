const express = require("express");
const cors = require("cors");

// Keep middleware and routes separate from server startup for independent testing.
const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (request, response) => {
  response.json({ status: "ok" });
});

module.exports = app;
