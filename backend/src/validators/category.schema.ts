import { paginationQueryFields, paramsIdSchema } from "@/validators/common.js";
import { z } from "zod";

const nameField = z
  .string({ error: "Name is required" })
  .trim()
  .min(1, { message: "Name is required" })
  .max(100, { message: "Name must be at most 100 characters" });

export const createCategorySchema = z
  .object({
    name: nameField,
  })
  .strict();

export type CreateCategorySchema = z.infer<typeof createCategorySchema>;

export const categoryParamsSchema = paramsIdSchema;

export type CategoryParamsSchema = z.infer<typeof categoryParamsSchema>;

export const updateCategorySchema = z
  .object({
    name: nameField,
  })
  .strict();

export type UpdateCategorySchema = z.infer<typeof updateCategorySchema>;

export const getCategoriesQuerySchema = z
  .object(paginationQueryFields)
  .strict();

export type GetCategoriesQuerySchema = z.infer<typeof getCategoriesQuerySchema>;
