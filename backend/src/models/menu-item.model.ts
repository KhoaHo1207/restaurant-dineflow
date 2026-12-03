import { documentSchemaOptions } from "@/utils/document.js";
import { model, Schema, type InferSchemaType } from "mongoose";

const menuItemSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    description: {
      type: Schema.Types.Mixed,
      default: null,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    image: {
      type: String,
      default: null,
      maxlength: 1000,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    recipe: {
      type: String,
      default: null,
      maxlength: 1000,
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    aiSuggestion: {
      type: String,
      default: null,
      maxlength: 1000,
    },
  },
  documentSchemaOptions()
);

export type IMenuItem = InferSchemaType<typeof menuItemSchema>;
export const MenuItem = model<IMenuItem>("MenuItem", menuItemSchema);
