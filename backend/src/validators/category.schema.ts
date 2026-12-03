import { z } from "zod";

export const createCategorySchema = z
  .object({
    name: z
      .string({ error: "Name is required" })
      .min(1, { message: "Name is required" }),
  })
  .strict();

export type CreateCategorySchema = z.infer<typeof createCategorySchema>;

export const categoryParamsSchema = z
  .object({
    id: z
      .string({ error: "ID is required" })
      .regex(/^[a-fA-F0-9]{24}$/, { message: "Invalid ID" }),
  })
  .strict();

export type CategoryParamsSchema = z.infer<typeof categoryParamsSchema>;

export const updateCategorySchema = z
  .object({
    name: z
      .string({ error: "Name is required" })
      .min(1, { message: "Name is required" }),
  })
  .strict();

export type UpdateCategorySchema = z.infer<typeof updateCategorySchema>;

export const getCategoryParamsSchema = z
  .object({
    id: z
      .string({ error: "ID is required" })
      .regex(/^[a-fA-F0-9]{24}$/, { message: "Invalid ID" }),
  })
  .strict();

export type GetCategoryParamsSchema = z.infer<typeof getCategoryParamsSchema>;

export const deleteCategoryParamsSchema = z
  .object({
    id: z
      .string({ error: "ID is required" })
      .regex(/^[a-fA-F0-9]{24}$/, { message: "Invalid ID" }),
  })
  .strict();

export type DeleteCategoryParamsSchema = z.infer<
  typeof deleteCategoryParamsSchema
>;

export const getCategoriesQuerySchema = z
  .object({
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
  })
  .strict();

export type GetCategoriesQuerySchema = z.infer<typeof getCategoriesQuerySchema>;
