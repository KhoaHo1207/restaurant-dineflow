import { Schema, model, type InferSchemaType } from "mongoose";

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
    },
    details: {
      type: String,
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

export type IActivitiesLog = InferSchemaType<typeof activitiesLogSchema>;
export const ActivitiesLog = model<IActivitiesLog>(
  "ActivitiesLog",
  activitiesLogSchema
);
