import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  ChevronDown,
  Download,
  Github,
  Radio,
  ShieldCheck,
  X,
} from "lucide-react";
import { Logo } from "../brand";
import { Button } from "../ui/button";
import { useAuthStore } from "../../store/auth.store";
import { cn } from "../../lib/utils";

export const REPO_URL = "https://github.com/therajarshichakraborty/SocketPoll";

const PRODUCT_ITEMS = [
  {
    icon: Radio,
    title: "Live results",
    body: "Votes stream to every open screen over WebSockets.",
    href: "/#features",
  },
  {
    icon: BarChart3,
    title: "Analytics",
    body: "Response timelines, completion rate and presence.",
    href: "/#features",
  },
  {
    icon: ShieldCheck,
    title: "Vote integrity",
    body: "One response per voter, enforced by PostgreSQL.",
    href: "/#features",
  },
  {
    icon: Download,
    title: "CSV export",
    body: "Take results into any spreadsheet in one click.",
    href: "/#features",
  },
];

const NAV_LINKS = [
  { label: "How it works", href: "/#how" },
  { label: "Under the hood", href: "/#realtime" },
  { label: "Pricing", href: "/pricing" },
];

function SmartLink({
  href,
  className,
  onClick,
  children,
}: {
  href: string;
  className?: string;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  if (href.startsWith("http")) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={className} onClick={onClick}>
        {children}
      </a>
    );
  }
  if (href.includes("#")) {
    return (
      <a href={href} className={className} onClick={onClick}>
        {children}
      </a>
    );
  }
  return (
    <Link to={href} className={className} onClick={onClick}>
      {children}
    </Link>
  );
}

const ANNOUNCEMENT_KEY = "socketpoll_announcement_dismissed";

function Announcement() {
  const [visible, setVisible] = useState(() => !localStorage.getItem(ANNOUNCEMENT_KEY));
  if (!visible) return null;
  return (
    <div className="relative bg-primary text-primary-foreground">
      <div className="mx-auto flex h-10 max-w-6xl items-center justify-center gap-3 px-12 text-xs sm:text-[13px]">
        <span className="hidden rounded-full bg-white/10 px-2 py-0.5 font-medium text-brand ring-1 ring-inset ring-white/15 sm:inline">
          New
        </span>
        <Link to="/register" className="group inline-flex items-center gap-1.5 truncate">
          <span className="truncate text-primary-foreground/80 transition-colors group-hover:text-primary-foreground">
            Live presence is here. See exactly who is watching your poll.
          </span>
          <ArrowRight className="size-3.5 shrink-0 transition-transform duration-300 ease-out-expo group-hover:translate-x-1" />
        </Link>
      </div>
      <button
        type="button"
        aria-label="Dismiss announcement"
        onClick={() => {
          localStorage.setItem(ANNOUNCEMENT_KEY, "1");
          setVisible(false);
        }}
        className="absolute right-3 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-primary-foreground/60 transition-colors hover:bg-white/10 hover:text-primary-foreground"
      >
        <X className="size-3.5" />
      </button>
    </div>
  );
}

