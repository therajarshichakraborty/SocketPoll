import { castVoteRepository, findExistingResponseRepository } from "./vote.repository";
import { getPollByIdRepository } from "../poll/poll.repository";
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from "../../common/utils/api.error";
import { pgCode, PG } from "../../common/utils/errorHandler";
import { CastVoteDTO } from "./vote.dto";
import { emitVoteUpdate } from "../poll/poll.event";

const ALREADY_VOTED = "You've already responded to this poll";

export async function castVoteService(pollId: string, data: CastVoteDTO, userId?: string) {
  const poll = await getPollByIdRepository(pollId);
  if (!poll || !poll.isPublished) throw new NotFoundError("Poll");
  if (poll.isClosed) throw new ForbiddenError("This poll is closed");
  if (poll.expiresAt && poll.expiresAt <= new Date()) {
    throw new ForbiddenError("This poll has expired");
  }
  if (poll.requireAuth && !userId) {
    throw new UnauthorizedError("Sign in to respond to this poll");
  }

  // Signed-in voters are tracked by account; everyone else by a client-generated id.
  const anonymousId = userId ? undefined : data.anonymousId;
  if (!userId && !anonymousId) throw new BadRequestError("anonymousId is required");

  // Validate the ballot against the poll we already loaded — no extra round-trips.
  const questionsById = new Map(poll.questions.map((q) => [q.id, q]));
  for (const [questionId, optionId] of Object.entries(data.answers)) {
    const q = questionsById.get(questionId);
    if (!q) throw new BadRequestError("Ballot contains a question that isn't in this poll");
    if (!q.options.some((o) => o.id === optionId)) {
      throw new BadRequestError(`Invalid choice for "${q.question}"`);
    }
  }
  const missing = poll.questions.filter((q) => q.isRequired && !data.answers[q.id]);
  if (missing.length > 0) {
    throw new BadRequestError(`Please answer: ${missing.map((q) => q.question).join(", ")}`);
  }

  // Fast path for the common duplicate; the unique index covers the concurrent case below.
  if (await findExistingResponseRepository(pollId, userId, anonymousId)) {
    throw new ConflictError(ALREADY_VOTED);
  }

  let response;
  try {
    response = await castVoteRepository(pollId, data.answers, userId, anonymousId);
  } catch (err) {
    if (pgCode(err) === PG.UNIQUE_VIOLATION) throw new ConflictError(ALREADY_VOTED);
    throw err;
  }

  emitVoteUpdate(pollId);

  return { responseId: response.id, createdAt: response.createdAt, answers: data.answers };
}
