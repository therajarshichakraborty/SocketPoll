import { getIO, pollRoom } from "../../websockets/socket";
import { getPollResultsRepository } from "../analytics/analytics.repository";
import logger from "../../common/config/logger.config";
import type { PollStatus } from "./poll.dto";

/**
 * Votes are coalesced per poll: a burst of N votes inside the window triggers one results
 * query and one broadcast instead of N. Keeps the DB flat when a poll goes viral.
 */
const COALESCE_MS = 250;
const pending = new Map<string, NodeJS.Timeout>();

export function emitVoteUpdate(pollId: string) {
  if (pending.has(pollId)) return;
  pending.set(
    pollId,
    setTimeout(async () => {
      pending.delete(pollId);
      try {
        const { totalResponses, results } = await getPollResultsRepository(pollId);
        getIO().to(pollRoom(pollId)).emit("vote_update", {
          pollId,
          totalVotes: totalResponses,
          results,
          at: new Date().toISOString(),
        });
      } catch (err) {
        logger.error({ message: "[socket] emitVoteUpdate failed", pollId, err });
      }
    }, COALESCE_MS),
  );
}

export function emitPollStatus(pollId: string, status: PollStatus) {
  try {
    getIO().to(pollRoom(pollId)).emit("poll_status", { pollId, status });
  } catch (err) {
    logger.error({ message: "[socket] emitPollStatus failed", pollId, err });
  }
}

export function emitPollDeleted(pollId: string) {
  try {
    getIO().to(pollRoom(pollId)).emit("poll_deleted", { pollId });
  } catch (err) {
    logger.error({ message: "[socket] emitPollDeleted failed", pollId, err });
  }
}
