import {
  createTable,
  deleteTable,
  getTable,
  getTables,
  updateTable,
} from "@/controllers/table.controller.js";
import { requireAuth } from "@/middlewares/require-auth.js";
import { requireRole } from "@/middlewares/require-role.js";
import { validate } from "@/middlewares/validate.js";
import {
  createTableSchema,
  getTablesQuerySchema,
  tableParamsSchema,
  updateTableSchema,
} from "@/validators/table.schema.js";
import { Router } from "express";

const tableRouter = Router();

tableRouter.post(
  "/",
  requireAuth,
  requireRole("admin", "manager"),
  validate({ body: createTableSchema }),
  createTable
);

tableRouter.patch(
  "/:id",
  requireAuth,
  requireRole("admin", "manager"),
  validate({
    params: tableParamsSchema,
    body: updateTableSchema,
  }),
  updateTable
);

tableRouter.get(
  "/",
  requireAuth,
  requireRole("admin", "manager", "staff", "kitchen"),
  validate({ query: getTablesQuerySchema }),
  getTables
);

tableRouter.get(
  "/:id",
  requireAuth,
  requireRole("admin", "manager", "staff", "kitchen"),
  validate({ params: tableParamsSchema }),
  getTable
);

tableRouter.delete(
  "/:id",
  requireAuth,
  requireRole("admin", "manager"),
  validate({ params: tableParamsSchema }),
  deleteTable
);

export default tableRouter;
