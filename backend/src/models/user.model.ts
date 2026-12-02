import { model, Schema, type InferSchemaType } from "mongoose";

const userSchema = new Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    avatar: {
      type: String,
      default: "",
    },
    emailVerified: {
      type: Boolean,
      default: false,
    },
    otp: {
      type: String,
      default: null,
    },
    otpExpiresAt: {
      type: Date,
      default: null,
    },
    otpAttempts: {
      type: Number,
      default: 0,
    },
    passwordResetOtp: {
      type: String,
      default: null,
    },
    passwordResetOtpExpiresAt: {
      type: Date,
      default: null,
    },
    passwordResetOtpAttempts: {
      type: Number,
      default: 0,
    },
    twoFactorEnabled: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret: any) {
        delete ret.password;
        delete ret.otp;
        delete ret.otpExpiresAt;
        delete ret.otpAttempts;
        delete ret.passwordResetOtp;
        delete ret.passwordResetOtpExpiresAt;
        delete ret.passwordResetOtpAttempts;
        delete ret.twoFactorSecret;
        delete ret.twoFactorBackupCodes;
        return ret;
      },
    },
  }
);

export type IUser = InferSchemaType<typeof userSchema>;
export const User = model<IUser>("User", userSchema);
