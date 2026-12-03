import { model, Schema, type InferSchemaType } from "mongoose";
import { documentSchemaOptions } from "@/utils/document.js";

const activitiesLogSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    action: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    details: {
      type: String,
      default: null,
      maxlength: 1000,
    },
  },
  documentSchemaOptions()
);

activitiesLogSchema.index({ userId: 1, createdAt: -1 });

export type IActivitiesLog = InferSchemaType<typeof activitiesLogSchema>;
export const ActivitiesLog = model<IActivitiesLog>(
  "ActivitiesLog",
  activitiesLogSchema
);
