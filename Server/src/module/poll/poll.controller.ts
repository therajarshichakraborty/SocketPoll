import { Request, Response } from "express";
import { asyncHandler } from "../../common/utils/async-handler";
import {
  anonymousIdQuery,
  createPollValidator,
  pollQueryValidator,
  updatePollValidator,
} from "./poll.validator";
import {
  closePollService,
  createPollService,
  deletePollService,
  getMyPollsService,
  getPollService,
  publishPollService,
  reopenPollService,
  updatePollService,
} from "./poll.service";

const pollId = (req: Request) => req.params.pollId as string;

export const createPollController = asyncHandler(async (req: Request, res: Response) => {
  const data = createPollValidator.parse(req.body);
  const poll = await createPollService(req.user!.id, data);
  return res.status(201).json({ success: true, data: poll });
});

export const getMyPollsController = asyncHandler(async (req: Request, res: Response) => {
  const query = pollQueryValidator.parse(req.query);
  const data = await getMyPollsService(req.user!.id, query);
  return res.json({ success: true, data });
});

export const getPollController = asyncHandler(async (req: Request, res: Response) => {
  const { anonymousId } = anonymousIdQuery.parse(req.query);
  const poll = await getPollService(pollId(req), req.user?.id, anonymousId);
  return res.json({ success: true, data: poll });
});

export const updatePollController = asyncHandler(async (req: Request, res: Response) => {
  const data = updatePollValidator.parse(req.body);
  const poll = await updatePollService(pollId(req), req.user!.id, data);
  return res.json({ success: true, data: poll });
});

export const publishPollController = asyncHandler(async (req: Request, res: Response) => {
  const poll = await publishPollService(pollId(req), req.user!.id);
  return res.json({ success: true, data: poll });
});

export const closePollController = asyncHandler(async (req: Request, res: Response) => {
  const poll = await closePollService(pollId(req), req.user!.id);
  return res.json({ success: true, data: poll });
});

export const reopenPollController = asyncHandler(async (req: Request, res: Response) => {
  const poll = await reopenPollService(pollId(req), req.user!.id);
  return res.json({ success: true, data: poll });
});

export const deletePollController = asyncHandler(async (req: Request, res: Response) => {
  await deletePollService(pollId(req), req.user!.id);
  return res.status(204).send();
});
