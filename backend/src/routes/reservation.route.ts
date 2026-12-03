import {
  createReservation,
  deleteReservation,
  getReservation,
  getReservations,
  updateReservation,
} from "@/controllers/reservation.controller.js";
import { requireAuth } from "@/middlewares/require-auth.js";
import { requireRole } from "@/middlewares/require-role.js";
import { validate } from "@/middlewares/validate.js";
import {
  createReservationSchema,
  getReservationsQuerySchema,
  reservationParamsSchema,
  updateReservationSchema,
} from "@/validators/reservation.schema.js";
import { Router } from "express";

const reservationRouter = Router();

const reservationRoles = requireRole("admin", "manager", "staff", "customer");

reservationRouter.post(
  "/",
  requireAuth,
  reservationRoles,
  validate({ body: createReservationSchema }),
  createReservation
);

reservationRouter.patch(
  "/:id",
  requireAuth,
  reservationRoles,
  validate({
    params: reservationParamsSchema,
    body: updateReservationSchema,
  }),
  updateReservation
);

reservationRouter.get(
  "/",
  requireAuth,
  reservationRoles,
  validate({ query: getReservationsQuerySchema }),
  getReservations
);

reservationRouter.get(
  "/:id",
  requireAuth,
  reservationRoles,
  validate({ params: reservationParamsSchema }),
  getReservation
);

reservationRouter.delete(
  "/:id",
  requireAuth,
  reservationRoles,
  validate({ params: reservationParamsSchema }),
  deleteReservation
);

export default reservationRouter;
