const jwt = require("jsonwebtoken");

const AppError = require("../utils/appError");
const prisma = require("../config/db");
const { jwtSecret } = require("../config/env");

const authenticate = async (req, _res, next) => {
  const authorizationHeader = req.headers.authorization;

  if (!authorizationHeader || !authorizationHeader.startsWith("Bearer ")) {
    return next(
      new AppError(401, "Authentication token is required", "UNAUTHORIZED"),
    );
  }

  const token = authorizationHeader.slice(7);

  try {
    const payload = jwt.verify(token, jwtSecret);
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
      },
    });

    if (!user) {
      return next(new AppError(401, "User no longer exists", "UNAUTHORIZED"));
    }

    if (user.status !== "active") {
      return next(new AppError(403, "User account is inactive", "FORBIDDEN"));
    }

    req.user = user;
    return next();
  } catch (_error) {
    return next(new AppError(401, "Invalid or expired token", "UNAUTHORIZED"));
  }
};

module.exports = authenticate;
