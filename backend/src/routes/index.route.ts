import type { Express } from "express";
import activitiesLogRouter from "./activities-log.route.js";
import authRouter from "./auth.route.js";
import categoryRouter from "./category.route.js";
import feedbackRouter from "./feedback.route.js";
import menuItemRouter from "./menu-item.route.js";
import tableRouter from "./table.route.js";
import userRouter from "./user.route.js";

export const initRoutes = (app: Express) => {
  app.use("/api/v1/auth", authRouter);
  app.use("/api/v1/users", userRouter);
  app.use("/api/v1/categories", categoryRouter);
  app.use("/api/v1/menu-items", menuItemRouter);
  app.use("/api/v1/feedbacks", feedbackRouter);
  app.use("/api/v1/tables", tableRouter);
  app.use("/api/v1/activities-logs", activitiesLogRouter);
};
