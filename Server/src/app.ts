import express, { Application, Request, Response, json, urlencoded } from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";

import { requestLogger } from "./common/middleware/logger.middleware";
import { errorHandler } from "./common/utils/errorHandler";
import { allowedOrigins, env } from "./common/config/env.config";

import authRoute from "./module/auth/auth.route";
import pollRoutes from "./module/poll/poll.route";
import analyticsRoutes, { pollAnalyticsRouter } from "./module/analytics/analytics.route";

const startedAt = Date.now();

export function createApp(): Application {
  const app: Application = express();

  // Behind Render/Railway/Vercel proxies: makes req.ip the real client (rate limiting depends on it).
  app.set("trust proxy", 1);
  app.disable("x-powered-by");

  app.use(helmet());
  app.use(cors({ origin: allowedOrigins, credentials: true }));
  app.use(json({ limit: "32kb" }));
  app.use(urlencoded({ extended: false }));
  app.use(cookieParser());
  app.use(requestLogger);

  // ── Health ────────────────────────────────────────────────────
  app.get("/health", (_req: Request, res: Response) => {
    res.json({
      status: "ok",
      env: env.NODE_ENV,
      uptime: Math.round((Date.now() - startedAt) / 1000),
      ts: Date.now(),
    });
  });

  // ── Routes ────────────────────────────────────────────────────
  app.use("/api/auth", authRoute);
  app.use("/api/analytics", analyticsRoutes);
  // Poll-scoped analytics (/results, /summary, /timeline) are mounted before the generic poll
  // router so static segments are never swallowed by `GET /:pollId`.
  app.use("/api/polls", pollAnalyticsRouter);
  app.use("/api/polls", pollRoutes);

  // ── 404 ───────────────────────────────────────────────────────
  app.use((req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      code: "NOT_FOUND",
      message: `Route ${req.method} ${req.path} not found`,
    });
  });

  // ── Error handler MUST be last ────────────────────────────────
  app.use(errorHandler);

  return app;
}
