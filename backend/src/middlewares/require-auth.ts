import { env } from "@/config/env.js";
import { userRoles, type UserRole } from "@/models/user.model.js";
import type { AuthUser } from "@/types/auth.js";
import { AppError } from "@/utils/app-error.js";
import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

const readToken = (req: Request) => {
  const header = req.headers.authorization;
  if (header) {
    const [scheme, token] = header.split(" ");
    if (scheme?.toLowerCase() === "bearer" && token) {
      return token;
    }
  }

  const cookieToken = req.cookies?.accessToken;
  if (typeof cookieToken === "string" && cookieToken.length > 0) {
    return cookieToken;
  }

  return null;
};

const isUserRole = (value: unknown): value is UserRole =>
  typeof value === "string" && (userRoles as readonly string[]).includes(value);

const isAuthUser = (value: unknown): value is AuthUser => {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const payload = value as Record<string, unknown>;
  return typeof payload.userId === "string" && isUserRole(payload.role);
};

export const requireAuth = (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  const token = readToken(req);
  if (!token) {
    next(new AppError("Authentication required", 401));
    return;
  }

  try {
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
    if (!isAuthUser(decoded)) {
      next(new AppError("Invalid token", 401));
      return;
    }

    req.user = {
      userId: decoded.userId,
      role: decoded.role,
    };
    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      next(new AppError("Token expired", 401));
      return;
    }

    next(new AppError("Invalid token", 401));
  }
};
