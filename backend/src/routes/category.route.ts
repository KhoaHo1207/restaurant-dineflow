import {
  createCategory,
  deleteCategory,
  getCategories,
  getCategory,
  updateCategory,
} from "@/controllers/category.controller.js";
import { requireAuth } from "@/middlewares/require-auth.js";
import { requireRole } from "@/middlewares/require-role.js";
import { validate } from "@/middlewares/validate.js";
import {
  categoryParamsSchema,
  createCategorySchema,
  deleteCategoryParamsSchema,
  getCategoriesQuerySchema,
  getCategoryParamsSchema,
  updateCategorySchema,
} from "@/validators/category.schema.js";
import { Router } from "express";

const categoryRouter = Router();

categoryRouter.post(
  "/",
  requireAuth,
  requireRole("admin", "manager"),
  validate({ body: createCategorySchema }),
  createCategory
);
categoryRouter.patch(
  "/:id",
  requireAuth,
  requireRole("admin", "manager"),
  validate({
    params: categoryParamsSchema,
    body: updateCategorySchema,
  }),
  updateCategory
);

categoryRouter.get(
  "/",
  validate({ query: getCategoriesQuerySchema }),
  getCategories
);

categoryRouter.get(
  "/:id",
  validate({ params: getCategoryParamsSchema }),
  getCategory
);

categoryRouter.delete(
  "/:id",
  requireAuth,
  requireRole("admin", "manager"),
  validate({ params: deleteCategoryParamsSchema }),
  deleteCategory
);
export default categoryRouter;
