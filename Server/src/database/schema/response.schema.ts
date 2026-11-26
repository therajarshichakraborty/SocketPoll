import { pgTable, uuid, text, timestamp, index, uniqueIndex } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { polls } from "./poll.schema";
import { users } from "./user.schema";

export const responses = pgTable(
  "responses",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    pollId: uuid("poll_id")
      .references(() => polls.id, { onDelete: "cascade" })
      .notNull(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    anonymousId: text("anonymous_id"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [
    index("responses_poll_created_idx").on(t.pollId, t.createdAt),
    // One response per voter per poll — enforced by the database, not just the service layer.
    uniqueIndex("responses_poll_user_uq")
      .on(t.pollId, t.userId)
      .where(sql`${t.userId} IS NOT NULL`),
    uniqueIndex("responses_poll_anon_uq")
      .on(t.pollId, t.anonymousId)
      .where(sql`${t.anonymousId} IS NOT NULL`),
  ],
);
