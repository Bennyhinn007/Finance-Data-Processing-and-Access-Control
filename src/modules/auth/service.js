const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const prisma = require("../../config/db");
const { jwtSecret, jwtExpiresIn } = require("../../config/env");
const AppError = require("../../utils/appError");

const sanitizeUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  status: user.status,
  createdAt: user.createdAt,
});

const signToken = (user) =>
  jwt.sign({ role: user.role }, jwtSecret, {
    subject: user.id,
    expiresIn: jwtExpiresIn,
  });

const register = async ({ name, email, password }) => {
  const existingUser = await prisma.user.findUnique({ where: { email } });

  if (existingUser) {
    throw new AppError(409, "Email is already registered", "CONFLICT");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: "viewer",
      status: "active",
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      createdAt: true,
    },
  });

  return {
    user: sanitizeUser(user),
    token: signToken(user),
  };
};

const login = async ({ email, password }) => {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    throw new AppError(401, "Invalid email or password", "UNAUTHORIZED");
  }

  if (user.status !== "active") {
    throw new AppError(403, "User account is inactive", "FORBIDDEN");
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);

  if (!passwordMatches) {
    throw new AppError(401, "Invalid email or password", "UNAUTHORIZED");
  }

  return {
    user: sanitizeUser(user),
    token: signToken(user),
  };
};

module.exports = { register, login };
