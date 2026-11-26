import { create } from "zustand";
import { api, onUnauthorized, TOKEN_KEY } from "../lib/api";
import { resetSocket } from "../lib/socket";
import type { User } from "../lib/types";
import { usePollsIndex } from "./polls.store";

type Status = "idle" | "loading" | "authenticated" | "anonymous";

interface AuthState {
  user: User | null;
  status: Status;
  bootstrap: () => Promise<void>;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string) => Promise<User>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  status: localStorage.getItem(TOKEN_KEY) ? "idle" : "anonymous",

  /** Resolve the session once on app start. */
  bootstrap: async () => {
    if (!localStorage.getItem(TOKEN_KEY)) return set({ status: "anonymous", user: null });
    if (get().status === "loading") return;
    set({ status: "loading" });
    try {
      const user = await api.auth.me();
      set({ user, status: "authenticated" });
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      set({ user: null, status: "anonymous" });
    }
  },

  login: async (email, password) => {
    const { user, token } = await api.auth.login(email, password);
    localStorage.setItem(TOKEN_KEY, token);
    usePollsIndex.getState().reset();
    set({ user, status: "authenticated" });
    resetSocket();
    return user;
  },

  register: async (name, email, password) => {
    const { user, token } = await api.auth.register(name, email, password);
    localStorage.setItem(TOKEN_KEY, token);
    usePollsIndex.getState().reset();
    set({ user, status: "authenticated" });
    resetSocket();
    return user;
  },

  logout: () => {
    localStorage.removeItem(TOKEN_KEY);
    set({ user: null, status: "anonymous" });
    usePollsIndex.getState().reset();
    resetSocket();
  },
}));

// Server rejected our token mid-session → drop to signed-out state; routes redirect.
onUnauthorized(() => {
  localStorage.removeItem(TOKEN_KEY);
  useAuthStore.setState({ user: null, status: "anonymous" });
});
