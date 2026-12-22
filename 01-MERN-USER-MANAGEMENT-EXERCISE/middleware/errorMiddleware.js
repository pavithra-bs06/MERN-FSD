// An error that carries an HTTP status code. Services throw this for 400 and 404 cases.
class AppError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

// Runs for any URL that no route handled
const notFound = (req, res, next) => {
  next(new AppError(404, "Route not found"));
};

// Central error handler. It has four parameters, which is how Express knows it handles errors.
// It must be registered AFTER all routes.
// eslint-disable-next-line no-unused-vars
const errorMiddleware = (err, req, res, next) => {
  // Our own errors (400, 404, ...)
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ success: false, message: err.message });
  }

  // Mongoose validation failed: list every broken rule
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, message: "Validation failed", errors });
  }

  // Duplicate value in a unique index (the email)
  if (err.code === 11000) {
    return res.status(409).json({ success: false, message: "Email already exists" });
  }

  // Badly formed id that reached the database layer
  if (err.name === "CastError") {
    return res.status(400).json({ success: false, message: "Invalid user id" });
  }

  // Request body is not valid JSON
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "Invalid JSON in request body" });
  }

  // Anything unexpected
  console.error(err);
  return res.status(500).json({ success: false, message: "Internal server error" });
};

module.exports = { AppError, notFound, errorMiddleware };
