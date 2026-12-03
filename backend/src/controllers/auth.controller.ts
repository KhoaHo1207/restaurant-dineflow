import {
  ACCESS_TOKEN_COOKIE,
  accessTokenCookieOptions,
} from "@/config/cookie.js";
import { User } from "@/models/user.model.js";
import { resetPasswordTemplate } from "@/templates/reset-password.js";
import { verifyOtpTemplate } from "@/templates/verify-otp.js";
import { sendResponse } from "@/utils/api-response.js";
import { AppError } from "@/utils/app-error.js";
import { asyncHandler } from "@/utils/async-handler.js";
import { createInitialAvatar } from "@/utils/avatar.js";
import { comparePassword, hashPassword } from "@/utils/bcrypt.js";
import { generateAccessToken } from "@/utils/jwt.js";
import {
  generateOtp,
  getOtpExpiry,
  matchesOtp,
  OTP_EXPIRES_MINUTES,
  OTP_MAX_ATTEMPTS,
  OTP_RESEND_COOLDOWN_SECONDS,
} from "@/utils/otp.js";
import { sendEmail } from "@/utils/send-email.js";
import type {
  ForgotPasswordSchema,
  LoginSchema,
  RegisterSchema,
  ResendOtpSchema,
  ResetPasswordSchema,
  VerifyEmailSchema,
} from "@/validators/auth.schema.js";
import type { Request, Response } from "express";

const toPublicUser = (user: {
  id: string;
  fullName: string;
  email: string;
  avatar: string;
  emailVerified: boolean;
}) => ({
  id: user.id,
  fullName: user.fullName,
  email: user.email,
  avatar: user.avatar,
  emailVerified: user.emailVerified,
});

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { fullName, email, password, avatar } = req.body as RegisterSchema;

  const isUserExists = await User.findOne({ email });

  if (isUserExists) {
    throw new AppError("User already exists", 400);
  }

  const hashedPassword = await hashPassword(password);
  const otp = generateOtp();
  const otpExpiresAt = getOtpExpiry();

  const user = await User.create({
    fullName,
    email,
    password: hashedPassword,
    avatar: avatar.trim() || createInitialAvatar(fullName),
    otp,
    otpExpiresAt,
  });

  const template = verifyOtpTemplate({
    fullName: user.fullName,
    otp,
    expiresInMinutes: OTP_EXPIRES_MINUTES,
  });

  try {
    await sendEmail({
      to: user.email,
      subject: template.subject,
      text: template.text,
      html: template.html,
    });
  } catch (error) {
    await User.deleteOne({ _id: user.id });
    throw error;
  }

  return sendResponse(res, {
    statusCode: 201,
    message: "Account created. Check your email for the verification code.",
    data: { user: toPublicUser(user) },
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body as LoginSchema;

  const user = await User.findOne({ email });

  if (!user) {
    throw new AppError("Invalid email or password", 400);
  }

  const isPasswordCorrect = await comparePassword(password, user.password);

  if (!isPasswordCorrect) {
    throw new AppError("Invalid email or password", 400);
  }

  if (!user.emailVerified) {
    throw new AppError("Email is not verified", 403);
  }

  const accessToken = generateAccessToken({
    userId: user.id,
    role: user.role || "customer",
  });

  res.cookie(ACCESS_TOKEN_COOKIE, accessToken, accessTokenCookieOptions);

  return sendResponse(res, {
    statusCode: 200,
    message: "Login successful",
    data: {
      token: accessToken,
    },
  });
});

export const logout = asyncHandler(async (_req: Request, res: Response) => {
  res.clearCookie(ACCESS_TOKEN_COOKIE, {
    httpOnly: accessTokenCookieOptions.httpOnly,
    secure: accessTokenCookieOptions.secure,
    sameSite: accessTokenCookieOptions.sameSite,
    path: accessTokenCookieOptions.path,
  });

  return sendResponse(res, {
    statusCode: 200,
    message: "Logout successful",
  });
});

