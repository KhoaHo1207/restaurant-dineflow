import { env } from "@/config/env.js";
import { AppError } from "@/utils/app-error.js";
import { sendResponse } from "@/utils/api-response.js";
import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { flattenError, ZodError } from "zod";

const isDuplicateKeyError = (
  err: unknown,
): err is { keyValue?: Record<string, unknown> } => {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: unknown }).code === 11000
  );
};

const isJsonParseError = (err: unknown) => {
  return (
    err instanceof SyntaxError &&
    "status" in err &&
    (err as { status?: unknown }).status === 400 &&
    "type" in err &&
    (err as { type?: unknown }).type === "entity.parse.failed"
  );
};

const sendError = (
  res: Response,
  statusCode: number,
  message: string,
  data?: unknown,
) => {
  if (data !== undefined) {
    return sendResponse(res, {
      success: false,
      statusCode,
      message,
      data,
    });
  }

  return sendResponse(res, {
    success: false,
    statusCode,
    message,
  });
};

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  const isProd = env.NODE_ENV === "production";

  if (err instanceof AppError) {
    if (err.details !== undefined) {
      sendError(res, err.statusCode, err.message, err.details);
      return;
    }

    sendError(res, err.statusCode, err.message);
    return;
  }

  if (err instanceof ZodError) {
    sendError(res, 400, "Validation failed", flattenError(err));
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    sendError(res, 400, `Invalid ${err.path}`);
    return;
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.fromEntries(
      Object.entries(err.errors).map(([field, error]) => [field, error.message]),
    );
    sendError(res, 400, "Validation failed", details);
    return;
  }

  if (isDuplicateKeyError(err)) {
    const field = Object.keys(err.keyValue ?? {})[0] ?? "field";
    sendError(res, 409, `${field} already exists`);
    return;
  }

  if (isJsonParseError(err)) {
    sendError(res, 400, "Invalid JSON");
    return;
  }

  if (err instanceof jwt.TokenExpiredError) {
    sendError(res, 401, "Token expired");
    return;
  }

  if (err instanceof jwt.JsonWebTokenError) {
    sendError(res, 401, "Invalid token");
    return;
  }

  console.error(err);
  sendError(
    res,
    500,
    isProd
      ? "Something went wrong"
      : err instanceof Error
        ? err.message
        : "Something went wrong",
  );
};
