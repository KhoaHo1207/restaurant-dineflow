import { documentSchemaOptions } from "@/utils/document.js";
import { model, Schema, type InferSchemaType } from "mongoose";

const feedbackSchema = new Schema(
  {
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      validate: {
        validator: Number.isInteger,
        message: "Rating must be an integer",
      },
    },
    comment: {
      type: String,
      maxlength: 1000,
      default: null,
    },
    menuItemId: {
      type: Schema.Types.ObjectId,
      ref: "MenuItem",
      required: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  documentSchemaOptions()
);

feedbackSchema.index({ userId: 1, menuItemId: 1 }, { unique: true });

export type IFeedback = InferSchemaType<typeof feedbackSchema>;
export const Feedback = model<IFeedback>("Feedback", feedbackSchema);
