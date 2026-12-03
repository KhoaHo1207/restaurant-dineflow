import { model, Schema, type InferSchemaType } from "mongoose";

export const tableSections = [
  "main dining room",
  "outside",
  "terrace",
] as const;
export type TableSection = (typeof tableSections)[number];

export const tableShapes = ["square", "rectangle", "circle"] as const;
export type TableShape = (typeof tableShapes)[number];

export const tableStatuses = ["available", "occupied", "reserved"] as const;
export type TableStatus = (typeof tableStatuses)[number];

const tableSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    seats: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "Seats must be an integer",
      },
    },
    section: {
      type: String,
      required: true,
      enum: tableSections,
      default: "main dining room",
    },
    shape: {
      type: String,
      required: true,
      enum: tableShapes,
      default: "square",
    },
    status: {
      type: String,
      required: true,
      enum: tableStatuses,
      default: "available",
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret: any) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
      },
    },
    toObject: {
      transform: (doc, ret: any) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
      },
    },
  }
);

export type ITable = InferSchemaType<typeof tableSchema>;
export const Table = model<ITable>("Table", tableSchema);
