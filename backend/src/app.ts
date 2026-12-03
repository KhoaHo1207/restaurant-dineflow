import { env } from "@/config/env.js";
import { errorHandler } from "@/middlewares/error-handler.js";
import { notFound } from "@/middlewares/not-found.js";
import { initRoutes } from "@/routes/index.route.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";

const app = express();

app.use(helmet());
app.use(morgan(env.NODE_ENV === "production" ? "combined" : "dev"));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());
app.use(
  cors({
    origin:
      env.NODE_ENV === "production"
        ? env.FRONTEND_URL
        : "http://localhost:5173",
    credentials: true,
  })
);

initRoutes(app);

app.use(notFound);
app.use(errorHandler);

export default app;
