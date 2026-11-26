import { Request, Response, NextFunction } from "express";
import { TooManyRequestsError } from "../utils/api.error";

interface Options {
  /** Window length in milliseconds. */
  windowMs: number;
  /** Max requests per key per window. */
  max: number;
  /** Bucket key; defaults to client IP. */
  key?: (req: Request) => string;
}

/**
 * Minimal fixed-window, in-memory rate limiter.
 * Correct for a single instance; back the Map with Redis when scaling horizontally.
 */
export function rateLimit({ windowMs, max, key = (req) => req.ip ?? "unknown" }: Options) {
  const hits = new Map<string, { count: number; resetAt: number }>();

  // Drop expired buckets so the map can't grow without bound.
  setInterval(() => {
    const now = Date.now();
    for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
  }, windowMs).unref();

  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    const k = key(req);
    let bucket = hits.get(k);
    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + windowMs };
      hits.set(k, bucket);
    }
    bucket.count++;

    const resetIn = Math.ceil((bucket.resetAt - now) / 1000);
    res.setHeader("RateLimit-Limit", String(max));
    res.setHeader("RateLimit-Remaining", String(Math.max(0, max - bucket.count)));
    res.setHeader("RateLimit-Reset", String(resetIn));

    if (bucket.count > max) {
      res.setHeader("Retry-After", String(resetIn));
      return next(new TooManyRequestsError());
    }
    next();
  };
}
