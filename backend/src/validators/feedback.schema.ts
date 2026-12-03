import {
  objectIdSchema,
  paginationQueryFields,
  paramsIdSchema,
} from "@/validators/common.js";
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
    menuItemId: objectIdSchema("menu item ID"),
  })
  .strict();

export type CreateFeedbackSchema = z.infer<typeof createFeedbackSchema>;

export const feedbackParamsSchema = paramsIdSchema;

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

export const getFeedbacksQuerySchema = z
  .object({
    ...paginationQueryFields,
    menuItemId: objectIdSchema("menu item ID").optional(),
    userId: objectIdSchema("user ID").optional(),
  })
  .strict();

export type GetFeedbacksQuerySchema = z.infer<typeof getFeedbacksQuerySchema>;
