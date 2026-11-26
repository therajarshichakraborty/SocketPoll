import { eq, count, sql, max, min, and, gt, desc, inArray } from "drizzle-orm";
import { db } from "../../common/config/db.config";
import { responses } from "../../database/schema/response.schema";
import { responseAnswers } from "../../database/schema/response-answer.schema";
import { questions } from "../../database/schema/question.schema";
import { polls } from "../../database/schema/poll.schema";

export type Granularity = "hour" | "day";

/**
 * Largest-remainder rounding: integer percentages that always sum to exactly 100
 * (naive Math.round gives 33/33/33 or 34/33/34).
 */
export function toPercentages(values: number[]): number[] {
  const total = values.reduce((a, b) => a + b, 0);
  if (total === 0) return values.map(() => 0);
  const raw = values.map((v) => (v / total) * 100);
  const floored = raw.map(Math.floor);
  let remainder = 100 - floored.reduce((a, b) => a + b, 0);
  raw
    .map((r, i) => ({ i, frac: r - Math.floor(r) }))
    .sort((a, b) => b.frac - a.frac)
    .forEach(({ i }) => {
      if (remainder-- > 0) floored[i]++;
    });
  return floored;
}

export async function getTotalResponsesRepository(pollId: string) {
  const [row] = await db
    .select({ total: count() })
    .from(responses)
    .where(eq(responses.pollId, pollId));
  return Number(row?.total ?? 0);
}

/** Per-option counts + percentages for every question, plus the response total. */
export async function getPollResultsRepository(pollId: string) {
  const [questionRows, totalResponses] = await Promise.all([
    db.query.questions.findMany({
      where: eq(questions.pollId, pollId),
      orderBy: (q, { asc }) => [asc(q.order)],
      with: {
        options: {
          orderBy: (o, { asc }) => [asc(o.order)],
          columns: { id: true, text: true, votes: true, order: true },
        },
      },
    }),
    getTotalResponsesRepository(pollId),
  ]);

  const results = questionRows.map((q) => {
    const votes = q.options.map((o) => o.votes);
    const pct = toPercentages(votes);
    const totalAnswers = votes.reduce((a, b) => a + b, 0);
    const top = Math.max(0, ...votes);
    return {
      questionId: q.id,
      question: q.question,
      order: q.order,
      isRequired: q.isRequired,
      totalAnswers,
      options: q.options.map((o, i) => ({
        optionId: o.id,
        text: o.text,
        order: o.order,
        votes: o.votes,
        percentage: pct[i],
        isLeading: top > 0 && o.votes === top,
      })),
    };
  });

  return { totalResponses, results };
}

/** Response counts in contiguous buckets — empty buckets are filled with 0 for charting. */
export async function getVoteTimelineRepository(
  pollIds: string[],
  granularity: Granularity,
  buckets: number,
) {
  const unit = sql.raw(`'${granularity}'`); // whitelisted by the validator
  const step = sql.raw(`'1 ${granularity}'`);
  const span = sql.raw(`'${buckets - 1} ${granularity}'`);
  // With no polls we still return a zero-filled series so charts render a flat baseline.
  const pollFilter = pollIds.length
    ? sql`r.poll_id in (${sql.join(
        pollIds.map((id) => sql`${id}::uuid`),
        sql`, `,
      )})`
    : sql`false`;

  const rows = await db.execute<{ bucket: string; votes: number }>(sql`
    select b.bucket as bucket, count(r.id)::int as votes
    from generate_series(
      date_trunc(${unit}, now()) - interval ${span},
      date_trunc(${unit}, now()),
      interval ${step}
    ) as b(bucket)
    left join ${responses} r
      on date_trunc(${unit}, r.created_at) = b.bucket
     and ${pollFilter}
    group by b.bucket
    order by b.bucket
  `);

  return rows.rows.map((r) => ({
    bucket: new Date(r.bucket).toISOString(),
    votes: Number(r.votes),
  }));
}

