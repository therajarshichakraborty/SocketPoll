import { Request, Response, NextFunction } from "express";
import { TooManyRequestsError } from "../utils/api.error";

interface Options {
  windowMs: number;
  max: number;
  key?: (req: Request) => string;
}

export function rateLimit({ windowMs, max, key = (req) => req.ip ?? "unknown" }: Options) {
  const hits = new Map<string, { count: number; resetAt: number }>();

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
