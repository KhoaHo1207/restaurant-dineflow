import { sendResponse } from "@/utils/api-response.js";
import type { Express } from "express";
import mongoose from "mongoose";
import activitiesLogRouter from "./activities-log.route.js";
import authRouter from "./auth.route.js";
import categoryRouter from "./category.route.js";
import feedbackRouter from "./feedback.route.js";
import menuItemRouter from "./menu-item.route.js";
import reservationRouter from "./reservation.route.js";
import tableRouter from "./table.route.js";
import userRouter from "./user.route.js";

export const initRoutes = (app: Express) => {
  app.get("/api/v1/health", (_req, res) => {
    const connected = mongoose.connection.readyState === 1;

    return sendResponse(res, {
      success: connected,
      statusCode: connected ? 200 : 503,
      message: connected ? "Service is healthy" : "Database unavailable",
      data: {
        database: connected ? "connected" : "disconnected",
      },
    });
  });

  app.use("/api/v1/auth", authRouter);
  app.use("/api/v1/users", userRouter);
  app.use("/api/v1/categories", categoryRouter);
  app.use("/api/v1/menu-items", menuItemRouter);
  app.use("/api/v1/feedbacks", feedbackRouter);
  app.use("/api/v1/tables", tableRouter);
  app.use("/api/v1/reservations", reservationRouter);
  app.use("/api/v1/activities-logs", activitiesLogRouter);
};
