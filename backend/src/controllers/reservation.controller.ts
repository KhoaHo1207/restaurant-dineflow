import { createActivitiesLog } from "@/controllers/activities-log.controller.js";
import { Reservation } from "@/models/reservation.model.js";
import { Table } from "@/models/table.model.js";
import { sendResponse } from "@/utils/api-response.js";
import { AppError } from "@/utils/app-error.js";
import { asyncHandler } from "@/utils/async-handler.js";
import type {
  CreateReservationSchema,
  GetReservationsQuerySchema,
  ReservationParamsSchema,
  UpdateReservationSchema,
} from "@/validators/reservation.schema.js";
import type { Request, Response } from "express";

const ACTIONS = {
  CREATE_RESERVATION: "CREATE RESERVATION",
  UPDATE_RESERVATION: "UPDATE RESERVATION",
  DELETE_RESERVATION: "DELETE RESERVATION",
} as const;

const activeStatuses = ["pending", "confirmed"] as const;

const populateReservation = [
  { path: "userId", select: "fullName email" },
  { path: "tableId", select: "name seats section" },
];

const tableStatusFor = (status: (typeof activeStatuses)[number]) =>
  status === "pending" ? "occupied" : "reserved";

const isDuplicateKeyError = (error: unknown) =>
  typeof error === "object" &&
  error !== null &&
  "code" in error &&
  (error as { code?: unknown }).code === 11000;

const ensureTableFits = async (tableId: string, guests: number) => {
  const table = await Table.findById(tableId);

  if (!table) {
    throw new AppError("Table not found", 404);
  }

  if (guests > table.seats) {
    throw new AppError("Guests exceed the number of seats", 400);
  }

  return table;
};

const claimTable = async (
  tableId: string,
  status: "occupied" | "reserved"
) => {
  const table = await Table.findOneAndUpdate(
    { _id: tableId, status: "available" },
    { status },
    { new: true }
  );

  if (table) {
    return table;
  }

  const existingTable = await Table.findById(tableId);

  if (!existingTable) {
    throw new AppError("Table not found", 404);
  }

  throw new AppError("Table is occupied or reserved", 400);
};

const releaseTable = async (tableId: string) => {
  const activeReservation = await Reservation.findOne({
    tableId,
    status: { $in: activeStatuses },
  });

  const nextStatus =
    activeReservation?.status === "pending"
      ? "occupied"
      : activeReservation?.status === "confirmed"
        ? "reserved"
        : "available";

  await Table.findByIdAndUpdate(tableId, { status: nextStatus });
};

export const createReservation = asyncHandler(
  async (req: Request, res: Response) => {
    const { customerName, tableId, date, guests } =
      req.body as CreateReservationSchema;

    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    const table = await ensureTableFits(tableId, guests);
    await claimTable(tableId, "occupied");

    let reservation;

    try {
      reservation = await Reservation.create({
        customerName,
        userId: req.user.userId,
        tableId,
        date,
        guests,
      });
    } catch (error) {
      await releaseTable(tableId);

      if (isDuplicateKeyError(error)) {
        throw new AppError("Table is occupied or reserved", 400);
      }

      throw error;
    }

    await reservation.populate(populateReservation);

    await createActivitiesLog({
      userId: req.user.userId,
      action: ACTIONS.CREATE_RESERVATION,
      details: `Reservation created: ${reservation.customerName} at table ${table.name}`,
    });

    return sendResponse(res, {
      statusCode: 201,
      message: "Reservation created successfully",
      data: reservation,
    });
  }
);

