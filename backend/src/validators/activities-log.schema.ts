import { paginationQueryFields } from "@/validators/common.js";
import { z } from "zod";

export const getActivitiesLogsQuerySchema = z
  .object(paginationQueryFields)
  .strict();

export type GetActivitiesLogsQuerySchema = z.infer<
  typeof getActivitiesLogsQuerySchema
>;
