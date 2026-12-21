// dotenv must load first, before anything reads process.env
require("dotenv").config();

const express = require("express");
const connectDB = require("./config/db");
const userRoute = require("./routes/userRoute");
const { notFound, errorMiddleware } = require("./middleware/errorMiddleware");

const app = express();

// Without this, req.body would be undefined
app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({ status: "OK", message: "Server is running" });
});

app.use("/api/users", userRoute);

// Unknown URLs, then the error handler. Both go AFTER all routes.
app.use(notFound);
app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((error) => {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  });
