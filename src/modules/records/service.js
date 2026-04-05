const prisma = require("../../config/db");
const AppError = require("../../utils/appError");

const serializeRecord = (record) => ({
  id: record.id,
  userId: record.userId,
  amount: record.amount.toString(),
  type: record.type,
  category: record.category,
  date: record.date,
  notes: record.notes,
  deletedAt: record.deletedAt,
  createdAt: record.createdAt,
  updatedAt: record.updatedAt,
});

const buildWhereClause = ({ type, category, from, to }) => {
  const where = {
    deletedAt: null,
  };

  if (type) {
    where.type = type;
  }

  if (category) {
    where.category = {
      equals: category,
      mode: "insensitive",
    };
  }

  if (from || to) {
    where.date = {};

    if (from) {
      where.date.gte = from;
    }

    if (to) {
      where.date.lte = to;
    }
  }

  return where;
};

const listRecords = async (filters) => {
  const { page, limit, ...rest } = filters;
  const where = buildWhereClause(rest);
  const skip = (page - 1) * limit;

  const [total, records] = await Promise.all([
    prisma.record.count({ where }),
    prisma.record.findMany({
      where,
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
      skip,
      take: limit,
    }),
  ]);

  return {
    data: records.map(serializeRecord),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

const createRecord = async (userId, payload) => {
  const record = await prisma.record.create({
    data: {
      userId,
      amount: payload.amount,
      type: payload.type,
      category: payload.category,
      date: payload.date,
      notes: payload.notes || null,
    },
  });

  return serializeRecord(record);
};

const updateRecord = async (id, payload) => {
  const record = await prisma.record.findFirst({
    where: { id, deletedAt: null },
  });

  if (!record) {
    throw new AppError(404, "Record not found", "NOT_FOUND");
  }

  const updatedRecord = await prisma.record.update({
    where: { id },
    data: {
      amount: payload.amount,
      type: payload.type,
      category: payload.category,
      date: payload.date,
      notes: payload.notes || null,
    },
  });

  return serializeRecord(updatedRecord);
};

const deleteRecord = async (id) => {
  const record = await prisma.record.findFirst({
    where: { id, deletedAt: null },
  });

  if (!record) {
    throw new AppError(404, "Record not found", "NOT_FOUND");
  }

  const deletedRecord = await prisma.record.update({
    where: { id },
    data: { deletedAt: new Date() },
  });

  return serializeRecord(deletedRecord);
};

module.exports = { listRecords, createRecord, updateRecord, deleteRecord };
