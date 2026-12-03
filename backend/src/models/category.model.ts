import { documentSchemaOptions } from "@/utils/document.js";
import { model, Schema, type InferSchemaType } from "mongoose";

const categorySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
  },
  documentSchemaOptions()
);

export type ICategory = InferSchemaType<typeof categorySchema>;
export const Category = model<ICategory>("Category", categorySchema);
