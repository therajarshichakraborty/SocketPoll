import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Logo, ThemeToggle } from "../brand";
import { Button } from "../ui/button";
import { useAuthStore } from "../../store/auth.store";
import { cn } from "../../lib/utils";

export function MarketingHeader() {
  const status = useAuthStore((s) => s.status);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const link = ({ isActive }: { isActive: boolean }) =>
    cn(
      "rounded-md px-3 py-1.5 text-sm transition-colors",
      isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground",
    );

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-[background-color,border-color] duration-200",
        scrolled
          ? "border-border bg-background/80 backdrop-blur-md"
          : "border-transparent bg-transparent",
      )}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
        <div className="flex items-center gap-6">
          <Logo />
          <nav className="hidden items-center md:flex">
            <a
              href="/#features"
              className="rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Product
            </a>
            <a
              href="/#how"
              className="rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              How it works
            </a>
            <NavLink to="/pricing" className={link}>
              Pricing
            </NavLink>
          </nav>
        </div>
        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          {status === "authenticated" ? (
            <Button asChild size="sm">
              <Link to="/dashboard">
                Dashboard <ArrowRight />
              </Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                <Link to="/login">Sign in</Link>
              </Button>
              <Button asChild size="sm">
                <Link to="/register">Get started</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export function MarketingFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 sm:grid-cols-[1.5fr_1fr_1fr]">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-xs text-sm text-muted-foreground">
            Real-time polls for teams, classrooms and live audiences. Ask, share, watch answers
            arrive.
          </p>
        </div>
        <div className="space-y-3 text-sm">
          <p className="font-medium">Product</p>
          <ul className="space-y-2 text-muted-foreground">
            <li>
              <a href="/#features" className="hover:text-foreground">
                Features
              </a>
            </li>
            <li>
              <Link to="/pricing" className="hover:text-foreground">
                Pricing
              </Link>
            </li>
            <li>
              <Link to="/register" className="hover:text-foreground">
                Create a poll
              </Link>
            </li>
          </ul>
        </div>
        <div className="space-y-3 text-sm">
          <p className="font-medium">Account</p>
          <ul className="space-y-2 text-muted-foreground">
            <li>
              <Link to="/login" className="hover:text-foreground">
                Sign in
              </Link>
            </li>
            <li>
              <Link to="/register" className="hover:text-foreground">
                Sign up
              </Link>
            </li>
            <li>
              <Link to="/dashboard" className="hover:text-foreground">
                Dashboard
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} SocketPoll</span>
          <span className="inline-flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-brand" /> Powered by WebSockets
          </span>
        </div>
      </div>
    </footer>
  );
}
