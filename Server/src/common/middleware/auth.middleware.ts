import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { UnauthorizedError } from "../utils/api.error";
import { env } from "../config/env.config";

export interface JWTPayload {
  id: string;
  email: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}

function extractToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) return header.slice(7).trim() || null;
  return null;
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as JWTPayload;
    return payload?.id ? { id: payload.id, email: payload.email } : null;
  } catch {
    return null;
  }
}

export function authenticate(req: Request, _res: Response, next: NextFunction) {
  const token = extractToken(req);
  if (!token) return next(new UnauthorizedError("Authentication required"));
  const payload = verifyToken(token);
  if (!payload) return next(new UnauthorizedError("Session expired, please sign in again"));
  req.user = payload;
  next();
}

/** Attaches `req.user` when a valid token is present; never rejects the request. */
export function optionalAuthenticate(req: Request, _res: Response, next: NextFunction) {
  const token = extractToken(req);
  if (token) req.user = verifyToken(token) ?? undefined;
  next();
}
