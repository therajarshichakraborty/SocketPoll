import { getIO } from "../../websockets/socket";
import { getPollResultsRepository } from "../../module/analytics/analytics.repository";


export async function emitVoteUpdate(pollId: string) {
  try {
    const io = getIO();
    const room = `poll:${pollId}`;

    const results = await getPollResultsRepository(pollId);
    const totalVotes = results.reduce((sum, q) => sum + q.totalAnswers, 0);

    io.to(room).emit("vote_update", {
      pollId,
      totalVotes,
      results,
    });
  } catch (err) {
    console.error("[socket] emitVoteUpdate failed:", err);
  }
}

export function emitPollClosed(pollId: string) {
  try {
    const io = getIO();
    io.to(`poll:${pollId}`).emit("poll_closed", { pollId });
  } catch (err) {
    console.error("[socket] emitPollClosed failed:", err);
  }
}

export function emitPollPublished(pollId: string) {
  try {
    const io = getIO();
    io.to(`poll:${pollId}`).emit("poll_published", { pollId });
  } catch (err) {
    console.error("[socket] emitPollPublished failed:", err);
  }
}