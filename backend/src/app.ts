import { connectDB } from "@/config/connectDB.js";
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

connectDB();

app.use(helmet());
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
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

app.get("/", (req, res) => {
  res.send("Hello World");
});

app.use(notFound);
app.use(errorHandler);

export default app;