function ProductMenu({ onNavigate }: { onNavigate: () => void }) {
  return (
    <div className="grid w-[600px] grid-cols-[1fr_200px] gap-2 p-2">
      <ul className="grid grid-cols-1 gap-0.5">
        {PRODUCT_ITEMS.map(({ icon: Icon, title, body, href }, i) => (
          <li
            key={title}
            className="animate-fade-down"
            style={{ animationDelay: `${40 + i * 35}ms` }}
          >
            <a
              href={href}
              onClick={onNavigate}
              className="group flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-muted"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card shadow-xs transition-[transform,border-color,color] duration-300 ease-out-expo group-hover:-rotate-6 group-hover:scale-105 group-hover:border-brand/30 group-hover:text-brand">
                <Icon className="size-4" />
              </span>
              <span>
                <span className="flex items-center gap-1 text-sm font-medium">
                  {title}
                  <ArrowRight className="size-3 -translate-x-1 opacity-0 transition-all duration-300 ease-out-expo group-hover:translate-x-0 group-hover:opacity-100" />
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                  {body}
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <Link
        to="/register"
        onClick={onNavigate}
        className="group relative flex flex-col justify-end overflow-hidden rounded-xl bg-primary p-4 text-primary-foreground"
      >
        <span className="absolute -right-10 -top-10 size-36 rounded-full bg-brand/50 blur-2xl transition-transform duration-700 ease-out-expo group-hover:scale-125" />
        <span className="relative mb-auto inline-flex w-fit items-center gap-1.5 rounded-full bg-white/10 px-2 py-0.5 text-2xs font-medium ring-1 ring-inset ring-white/15">
          <span className="relative inline-flex size-1.5">
            <span className="absolute inset-0 animate-ping rounded-full bg-brand" />
            <span className="relative size-1.5 rounded-full bg-brand" />
          </span>
          Live now
        </span>
        <span className="relative mt-10 text-sm font-semibold">Create your first poll</span>
        <span className="relative mt-1 text-xs text-primary-foreground/70">
          Free forever for personal use.
        </span>
        <span className="relative mt-3 inline-flex items-center gap-1 text-xs font-medium">
          Get started
          <ArrowRight className="size-3 transition-transform duration-300 ease-out-expo group-hover:translate-x-1" />
        </span>
      </Link>
    </div>
  );
}

function DesktopNav() {
  const navRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number>();
  const [pill, setPill] = useState({ left: 0, width: 0, visible: false });
  const [menuOpen, setMenuOpen] = useState(false);

  const movePill = (el: HTMLElement) => {
    const nav = navRef.current;
    if (!nav) return;
    const a = el.getBoundingClientRect();
    const b = nav.getBoundingClientRect();
    setPill({ left: a.left - b.left - nav.clientLeft, width: a.width, visible: true });
  };
  const openMenu = () => {
    window.clearTimeout(closeTimer.current);
    setMenuOpen(true);
  };
  const scheduleClose = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setMenuOpen(false), 120);
  };

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    const onDown = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [menuOpen]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const itemClass =
    "relative z-10 inline-flex h-8 items-center gap-1 rounded-full px-3.5 text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground";

  return (
    <nav
      ref={navRef}
      className="relative hidden items-center rounded-full border border-border bg-card/80 p-1 shadow-xs md:flex"
      onPointerLeave={() => {
        setPill((p) => ({ ...p, visible: false }));
        scheduleClose();
      }}
    >
      <span
        aria-hidden
        className={cn(
          "absolute top-1 h-8 rounded-full bg-muted transition-[left,width,opacity] duration-300 ease-out-expo",
          pill.visible ? "opacity-100" : "opacity-0",
        )}
        style={{ left: pill.left, width: pill.width }}
      />
      <div className="relative" onPointerEnter={openMenu} onPointerLeave={scheduleClose}>
        <button
          type="button"
          aria-expanded={menuOpen}
          aria-haspopup="true"
          className={cn(itemClass, menuOpen && "text-foreground")}
          onPointerEnter={(e) => movePill(e.currentTarget)}
          onFocus={(e) => movePill(e.currentTarget)}
          onClick={() => setMenuOpen((o) => !o)}
        >
          Product
          <ChevronDown
            className={cn(
              "size-3.5 transition-transform duration-300 ease-out-expo",
              menuOpen && "rotate-180",
            )}
          />
        </button>
        {menuOpen && (
          <div className="absolute left-0 top-full z-50 pt-3">
            <div className="origin-top-left animate-scale-in rounded-2xl border border-border bg-card shadow-elevated">
              <ProductMenu onNavigate={() => setMenuOpen(false)} />
            </div>
          </div>
        )}
      </div>
      {NAV_LINKS.map((l) =>
        l.href.startsWith("/#") ? (
          <a
            key={l.label}
            href={l.href}
            className={itemClass}
            onPointerEnter={(e) => movePill(e.currentTarget)}
            onFocus={(e) => movePill(e.currentTarget)}
          >
            {l.label}
          </a>
        ) : (
          <Link
            key={l.label}
            to={l.href}
            className={itemClass}
            onPointerEnter={(e) => movePill(e.currentTarget)}
            onFocus={(e) => movePill(e.currentTarget)}
          >
            {l.label}
          </Link>
        ),
      )}
    </nav>
  );
}

function MenuIcon({ open }: { open: boolean }) {
  return (
    <span className="relative block h-3 w-4" aria-hidden>
      <span
        className={cn(
          "absolute left-0 h-[1.5px] w-4 rounded bg-current transition-all duration-300 ease-out-expo",
          open ? "top-1/2 -translate-y-1/2 rotate-45" : "top-0",
        )}
      />
      <span
        className={cn(
          "absolute bottom-0 left-0 h-[1.5px] w-4 rounded bg-current transition-all duration-300 ease-out-expo",
          open ? "bottom-1/2 translate-y-1/2 -rotate-45" : "bottom-0",
        )}
      />
    </span>
  );
}

function MobileMenu({ authed, onClose }: { authed: boolean; onClose: () => void }) {
  const links = [
    { label: "Product", href: "/#features" },
    ...NAV_LINKS,
    { label: "GitHub", href: REPO_URL },
  ];
  return (
    <div className="absolute inset-x-0 top-full z-50 border-b border-border bg-background shadow-elevated md:hidden">
      <div className="mx-auto max-w-6xl px-5 pb-6 pt-2">
        <ul className="divide-y divide-border">
          {links.map((l, i) => (
            <li
              key={l.label}
              className="animate-fade-down"
              style={{ animationDelay: `${i * 40}ms` }}
            >
              <SmartLink
                href={l.href}
                onClick={onClose}
                className="group flex items-center justify-between py-3.5 text-[15px] font-medium"
              >
                {l.label}
                <ArrowUpRight className="size-4 text-muted-foreground transition-transform duration-300 ease-out-expo group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </SmartLink>
            </li>
          ))}
        </ul>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {authed ? (
            <Button asChild className="col-span-2">
              <Link to="/dashboard" onClick={onClose}>
                Open dashboard <ArrowRight />
              </Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="outline">
                <Link to="/login" onClick={onClose}>
                  Sign in
                </Link>
              </Button>
              <Button asChild>
                <Link to="/register" onClick={onClose}>
                  Get started
                </Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function MarketingHeader() {
  const status = useAuthStore((s) => s.status);
  const authed = status === "authenticated";
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setMobileOpen(false), [location.pathname, location.hash]);

  return (
    <>
      <Announcement />
      <header className="relative z-40 bg-background">
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-4 px-5 md:grid md:grid-cols-[1fr_auto_1fr]">
          <div className="flex items-center">
            <Logo />
          </div>

          <DesktopNav />

          <div className="flex items-center justify-end gap-2">
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              aria-label="SocketPoll on GitHub"
              className="hidden size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:inline-flex"
            >
              <Github className="size-4" />
            </a>
            {authed ? (
              <Button
                asChild
                size="sm"
                className="group hidden h-9 rounded-full px-4 md:inline-flex"
              >
                <Link to="/dashboard">
                  Dashboard
                  <ArrowRight className="transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5" />
                </Link>
              </Button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden h-9 items-center rounded-full px-3.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground md:inline-flex"
                >
                  Sign in
                </Link>
                <Button
                  asChild
                  size="sm"
                  className="group hidden h-9 overflow-hidden rounded-full pl-4 pr-3 md:inline-flex"
                >
                  <Link to="/register">
                    Get started
                    <span className="relative flex size-4 items-center justify-center overflow-hidden">
                      <ArrowRight className="absolute transition-transform duration-300 ease-out-expo group-hover:translate-x-4" />
                      <ArrowRight className="absolute -translate-x-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-0" />
                    </span>
                  </Link>
                </Button>
              </>
            )}
            <button
              type="button"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((o) => !o)}
              className="inline-flex size-9 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:bg-muted md:hidden"
            >
              <MenuIcon open={mobileOpen} />
            </button>
          </div>
        </div>
        {mobileOpen && <MobileMenu authed={authed} onClose={() => setMobileOpen(false)} />}
      </header>
    </>
  );
}

export function MarketingFooter() {
  const columns = [
    {
      title: "Product",
      links: [
        { label: "Features", href: "/#features" },
        { label: "How it works", href: "/#how" },
        { label: "Under the hood", href: "/#realtime" },
        { label: "Pricing", href: "/pricing" },
      ],
    },
    {
      title: "Account",
      links: [
        { label: "Sign in", href: "/login" },
        { label: "Create account", href: "/register" },
        { label: "Dashboard", href: "/dashboard" },
      ],
    },
    {
      title: "Resources",
      links: [
        { label: "Source code", href: REPO_URL },
        { label: "Report an issue", href: `${REPO_URL}/issues` },
      ],
    },
  ];

  return (
    <footer className="border-t border-border">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            Real-time polls for teams, classrooms and live audiences. Ask a question, share a link,
            watch the answers arrive.
          </p>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="group inline-flex items-center gap-2 rounded-full border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground"
          >
            <Github className="size-3.5" /> Star on GitHub
            <ArrowUpRight className="size-3 transition-transform duration-300 ease-out-expo group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        </div>
        {columns.map((col) => (
          <div key={col.title} className="space-y-4 text-sm">
            <p className="font-medium">{col.title}</p>
            <ul className="space-y-2.5 text-muted-foreground">
              {col.links.map((l) => {
                const external = l.href.startsWith("http");
                return (
                  <li key={l.label}>
                    <SmartLink
                      href={l.href}
                      className="group inline-flex items-center gap-1 transition-colors hover:text-foreground"
                    >
                      <span className="bg-gradient-to-r from-foreground to-foreground bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-px transition-[background-size] duration-300 ease-out-expo group-hover:bg-[length:100%_1px]">
                        {l.label}
                      </span>
                      {external && <ArrowUpRight className="size-3" />}
                    </SmartLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>&copy; {new Date().getFullYear()} SocketPoll. All rights reserved.</span>
          <span className="inline-flex items-center gap-2">
            <span className="relative inline-flex size-1.5">
              <span className="absolute inset-0 animate-ping rounded-full bg-success" />
              <span className="relative size-1.5 rounded-full bg-success" />
            </span>
            Built on Socket.IO and PostgreSQL
          </span>
        </div>
      </div>
    </footer>
  );
}
