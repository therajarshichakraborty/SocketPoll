import { Link } from "react-router-dom";
import { Moon, Sun } from "lucide-react";
import { cn } from "../lib/utils";
import { useThemeStore } from "../store/theme.store";
import { Button } from "./ui/button";
import { Tooltip } from "./ui/overlay";

/** Three ascending bars — the last one lit, like a result coming in. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-7", className)} aria-hidden>
      <rect width="32" height="32" rx="8" className="fill-primary" />
      <rect
        x="8"
        y="17"
        width="4"
        height="7"
        rx="1.5"
        className="fill-primary-foreground"
        opacity=".5"
      />
      <rect
        x="14"
        y="12"
        width="4"
        height="12"
        rx="1.5"
        className="fill-primary-foreground"
        opacity=".78"
      />
      <rect x="20" y="8" width="4" height="16" rx="1.5" className="fill-brand" />
    </svg>
  );
}

export function Logo({ to = "/", className }: { to?: string; className?: string }) {
  return (
    <Link
      to={to}
      className={cn("group inline-flex items-center gap-2 rounded-md outline-none", className)}
      aria-label="SocketPoll home"
    >
      <LogoMark className="transition-transform duration-300 ease-out-expo group-hover:-rotate-6" />
      <span className="text-[15px] font-semibold tracking-tight">SocketPoll</span>
    </Link>
  );
}

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggle } = useThemeStore();
  return (
    <Tooltip content={theme === "dark" ? "Light mode" : "Dark mode"}>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={toggle}
        className={className}
        aria-label="Toggle theme"
      >
        {theme === "dark" ? <Sun /> : <Moon />}
      </Button>
    </Tooltip>
  );
}
