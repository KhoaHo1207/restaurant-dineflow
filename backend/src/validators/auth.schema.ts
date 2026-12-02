import z from "zod";

export const registerSchema = z
  .object({
    fullName: z
      .string({ error: "Full name is required" })
      .min(3, { message: "Full name must be at least 3 characters long" })
      .max(100, { message: "Full name must be less than 100 characters long" })
      .trim(),
    email: z
      .string({ error: "Email is required" })
      .email({ message: "Invalid email address" })
      .trim()
      .toLowerCase(),
    password: z
      .string({ error: "Password is required" })
      .min(8, { message: "Password must be at least 8 characters long" })
      .max(100, { message: "Password must be less than 100 characters long" })
      .trim(),
    avatar: z.string().optional().default(""),
  })
  .strict();

export type RegisterSchema = z.infer<typeof registerSchema>;

export const loginSchema = z
  .object({
    email: z
      .string({ error: "Email is required" })
      .email({ message: "Invalid email address" })
      .trim()
      .toLowerCase(),
    password: z
      .string({ error: "Password is required" })
      .min(8, { message: "Password must be at least 8 characters long" })
      .max(100, { message: "Password must be less than 100 characters long" })
      .trim(),
  })
  .strict();

export type LoginSchema = z.infer<typeof loginSchema>;

export const verifyEmailSchema = z
  .object({
    email: z
      .string({ error: "Email is required" })
      .email({ message: "Invalid email address" })
      .trim()
      .toLowerCase(),
    otp: z
      .string({ error: "OTP is required" })
      .trim()
      .regex(/^\d{6}$/, { message: "OTP must be 6 digits" }),
  })
  .strict();

export type VerifyEmailSchema = z.infer<typeof verifyEmailSchema>;

export const resendOtpSchema = z
  .object({
    email: z
      .string({ error: "Email is required" })
      .email({ message: "Invalid email address" })
      .trim()
      .toLowerCase(),
  })
  .strict();

export type ResendOtpSchema = z.infer<typeof resendOtpSchema>;

const emailSchema = z
  .string({ error: "Email is required" })
  .email({ message: "Invalid email address" })
  .trim()
  .toLowerCase();

const passwordSchema = z
  .string({ error: "Password is required" })
  .min(8, { message: "Password must be at least 8 characters long" })
  .max(100, { message: "Password must be less than 100 characters long" })
  .trim();

export const forgotPasswordSchema = z
  .object({
    email: emailSchema,
  })
  .strict();

export type ForgotPasswordSchema = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    email: emailSchema,
    otp: z
      .string({ error: "OTP is required" })
      .trim()
      .regex(/^\d{6}$/, { message: "OTP must be 6 digits" }),
    password: passwordSchema,
  })
  .strict();

export type ResetPasswordSchema = z.infer<typeof resetPasswordSchema>;
