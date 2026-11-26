import { z } from "zod";
import { createPollValidator, pollQueryValidator, updatePollValidator } from "./poll.validator";

export type CreatePollDTO = z.output<typeof createPollValidator>;
export type UpdatePollDTO = z.output<typeof updatePollValidator>;
export type PollQueryDTO = z.output<typeof pollQueryValidator>;
export type PollStatus = "live" | "draft" | "closed" | "expired";
