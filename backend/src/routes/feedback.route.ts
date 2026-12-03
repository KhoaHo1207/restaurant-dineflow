import {
  createFeedback,
  deleteFeedback,
  getFeedback,
  getFeedbacks,
  updateFeedback,
} from "@/controllers/feedback.controller.js";
import { requireAuth } from "@/middlewares/require-auth.js";
import { validate } from "@/middlewares/validate.js";
import {
  createFeedbackSchema,
  feedbackParamsSchema,
  getFeedbacksQuerySchema,
  updateFeedbackSchema,
} from "@/validators/feedback.schema.js";
import { Router } from "express";

const feedbackRouter = Router();

feedbackRouter.post(
  "/",
  requireAuth,
  validate({ body: createFeedbackSchema }),
  createFeedback
);

feedbackRouter.patch(
  "/:id",
  requireAuth,
  validate({
    params: feedbackParamsSchema,
    body: updateFeedbackSchema,
  }),
  updateFeedback
);

feedbackRouter.get(
  "/",
  validate({ query: getFeedbacksQuerySchema }),
  getFeedbacks
);

feedbackRouter.get(
  "/:id",
  validate({ params: feedbackParamsSchema }),
  getFeedback
);

feedbackRouter.delete(
  "/:id",
  requireAuth,
  validate({ params: feedbackParamsSchema }),
  deleteFeedback
);

export default feedbackRouter;
