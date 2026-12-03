import { documentSchemaOptions } from "@/utils/document.js";
import { model, Schema, type InferSchemaType } from "mongoose";

export const userGenders = ["male", "female", "other"] as const;
export type UserGender = (typeof userGenders)[number];

export const userRoles = [
  "admin",
  "manager",
  "staff",
  "kitchen",
  "customer",
] as const;
export type UserRole = (typeof userRoles)[number];

export const userStatuses = ["active", "suspended", "deleted"] as const;
export type UserStatus = (typeof userStatuses)[number];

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
    age: {
      type: Number,
      default: null,
      min: 0,
    },
    gender: {
      type: String,
      enum: userGenders,
      default: null,
    },
    role: {
      type: String,
      enum: userRoles,
      default: "customer",
    },
    status: {
      type: String,
      enum: userStatuses,
      default: "active",
    },
    phone: {
      type: String,
      default: null,
    },
    banned: {
      type: Boolean,
      default: false,
    },
    bannedReason: {
      type: String,
      default: null,
    },
    bannedAt: {
      type: Date,
      default: null,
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
