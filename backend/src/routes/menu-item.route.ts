import {
  createMenuItem,
  deleteMenuItem,
  getMenuItem,
  getMenuItems,
  updateMenuItem,
} from "@/controllers/menu-item.controller.js";
import { requireAuth } from "@/middlewares/require-auth.js";
import { requireRole } from "@/middlewares/require-role.js";
import { validate } from "@/middlewares/validate.js";
import {
  createMenuItemSchema,
  getMenuItemsQuerySchema,
  menuItemParamsSchema,
  updateMenuItemSchema,
} from "@/validators/menu-item.schema.js";
import { Router } from "express";

const menuItemRouter = Router();

menuItemRouter.post(
  "/",
  requireAuth,
  requireRole("admin", "manager"),
  validate({ body: createMenuItemSchema }),
  createMenuItem
);

menuItemRouter.patch(
  "/:id",
  requireAuth,
  requireRole("admin", "manager"),
  validate({
    params: menuItemParamsSchema,
    body: updateMenuItemSchema,
  }),
  updateMenuItem
);

menuItemRouter.get(
  "/",
  validate({ query: getMenuItemsQuerySchema }),
  getMenuItems
);

menuItemRouter.get(
  "/:id",
  validate({ params: menuItemParamsSchema }),
  getMenuItem
);

menuItemRouter.delete(
  "/:id",
  requireAuth,
  requireRole("admin", "manager"),
  validate({ params: menuItemParamsSchema }),
  deleteMenuItem
);

export default menuItemRouter;
