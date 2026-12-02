import {
  login,
  register,
  resendOtp,
  verifyEmail,
} from "@/controllers/auth.controller.js";
import { validate } from "@/middlewares/validate.js";
import {
  loginSchema,
  registerSchema,
  resendOtpSchema,
  verifyEmailSchema,
} from "@/validators/auth.schema.js";
import { Router } from "express";

const authRouter = Router();

authRouter.post("/register", validate({ body: registerSchema }), register);
authRouter.post("/login", validate({ body: loginSchema }), login);
authRouter.post(
  "/verify-email",
  validate({ body: verifyEmailSchema }),
  verifyEmail
);
authRouter.post("/resend-otp", validate({ body: resendOtpSchema }), resendOtp);

export default authRouter;
