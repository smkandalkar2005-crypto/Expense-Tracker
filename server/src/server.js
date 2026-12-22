require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db");

// Wait for MongoDB before accepting HTTP requests.
const startServer = async () => {
  await connectDB();

  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