export const verifyEmail = asyncHandler(async (req: Request, res: Response) => {
  const { email, otp } = req.body as VerifyEmailSchema;

  const user = await User.findOne({ email });

  if (!user) {
    throw new AppError("Invalid verification code", 400);
  }

  if (user.emailVerified) {
    throw new AppError("Email already verified", 400);
  }

  const clearOtp = () =>
    User.updateOne(
      { _id: user.id },
      { $set: { otp: null, otpExpiresAt: null, otpAttempts: 0 } }
    );

  if (!user.otp || !user.otpExpiresAt) {
    throw new AppError("Invalid verification code", 400);
  }

  if ((user.otpAttempts ?? 0) >= OTP_MAX_ATTEMPTS) {
    await clearOtp();
    throw new AppError(
      "Too many attempts. Request a new verification code.",
      429
    );
  }

  if (user.otpExpiresAt.getTime() <= Date.now()) {
    await clearOtp();
    throw new AppError("Verification code has expired", 400);
  }

  if (!matchesOtp(user.otp, otp)) {
    const attempted = await User.findOneAndUpdate(
      { _id: user.id, emailVerified: false },
      { $inc: { otpAttempts: 1 } },
      { new: true }
    );

    if (!attempted) {
      throw new AppError("Invalid verification code", 400);
    }

    if (attempted.otpAttempts >= OTP_MAX_ATTEMPTS) {
      await clearOtp();
      throw new AppError(
        "Too many attempts. Request a new verification code.",
        429
      );
    }

    throw new AppError("Invalid verification code", 400);
  }

  const verifiedUser = await User.findOneAndUpdate(
    {
      _id: user.id,
      emailVerified: false,
      otp: user.otp,
      otpExpiresAt: { $gt: new Date() },
    },
    {
      $set: {
        emailVerified: true,
        otp: null,
        otpExpiresAt: null,
        otpAttempts: 0,
      },
    },
    { new: true }
  );

  if (!verifiedUser) {
    throw new AppError("Invalid verification code", 400);
  }

  return sendResponse(res, {
    statusCode: 200,
    message: "Email verified successfully",
    data: { user: toPublicUser(verifiedUser) },
  });
});

const RESEND_MESSAGE =
  "If an account exists, a verification code has been sent.";

export const resendOtp = asyncHandler(async (req: Request, res: Response) => {
  const { email } = req.body as ResendOtpSchema;

  const user = await User.findOne({ email });

  if (!user) {
    return sendResponse(res, { statusCode: 200, message: RESEND_MESSAGE });
  }

  if (user.emailVerified) {
    throw new AppError("Email already verified", 400);
  }

  if (user.otpExpiresAt) {
    const sentAt =
      user.otpExpiresAt.getTime() - OTP_EXPIRES_MINUTES * 60 * 1000;
    const retryAt = sentAt + OTP_RESEND_COOLDOWN_SECONDS * 1000;

    if (Date.now() < retryAt) {
      throw new AppError("Please wait before requesting a new code.", 429);
    }
  }

  const previousOtp = {
    otp: user.otp,
    otpExpiresAt: user.otpExpiresAt,
    otpAttempts: user.otpAttempts ?? 0,
  };
  const otp = generateOtp();
  const otpExpiresAt = getOtpExpiry();

  const updated = await User.updateOne(
    { _id: user.id, emailVerified: false },
    { $set: { otp, otpExpiresAt, otpAttempts: 0 } }
  );

  if (updated.matchedCount === 0) {
    throw new AppError("Email already verified", 400);
  }

  const template = verifyOtpTemplate({
    fullName: user.fullName,
    otp,
    expiresInMinutes: OTP_EXPIRES_MINUTES,
  });

  try {
    await sendEmail({
      to: user.email,
      subject: template.subject,
      text: template.text,
      html: template.html,
    });
  } catch (error) {
    await User.updateOne({ _id: user.id }, { $set: previousOtp });
    throw error;
  }

  return sendResponse(res, { statusCode: 200, message: RESEND_MESSAGE });
});

const FORGOT_PASSWORD_MESSAGE =
  "If an account exists, a password reset code has been sent.";

