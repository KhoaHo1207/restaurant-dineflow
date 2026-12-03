import { getActivitiesLogs } from "@/controllers/activities-log.controller.js";
import { requireAuth } from "@/middlewares/require-auth.js";
import { validate } from "@/middlewares/validate.js";
import { getActivitiesLogsQuerySchema } from "@/validators/activities-log.schema.js";
import { Router } from "express";

const activitiesLogRouter = Router();

activitiesLogRouter.get(
  "/",
  requireAuth,
  validate({ query: getActivitiesLogsQuerySchema }),
  getActivitiesLogs
);

export default activitiesLogRouter;
