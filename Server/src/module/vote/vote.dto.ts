import { z } from "zod";
import { castVoteValidator } from "./vote.validator";

export type CastVoteDTO = z.output<typeof castVoteValidator>;
