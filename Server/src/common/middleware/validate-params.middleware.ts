import { Request, Response, NextFunction } from "express";
import { NotFoundError } from "../utils/api.error";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const isUuid = (value: unknown): value is string =>
  typeof value === "string" && UUID_RE.test(value);

/** `router.param` handler: a malformed poll id is a poll that doesn't exist (404, not 500). */
export function pollIdParam(_req: Request, _res: Response, next: NextFunction, value: string) {
  if (!isUuid(value)) return next(new NotFoundError("Poll"));
  next();
}
