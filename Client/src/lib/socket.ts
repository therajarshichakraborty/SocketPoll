import { io, Socket } from "socket.io-client";
import { API_URL, TOKEN_KEY } from "./api";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || API_URL;

let socket: Socket | null = null;

/** Lazily-created singleton. The auth token is read on every (re)connect, not captured once. */
export function getSocket(): Socket {
  if (!socket) {
    socket = io(SOCKET_URL, {
      autoConnect: false,
      withCredentials: true,
      transports: ["websocket", "polling"],
      auth: (cb) => cb({ token: localStorage.getItem(TOKEN_KEY) }),
      reconnectionDelayMax: 5_000,
    });
  }
  if (!socket.connected && !socket.active) socket.connect();
  return socket;
}

/** Force a fresh handshake (e.g. after sign-in/out so the server sees the new identity). */
export function resetSocket() {
  if (!socket) return;
  socket.disconnect();
  socket.connect();
}