/** Creator-only stats layered on top of the public results. */
export async function getPollSummaryRepository(pollId: string) {
  const hourAgo = sql`now() - interval '1 hour'`;
  const [{ totalResponses, results }, [span], [recent], [answered]] = await Promise.all([
    getPollResultsRepository(pollId),
    db
      .select({ first: min(responses.createdAt), last: max(responses.createdAt) })
      .from(responses)
      .where(eq(responses.pollId, pollId)),
    db
      .select({ total: count() })
      .from(responses)
      .where(and(eq(responses.pollId, pollId), gt(responses.createdAt, hourAgo))),
    db
      .select({ total: count() })
      .from(responseAnswers)
      .innerJoin(responses, eq(responseAnswers.responseId, responses.id))
      .where(eq(responses.pollId, pollId)),
  ]);

  const possibleAnswers = totalResponses * results.length;
  return {
    totalResponses,
    responsesLastHour: Number(recent?.total ?? 0),
    firstResponseAt: span?.first ?? null,
    lastResponseAt: span?.last ?? null,
    /** Share of all questions that respondents actually answered (optional ones lower it). */
    completionRate:
      possibleAnswers > 0
        ? Math.round((Number(answered?.total ?? 0) / possibleAnswers) * 100)
        : null,
    results,
  };
}

/** Account-wide numbers for the dashboard. */
export async function getCreatorOverviewRepository(creatorId: string, days: number) {
  const now = sql`now()`;
  const myPolls = await db
    .select({
      id: polls.id,
      title: polls.title,
      isPublished: polls.isPublished,
      isClosed: polls.isClosed,
      expiresAt: polls.expiresAt,
    })
    .from(polls)
    .where(eq(polls.creatorId, creatorId));

  const ids = myPolls.map((p) => p.id);
  if (ids.length === 0) {
    return {
      totals: {
        polls: 0,
        live: 0,
        drafts: 0,
        responses: 0,
        responsesThisPeriod: 0,
        responsesPrevPeriod: 0,
      },
      timeline: await getVoteTimelineRepository([], "day", days),
      topPolls: [],
    };
  }

  const inMine = inArray(responses.pollId, ids);
  const period = sql.raw(`'${days} days'`);
  const prev = sql.raw(`'${days * 2} days'`);

  const [[totals], [thisPeriod], [prevPeriod], top, timeline] = await Promise.all([
    db.select({ total: count() }).from(responses).where(inMine),
    db
      .select({ total: count() })
      .from(responses)
      .where(and(inMine, sql`${responses.createdAt} > ${now} - interval ${period}`)),
    db
      .select({ total: count() })
      .from(responses)
      .where(
        and(
          inMine,
          sql`${responses.createdAt} <= ${now} - interval ${period}`,
          sql`${responses.createdAt} > ${now} - interval ${prev}`,
        ),
      ),
    db
      .select({ pollId: responses.pollId, total: count() })
      .from(responses)
      .where(inMine)
      .groupBy(responses.pollId)
      .orderBy(desc(count()))
      .limit(5),
    getVoteTimelineRepository(ids, "day", days),
  ]);

  const titleById = new Map(myPolls.map((p) => [p.id, p.title]));
  const nowDate = new Date();
  const isLive = (p: (typeof myPolls)[number]) =>
    p.isPublished && !p.isClosed && (!p.expiresAt || p.expiresAt > nowDate);

  return {
    totals: {
      polls: myPolls.length,
      live: myPolls.filter(isLive).length,
      drafts: myPolls.filter((p) => !p.isPublished && !p.isClosed).length,
      responses: Number(totals?.total ?? 0),
      responsesThisPeriod: Number(thisPeriod?.total ?? 0),
      responsesPrevPeriod: Number(prevPeriod?.total ?? 0),
    },
    timeline,
    topPolls: top.map((t) => ({
      pollId: t.pollId,
      title: titleById.get(t.pollId) ?? "",
      responses: Number(t.total),
    })),
  };
}

/** Published, open polls ranked by responses in the last 24h. */
export async function getTrendingPollsRepository(limit = 10) {
  return db
    .select({
      id: polls.id,
      title: polls.title,
      description: polls.description,
      createdAt: polls.createdAt,
      recentVotes: count(responses.id),
    })
    .from(responses)
    .innerJoin(polls, eq(responses.pollId, polls.id))
    .where(
      and(
        sql`${responses.createdAt} > now() - interval '24 hours'`,
        eq(polls.isPublished, true),
        eq(polls.isClosed, false),
        sql`(${polls.expiresAt} is null or ${polls.expiresAt} > now())`,
      ),
    )
    .groupBy(polls.id)
    .orderBy(desc(count(responses.id)))
    .limit(limit);
}
