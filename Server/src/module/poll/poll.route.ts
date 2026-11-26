import { Router } from "express";
import { authenticate, optionalAuthenticate } from "../../common/middleware/auth.middleware";
import { pollIdParam } from "../../common/middleware/validate-params.middleware";
import { rateLimit } from "../../common/middleware/rate-limit.middleware";
import {
  createPollController,
  closePollController,
  deletePollController,
  getMyPollsController,
  getPollController,
  publishPollController,
  reopenPollController,
  updatePollController,
} from "./poll.controller";
import { castVoteController } from "../vote/vote.controller";

const router = Router();
router.param("pollId", pollIdParam);

// Per-IP ceiling on ballots; the DB unique index is what actually guarantees one vote per voter.
const voteLimiter = rateLimit({ windowMs: 60_000, max: 30 });
const writeLimiter = rateLimit({ windowMs: 60_000, max: 60 });

// /me must be registered before /:pollId
router.get("/me", authenticate, getMyPollsController);

router.post("/", authenticate, writeLimiter, createPollController);
router.get("/:pollId", optionalAuthenticate, getPollController);
router.patch("/:pollId", authenticate, writeLimiter, updatePollController);
router.delete("/:pollId", authenticate, deletePollController);

router.patch("/:pollId/publish", authenticate, publishPollController);
router.patch("/:pollId/close", authenticate, closePollController);
router.patch("/:pollId/reopen", authenticate, reopenPollController);

router.post("/:pollId/vote", optionalAuthenticate, voteLimiter, castVoteController);

export default router;
