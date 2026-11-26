import {
  countResponsesRepository,
  createPollRepository,
  deletePollRepository,
  getPollByIdRepository,
  getPollOwnerRepository,
  getPollsByCreatorRepository,
  updatePollRepository,
} from "./poll.repository";
import { BadRequestError, ForbiddenError, NotFoundError } from "../../common/utils/api.error";
import { CreatePollDTO, PollQueryDTO, PollStatus, UpdatePollDTO } from "./poll.dto";
import { emitPollDeleted, emitPollStatus } from "./poll.event";
import { findExistingResponseRepository } from "../vote/vote.repository";

export function derivePollStatus(p: {
  isPublished: boolean;
  isClosed: boolean;
  expiresAt: Date | null;
}): PollStatus {
  if (p.isClosed) return "closed";
  if (p.expiresAt && p.expiresAt <= new Date()) return "expired";
  if (!p.isPublished) return "draft";
  return "live";
}

/** Load a poll and assert the requester owns it. */
async function requireOwnedPoll(pollId: string, requesterId: string) {
  const poll = await getPollOwnerRepository(pollId);
  if (!poll) throw new NotFoundError("Poll");
  if (poll.creatorId !== requesterId) throw new ForbiddenError("You don't own this poll");
  return poll;
}

export async function createPollService(creatorId: string, data: CreatePollDTO) {
  const poll = await createPollRepository(creatorId, data);
  return { ...poll, status: derivePollStatus(poll) };
}

/**
 * Public poll view. Non-owners never see live vote counts here — results come from the
 * results endpoint after voting, so the ballot itself can't bias respondents.
 */
export async function getPollService(pollId: string, requesterId?: string, anonymousId?: string) {
  const poll = await getPollByIdRepository(pollId);
  if (!poll) throw new NotFoundError("Poll");

  const isOwner = !!requesterId && poll.creatorId === requesterId;
  // Drafts are invisible to everyone but the owner — 404 rather than leak existence.
  if (!poll.isPublished && !isOwner) throw new NotFoundError("Poll");

  const [existing, responseCount] = await Promise.all([
    requesterId || anonymousId
      ? findExistingResponseRepository(pollId, requesterId, anonymousId)
      : Promise.resolve(null),
    countResponsesRepository(pollId),
  ]);

  const { creatorId: _creatorId, ...rest } = poll;
  return {
    ...rest,
    questions: poll.questions.map((q) => ({
      ...q,
      options: q.options.map(({ votes, ...o }) => (isOwner ? { ...o, votes } : o)),
    })),
    status: derivePollStatus(poll),
    isOwner,
    hasVoted: !!existing,
    responseCount,
  };
}

export async function getMyPollsService(creatorId: string, query: PollQueryDTO) {
  const result = await getPollsByCreatorRepository(creatorId, query);
  return {
    ...result,
    items: result.items.map((p) => ({ ...p, status: derivePollStatus(p) })),
  };
}

export async function updatePollService(pollId: string, requesterId: string, data: UpdatePollDTO) {
  const poll = await requireOwnedPoll(pollId, requesterId);
  if (poll.isClosed) throw new BadRequestError("Reopen the poll before editing it");

  if (poll.isPublished && (data.isAnonymous !== undefined || data.requireAuth !== undefined)) {
    throw new BadRequestError("Voting settings are locked once a poll is published");
  }

  const updated = await updatePollRepository(pollId, {
    ...(data.title !== undefined && { title: data.title }),
    ...(data.description !== undefined && { description: data.description || null }),
    ...(data.isAnonymous !== undefined && { isAnonymous: data.isAnonymous }),
    ...(data.requireAuth !== undefined && { requireAuth: data.requireAuth }),
    ...(data.expiresAt !== undefined && {
      expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
    }),
  });
  return { ...updated, status: derivePollStatus(updated) };
}

export async function publishPollService(pollId: string, requesterId: string) {
  const poll = await getPollByIdRepository(pollId);
  if (!poll) throw new NotFoundError("Poll");
  if (poll.creatorId !== requesterId) throw new ForbiddenError("You don't own this poll");
  if (poll.isPublished) throw new BadRequestError("Poll is already published");
  if (poll.isClosed) throw new BadRequestError("Cannot publish a closed poll");
  if (poll.expiresAt && poll.expiresAt <= new Date()) {
    throw new BadRequestError("Expiry date has passed — update it before publishing");
  }
  if (poll.questions.length === 0) {
    throw new BadRequestError("Add at least one question before publishing");
  }
  const thin = poll.questions.find((q) => q.options.length < 2);
  if (thin) throw new BadRequestError(`"${thin.question}" needs at least 2 options`);

  const updated = await updatePollRepository(pollId, { isPublished: true });
  const status = derivePollStatus(updated);
  emitPollStatus(pollId, status);
  return { ...updated, status };
}

export async function closePollService(pollId: string, requesterId: string) {
  const poll = await requireOwnedPoll(pollId, requesterId);
  if (poll.isClosed) throw new BadRequestError("Poll is already closed");

  const updated = await updatePollRepository(pollId, { isClosed: true });
  emitPollStatus(pollId, "closed");
  return { ...updated, status: derivePollStatus(updated) };
}

export async function reopenPollService(pollId: string, requesterId: string) {
  const poll = await requireOwnedPoll(pollId, requesterId);
  if (!poll.isClosed) throw new BadRequestError("Poll is not closed");
  if (poll.expiresAt && poll.expiresAt <= new Date()) {
    throw new BadRequestError("Expiry date has passed — extend it before reopening");
  }

  const updated = await updatePollRepository(pollId, { isClosed: false });
  const status = derivePollStatus(updated);
  emitPollStatus(pollId, status);
  return { ...updated, status };
}

export async function deletePollService(pollId: string, requesterId: string) {
  await requireOwnedPoll(pollId, requesterId);
  await deletePollRepository(pollId);
  emitPollDeleted(pollId);
}
