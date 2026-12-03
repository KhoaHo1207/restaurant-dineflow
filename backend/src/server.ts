import app from "@/app.js";
import { connectDB } from "@/config/connectDB.js";
import { env } from "@/config/env.js";
import mongoose from "mongoose";

await connectDB();

const server = app.listen(env.PORT, () => {
  console.log(
    `Server is running on port ${env.PORT} in ${env.NODE_ENV} mode`
  );
});

const shutdown = (signal: string) => {
  console.log(`${signal} received, closing server`);

  server.close(() => {
    void mongoose.connection.close(false).finally(() => {
      process.exit(0);
    });
  });
};

process.on("SIGINT", () => {
  shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  shutdown("SIGTERM");
});

export default server;
