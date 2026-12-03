import { documentSchemaOptions } from "@/utils/document.js";
import { model, Schema, type InferSchemaType } from "mongoose";

export const reservationStatuses = [
  "pending",
  "confirmed",
  "cancelled",
  "completed",
] as const;
export type ReservationStatus = (typeof reservationStatuses)[number];

const reservationSchema = new Schema(
  {
    customerName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    tableId: {
      type: Schema.Types.ObjectId,
      ref: "Table",
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    guests: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "Guests must be an integer",
      },
    },
    status: {
      type: String,
      required: true,
      enum: reservationStatuses,
      default: "pending",
    },
  },
  documentSchemaOptions()
);

reservationSchema.index({ tableId: 1, date: 1 });
reservationSchema.index({ userId: 1, date: 1 });
reservationSchema.index(
  { tableId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ["pending", "confirmed"] },
    },
  }
);

export type IReservation = InferSchemaType<typeof reservationSchema>;
export const Reservation = model<IReservation>(
  "Reservation",
  reservationSchema
);
