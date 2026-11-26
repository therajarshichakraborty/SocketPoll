import { create } from "zustand";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { cn } from "../../lib/utils";

type ToastType = "success" | "error" | "info";

interface ToastItem {
  id: number;
  message: string;
  description?: string;
  type: ToastType;
}

interface ToastStore {
  toasts: ToastItem[];
  add: (t: Omit<ToastItem, "id">) => void;
  remove: (id: number) => void;
}

let seq = 0;
const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  add: (t) => {
    const id = ++seq;
    // Keep the stack short — newest wins.
    set((s) => ({ toasts: [...s.toasts.slice(-2), { ...t, id }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })), 4000);
  },
  remove: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

const push = (type: ToastType) => (message: string, description?: string) =>
  useToastStore.getState().add({ type, message, description });

export const toast = { success: push("success"), error: push("error"), info: push("info") };

const icons = {
  success: <CheckCircle2 className="size-4 text-success" />,
  error: <AlertCircle className="size-4 text-destructive" />,
  info: <Info className="size-4 text-muted-foreground" />,
};

export function Toaster() {
  const { toasts, remove } = useToastStore();
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className={cn(
            "pointer-events-auto flex items-start gap-3 rounded-lg bg-card px-3.5 py-3 shadow-elevated animate-slide-in-right",
          )}
        >
          <span className="mt-0.5">{icons[t.type]}</span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-foreground">{t.message}</p>
            {t.description && (
              <p className="mt-0.5 text-sm text-muted-foreground">{t.description}</p>
            )}
          </div>
          <button
            onClick={() => remove(t.id)}
            className="rounded p-0.5 text-muted-foreground transition-colors hover:text-foreground"
            aria-label="Dismiss"
          >
            <X className="size-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
