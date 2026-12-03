import { createActivitiesLog } from "@/controllers/activities-log.controller.js";
import { Category } from "@/models/category.model.js";
import { Feedback } from "@/models/feedback.model.js";
import { MenuItem } from "@/models/menu-item.model.js";
import { sendResponse } from "@/utils/api-response.js";
import { AppError } from "@/utils/app-error.js";
import { asyncHandler } from "@/utils/async-handler.js";
import type {
  CreateMenuItemSchema,
  GetMenuItemsQuerySchema,
  MenuItemParamsSchema,
  UpdateMenuItemSchema,
} from "@/validators/menu-item.schema.js";
import type { Request, Response } from "express";
import type { Types } from "mongoose";

const ACTIONS = {
  CREATE_MENU_ITEM: "CREATE MENU ITEM",
  UPDATE_MENU_ITEM: "UPDATE MENU ITEM",
  DELETE_MENU_ITEM: "DELETE MENU ITEM",
} as const;

const withReviews = async (
  menuItems: Array<{ _id: Types.ObjectId; toJSON: () => object }>
) => {
  if (menuItems.length === 0) {
    return [];
  }

  const feedbacks = await Feedback.find({
    menuItemId: { $in: menuItems.map((item) => item._id) },
  })
    .populate("userId", "fullName email")
    .sort({ createdAt: -1 });

  const feedbacksByItem = new Map<string, typeof feedbacks>();

  for (const feedback of feedbacks) {
    const menuItemId = String(feedback.menuItemId);
    const reviews = feedbacksByItem.get(menuItemId) ?? [];
    reviews.push(feedback);
    feedbacksByItem.set(menuItemId, reviews);
  }

  return menuItems.map((item) => {
    const reviews = feedbacksByItem.get(String(item._id)) ?? [];
    const totalReviews = reviews.length;
    const averageRating =
      totalReviews === 0
        ? 0
        : Math.round(
            (reviews.reduce((total, review) => total + review.rating, 0) /
              totalReviews) *
              10
          ) / 10;

    return {
      ...item.toJSON(),
      averageRating,
      totalReviews,
      feedbacks: reviews.map((review) => review.toJSON()),
    };
  });
};

export const createMenuItem = asyncHandler(
  async (req: Request, res: Response) => {
    const {
      name,
      description,
      price,
      discount,
      image,
      isAvailable,
      recipe,
      categoryId,
      aiSuggestion,
    } = req.body as CreateMenuItemSchema;

    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    const category = await Category.findById(categoryId);

    if (!category) {
      throw new AppError("Category not found", 404);
    }

    const duplicatedItem = await MenuItem.findOne({ name, categoryId });

    if (duplicatedItem) {
      throw new AppError("Menu item already exists in this category", 400);
    }

    const menuItem = await MenuItem.create({
      name,
      description,
      price,
      discount,
      image,
      isAvailable,
      recipe,
      categoryId,
      ...(aiSuggestion !== undefined ? { aiSuggestion } : {}),
    });

    await menuItem.populate("categoryId", "name slug");

    await createActivitiesLog({
      userId: req.user.userId,
      action: ACTIONS.CREATE_MENU_ITEM,
      details: `Menu item created: ${menuItem.name} in category ${category.name}`,
    });

    return sendResponse(res, {
      statusCode: 201,
      message: "Menu item created successfully",
      data: menuItem,
    });
  }
);

export const updateMenuItem = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params as MenuItemParamsSchema;
    const {
      name,
      description,
      price,
      discount,
      image,
      isAvailable,
      recipe,
      categoryId,
      aiSuggestion,
    } = req.body as UpdateMenuItemSchema;

    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    const menuItem = await MenuItem.findById(id);

    if (!menuItem) {
      throw new AppError("Menu item not found", 404);
    }

    const nextCategoryId = categoryId ?? String(menuItem.categoryId);
    const category = await Category.findById(nextCategoryId);

    if (categoryId !== undefined && !category) {
      throw new AppError("Category not found", 404);
    }

    if (name !== undefined || categoryId !== undefined) {
      const duplicatedItem = await MenuItem.findOne({
        name: name ?? menuItem.name,
        categoryId: nextCategoryId,
        _id: { $ne: id },
      });

      if (duplicatedItem) {
        throw new AppError("Menu item already exists in this category", 400);
      }
    }

    const updatedMenuItem = await MenuItem.findByIdAndUpdate(
      id,
      {
        ...(name !== undefined ? { name } : {}),
        ...(description !== undefined ? { description } : {}),
        ...(price !== undefined ? { price } : {}),
        ...(discount !== undefined ? { discount } : {}),
        ...(image !== undefined ? { image } : {}),
        ...(isAvailable !== undefined ? { isAvailable } : {}),
        ...(recipe !== undefined ? { recipe } : {}),
        ...(categoryId !== undefined ? { categoryId } : {}),
        ...(aiSuggestion !== undefined ? { aiSuggestion } : {}),
      },
      { new: true, runValidators: true }
    );

    if (!updatedMenuItem) {
      throw new AppError("Menu item not found", 404);
    }

    await updatedMenuItem.populate("categoryId", "name slug");

    await createActivitiesLog({
      userId: req.user.userId,
      action: ACTIONS.UPDATE_MENU_ITEM,
      details: category
        ? `Menu item updated: ${updatedMenuItem.name} in category ${category.name}`
        : `Menu item updated: ${updatedMenuItem.name}`,
    });

    return sendResponse(res, {
      statusCode: 200,
      message: "Menu item updated successfully",
      data: updatedMenuItem,
    });
  }
);

export const getMenuItems = asyncHandler(
  async (req: Request, res: Response) => {
    const { page, limit, categoryId, isAvailable } =
      req.query as unknown as GetMenuItemsQuerySchema;
    const skip = (page - 1) * limit;
    const filter = {
      ...(categoryId ? { categoryId } : {}),
      ...(isAvailable !== undefined ? { isAvailable } : {}),
    };

    const [menuItems, total] = await Promise.all([
      MenuItem.find(filter)
        .populate("categoryId", "name slug")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      MenuItem.countDocuments(filter),
    ]);

    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

    return sendResponse(res, {
      statusCode: 200,
      message: "Menu items fetched successfully",
      data: await withReviews(menuItems),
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

export const getMenuItem = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params as MenuItemParamsSchema;
  const menuItem = await MenuItem.findById(id).populate(
    "categoryId",
    "name slug"
  );

  if (!menuItem) {
    throw new AppError("Menu item not found", 404);
  }

  const [data] = await withReviews([menuItem]);

  if (!data) {
    throw new AppError("Menu item not found", 404);
  }

  return sendResponse(res, {
    statusCode: 200,
    message: "Menu item fetched successfully",
    data,
  });
});

export const deleteMenuItem = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params as MenuItemParamsSchema;

    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    const menuItem = await MenuItem.findByIdAndDelete(id);

    if (!menuItem) {
      throw new AppError("Menu item not found", 404);
    }

    await createActivitiesLog({
      userId: req.user.userId,
      action: ACTIONS.DELETE_MENU_ITEM,
      details: `Menu item deleted: ${menuItem.name}`,
    });

    return sendResponse(res, {
      statusCode: 204,
      message: "Menu item deleted successfully",
    });
  }
);
