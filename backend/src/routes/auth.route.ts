import {
  forgotPassword,
  login,
  register,
  resendOtp,
  resetPassword,
  verifyEmail,
} from "@/controllers/auth.controller.js";
import { validate } from "@/middlewares/validate.js";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resendOtpSchema,
  resetPasswordSchema,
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
authRouter.post(
  "/forgot-password",
  validate({ body: forgotPasswordSchema }),
  forgotPassword
);
authRouter.post(
  "/reset-password",
  validate({ body: resetPasswordSchema }),
  resetPassword
);

export default authRouter;
