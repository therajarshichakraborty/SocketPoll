import { create } from "zustand";
import { api } from "../lib/api";
import type { PollListItem } from "../lib/types";

interface PollsIndex {
  items: PollListItem[];
  loaded: boolean;
  load: () => Promise<void>;
  refresh: () => Promise<void>;
  reset: () => void;
}

export const usePollsIndex = create<PollsIndex>((set, get) => ({
  items: [],
  loaded: false,
  load: async () => {
    if (get().loaded) return;
    await get().refresh();
  },
  refresh: async () => {
    try {
      const { items } = await api.polls.mine({ limit: 8 });
      set({ items, loaded: true });
    } catch {
      set({ loaded: true });
    }
  },
  reset: () => set({ items: [], loaded: false }),
}));
