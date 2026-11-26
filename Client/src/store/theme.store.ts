import { create } from "zustand";

export type Theme = "light" | "dark";

interface ThemeState {
  theme: Theme;
  toggle: () => void;
  set: (theme: Theme) => void;
}

const initial = (): Theme => {
  const stored = localStorage.getItem("theme");
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

function apply(theme: Theme) {
  const root = document.documentElement;
  // Suppress transitions during the swap so every surface flips in the same frame.
  root.classList.add("[&_*]:!transition-none");
  root.classList.toggle("dark", theme === "dark");
  localStorage.setItem("theme", theme);
  requestAnimationFrame(() => root.classList.remove("[&_*]:!transition-none"));
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: initial(),
  toggle: () => get().set(get().theme === "dark" ? "light" : "dark"),
  set: (theme) => {
    apply(theme);
    set({ theme });
  },
}));
