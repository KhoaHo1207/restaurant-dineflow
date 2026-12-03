import { User } from "@/models/user.model.js";
import { sendResponse } from "@/utils/api-response.js";
import { AppError } from "@/utils/app-error.js";
import { asyncHandler } from "@/utils/async-handler.js";
import type { Request, Response } from "express";

export const getMe = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const user = await User.findById(req.user.userId).select(
    "fullName email avatar emailVerified twoFactorEnabled createdAt updatedAt",
  );

  if (!user) {
    throw new AppError("User not found", 404);
  }

  return sendResponse(res, {
    statusCode: 200,
    message: "User fetched successfully",
    data: {
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        avatar: user.avatar,
        emailVerified: user.emailVerified,
        twoFactorEnabled: user.twoFactorEnabled,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    },
  });
});
