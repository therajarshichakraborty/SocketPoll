import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { ApiError } from "./api.error";
import logger from "../config/logger.config";

/** Postgres error codes we translate into client-facing errors. */
export const PG = {
  UNIQUE_VIOLATION: "23505",
  FOREIGN_KEY_VIOLATION: "23503",
  INVALID_TEXT_REPRESENTATION: "22P02",
} as const;

/** Drizzle wraps driver errors; walk the cause chain to find the pg error code. */
export function pgCode(err: unknown): string | undefined {
  let cur: any = err;
  for (let i = 0; i < 4 && cur; i++) {
    if (typeof cur.code === "string" && /^[0-9A-Z]{5}$/.test(cur.code)) return cur.code;
    cur = cur.cause;
  }
  return undefined;
}

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    const errors = err.issues.map((e) => ({ field: e.path.join("."), message: e.message }));
    return res.status(400).json({
      success: false,
      code: "VALIDATION_ERROR",
      message: errors[0]?.message ?? "Invalid request",
      errors,
    });
  }

  if (err instanceof ApiError) {
    return res
      .status(err.statusCode)
      .json({ success: false, code: err.code, message: err.message });
  }

  // Body-parser errors (malformed JSON, oversized payload)
  const type = (err as any)?.type;
  if (type === "entity.parse.failed") {
    return res
      .status(400)
      .json({ success: false, code: "INVALID_JSON", message: "Request body is not valid JSON" });
  }
  if (type === "entity.too.large") {
    return res
      .status(413)
      .json({ success: false, code: "PAYLOAD_TOO_LARGE", message: "Request body too large" });
  }

  switch (pgCode(err)) {
    case PG.UNIQUE_VIOLATION:
      return res
        .status(409)
        .json({ success: false, code: "CONFLICT", message: "Resource already exists" });
    case PG.INVALID_TEXT_REPRESENTATION:
    case PG.FOREIGN_KEY_VIOLATION:
      return res
        .status(400)
        .json({ success: false, code: "BAD_REQUEST", message: "Invalid identifier" });
  }

  logger.error({
    message: "Unhandled error",
    method: req.method,
    path: req.originalUrl,
    error:
      err instanceof Error
        ? {
            name: err.name,
            message: err.message,
            // Drizzle wraps the driver error — the actionable detail lives on `cause`.
            cause: (err as any).cause?.message,
            code: pgCode(err),
            stack: err.stack,
          }
        : err,
  });

  return res
    .status(500)
    .json({ success: false, code: "INTERNAL_ERROR", message: "Something went wrong" });
}
