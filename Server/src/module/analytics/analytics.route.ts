import { Router } from "express";
import { authenticate, optionalAuthenticate } from "../../common/middleware/auth.middleware";
import { pollIdParam } from "../../common/middleware/validate-params.middleware";
import {
  getOverviewController,
  getPollResultsController,
  getPollSummaryController,
  getTrendingPollsController,
  getVoteTimelineController,
} from "./analytics.controller";

const router = Router();
router.get("/overview", authenticate, getOverviewController);
router.get("/trending", getTrendingPollsController);

export const pollAnalyticsRouter = Router();
pollAnalyticsRouter.param("pollId", pollIdParam);
pollAnalyticsRouter.get("/:pollId/results", optionalAuthenticate, getPollResultsController);
pollAnalyticsRouter.get("/:pollId/summary", authenticate, getPollSummaryController);
pollAnalyticsRouter.get("/:pollId/timeline", authenticate, getVoteTimelineController);

export default router;
