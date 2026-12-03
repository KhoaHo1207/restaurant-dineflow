import { getMe } from "@/controllers/user.controller.js";
import { requireAuth } from "@/middlewares/require-auth.js";
import { Router } from "express";

const userRouter = Router();

userRouter.get("/me", requireAuth, getMe);

export default userRouter;
