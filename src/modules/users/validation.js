const { z } = require("zod");

const userCreateSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(100),
    email: z
      .string()
      .trim()
      .email()
      .transform((value) => value.toLowerCase()),
    password: z.string().min(8).max(128),
    role: z.enum(["viewer", "analyst", "admin"]),
    status: z.enum(["active", "inactive"]).default("active"),
  }),
  params: z.object({}).passthrough(),
  query: z.object({}).passthrough(),
});

const userStatusSchema = z.object({
  body: z.object({
    status: z.enum(["active", "inactive"]),
  }),
  params: z.object({
    id: z.string().uuid(),
  }),
  query: z.object({}).passthrough(),
});

module.exports = { userCreateSchema, userStatusSchema };
