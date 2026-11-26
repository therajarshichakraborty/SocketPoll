import {
  Granularity,
  getCreatorOverviewRepository,
  getPollResultsRepository,
  getPollSummaryRepository,
  getTrendingPollsRepository,
  getVoteTimelineRepository,
} from "./analytics.repository";
import { getPollOwnerRepository } from "../poll/poll.repository";
import { ForbiddenError, NotFoundError } from "../../common/utils/api.error";

async function requireOwner(pollId: string, requesterId: string) {
  const poll = await getPollOwnerRepository(pollId);
  if (!poll) throw new NotFoundError("Poll");
  if (poll.creatorId !== requesterId) {
    throw new ForbiddenError("Only the poll creator can view analytics");
  }
  return poll;
}

/** Public aggregate results. Drafts stay private to their owner. */
export async function getPollResultsService(pollId: string, requesterId?: string) {
  const poll = await getPollOwnerRepository(pollId);
  if (!poll || (!poll.isPublished && poll.creatorId !== requesterId)) {
    throw new NotFoundError("Poll");
  }
  return getPollResultsRepository(pollId);
}

export async function getPollSummaryService(pollId: string, requesterId: string) {
  await requireOwner(pollId, requesterId);
  return getPollSummaryRepository(pollId);
}

export async function getVoteTimelineService(
  pollId: string,
  requesterId: string,
  granularity: Granularity,
  buckets: number,
) {
  await requireOwner(pollId, requesterId);
  return {
    granularity,
    points: await getVoteTimelineRepository([pollId], granularity, buckets),
  };
}

export async function getCreatorOverviewService(creatorId: string, days: number) {
  return { days, ...(await getCreatorOverviewRepository(creatorId, days)) };
}

export async function getTrendingPollsService(limit: number) {
  const rows = await getTrendingPollsRepository(limit);
  return rows.map((r) => ({ ...r, recentVotes: Number(r.recentVotes) }));
}
