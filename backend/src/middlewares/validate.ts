import { AppError } from "@/utils/app-error.js";
import type { NextFunction, Request, Response } from "express";
import { flattenError, type ZodType } from "zod";

type RequestSchemas = {
  body?: ZodType;
  query?: ZodType;
  params?: ZodType;
};

export const validate =
  (schemas: RequestSchemas) =>
  (req: Request, _res: Response, next: NextFunction) => {
    const details: {
      body?: ReturnType<typeof flattenError>;
      query?: ReturnType<typeof flattenError>;
      params?: ReturnType<typeof flattenError>;
    } = {};

    if (schemas.body) {
      const result = schemas.body.safeParse(req.body);
      if (result.success) {
        req.body = result.data;
      } else {
        details.body = flattenError(result.error);
      }
    }

    if (schemas.query) {
      const result = schemas.query.safeParse(req.query);
      if (result.success) {
        Object.defineProperty(req, "query", {
          value: result.data,
          writable: true,
          configurable: true,
        });
      } else {
        details.query = flattenError(result.error);
      }
    }

    if (schemas.params) {
      const result = schemas.params.safeParse(req.params);
      if (result.success) {
        req.params = result.data as Request["params"];
      } else {
        details.params = flattenError(result.error);
      }
    }

    if (details.body || details.query || details.params) {
      next(new AppError("Validation failed", 400, details));
      return;
    }

    next();
  };
