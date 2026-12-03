import { z } from "zod";

export const objectIdSchema = (label = "ID") =>
  z
    .string({ error: `${label} is required` })
    .trim()
    .regex(/^[a-fA-F0-9]{24}$/, { message: `Invalid ${label}` });

export const paramsIdSchema = z
  .object({
    id: objectIdSchema(),
  })
  .strict();

export const paginationQueryFields = {
  page: z.coerce
    .number({ error: "Page must be a number" })
    .int()
    .min(1, { message: "Page must be at least 1" })
    .default(1),
  limit: z.coerce
    .number({ error: "Limit must be a number" })
    .int()
    .min(1, { message: "Limit must be at least 1" })
    .max(100, { message: "Limit must be at most 100" })
    .default(10),
};
