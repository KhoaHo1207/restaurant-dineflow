export const documentSchemaOptions = (
  hiddenFields: readonly string[] = []
) => {
  const transform = (_doc: unknown, ret: any) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;

    for (const field of hiddenFields) {
      delete ret[field];
    }

    return ret;
  };

  return {
    timestamps: true as const,
    toJSON: {
      virtuals: true as const,
      transform,
    },
    toObject: {
      virtuals: true as const,
      transform,
    },
  };
};
