import {
  tableSections,
  tableShapes,
  tableStatuses,
} from "@/models/table.model.js";
import { paginationQueryFields, paramsIdSchema } from "@/validators/common.js";
import { z } from "zod";

const nameField = z
  .string({ error: "Name is required" })
  .trim()
  .min(1, { message: "Name is required" })
  .max(100, { message: "Name must be at most 100 characters" });

const seatsField = z
  .number({ error: "Seats is required" })
  .int({ message: "Seats must be an integer" })
  .min(1, { message: "Seats must be at least 1" });

const sectionField = z.enum(tableSections, {
  error: "Section must be main dining room, outside, or terrace",
});

const shapeField = z.enum(tableShapes, {
  error: "Shape must be square, rectangle, or circle",
});

const statusField = z.enum(tableStatuses, {
  error: "Status must be available, occupied, or reserved",
});

export const createTableSchema = z
  .object({
    name: nameField,
    seats: seatsField,
    section: sectionField.optional().default("main dining room"),
    shape: shapeField.optional().default("square"),
    status: statusField.optional().default("available"),
  })
  .strict();

export type CreateTableSchema = z.infer<typeof createTableSchema>;

export const tableParamsSchema = paramsIdSchema;

export type TableParamsSchema = z.infer<typeof tableParamsSchema>;

export const updateTableSchema = z
  .object({
    name: nameField.optional(),
    seats: seatsField.optional(),
    section: sectionField.optional(),
    shape: shapeField.optional(),
    status: statusField.optional(),
  })
  .strict()
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: "At least one field is required",
  });

export type UpdateTableSchema = z.infer<typeof updateTableSchema>;

export const getTablesQuerySchema = z
  .object({
    ...paginationQueryFields,
    section: sectionField.optional(),
    shape: shapeField.optional(),
    status: statusField.optional(),
  })
  .strict();

export type GetTablesQuerySchema = z.infer<typeof getTablesQuerySchema>;
