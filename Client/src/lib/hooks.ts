import { useEffect, useRef, useState } from "react";
import { getSocket } from "./socket";
import type { PollStatus, VoteUpdateEvent } from "./types";

interface PollRoomHandlers {
  onVote?: (e: VoteUpdateEvent) => void;
  onStatus?: (status: PollStatus) => void;
  onDeleted?: () => void;
}

/**
 * Subscribes to a poll's realtime room. Re-joins automatically after reconnects and
 * exposes connection state + live viewer count.
 */
export function usePollRoom(
  pollId: string | undefined,
  handlers: PollRoomHandlers,
  enabled = true,
) {
  const [connected, setConnected] = useState(false);
  const [viewers, setViewers] = useState(0);
  const ref = useRef(handlers);
  ref.current = handlers;

  useEffect(() => {
    if (!pollId || !enabled) return;
    const socket = getSocket();
    const join = () => socket.emit("join_poll", pollId);

    const onConnect = () => {
      setConnected(true);
      join();
    };
    const onDisconnect = () => setConnected(false);
    const onPresence = (e: { pollId: string; viewers: number }) => {
      if (e.pollId === pollId) setViewers(e.viewers);
    };
    const onVote = (e: VoteUpdateEvent) => {
      if (e.pollId === pollId) ref.current.onVote?.(e);
    };
    const onStatus = (e: { pollId: string; status: PollStatus }) => {
      if (e.pollId === pollId) ref.current.onStatus?.(e.status);
    };
    const onDeleted = (e: { pollId: string }) => {
      if (e.pollId === pollId) ref.current.onDeleted?.();
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("presence", onPresence);
    socket.on("vote_update", onVote);
    socket.on("poll_status", onStatus);
    socket.on("poll_deleted", onDeleted);
    if (socket.connected) onConnect();

    return () => {
      socket.emit("leave_poll", pollId);
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("presence", onPresence);
      socket.off("vote_update", onVote);
      socket.off("poll_status", onStatus);
      socket.off("poll_deleted", onDeleted);
    };
  }, [pollId, enabled]);

  return { connected, viewers };
}

export function useDocumentTitle(title?: string) {
  useEffect(() => {
    if (!title) return;
    const prev = document.title;
    document.title = `${title} · SocketPoll`;
    return () => {
      document.title = prev;
    };
  }, [title]);
}

/** Re-render on an interval so relative timestamps ("2m ago") stay fresh. */
export function useNow(intervalMs = 30_000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

export function useDebounced<T>(value: T, ms = 250) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setV(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return v;
}

/** Global keyboard shortcut, ignored while typing in inputs. */
export function useHotkey(
  key: string,
  fn: (e: KeyboardEvent) => void,
  opts: { meta?: boolean } = {},
) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
      if (opts.meta ? !(e.metaKey || e.ctrlKey) : typing || e.metaKey || e.ctrlKey || e.altKey)
        return;
      if (e.key.toLowerCase() === key.toLowerCase()) {
        e.preventDefault();
        ref.current(e);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [key, opts.meta]);
}
