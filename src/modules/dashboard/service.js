const prisma = require("../../config/db");

const toNumber = (value) => Number(value || 0);

const getSummary = async () => {
  const rows = await prisma.$queryRaw`
    SELECT
      COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS "totalIncome",
      COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS "totalExpenses",
      COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) -
      COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS "netBalance"
    FROM records
    WHERE deleted_at IS NULL
  `;

  const summary = rows[0] || {};

  return {
    totalIncome: toNumber(summary.totalIncome),
    totalExpenses: toNumber(summary.totalExpenses),
    netBalance: toNumber(summary.netBalance),
  };
};

const getCategories = async () => {
  const rows = await prisma.$queryRaw`
    SELECT
      category,
      type,
      COALESCE(SUM(amount), 0) AS total
    FROM records
    WHERE deleted_at IS NULL
    GROUP BY category, type
    ORDER BY category ASC, type ASC
  `;

  return rows.map((row) => ({
    category: row.category,
    type: row.type,
    total: toNumber(row.total),
  }));
};

const getTrends = async () => {
  const rows = await prisma.$queryRaw`
    SELECT
      DATE_TRUNC('month', date) AS month,
      COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS "totalIncome",
      COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS "totalExpenses",
      COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) -
      COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS "netBalance"
    FROM records
    WHERE deleted_at IS NULL
    GROUP BY DATE_TRUNC('month', date)
    ORDER BY month ASC
  `;

  return rows.map((row) => ({
    month: row.month,
    totalIncome: toNumber(row.totalIncome),
    totalExpenses: toNumber(row.totalExpenses),
    netBalance: toNumber(row.netBalance),
  }));
};

const getRecent = async () => {
  const rows = await prisma.record.findMany({
    where: { deletedAt: null },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    take: 10,
  });

  return rows.map((record) => ({
    id: record.id,
    userId: record.userId,
    amount: record.amount.toString(),
    type: record.type,
    category: record.category,
    date: record.date,
    notes: record.notes,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  }));
};

module.exports = { getSummary, getCategories, getTrends, getRecent };
