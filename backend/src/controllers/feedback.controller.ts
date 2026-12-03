import { createActivitiesLog } from "@/controllers/activities-log.controller.js";
import { Feedback } from "@/models/feedback.model.js";
import { MenuItem } from "@/models/menu-item.model.js";
import { sendResponse } from "@/utils/api-response.js";
import { AppError } from "@/utils/app-error.js";
import { asyncHandler } from "@/utils/async-handler.js";
import type {
  CreateFeedbackSchema,
  FeedbackParamsSchema,
  GetFeedbacksQuerySchema,
  UpdateFeedbackSchema,
} from "@/validators/feedback.schema.js";
import type { Request, Response } from "express";

const ACTIONS = {
  CREATE_FEEDBACK: "CREATE FEEDBACK",
  UPDATE_FEEDBACK: "UPDATE FEEDBACK",
  DELETE_FEEDBACK: "DELETE FEEDBACK",
} as const;

const populateFeedback = [
  { path: "menuItemId", select: "name" },
  { path: "userId", select: "fullName email" },
];

export const createFeedback = asyncHandler(
  async (req: Request, res: Response) => {
    const { rating, comment, menuItemId } = req.body as CreateFeedbackSchema;

    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    const menuItem = await MenuItem.findById(menuItemId);

    if (!menuItem) {
      throw new AppError("Menu item not found", 404);
    }

    const existingFeedback = await Feedback.findOne({
      userId: req.user.userId,
      menuItemId,
    });

    if (existingFeedback) {
      throw new AppError("You have already reviewed this menu item", 400);
    }

    const feedback = await Feedback.create({
      rating,
      menuItemId,
      userId: req.user.userId,
      ...(comment !== undefined ? { comment } : {}),
    });

    await feedback.populate(populateFeedback);

    await createActivitiesLog({
      userId: req.user.userId,
      action: ACTIONS.CREATE_FEEDBACK,
      details: `Feedback created: ${rating} stars for ${menuItem.name}`,
    });

    return sendResponse(res, {
      statusCode: 201,
      message: "Feedback created successfully",
      data: feedback,
    });
  }
);

export const updateFeedback = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params as FeedbackParamsSchema;
    const { rating, comment } = req.body as UpdateFeedbackSchema;

    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    const feedback = await Feedback.findById(id);

    if (!feedback) {
      throw new AppError("Feedback not found", 404);
    }

    if (String(feedback.userId) !== req.user.userId) {
      throw new AppError("You do not have permission to perform this action", 403);
    }

    const updatedFeedback = await Feedback.findByIdAndUpdate(
      id,
      {
        ...(rating !== undefined ? { rating } : {}),
        ...(comment !== undefined ? { comment } : {}),
      },
      { new: true, runValidators: true }
    );

    if (!updatedFeedback) {
      throw new AppError("Feedback not found", 404);
    }

    await updatedFeedback.populate(populateFeedback);

    await createActivitiesLog({
      userId: req.user.userId,
      action: ACTIONS.UPDATE_FEEDBACK,
      details: `Feedback updated: ${updatedFeedback.rating} stars`,
    });

    return sendResponse(res, {
      statusCode: 200,
      message: "Feedback updated successfully",
      data: updatedFeedback,
    });
  }
);

export const getFeedbacks = asyncHandler(
  async (req: Request, res: Response) => {
    const { page, limit, menuItemId, userId } =
      req.query as unknown as GetFeedbacksQuerySchema;
    const skip = (page - 1) * limit;
    const filter = {
      ...(menuItemId ? { menuItemId } : {}),
      ...(userId ? { userId } : {}),
    };

    const [feedbacks, total] = await Promise.all([
      Feedback.find(filter)
        .populate(populateFeedback)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Feedback.countDocuments(filter),
    ]);

    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

    return sendResponse(res, {
      statusCode: 200,
      message: "Feedbacks fetched successfully",
      data: feedbacks,
      meta: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    });
  }
);

export const getFeedback = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params as FeedbackParamsSchema;
  const feedback = await Feedback.findById(id).populate(populateFeedback);

  if (!feedback) {
    throw new AppError("Feedback not found", 404);
  }

  return sendResponse(res, {
    statusCode: 200,
    message: "Feedback fetched successfully",
    data: feedback,
  });
});

export const deleteFeedback = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params as FeedbackParamsSchema;

    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    const feedback = await Feedback.findById(id);

    if (!feedback) {
      throw new AppError("Feedback not found", 404);
    }

    const isOwner = String(feedback.userId) === req.user.userId;
    const isModerator =
      req.user.role === "admin" || req.user.role === "manager";

    if (!isOwner && !isModerator) {
      throw new AppError("You do not have permission to perform this action", 403);
    }

    await feedback.deleteOne();

    await createActivitiesLog({
      userId: req.user.userId,
      action: ACTIONS.DELETE_FEEDBACK,
      details: `Feedback deleted: ${feedback.rating} stars`,
    });

    return sendResponse(res, {
      statusCode: 204,
      message: "Feedback deleted successfully",
    });
  }
);
