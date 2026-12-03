import { z } from "zod";

export const createFeedbackSchema = z
  .object({
    rating: z
      .number({ error: "Rating is required" })
      .int({ message: "Rating must be an integer" })
      .min(1, { message: "Rating must be at least 1" })
      .max(5, { message: "Rating must be at most 5" }),
    comment: z
      .string({ error: "Comment must be a string" })
      .trim()
      .min(1, { message: "Comment cannot be empty" })
      .max(1000, { message: "Comment must be at most 1000 characters" })
      .optional(),
    menuItemId: z
      .string({ error: "Menu item is required" })
      .trim()
      .regex(/^[a-fA-F0-9]{24}$/, { message: "Invalid menu item ID" }),
  })
  .strict();

export type CreateFeedbackSchema = z.infer<typeof createFeedbackSchema>;

export const feedbackParamsSchema = z
  .object({
    id: z
      .string({ error: "ID is required" })
      .regex(/^[a-fA-F0-9]{24}$/, { message: "Invalid ID" }),
  })
  .strict();

export type FeedbackParamsSchema = z.infer<typeof feedbackParamsSchema>;

export const updateFeedbackSchema = z
  .object({
    rating: z
      .number({ error: "Rating must be a number" })
      .int({ message: "Rating must be an integer" })
      .min(1, { message: "Rating must be at least 1" })
      .max(5, { message: "Rating must be at most 5" })
      .optional(),
    comment: z
      .string({ error: "Comment must be a string" })
      .trim()
      .min(1, { message: "Comment cannot be empty" })
      .max(1000, { message: "Comment must be at most 1000 characters" })
      .nullable()
      .optional(),
  })
  .strict()
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: "At least one field is required",
  });

export type UpdateFeedbackSchema = z.infer<typeof updateFeedbackSchema>;

const objectId = z
  .string()
  .trim()
  .regex(/^[a-fA-F0-9]{24}$/, { message: "Invalid ID" });

export const getFeedbacksQuerySchema = z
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
    menuItemId: objectId.optional(),
    userId: objectId.optional(),
  })
  .strict();

export type GetFeedbacksQuerySchema = z.infer<typeof getFeedbacksQuerySchema>;
