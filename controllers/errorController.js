const AppError = require("../utils/appError");

// --- Error Handlers ---

const handleDuplicateFieldsDB = (err) => {
  const [field, value] = Object.entries(err.keyValue)[0];
  return new AppError(`Duplicate field '${field}' with value: '${value}'`, 400);
};

const handleCastErrorDB = (err) =>
  new AppError(`Invalid ${err.path}: ${err.value}`, 400);

const handleValidationError = (err) => {
  const messages = Object.values(err.errors)
    .map((e) => e.message)
    .join(". ");
  return new AppError(`Invalid input data. ${messages}`, 400);
};

const handleJWTError = () =>
  new AppError("Invalid token. Please log in again!", 401);
const handleJWTExpiredError = () =>
  new AppError("Your token has expired! Please login again", 401);
// --- Response Senders ---

const sendDevError = (err, res) =>
  res.status(err.statusCode).json({
    status: err.status,
    error: err,
    message: err.message,
    stack: err.stack,
  });

const sendProdError = (err, res) => {
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
    });
  }

  return res.status(500).json({
    status: "error",
    message: "Internal Server Error",
  });
};

// --- Error Normalizer ---

const normalizeError = (err) => {
  if (err.code === 11000) return handleDuplicateFieldsDB(err);
  if (err.name === "CastError") return handleCastErrorDB(err);
  if (err.name === "ValidationError") return handleValidationError(err);
  if (err.name === "JsonWebTokenError") return handleJWTError();
  if (err.name === "TokenExpiredError") return handleJWTExpiredError();
  return err;
};

// --- Global Error Middleware ---

module.exports = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";

  if (process.env.NODE_ENV === "development") {
    return sendDevError(err, res);
  }

  sendProdError(normalizeError(err), res);
};
