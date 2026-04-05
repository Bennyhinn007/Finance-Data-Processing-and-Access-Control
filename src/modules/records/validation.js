const { z } = require("zod");

const commonBodySchema = z.object({
  amount: z.coerce.number().positive(),
  type: z.enum(["income", "expense"]),
  category: z.string().trim().min(2).max(100),
  date: z.coerce.date(),
  notes: z.string().trim().max(1000).optional().nullable(),
});

const recordCreateSchema = z.object({
  body: commonBodySchema,
  params: z.object({}).passthrough(),
  query: z.object({}).passthrough(),
});

const recordUpdateSchema = z.object({
  body: commonBodySchema,
  params: z.object({
    id: z.string().uuid(),
  }),
  query: z.object({}).passthrough(),
});

const recordDeleteSchema = z.object({
  body: z.object({}).passthrough(),
  params: z.object({
    id: z.string().uuid(),
  }),
  query: z.object({}).passthrough(),
});

const recordListSchema = z.object({
  body: z.object({}).passthrough(),
  params: z.object({}).passthrough(),
  query: z.object({
    type: z.enum(["income", "expense"]).optional(),
    category: z.string().trim().min(1).optional(),
    from: z.coerce.date().optional(),
    to: z.coerce.date().optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
  }),
});

module.exports = {
  recordCreateSchema,
  recordUpdateSchema,
  recordDeleteSchema,
  recordListSchema,
};
