import { env } from "@/config/env.js";
import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(env.MONGO_URI);
    await Promise.all(
      Object.values(mongoose.models).map((model) => model.syncIndexes())
    );
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Database connection failed";
    console.error(`MongoDB connection failed: ${message}`);
    process.exit(1);
  }
};
