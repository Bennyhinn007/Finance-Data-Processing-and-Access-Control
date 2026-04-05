const AppError = require("../utils/appError");

const authorize =
  (...allowedRoles) =>
  (req, _res, next) => {
    if (!req.user) {
      return next(new AppError(401, "Authentication required", "UNAUTHORIZED"));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          403,
          "You do not have permission to access this resource",
          "FORBIDDEN",
        ),
      );
    }

    return next();
  };

module.exports = authorize;
