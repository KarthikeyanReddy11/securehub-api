// ============================================
//   middleware/errorHandler.js - Global Error Handling
// ============================================

// ─── Custom Error Class ───────────────────────────────────────────────
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true; // Marks known/expected errors
    Error.captureStackTrace(this, this.constructor);
  }
}

// ─── 404 Not Found Handler ────────────────────────────────────────────
// Called when no route matches the request URL
const notFound = (req, res, next) => {
  const error = new AppError(
    `Route not found: ${req.method} ${req.originalUrl}`,
    404
  );
  next(error);
};

// ─── Global Error Handler ─────────────────────────────────────────────
// Express identifies this as error middleware because it has 4 params (err, req, res, next)
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";

  // ── MongoDB: Duplicate key error (e.g. duplicate email) ────────────
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    message = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists.`;
    statusCode = 400;
  }

  // ── Mongoose: Cast error (invalid ObjectId format) ─────────────────
  if (err.name === "CastError") {
    message = `Resource not found. Invalid ${err.path}: ${err.value}`;
    statusCode = 404;
  }

  // ── Mongoose: Validation error ────────────────────────────────────
  if (err.name === "ValidationError") {
    // Collect all validation messages into an array
    const errors = Object.values(err.errors).map((e) => e.message);
    message = errors.join(". ");
    statusCode = 400;
  }

  // ── JWT Errors ────────────────────────────────────────────────────
  if (err.name === "JsonWebTokenError") {
    message = "Invalid token.";
    statusCode = 401;
  }
  if (err.name === "TokenExpiredError") {
    message = "Token has expired.";
    statusCode = 401;
  }

  // ── Send Error Response ───────────────────────────────────────────
  res.status(statusCode).json({
    success: false,
    message,
    // Show stack trace only in development (never expose in production)
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
};

module.exports = { AppError, notFound, errorHandler };
