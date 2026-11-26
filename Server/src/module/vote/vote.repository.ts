import { eq, and, inArray, sql } from "drizzle-orm";
import { db } from "../../common/config/db.config";
import { responses } from "../../database/schema/response.schema";
import { responseAnswers } from "../../database/schema/response-answer.schema";
import { options } from "../../database/schema/option.schema";

export async function findExistingResponseRepository(
  pollId: string,
  userId?: string,
  anonymousId?: string,
) {
  if (userId) {
    return db.query.responses.findFirst({
      where: and(eq(responses.pollId, pollId), eq(responses.userId, userId)),
      columns: { id: true },
    });
  }
  if (anonymousId) {
    return db.query.responses.findFirst({
      where: and(eq(responses.pollId, pollId), eq(responses.anonymousId, anonymousId)),
      columns: { id: true },
    });
  }
  return null;
}

/**
 * Records a ballot atomically. A concurrent duplicate from the same voter fails on the
 * `responses_poll_*_uq` unique index and rolls the whole transaction back.
 */
export async function castVoteRepository(
  pollId: string,
  answers: Record<string, string>,
  userId?: string,
  anonymousId?: string,
) {
  return db.transaction(async (tx) => {
    const [response] = await tx
      .insert(responses)
      .values({ pollId, userId: userId ?? null, anonymousId: anonymousId ?? null })
      .returning({ id: responses.id, createdAt: responses.createdAt });

    await tx.insert(responseAnswers).values(
      Object.entries(answers).map(([questionId, optionId]) => ({
        responseId: response.id,
        questionId,
        optionId,
      })),
    );

    await tx
      .update(options)
      .set({ votes: sql`${options.votes} + 1` })
      .where(inArray(options.id, Object.values(answers)));

    return response;
  });
}
