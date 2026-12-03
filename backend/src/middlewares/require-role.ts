import type { UserRole } from "@/models/user.model.js";
import { AppError } from "@/utils/app-error.js";
import type { NextFunction, Request, Response } from "express";

export const requireRole =
  (...roles: [UserRole, ...UserRole[]]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      next(new AppError("Authentication required", 401));
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(
        new AppError("You do not have permission to perform this action", 403),
      );
      return;
    }

    next();
  };
