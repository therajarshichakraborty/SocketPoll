import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  ChevronsUpDown,
  LayoutGrid,
  LogOut,
  Menu,
  Moon,
  Plus,
  Sun,
  X,
  ExternalLink,
} from "lucide-react";
import { Logo } from "../brand";
import { Button } from "../ui/button";
import { Avatar, Kbd } from "../ui/index";
import {
  DropdownContent,
  DropdownItem,
  DropdownLabel,
  DropdownMenu,
  DropdownSeparator,
  DropdownTrigger,
} from "../ui/overlay";
import { StatusDot } from "../poll";
import { useAuthStore } from "../../store/auth.store";
import { useThemeStore } from "../../store/theme.store";
import { usePollsIndex } from "../../store/polls.store";
import { cn, initials } from "../../lib/utils";
import { useHotkey } from "../../lib/hooks";

function NavItem({
  to,
  icon,
  children,
  end,
}: {
  to: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  end?: boolean;
}) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          "flex h-8 items-center gap-2.5 rounded-md px-2 text-sm font-medium transition-colors [&_svg]:size-4",
          isActive
            ? "bg-card text-foreground shadow-card"
            : "text-muted-foreground hover:bg-muted hover:text-foreground",
        )
      }
    >
      {icon}
      {children}
    </NavLink>
  );
}

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { theme, toggle } = useThemeStore();
  const { items, load } = usePollsIndex();
  const location = useLocation();

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div
      className="flex h-full flex-col"
      onClick={(e) => (e.target as HTMLElement).closest("a") && onNavigate?.()}
    >
      <div className="flex h-14 items-center px-4">
        <Logo to="/dashboard" />
      </div>

      <div className="px-3">
        <Button
          variant="outline"
          className="w-full justify-between pr-2"
          onClick={() => {
            navigate("/polls/create");
            onNavigate?.();
          }}
        >
          <span className="inline-flex items-center gap-2">
            <Plus /> New poll
          </span>
          <Kbd>C</Kbd>
        </Button>
      </div>

      <nav className="mt-4 space-y-0.5 px-3">
        <NavItem to="/dashboard" end icon={<LayoutGrid />}>
          Overview
        </NavItem>
      </nav>

      <div className="mt-6 min-h-0 flex-1 overflow-y-auto px-3 scrollbar-thin">
        <p className="px-2 pb-1.5 text-xs font-medium text-muted-foreground/80">Recent polls</p>
        {items.length === 0 ? (
          <p className="px-2 py-1 text-xs text-muted-foreground">Nothing here yet.</p>
        ) : (
          <ul className="space-y-0.5">
            {items.slice(0, 8).map((p) => {
              const active = location.pathname.startsWith(`/polls/${p.id}`);
              return (
                <li key={p.id}>
                  <NavLink
                    to={`/polls/${p.id}/analytics`}
                    className={cn(
                      "flex h-8 items-center gap-2.5 rounded-md px-2 text-sm transition-colors",
                      active
                        ? "bg-muted text-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    <StatusDot status={p.status} />
                    <span className="truncate">{p.title}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="border-t border-border p-3">
        <DropdownMenu>
          <DropdownTrigger asChild>
            <button className="flex w-full items-center gap-2.5 rounded-md p-1.5 text-left transition-colors hover:bg-muted data-[state=open]:bg-muted">
              <Avatar label={initials(user?.name)} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{user?.name}</span>
                <span className="block truncate text-xs text-muted-foreground">{user?.email}</span>
              </span>
              <ChevronsUpDown className="size-3.5 text-muted-foreground" />
            </button>
          </DropdownTrigger>
          <DropdownContent align="start" side="top" className="w-[232px]">
            <DropdownLabel>{user?.email}</DropdownLabel>
            <DropdownItem onSelect={toggle}>
              {theme === "dark" ? <Sun /> : <Moon />}
              {theme === "dark" ? "Light mode" : "Dark mode"}
            </DropdownItem>
            <DropdownItem onSelect={() => window.open("/", "_blank")}>
              <ExternalLink /> Marketing site
            </DropdownItem>
            <DropdownSeparator />
            <DropdownItem
              onSelect={() => {
                logout();
                navigate("/login");
              }}
            >
              <LogOut /> Sign out
            </DropdownItem>
          </DropdownContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

export function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useHotkey("c", () => navigate("/polls/create"));
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r border-border bg-muted/40 lg:block dark:bg-background">
        <Sidebar />
      </aside>

      {/* Mobile top bar + drawer */}
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-background/85 px-4 backdrop-blur lg:hidden">
        <Logo to="/dashboard" />
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
        >
          <Menu />
        </Button>
      </div>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40 animate-fade-in"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-72 border-r border-border bg-background animate-slide-in-right [animation-direction:reverse]">
            <Button
              variant="ghost"
              size="icon-sm"
              className="absolute right-3 top-3"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
            >
              <X />
            </Button>
            <Sidebar onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <main className="lg:pl-60">
        <div className="mx-auto w-full max-w-[1120px] px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

/** Consistent page header used by every app screen. */
export function PageHeader({
  title,
  description,
  actions,
  eyebrow,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  eyebrow?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 space-y-1.5">
        {eyebrow}
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="max-w-2xl text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
