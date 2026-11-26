import { z } from "zod";

export const castVoteValidator = z.object({
  /** questionId → optionId */
  answers: z
    .record(z.uuid("Invalid question ID"), z.uuid("Invalid option ID"))
    .refine((val) => Object.keys(val).length >= 1, { message: "Answer at least one question" }),
  anonymousId: z.string().trim().min(8).max(100).optional(),
});
