import { z } from "zod";

const optionalText = (label: string) =>
  z
    .string({ error: `${label} must be a string` })
    .trim()
    .min(1, { message: `${label} cannot be empty` })
    .max(1000, { message: `${label} must be at most 1000 characters` })
    .nullable()
    .optional()
    .default(null);

export const createMenuItemSchema = z
  .object({
    name: z
      .string({ error: "Name is required" })
      .trim()
      .min(1, { message: "Name is required" })
      .max(100, { message: "Name must be at most 100 characters" }),
    description: z
      .json({ error: "Description must be valid JSON" })
      .optional()
      .default(null),
    price: z
      .number({ error: "Price is required" })
      .min(0, { message: "Price must be at least 0" }),
    discount: z
      .number({ error: "Discount must be a number" })
      .min(0, { message: "Discount must be at least 0" })
      .max(100, { message: "Discount must be at most 100" })
      .optional()
      .default(0),
    image: optionalText("Image"),
    isAvailable: z
      .boolean({ error: "Availability must be true or false" })
      .optional()
      .default(true),
    recipe: optionalText("Recipe"),
    categoryId: z
      .string({ error: "Category is required" })
      .trim()
      .regex(/^[a-fA-F0-9]{24}$/, { message: "Invalid category ID" }),
    aiSuggestion: z
      .string({ error: "AI suggestion must be a string" })
      .trim()
      .min(1, { message: "AI suggestion cannot be empty" })
      .max(1000, {
        message: "AI suggestion must be at most 1000 characters",
      })
      .optional(),
  })
  .strict();

export type CreateMenuItemSchema = z.infer<typeof createMenuItemSchema>;

export const menuItemParamsSchema = z
  .object({
    id: z
      .string({ error: "ID is required" })
      .regex(/^[a-fA-F0-9]{24}$/, { message: "Invalid ID" }),
  })
  .strict();

export type MenuItemParamsSchema = z.infer<typeof menuItemParamsSchema>;

const patchText = (label: string) =>
  z
    .string({ error: `${label} must be a string` })
    .trim()
    .min(1, { message: `${label} cannot be empty` })
    .max(1000, { message: `${label} must be at most 1000 characters` })
    .nullable()
    .optional();

export const updateMenuItemSchema = z
  .object({
    name: z
      .string({ error: "Name must be a string" })
      .trim()
      .min(1, { message: "Name cannot be empty" })
      .max(100, { message: "Name must be at most 100 characters" })
      .optional(),
    description: z
      .json({ error: "Description must be valid JSON" })
      .nullable()
      .optional(),
    price: z
      .number({ error: "Price must be a number" })
      .min(0, { message: "Price must be at least 0" })
      .optional(),
    discount: z
      .number({ error: "Discount must be a number" })
      .min(0, { message: "Discount must be at least 0" })
      .max(100, { message: "Discount must be at most 100" })
      .optional(),
    image: patchText("Image"),
    isAvailable: z
      .boolean({ error: "Availability must be true or false" })
      .optional(),
    recipe: patchText("Recipe"),
    categoryId: z
      .string({ error: "Category must be a string" })
      .trim()
      .regex(/^[a-fA-F0-9]{24}$/, { message: "Invalid category ID" })
      .optional(),
    aiSuggestion: z
      .string({ error: "AI suggestion must be a string" })
      .trim()
      .min(1, { message: "AI suggestion cannot be empty" })
      .max(1000, {
        message: "AI suggestion must be at most 1000 characters",
      })
      .nullable()
      .optional(),
  })
  .strict()
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: "At least one field is required",
  });

export type UpdateMenuItemSchema = z.infer<typeof updateMenuItemSchema>;

export const getMenuItemsQuerySchema = z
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
    categoryId: z
      .string()
      .trim()
      .regex(/^[a-fA-F0-9]{24}$/, { message: "Invalid category ID" })
      .optional(),
    isAvailable: z
      .enum(["true", "false"], {
        error: "Availability must be true or false",
      })
      .optional()
      .transform((value) =>
        value === undefined ? undefined : value === "true"
      ),
  })
  .strict();

export type GetMenuItemsQuerySchema = z.infer<typeof getMenuItemsQuerySchema>;
