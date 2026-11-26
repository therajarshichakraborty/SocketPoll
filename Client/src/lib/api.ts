import axios, { AxiosError } from "axios";
import type {
  Overview,
  Paginated,
  Poll,
  PollListItem,
  PollResults,
  PollStatus,
  PollSummary,
  TimelinePoint,
  User,
} from "./types";

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";
export const TOKEN_KEY = "token";

export const http = axios.create({
  baseURL: `${API_URL}/api`,
  withCredentials: true,
  timeout: 15_000,
});

http.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** Listeners notified when the server rejects our session (expired / revoked token). */
const unauthorizedListeners = new Set<() => void>();
export const onUnauthorized = (fn: () => void) => {
  unauthorizedListeners.add(fn);
  return () => unauthorizedListeners.delete(fn);
};

http.interceptors.response.use(
  (res) => res,
  (err: AxiosError) => {
    const hadToken = !!localStorage.getItem(TOKEN_KEY);
    if (err.response?.status === 401 && hadToken && !err.config?.url?.startsWith("/auth/login")) {
      unauthorizedListeners.forEach((fn) => fn());
    }
    return Promise.reject(err);
  },
);

/** Human-readable message from any API error. */
export function errorMessage(err: unknown, fallback = "Something went wrong"): string {
  if (axios.isAxiosError(err)) {
    if (!err.response) return "Can't reach the server. Check your connection.";
    const data = err.response.data as { message?: string } | undefined;
    if (data?.message) return data.message;
    if (err.response.status === 429) return "Too many requests — try again in a moment.";
  }
  return fallback;
}

export const errorStatus = (err: unknown) =>
  axios.isAxiosError(err) ? err.response?.status : undefined;

type Envelope<T> = { success: true; data: T };
const unwrap = <T>(p: Promise<{ data: Envelope<T> }>) => p.then((r) => r.data.data);

export interface CreatePollInput {
  title: string;
  description?: string;
  isAnonymous: boolean;
  requireAuth: boolean;
  expiresAt?: string;
  publish: boolean;
  questions: {
    question: string;
    isRequired: boolean;
    order: number;
    options: { text: string; order: number }[];
  }[];
}

/** Typed API surface — every endpoint the client talks to lives here. */
export const api = {
  auth: {
    login: (email: string, password: string) =>
      unwrap<{ user: User; token: string }>(http.post("/auth/login", { email, password })),
    register: (name: string, email: string, password: string) =>
      unwrap<{ user: User; token: string }>(http.post("/auth/register", { name, email, password })),
    me: () => unwrap<User>(http.get("/auth/me")),
  },
  polls: {
    mine: (
      params: { status?: PollStatus | "all"; q?: string; page?: number; limit?: number } = {},
    ) => unwrap<Paginated<PollListItem>>(http.get("/polls/me", { params })),
    get: (id: string, anonymousId?: string) =>
      unwrap<Poll>(http.get(`/polls/${id}`, { params: { anonymousId } })),
    create: (input: CreatePollInput) => unwrap<Poll>(http.post("/polls", input)),
    update: (id: string, input: Partial<Pick<Poll, "title" | "description" | "expiresAt">>) =>
      unwrap<Poll>(http.patch(`/polls/${id}`, input)),
    publish: (id: string) => unwrap<Poll>(http.patch(`/polls/${id}/publish`)),
    close: (id: string) => unwrap<Poll>(http.patch(`/polls/${id}/close`)),
    reopen: (id: string) => unwrap<Poll>(http.patch(`/polls/${id}/reopen`)),
    remove: (id: string) => http.delete(`/polls/${id}`).then(() => undefined),
    vote: (id: string, answers: Record<string, string>, anonymousId?: string) =>
      unwrap<{ responseId: string }>(http.post(`/polls/${id}/vote`, { answers, anonymousId })),
    results: (id: string) => unwrap<PollResults>(http.get(`/polls/${id}/results`)),
    summary: (id: string) => unwrap<PollSummary>(http.get(`/polls/${id}/summary`)),
    timeline: (id: string, granularity: "hour" | "day") =>
      unwrap<{ granularity: string; points: TimelinePoint[] }>(
        http.get(`/polls/${id}/timeline`, { params: { granularity } }),
      ),
  },
  analytics: {
    overview: (days = 14) =>
      unwrap<Overview>(http.get("/analytics/overview", { params: { days } })),
  },
};
