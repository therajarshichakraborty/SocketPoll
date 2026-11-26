import { Request, Response } from "express";
import { z } from "zod";
import { asyncHandler } from "../../common/utils/async-handler";
import {
  getCreatorOverviewService,
  getPollResultsService,
  getPollSummaryService,
  getTrendingPollsService,
  getVoteTimelineService,
} from "./analytics.service";

const timelineQuery = z.object({
  granularity: z.enum(["hour", "day"]).optional().default("hour"),
  buckets: z.coerce.number().int().min(2).max(90).optional(),
});
const overviewQuery = z.object({
  days: z.coerce.number().int().min(7).max(90).optional().default(14),
});
const trendingQuery = z.object({
  limit: z.coerce.number().int().min(1).max(50).optional().default(10),
});

const pollId = (req: Request) => req.params.pollId as string;

// GET /api/polls/:pollId/results  (public)
export const getPollResultsController = asyncHandler(async (req: Request, res: Response) => {
  const data = await getPollResultsService(pollId(req), req.user?.id);
  return res.json({ success: true, data });
});

// GET /api/polls/:pollId/summary  (creator)
export const getPollSummaryController = asyncHandler(async (req: Request, res: Response) => {
  const data = await getPollSummaryService(pollId(req), req.user!.id);
  return res.json({ success: true, data });
});

// GET /api/polls/:pollId/timeline?granularity=hour|day&buckets=24  (creator)
export const getVoteTimelineController = asyncHandler(async (req: Request, res: Response) => {
  const { granularity, buckets } = timelineQuery.parse(req.query);
  const data = await getVoteTimelineService(
    pollId(req),
    req.user!.id,
    granularity,
    buckets ?? (granularity === "hour" ? 24 : 14),
  );
  return res.json({ success: true, data });
});

// GET /api/analytics/overview?days=14  (creator)
export const getOverviewController = asyncHandler(async (req: Request, res: Response) => {
  const { days } = overviewQuery.parse(req.query);
  const data = await getCreatorOverviewService(req.user!.id, days);
  return res.json({ success: true, data });
});

// GET /api/analytics/trending  (public)
export const getTrendingPollsController = asyncHandler(async (req: Request, res: Response) => {
  const { limit } = trendingQuery.parse(req.query);
  const data = await getTrendingPollsService(limit);
  return res.json({ success: true, data });
});
