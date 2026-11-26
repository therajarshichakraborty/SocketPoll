import "dotenv/config";
import { z } from "zod";
import logger from "./logger.config";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(4000),
  POSTGRES_DATABASE_URL: z.coerce.string().min(1),
  JWT_ACCESS_SECRET: z.coerce.string().min(16),
  JWT_ACCESS_EXPIRES_IN: z.coerce.string(),
  JWT_REFRESH_SECRET: z.coerce.string().min(16),
  JWT_REFRESH_EXPIRES_IN: z.coerce.string(),
  SMTP_HOST: z.coerce.string().optional(),
  SMTP_PORT: z.coerce.number().optional(),
  SMTP_USER: z.coerce.string().optional(),
  SMTP_PASS: z.coerce.string().optional(),
  SMTP_FROM_NAME: z.coerce.string().optional(),
  SMTP_FROM_EMAIL: z.string().email().optional(),
  /** One origin, or a comma-separated list (e.g. production + preview deployments). */
  CLIENT_URL: z
    .string()
    .min(1)
    .refine((v) => v.split(",").every((o) => z.url().safeParse(o.trim()).success), {
      message: "CLIENT_URL must be a URL or comma-separated list of URLs",
    }),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  logger.error(" Invalid environment variables:");
  logger.error(parsedEnv.error);
  process.exit(1);
}

export const env = parsedEnv.data;

/** Origins allowed for CORS (HTTP + WebSocket). Local dev origins are always allowed outside production. */
export const allowedOrigins = [
  ...env.CLIENT_URL.split(",").map((o) => o.trim().replace(/\/$/, "")),
  ...(env.NODE_ENV === "production" ? [] : ["http://localhost:3000", "http://localhost:5173"]),
];
