require("dotenv").config();

const bcrypt = require("bcryptjs");

const prisma = require("./src/config/db");

const sampleUsers = [
  {
    name: "Viewer User",
    email: "viewer@example.com",
    role: "viewer",
  },
  {
    name: "Analyst User",
    email: "analyst@example.com",
    role: "analyst",
  },
  {
    name: "Admin User",
    email: "admin@example.com",
    role: "admin",
  },
];

const sampleRecords = [
  {
    amount: "5000.00",
    type: "income",
    category: "Salary",
    date: "2026-01-05",
    notes: "January salary",
  },
  {
    amount: "250.00",
    type: "expense",
    category: "Food",
    date: "2026-01-08",
    notes: "Groceries",
  },
  {
    amount: "1200.00",
    type: "income",
    category: "Freelance",
    date: "2026-01-15",
    notes: "Client project",
  },
  {
    amount: "180.00",
    type: "expense",
    category: "Transport",
    date: "2026-01-18",
    notes: "Monthly transit",
  },
  {
    amount: "4200.00",
    type: "income",
    category: "Salary",
    date: "2026-02-05",
    notes: "February salary",
  },
  {
    amount: "320.00",
    type: "expense",
    category: "Utilities",
    date: "2026-02-09",
    notes: "Electricity bill",
  },
  {
    amount: "850.00",
    type: "income",
    category: "Bonus",
    date: "2026-02-14",
    notes: "Quarterly bonus",
  },
  {
    amount: "95.00",
    type: "expense",
    category: "Subscriptions",
    date: "2026-02-20",
    notes: "Software tools",
  },
  {
    amount: "5100.00",
    type: "income",
    category: "Salary",
    date: "2026-03-05",
    notes: "March salary",
  },
  {
    amount: "430.00",
    type: "expense",
    category: "Food",
    date: "2026-03-07",
    notes: "Dining out",
  },
  {
    amount: "600.00",
    type: "income",
    category: "Consulting",
    date: "2026-03-11",
    notes: "Strategy consulting",
  },
  {
    amount: "210.00",
    type: "expense",
    category: "Transport",
    date: "2026-03-13",
    notes: "Fuel",
  },
  {
    amount: "700.00",
    type: "income",
    category: "Dividends",
    date: "2026-04-01",
    notes: "Investment income",
  },
  {
    amount: "275.00",
    type: "expense",
    category: "Health",
    date: "2026-04-03",
    notes: "Medical checkup",
  },
  {
    amount: "4500.00",
    type: "income",
    category: "Salary",
    date: "2026-04-05",
    notes: "April salary",
  },
  {
    amount: "150.00",
    type: "expense",
    category: "Entertainment",
    date: "2026-04-06",
    notes: "Streaming and cinema",
  },
  {
    amount: "1000.00",
    type: "income",
    category: "Freelance",
    date: "2026-04-08",
    notes: "Design work",
  },
  {
    amount: "390.00",
    type: "expense",
    category: "Food",
    date: "2026-04-10",
    notes: "Weekly groceries",
  },
  {
    amount: "250.00",
    type: "expense",
    category: "Utilities",
    date: "2026-04-12",
    notes: "Internet bill",
  },
  {
    amount: "300.00",
    type: "income",
    category: "Gift",
    date: "2026-04-13",
    notes: "Family gift",
  },
];

const main = async () => {
  const passwordHash = await bcrypt.hash("Password123!", 12);

  await prisma.record.deleteMany();
  await prisma.user.deleteMany();

  const createdUsers = await Promise.all(
    sampleUsers.map((user) =>
      prisma.user.create({
        data: {
          ...user,
          passwordHash,
          status: "active",
        },
      }),
    ),
  );

  const userIds = createdUsers.map((user) => user.id);

  await Promise.all(
    sampleRecords.map((record, index) =>
      prisma.record.create({
        data: {
          userId: userIds[index % userIds.length],
          amount: record.amount,
          type: record.type,
          category: record.category,
          date: new Date(record.date),
          notes: record.notes,
        },
      }),
    ),
  );

  console.log("Seed completed successfully");
};

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
