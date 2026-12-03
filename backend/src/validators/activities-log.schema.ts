import { z } from "zod";

export const createActivitiesLogSchema = z.object({
  userId: z
    .string({ error: "User ID is required" })
    .uuid({ message: "Invalid User ID" }),
  action: z
    .string({ error: "Action is required" })
    .min(1, { message: "Action is required" }),
  details: z.string({ error: "Details are optional" }).optional(),
});

export type CreateActivitiesLogSchema = z.infer<
  typeof createActivitiesLogSchema
>;

export const getActivitiesLogsQuerySchema = z.object({
  page: z.coerce
    .number({ error: "Page is required" })
    .int()
    .min(1, { message: "Page must be greater than 0" })
    .default(1),
  limit: z.coerce
    .number({ error: "Limit is required" })
    .int()
    .min(1, { message: "Limit must be greater than 0" })
    .max(100, { message: "Limit must be at most 100" })
    .default(10),
});

export type GetActivitiesLogsQuerySchema = z.infer<
  typeof getActivitiesLogsQuerySchema
>;
