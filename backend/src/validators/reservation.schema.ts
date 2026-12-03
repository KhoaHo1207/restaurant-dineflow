import { reservationStatuses } from "@/models/reservation.model.js";
import {
  objectIdSchema,
  paginationQueryFields,
  paramsIdSchema,
} from "@/validators/common.js";
import { z } from "zod";

const customerNameField = z
  .string({ error: "Customer name is required" })
  .trim()
  .min(1, { message: "Customer name is required" })
  .max(100, { message: "Customer name must be at most 100 characters" });

const tableIdField = objectIdSchema("table ID");

const guestsField = z
  .number({ error: "Guests is required" })
  .int({ message: "Guests must be an integer" })
  .min(1, { message: "Guests must be at least 1" });

const dateField = z.coerce
  .date({ error: "Date is required" })
  .refine((value) => !Number.isNaN(value.getTime()), {
    message: "Invalid date",
  })
  .refine((value) => value.getTime() > Date.now(), {
    message: "Date must be in the future",
  });

const statusField = z.enum(reservationStatuses, {
  error: "Status must be pending, confirmed, cancelled, or completed",
});

export const createReservationSchema = z
  .object({
    customerName: customerNameField,
    tableId: tableIdField,
    date: dateField,
    guests: guestsField,
  })
  .strict();

export type CreateReservationSchema = z.infer<typeof createReservationSchema>;

export const reservationParamsSchema = paramsIdSchema;

export type ReservationParamsSchema = z.infer<typeof reservationParamsSchema>;

export const updateReservationSchema = z
  .object({
    customerName: customerNameField.optional(),
    tableId: tableIdField.optional(),
    date: dateField.optional(),
    guests: guestsField.optional(),
    status: statusField.optional(),
  })
  .strict()
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: "At least one field is required",
  });

export type UpdateReservationSchema = z.infer<typeof updateReservationSchema>;

export const getReservationsQuerySchema = z
  .object({
    ...paginationQueryFields,
    tableId: tableIdField.optional(),
    userId: objectIdSchema("user ID").optional(),
    status: statusField.optional(),
  })
  .strict();

export type GetReservationsQuerySchema = z.infer<
  typeof getReservationsQuerySchema
>;