export const forgotPassword = asyncHandler(
  async (req: Request, res: Response) => {
    const { email } = req.body as ForgotPasswordSchema;
    const user = await User.findOne({ email });

    if (!user) {
      return sendResponse(res, {
        statusCode: 200,
        message: FORGOT_PASSWORD_MESSAGE,
      });
    }

    if (user.passwordResetOtpExpiresAt) {
      const sentAt =
        user.passwordResetOtpExpiresAt.getTime() -
        OTP_EXPIRES_MINUTES * 60 * 1000;
      const retryAt = sentAt + OTP_RESEND_COOLDOWN_SECONDS * 1000;

      if (Date.now() < retryAt) {
        throw new AppError("Please wait before requesting a new code.", 429);
      }
    }

    const previousOtp = {
      passwordResetOtp: user.passwordResetOtp,
      passwordResetOtpExpiresAt: user.passwordResetOtpExpiresAt,
      passwordResetOtpAttempts: user.passwordResetOtpAttempts ?? 0,
    };
    const otp = generateOtp();
    const passwordResetOtpExpiresAt = getOtpExpiry();
    const updated = await User.updateOne(
      { _id: user.id },
      {
        $set: {
          passwordResetOtp: otp,
          passwordResetOtpExpiresAt,
          passwordResetOtpAttempts: 0,
        },
      }
    );

    if (updated.matchedCount === 0) {
      return sendResponse(res, {
        statusCode: 200,
        message: FORGOT_PASSWORD_MESSAGE,
      });
    }

    const template = resetPasswordTemplate({
      fullName: user.fullName,
      otp,
      expiresInMinutes: OTP_EXPIRES_MINUTES,
    });

    try {
      await sendEmail({
        to: user.email,
        subject: template.subject,
        text: template.text,
        html: template.html,
      });
    } catch (error) {
      await User.updateOne({ _id: user.id }, { $set: previousOtp });
      throw error;
    }

    return sendResponse(res, {
      statusCode: 200,
      message: FORGOT_PASSWORD_MESSAGE,
    });
  }
);

export const resetPassword = asyncHandler(
  async (req: Request, res: Response) => {
    const { email, otp, password } = req.body as ResetPasswordSchema;
    const user = await User.findOne({ email });

    if (!user) {
      throw new AppError("Invalid reset code", 400);
    }

    const clearResetOtp = () =>
      User.updateOne(
        { _id: user.id },
        {
          $set: {
            passwordResetOtp: null,
            passwordResetOtpExpiresAt: null,
            passwordResetOtpAttempts: 0,
          },
        }
      );

    if (!user.passwordResetOtp || !user.passwordResetOtpExpiresAt) {
      throw new AppError("Invalid reset code", 400);
    }

    if ((user.passwordResetOtpAttempts ?? 0) >= OTP_MAX_ATTEMPTS) {
      await clearResetOtp();
      throw new AppError("Too many attempts. Request a new reset code.", 429);
    }

    if (user.passwordResetOtpExpiresAt.getTime() <= Date.now()) {
      await clearResetOtp();
      throw new AppError("Reset code has expired", 400);
    }

    if (!matchesOtp(user.passwordResetOtp, otp)) {
      const attempted = await User.findOneAndUpdate(
        { _id: user.id },
        { $inc: { passwordResetOtpAttempts: 1 } },
        { new: true }
      );

      if (!attempted) {
        throw new AppError("Invalid reset code", 400);
      }

      if (attempted.passwordResetOtpAttempts >= OTP_MAX_ATTEMPTS) {
        await clearResetOtp();
        throw new AppError("Too many attempts. Request a new reset code.", 429);
      }

      throw new AppError("Invalid reset code", 400);
    }

    const isSamePassword = await comparePassword(password, user.password);

    if (isSamePassword) {
      throw new AppError(
        "New password must be different from the current password.",
        400
      );
    }

    const hashedPassword = await hashPassword(password);
    const updatedUser = await User.findOneAndUpdate(
      {
        _id: user.id,
        password: user.password,
        passwordResetOtp: user.passwordResetOtp,
        passwordResetOtpExpiresAt: { $gt: new Date() },
      },
      {
        $set: {
          password: hashedPassword,
          emailVerified: true,
          passwordResetOtp: null,
          passwordResetOtpExpiresAt: null,
          passwordResetOtpAttempts: 0,
          otp: null,
          otpExpiresAt: null,
          otpAttempts: 0,
        },
      },
      { new: true }
    );

    if (!updatedUser) {
      throw new AppError("Invalid reset code", 400);
    }

    return sendResponse(res, {
      statusCode: 200,
      message: "Password reset successfully",
    });
  }
);
