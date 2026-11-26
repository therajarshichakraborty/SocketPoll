import { eq, desc, and, count, sql, ilike, or, isNull, gt, lte, SQL } from "drizzle-orm";
import { db } from "../../common/config/db.config";
import { polls } from "../../database/schema/poll.schema";
import { questions } from "../../database/schema/question.schema";
import { options } from "../../database/schema/option.schema";
import { responses } from "../../database/schema/response.schema";
import { CreatePollDTO, PollQueryDTO } from "./poll.dto";

export async function createPollRepository(creatorId: string, data: CreatePollDTO) {
  return db.transaction(async (tx) => {
    const [poll] = await tx
      .insert(polls)
      .values({
        creatorId,
        title: data.title,
        description: data.description || null,
        isAnonymous: data.isAnonymous,
        requireAuth: data.requireAuth,
        isPublished: data.publish,
        isClosed: false,
        expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
      })
      .returning();

    // Bulk insert: one round-trip for all questions, one for all options.
    const insertedQuestions = await tx
      .insert(questions)
      .values(
        data.questions.map((q, i) => ({
          pollId: poll.id,
          question: q.question,
          isRequired: q.isRequired,
          order: i,
        })),
      )
      .returning({ id: questions.id, order: questions.order });

    const idByOrder = new Map(insertedQuestions.map((q) => [q.order, q.id]));
    await tx.insert(options).values(
      data.questions.flatMap((q, qi) =>
        q.options.map((opt, oi) => ({
          questionId: idByOrder.get(qi)!,
          text: opt.text,
          votes: 0,
          order: oi,
        })),
      ),
    );

    return poll;
  });
}

export async function getPollByIdRepository(pollId: string) {
  return db.query.polls.findFirst({
    where: eq(polls.id, pollId),
    with: {
      creator: { columns: { id: true, name: true } },
      questions: {
        orderBy: (q, { asc }) => [asc(q.order)],
        with: { options: { orderBy: (o, { asc }) => [asc(o.order)] } },
      },
    },
  });
}

// Columns interpolated into sql`` render unqualified, so the outer reference is spelled out
// explicitly — otherwise `"id"` would bind to the subquery's own table.
const responseCountSql = sql<number>`(
  select count(*)::int from ${responses} where ${responses.pollId} = "polls"."id"
)`;
const lastResponseSql = sql<Date | null>`(
  select max(${responses.createdAt}) from ${responses} where ${responses.pollId} = "polls"."id"
)`;
const questionCountSql = sql<number>`(
  select count(*)::int from ${questions} where ${questions.pollId} = "polls"."id"
)`;

function statusCondition(status: PollQueryDTO["status"]): SQL | undefined {
  const now = sql`now()`;
  switch (status) {
    case "live":
      return and(
        eq(polls.isPublished, true),
        eq(polls.isClosed, false),
        or(isNull(polls.expiresAt), gt(polls.expiresAt, now)),
      );
    case "draft":
      return and(eq(polls.isPublished, false), eq(polls.isClosed, false));
    case "closed":
      return or(eq(polls.isClosed, true), lte(polls.expiresAt, now));
    default:
      return undefined;
  }
}

export async function getPollsByCreatorRepository(creatorId: string, query: PollQueryDTO) {
  const { page, limit, status, q, published, closed } = query;
  const offset = (page - 1) * limit;

  const conditions: (SQL | undefined)[] = [eq(polls.creatorId, creatorId), statusCondition(status)];
  if (published !== undefined) conditions.push(eq(polls.isPublished, published));
  if (closed !== undefined) conditions.push(eq(polls.isClosed, closed));
  if (q) {
    const escaped = q.replace(/[%_\\]/g, (c) => `\\${c}`);
    conditions.push(ilike(polls.title, `%${escaped}%`));
  }
  const where = and(...conditions);

  const [items, [{ total }]] = await Promise.all([
    db
      .select({
        id: polls.id,
        title: polls.title,
        description: polls.description,
        isPublished: polls.isPublished,
        isClosed: polls.isClosed,
        isAnonymous: polls.isAnonymous,
        requireAuth: polls.requireAuth,
        expiresAt: polls.expiresAt,
        createdAt: polls.createdAt,
        updatedAt: polls.updatedAt,
        questionCount: questionCountSql,
        responseCount: responseCountSql,
        lastResponseAt: lastResponseSql,
      })
      .from(polls)
      .where(where)
      .orderBy(desc(polls.createdAt))
      .limit(limit)
      .offset(offset),
    db.select({ total: count() }).from(polls).where(where),
  ]);

  const totalNum = Number(total);
  return {
    items,
    pagination: {
      page,
      limit,
      total: totalNum,
      totalPages: Math.max(1, Math.ceil(totalNum / limit)),
    },
  };
}

export async function countResponsesRepository(pollId: string) {
  const [row] = await db
    .select({ total: count() })
    .from(responses)
    .where(eq(responses.pollId, pollId));
  return Number(row?.total ?? 0);
}

export async function updatePollRepository(
  pollId: string,
  data: Partial<{
    title: string;
    description: string | null;
    isAnonymous: boolean;
    requireAuth: boolean;
    expiresAt: Date | null;
    isPublished: boolean;
    isClosed: boolean;
  }>,
) {
  const [updated] = await db
    .update(polls)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(polls.id, pollId))
    .returning();
  return updated;
}

export async function deletePollRepository(pollId: string) {
  await db.delete(polls).where(eq(polls.id, pollId));
}

export async function getPollOwnerRepository(pollId: string) {
  return db.query.polls.findFirst({
    where: eq(polls.id, pollId),
    columns: {
      id: true,
      creatorId: true,
      isClosed: true,
      isPublished: true,
      isAnonymous: true,
      expiresAt: true,
    },
  });
}
