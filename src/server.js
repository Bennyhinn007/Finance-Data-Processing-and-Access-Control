require("dotenv").config();

const app = require("./app");
const prisma = require("./config/db");

const port = process.env.PORT || 3000;

const start = async () => {
  await prisma.$connect();

  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
};

start().catch((error) => {
  console.error("Failed to start server:", error);
  process.exitCode = 1;
});

const shutdown = async () => {
  await prisma.$disconnect();
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
