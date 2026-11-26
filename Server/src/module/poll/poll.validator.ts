import { z } from "zod";

const futureDate = z.iso
  .datetime({ offset: true, message: "Invalid date" })
  .refine((val) => new Date(val) > new Date(), { message: "Expiry must be in the future" });

const optionValidator = z.object({
  text: z.string().trim().min(1, "Option text is required").max(200, "Option is too long"),
  order: z.number().int().min(0),
});

const questionValidator = z.object({
  question: z.string().trim().min(3, "Question must be at least 3 characters").max(300),
  isRequired: z.boolean().optional().default(true),
  order: z.number().int().min(0),
  options: z
    .array(optionValidator)
    .min(2, "Each question needs at least 2 options")
    .max(10, "Max 10 options per question")
    .refine((opts) => new Set(opts.map((o) => o.text.toLowerCase())).size === opts.length, {
      message: "Options within a question must be unique",
    }),
});

export const createPollValidator = z.object({
  title: z.string().trim().min(5, "Title must be at least 5 characters").max(120, "Title too long"),
  description: z.string().trim().max(2000).optional(),
  isAnonymous: z.boolean().optional().default(true),
  requireAuth: z.boolean().optional().default(false),
  expiresAt: futureDate.optional(),
  /** Publish atomically on create instead of a second round-trip. */
  publish: z.boolean().optional().default(false),
  questions: z
    .array(questionValidator)
    .min(1, "At least one question required")
    .max(20, "Max 20 questions per poll")
    .refine((qs) => new Set(qs.map((q) => q.question.toLowerCase())).size === qs.length, {
      message: "Questions must be unique",
    }),
});

export const updatePollValidator = z
  .object({
    title: z.string().trim().min(5).max(120).optional(),
    description: z.string().trim().max(2000).nullable().optional(),
    isAnonymous: z.boolean().optional(),
    requireAuth: z.boolean().optional(),
    /** `null` removes the expiry. */
    expiresAt: futureDate.nullable().optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: "Nothing to update" });

/** Query-string booleans: `z.coerce.boolean()` would turn "false" into `true`. */
const queryBool = z.enum(["true", "false"]).transform((v) => v === "true");

export const pollQueryValidator = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
  status: z.enum(["all", "live", "draft", "closed"]).optional().default("all"),
  q: z.string().trim().max(120).optional(),
  published: queryBool.optional(),
  closed: queryBool.optional(),
});

export const anonymousIdQuery = z.object({
  anonymousId: z.string().trim().min(8).max(100).optional(),
});
