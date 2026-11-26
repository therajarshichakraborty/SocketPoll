import { Server as HttpServer } from "node:http";
import { Server as SocketServer, Socket } from "socket.io";
import { allowedOrigins } from "../common/config/env.config";
import { verifyToken } from "../common/middleware/auth.middleware";
import { isUuid } from "../common/middleware/validate-params.middleware";
import logger from "../common/config/logger.config";

let io: SocketServer | undefined;

export const pollRoom = (pollId: string) => `poll:${pollId}`;

/** Max rooms a single socket may watch at once — stops one client from fanning out. */
const MAX_ROOMS_PER_SOCKET = 20;

/** Broadcast how many clients are currently watching a poll. */
function emitPresence(pollId: string) {
  if (!io) return;
  const viewers = io.sockets.adapter.rooms.get(pollRoom(pollId))?.size ?? 0;
  io.to(pollRoom(pollId)).emit("presence", { pollId, viewers });
}

export function initSocket(httpServer: HttpServer): SocketServer {
  io = new SocketServer(httpServer, {
    cors: { origin: allowedOrigins, methods: ["GET", "POST"], credentials: true },
    pingInterval: 20_000,
    pingTimeout: 20_000,
  });

  // Auth is optional: anonymous viewers may watch public results.
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (typeof token === "string" && token) socket.data.user = verifyToken(token) ?? undefined;
    next();
  });

  io.on("connection", (socket: Socket) => {
    logger.info(`[socket] connected ${socket.id} user=${socket.data.user?.id ?? "anon"}`);

    socket.on("join_poll", (pollId: unknown) => {
      if (!isUuid(pollId)) return;
      if (socket.rooms.size > MAX_ROOMS_PER_SOCKET) return;
      socket.join(pollRoom(pollId));
      socket.emit("joined_poll", { pollId });
      emitPresence(pollId);
    });

    socket.on("leave_poll", (pollId: unknown) => {
      if (!isUuid(pollId)) return;
      socket.leave(pollRoom(pollId));
      emitPresence(pollId);
    });

    // `disconnecting` still has the rooms populated; recount once the socket has left.
    socket.on("disconnecting", () => {
      const watched = [...socket.rooms].filter((r) => r.startsWith("poll:")).map((r) => r.slice(5));
      setImmediate(() => watched.forEach(emitPresence));
    });

    socket.on("disconnect", (reason) => {
      logger.info(`[socket] disconnected ${socket.id} reason=${reason}`);
    });
  });

  logger.info("[socket] Socket.io initialized");
  return io;
}

export function getIO(): SocketServer {
  if (!io) throw new Error("Socket.io not initialized. Call initSocket first.");
  return io;
}
