import { ActivitiesLog } from "@/models/activities-logs.model.js";
import { sendResponse } from "@/utils/api-response.js";
import { asyncHandler } from "@/utils/async-handler.js";
import type { GetActivitiesLogsQuerySchema } from "@/validators/activities-log.schema.js";
import type { Request, Response } from "express";

type CreateActivitiesLogInput = {
  userId: string;
  action: string;
  details?: string;
};

export const createActivitiesLog = async ({
  userId,
  action,
  details,
}: CreateActivitiesLogInput) => {
  await ActivitiesLog.create({
    userId,
    action,
    ...(details !== undefined ? { details } : {}),
  });
};

export const getActivitiesLogs = asyncHandler(
  async (req: Request, res: Response) => {
    const { page, limit } =
      req.query as unknown as GetActivitiesLogsQuerySchema;

    const skip = (page - 1) * limit;

    const [activitiesLogs, total] = await Promise.all([
      ActivitiesLog.find()
        .populate("userId", "fullName email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      ActivitiesLog.countDocuments(),
    ]);

    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

    return sendResponse(res, {
      statusCode: 200,
      message: "Activities logs fetched successfully",
      data: activitiesLogs,
      meta: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    });
  }
);
