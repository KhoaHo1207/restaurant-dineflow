import type { Response } from "express";

export type ApiMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type ApiResponse<T> = {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  meta: ApiMeta | null;
};

type SendResponseOptions<T> = {
  success?: boolean;
  statusCode?: number;
  message: string;
  data?: T | null;
  meta?: ApiMeta | null;
};

export const sendResponse = <T>(
  res: Response,
  options: SendResponseOptions<T>
) => {
  const success = options.success ?? true;
  const statusCode = options.statusCode ?? (success ? 200 : 400);

  const body: ApiResponse<T | null> = {
    success,
    statusCode,
    message: options.message,
    data: options.data ?? null,
    meta: options.meta ?? null,
  };

  return res.status(statusCode).json(body);
};
