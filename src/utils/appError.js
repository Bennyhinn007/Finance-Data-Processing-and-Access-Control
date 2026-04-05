class AppError extends Error {
  constructor(statusCode, message, error = "ERROR") {
    super(message);
    this.statusCode = statusCode;
    this.error = error;
  }
}

module.exports = AppError;
