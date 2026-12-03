import { createActivitiesLog } from "@/controllers/activities-log.controller.js";
import { Category } from "@/models/category.model.js";
import { sendResponse } from "@/utils/api-response.js";
import { AppError } from "@/utils/app-error.js";
import { asyncHandler } from "@/utils/async-handler.js";
import { createSlug } from "@/utils/slug.js";
import type {
  CategoryParamsSchema,
  CreateCategorySchema,
  DeleteCategoryParamsSchema,
  GetCategoriesQuerySchema,
  GetCategoryParamsSchema,
  UpdateCategorySchema,
} from "@/validators/category.schema.js";
import type { Request, Response } from "express";

const ACTIONS = {
  CREATE_CATEGORY: "CREATE CATEGORY",
  UPDATE_CATEGORY: "UPDATE CATEGORY",
  DELETE_CATEGORY: "DELETE CATEGORY",
  GET_CATEGORIES: "GET CATEGORIES",
  GET_CATEGORY: "GET CATEGORY",
} as const;

const createUniqueSlug = async (
  name: string,
  excludeId?: string
): Promise<string> => {
  const baseSlug = createSlug(name);

  if (!baseSlug) {
    throw new AppError("Category name must contain letters or numbers", 400);
  }

  let slug = baseSlug;
  let suffix = 2;

  while (
    await Category.exists({
      slug,
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    })
  ) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  return slug;
};

export const createCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const { name } = req.body as CreateCategorySchema;

    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    const isCategoryExists = await Category.findOne({ name });

    if (isCategoryExists) {
      throw new AppError("Category already exists", 400);
    }

    const slug = await createUniqueSlug(name);
    const category = await Category.create({ name, slug });

    await createActivitiesLog({
      userId: req.user.userId,
      action: ACTIONS.CREATE_CATEGORY,
      details: `Category created: ${category.name} with slug ${category.slug}`,
    });

    return sendResponse(res, {
      statusCode: 201,
      message: "Category created successfully",
      data: category,
    });
  }
);

export const updateCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params as CategoryParamsSchema;
    const { name } = req.body as UpdateCategorySchema;

    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    const category = await Category.findById(id);

    if (!category) {
      throw new AppError("Category not found", 404);
    }

    const duplicatedName = await Category.findOne({
      name,
      _id: { $ne: id },
    });

    if (duplicatedName) {
      throw new AppError("Category already exists", 400);
    }

    const slug = await createUniqueSlug(name, id);
    const updatedCategory = await Category.findByIdAndUpdate(
      id,
      { name, slug },
      { new: true }
    );

    if (!updatedCategory) {
      throw new AppError("Category not found", 404);
    }

    await createActivitiesLog({
      userId: req.user.userId,
      action: ACTIONS.UPDATE_CATEGORY,
      details: `Category updated: ${updatedCategory.name} with slug ${updatedCategory.slug}`,
    });

    return sendResponse(res, {
      statusCode: 200,
      message: "Category updated successfully",
      data: updatedCategory,
    });
  }
);

export const getCategories = asyncHandler(
  async (req: Request, res: Response) => {
    const { page, limit } = req.query as unknown as GetCategoriesQuerySchema;
    const skip = (page - 1) * limit;

    const [categories, total] = await Promise.all([
      Category.find()
        .select("name slug createdAt updatedAt")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Category.countDocuments(),
    ]);

    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

    return sendResponse(res, {
      statusCode: 200,
      message: "Categories fetched successfully",
      data: categories,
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

export const getCategory = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params as GetCategoryParamsSchema;

  const category = await Category.findById(id).select(
    "name slug createdAt updatedAt"
  );

  if (!category) {
    throw new AppError("Category not found", 404);
  }

  return sendResponse(res, {
    statusCode: 200,
    message: "Category fetched successfully",
    data: category,
  });
});

export const deleteCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params as DeleteCategoryParamsSchema;

    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    const category = await Category.findByIdAndDelete(id);

    if (!category) {
      throw new AppError("Category not found", 404);
    }

    await createActivitiesLog({
      userId: req.user.userId,
      action: ACTIONS.DELETE_CATEGORY,
      details: `Category deleted: ${category.name} with slug ${category.slug}`,
    });

    return sendResponse(res, {
      statusCode: 204,
      message: "Category deleted successfully",
    });
  }
);
