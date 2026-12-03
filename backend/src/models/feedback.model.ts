import mongoose, { Schema, model, type InferSchemaType } from "mongoose";

const feedbackSchema = new Schema(
  {
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      maxlength: 1000,
    },
    menuItemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MenuItem",
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret: any) => {
        delete ret._id;
        delete ret.__v;
      },
    },
    toObject: {
      virtuals: true,
    },
  }
);

feedbackSchema.index({ userId: 1, menuItemId: 1 }, { unique: true });

export type IFeedback = InferSchemaType<typeof feedbackSchema>;
export const Feedback = model<IFeedback>("Feedback", feedbackSchema);
