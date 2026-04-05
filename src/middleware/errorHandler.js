const AppError = require("../utils/appError");

const notFound = (req, _res, next) => {
  next(new AppError(404, `Route not found: ${req.originalUrl}`, "NOT_FOUND"));
};

const errorHandler = (err, _req, res, _next) => {
  const statusCode = err.statusCode || 500;
  const error =
    err.error || (statusCode === 500 ? "INTERNAL_SERVER_ERROR" : "ERROR");
  const message = err.message || "Unexpected server error";

  res.status(statusCode).json({ error, message });
};

module.exports = { notFound, errorHandler };
