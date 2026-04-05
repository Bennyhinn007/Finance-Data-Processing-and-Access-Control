const dotenv = require("dotenv");
const AppError = require("../utils/appError");

dotenv.config();

const requiredVariables = ["DATABASE_URL", "JWT_SECRET"];

for (const variableName of requiredVariables) {
  if (!process.env[variableName]) {
    throw new AppError(
      500,
      `Missing required environment variable: ${variableName}`,
      "CONFIG_ERROR",
    );
  }
}

module.exports = {
  port: Number(process.env.PORT || 3000),
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1d",
  nodeEnv: process.env.NODE_ENV || "development",
};
