const AppError = require("../utils/appError");

const formatZodIssue = (issue) => {
  const location = issue.path.length > 0 ? issue.path.join(".") : "request";
  return `${location}: ${issue.message}`;
};

const validate = (schema) => (req, _res, next) => {
  const result = schema.safeParse({
    body: req.body || {},
    params: req.params || {},
    query: req.query || {},
  });

  if (!result.success) {
    return next(
      new AppError(
        400,
        result.error.issues.map(formatZodIssue).join("; "),
        "VALIDATION_ERROR",
      ),
    );
  }

  req.validated = result.data;
  return next();
};

module.exports = validate;
