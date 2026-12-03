import { createActivitiesLog } from "@/controllers/activities-log.controller.js";
import { Reservation } from "@/models/reservation.model.js";
import { Table } from "@/models/table.model.js";
import { sendResponse } from "@/utils/api-response.js";
import { AppError } from "@/utils/app-error.js";
import { asyncHandler } from "@/utils/async-handler.js";
import type {
  CreateTableSchema,
  GetTablesQuerySchema,
  TableParamsSchema,
  UpdateTableSchema,
} from "@/validators/table.schema.js";
import type { Request, Response } from "express";

const ACTIONS = {
  CREATE_TABLE: "CREATE TABLE",
  UPDATE_TABLE: "UPDATE TABLE",
  DELETE_TABLE: "DELETE TABLE",
} as const;

export const createTable = asyncHandler(async (req: Request, res: Response) => {
  const { name, seats, section, shape, status } =
    req.body as CreateTableSchema;

  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const existingTable = await Table.findOne({ name });

  if (existingTable) {
    throw new AppError("Table already exists", 400);
  }

  const table = await Table.create({ name, seats, section, shape, status });

  await createActivitiesLog({
    userId: req.user.userId,
    action: ACTIONS.CREATE_TABLE,
    details: `Table created: ${table.name}`,
  });

  return sendResponse(res, {
    statusCode: 201,
    message: "Table created successfully",
    data: table,
  });
});

export const updateTable = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params as TableParamsSchema;
  const { name, seats, section, shape, status } =
    req.body as UpdateTableSchema;

  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const table = await Table.findById(id);

  if (!table) {
    throw new AppError("Table not found", 404);
  }

  if (name !== undefined) {
    const duplicatedTable = await Table.findOne({
      name,
      _id: { $ne: id },
    });

    if (duplicatedTable) {
      throw new AppError("Table already exists", 400);
    }
  }

  const activeReservation = await Reservation.findOne({
    tableId: id,
    status: { $in: ["pending", "confirmed"] },
  });

  if (
    activeReservation &&
    seats !== undefined &&
    seats < activeReservation.guests
  ) {
    throw new AppError(
      "Seats cannot be less than the reservation guests",
      400
    );
  }

  if (activeReservation && status !== undefined) {
    const requiredStatus =
      activeReservation.status === "pending" ? "occupied" : "reserved";

    if (status !== requiredStatus) {
      throw new AppError("Table status is controlled by its reservation", 400);
    }
  }

  const updatedTable = await Table.findByIdAndUpdate(
    id,
    {
      ...(name !== undefined ? { name } : {}),
      ...(seats !== undefined ? { seats } : {}),
      ...(section !== undefined ? { section } : {}),
      ...(shape !== undefined ? { shape } : {}),
      ...(status !== undefined ? { status } : {}),
    },
    { new: true, runValidators: true }
  );

  if (!updatedTable) {
    throw new AppError("Table not found", 404);
  }

  await createActivitiesLog({
    userId: req.user.userId,
    action: ACTIONS.UPDATE_TABLE,
    details: `Table updated: ${updatedTable.name}`,
  });

  return sendResponse(res, {
    statusCode: 200,
    message: "Table updated successfully",
    data: updatedTable,
  });
});

export const getTables = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, section, shape, status } =
    req.query as unknown as GetTablesQuerySchema;
  const skip = (page - 1) * limit;
  const filter = {
    ...(section ? { section } : {}),
    ...(shape ? { shape } : {}),
    ...(status ? { status } : {}),
  };

  const [tables, total] = await Promise.all([
    Table.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Table.countDocuments(filter),
  ]);

  const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

  return sendResponse(res, {
    statusCode: 200,
    message: "Tables fetched successfully",
    data: tables,
    meta: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  });
});

export const getTable = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params as TableParamsSchema;
  const table = await Table.findById(id);

  if (!table) {
    throw new AppError("Table not found", 404);
  }

  return sendResponse(res, {
    statusCode: 200,
    message: "Table fetched successfully",
    data: table,
  });
});

export const deleteTable = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params as TableParamsSchema;

  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const activeReservation = await Reservation.exists({
    tableId: id,
    status: { $in: ["pending", "confirmed"] },
  });

  if (activeReservation) {
    throw new AppError("Table has an active reservation", 400);
  }

  const table = await Table.findByIdAndDelete(id);

  if (!table) {
    throw new AppError("Table not found", 404);
  }

  await createActivitiesLog({
    userId: req.user.userId,
    action: ACTIONS.DELETE_TABLE,
    details: `Table deleted: ${table.name}`,
  });

  return sendResponse(res, {
    statusCode: 204,
    message: "Table deleted successfully",
  });
});