export const updateReservation = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params as ReservationParamsSchema;
    const { customerName, tableId, date, guests, status } =
      req.body as UpdateReservationSchema;

    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    const reservation = await Reservation.findById(id);

    if (!reservation) {
      throw new AppError("Reservation not found", 404);
    }

    const previousTableId = String(reservation.tableId);
    const owner = String(reservation.userId) === req.user.userId;

    if (req.user.role === "customer" && !owner) {
      throw new AppError(
        "You do not have permission to perform this action",
        403
      );
    }

    if (
      req.user.role === "customer" &&
      status !== undefined &&
      status !== "cancelled"
    ) {
      throw new AppError(
        "You do not have permission to perform this action",
        403
      );
    }

    const nextTableId = tableId ?? String(reservation.tableId);
    const nextGuests = guests ?? reservation.guests;
    const nextStatus = status ?? reservation.status;
    const movingTable = nextTableId !== previousTableId;
    const wasHolding = activeStatuses.includes(
      reservation.status as (typeof activeStatuses)[number]
    );
    const willHold = activeStatuses.includes(
      nextStatus as (typeof activeStatuses)[number]
    );

    if (guests !== undefined || tableId !== undefined) {
      await ensureTableFits(nextTableId, nextGuests);
    }

    const claimedTable = willHold && (movingTable || !wasHolding);

    if (claimedTable) {
      await claimTable(
        nextTableId,
        tableStatusFor(nextStatus as (typeof activeStatuses)[number])
      );
    }

    let updatedReservation;

    try {
      updatedReservation = await Reservation.findByIdAndUpdate(
        id,
        {
          ...(customerName !== undefined ? { customerName } : {}),
          ...(tableId !== undefined ? { tableId } : {}),
          ...(date !== undefined ? { date } : {}),
          ...(guests !== undefined ? { guests } : {}),
          ...(status !== undefined ? { status } : {}),
        },
        { new: true, runValidators: true }
      );
    } catch (error) {
      if (claimedTable) {
        await releaseTable(nextTableId);
      }

      if (isDuplicateKeyError(error)) {
        throw new AppError("Table is occupied or reserved", 400);
      }

      throw error;
    }

    if (!updatedReservation) {
      if (claimedTable) {
        await releaseTable(nextTableId);
      }

      throw new AppError("Reservation not found", 404);
    }

    if (willHold && wasHolding && !movingTable) {
      await Table.findByIdAndUpdate(previousTableId, {
        status: tableStatusFor(nextStatus as (typeof activeStatuses)[number]),
      });
    }

    if (wasHolding && (movingTable || !willHold)) {
      await releaseTable(previousTableId);
    }

    await updatedReservation.populate(populateReservation);

    await createActivitiesLog({
      userId: req.user.userId,
      action: ACTIONS.UPDATE_RESERVATION,
      details: `Reservation updated: ${updatedReservation.customerName}`,
    });

    return sendResponse(res, {
      statusCode: 200,
      message: "Reservation updated successfully",
      data: updatedReservation,
    });
  }
);

export const getReservations = asyncHandler(
  async (req: Request, res: Response) => {
    const { page, limit, tableId, userId, status } =
      req.query as unknown as GetReservationsQuerySchema;

    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    const skip = (page - 1) * limit;
    const filter = {
      ...(tableId ? { tableId } : {}),
      ...(status ? { status } : {}),
      ...(req.user.role === "customer"
        ? { userId: req.user.userId }
        : userId
        ? { userId }
        : {}),
    };

    const [reservations, total] = await Promise.all([
      Reservation.find(filter)
        .populate(populateReservation)
        .sort({ date: 1 })
        .skip(skip)
        .limit(limit),
      Reservation.countDocuments(filter),
    ]);

    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

    return sendResponse(res, {
      statusCode: 200,
      message: "Reservations fetched successfully",
      data: reservations,
      meta: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    });
  }
);

export const getReservation = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params as ReservationParamsSchema;

    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    const reservation = await Reservation.findById(id);

    if (!reservation) {
      throw new AppError("Reservation not found", 404);
    }

    if (
      req.user.role === "customer" &&
      String(reservation.userId) !== req.user.userId
    ) {
      throw new AppError(
        "You do not have permission to perform this action",
        403
      );
    }

    await reservation.populate(populateReservation);

    return sendResponse(res, {
      statusCode: 200,
      message: "Reservation fetched successfully",
      data: reservation,
    });
  }
);

export const deleteReservation = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params as ReservationParamsSchema;

    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    const reservation = await Reservation.findById(id);

    if (!reservation) {
      throw new AppError("Reservation not found", 404);
    }

    if (
      req.user.role === "customer" &&
      String(reservation.userId) !== req.user.userId
    ) {
      throw new AppError(
        "You do not have permission to perform this action",
        403
      );
    }

    const tableId = String(reservation.tableId);
    await reservation.deleteOne();
    await releaseTable(tableId);

    await createActivitiesLog({
      userId: req.user.userId,
      action: ACTIONS.DELETE_RESERVATION,
      details: `Reservation deleted: ${reservation.customerName}`,
    });

    return sendResponse(res, {
      statusCode: 204,
      message: "Reservation deleted successfully",
    });
  }
);
