import dotenv from "dotenv";
import z from "zod";

dotenv.config();

const durationSchema = z
  .string({ error: "Duration is required" })
  .trim()
  .regex(
    /^(\d+)\s*(years|year|yrs|yr|y|weeks|week|w|days|day|d|hours|hour|hrs|hr|h|minutes|minute|mins|min|m|seconds|second|secs|sec|s|milliseconds|millisecond|msecs|msec|ms)$/i,
    { message: "Duration must look like 15m, 12h, or 30d" }
  );

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"], {
    error: "NODE_ENV must be development, production, or test",
  }),
  PORT: z.coerce
    .number({ error: "PORT must be a number" })
    .int()
    .min(1, { message: "PORT must be between 1 and 65535" })
    .max(65535, { message: "PORT must be between 1 and 65535" }),
  FRONTEND_URL: z.url({ error: "FRONTEND_URL must be a valid URL" }),
  MONGO_URI: z
    .string({ error: "MONGO_URI is required" })
    .regex(/^mongodb(\+srv)?:\/\/\S+$/, {
      message: "MONGO_URI must start with mongodb:// or mongodb+srv://",
    }),
  JWT_ACCESS_SECRET: z
    .string({ error: "JWT_ACCESS_SECRET is required" })
    .min(32, { message: "JWT_ACCESS_SECRET must be at least 32 characters" }),
  JWT_ACCESS_EXPIRE: durationSchema,
  JWT_REFRESH_SECRET: z
    .string({ error: "JWT_REFRESH_SECRET is required" })
    .min(32, { message: "JWT_REFRESH_SECRET must be at least 32 characters" }),
  JWT_REFRESH_EXPIRE: durationSchema,
  SMTP_HOST: z.string({ error: "SMTP_HOST is required" }).min(1),
  SMTP_PORT: z.coerce
    .number({ error: "SMTP_PORT must be a number" })
    .int()
    .min(1, { message: "SMTP_PORT must be between 1 and 65535" })
    .max(65535, { message: "SMTP_PORT must be between 1 and 65535" }),
  SMTP_USER: z.string({ error: "SMTP_USER is required" }).min(1),
  SMTP_SECRET: z.string({ error: "SMTP_SECRET is required" }).min(1),
  SMTP_FROM_EMAIL: z.email({ error: "SMTP_FROM_EMAIL must be a valid email" }),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  const details = parsedEnv.error.issues
    .map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
    .join("\n");

  throw new Error(`Invalid environment variables:\n${details}`);
}

export const env = parsedEnv.data;
