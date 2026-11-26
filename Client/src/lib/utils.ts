import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const dateFmt = new Intl.DateTimeFormat(undefined, {
  day: "numeric",
  month: "short",
  year: "numeric",
});
const dateTimeFmt = new Intl.DateTimeFormat(undefined, {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});
const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: "auto", style: "short" });
const compactFmt = new Intl.NumberFormat(undefined, {
  notation: "compact",
  maximumFractionDigits: 1,
});
const numberFmt = new Intl.NumberFormat();

export const formatDate = (d: string | Date) => dateFmt.format(new Date(d));
export const formatDateTime = (d: string | Date) => dateTimeFmt.format(new Date(d));
export const formatNumber = (n: number) => numberFmt.format(n);
export const formatCompact = (n: number) =>
  n < 10_000 ? numberFmt.format(n) : compactFmt.format(n);

/** "3m ago", "in 2 days", "just now". */
export function timeAgo(date: string | Date) {
  const diff = (new Date(date).getTime() - Date.now()) / 1000;
  const abs = Math.abs(diff);
  if (abs < 45) return "just now";
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["minute", 60],
    ["hour", 3600],
    ["day", 86400],
    ["week", 604800],
    ["month", 2629800],
    ["year", 31557600],
  ];
  let unit: Intl.RelativeTimeFormatUnit = "minute";
  let value = 60;
  for (const [u, s] of units) {
    if (abs >= s) {
      unit = u;
      value = s;
    }
  }
  return rtf.format(Math.round(diff / value), unit);
}

export async function copyToClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export const pollUrl = (id: string) => `${window.location.origin}/poll/${id}`;

/** Stable per-browser voter id for anonymous polls. */
export function getAnonymousId() {
  const KEY = "socketpoll_voter_id";
  let id = localStorage.getItem(KEY) ?? localStorage.getItem("socketpoll_anonymous_id");
  if (!id) {
    id = crypto.randomUUID?.() ?? `v-${Math.random().toString(36).slice(2)}-${Date.now()}`;
  }
  localStorage.setItem(KEY, id);
  return id;
}

export function initials(name?: string) {
  if (!name) return "?";
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

export function pluralize(n: number, one: string, many = `${one}s`) {
  return `${formatNumber(n)} ${n === 1 ? one : many}`;
}

export function downloadFile(filename: string, contents: string, type = "text/csv;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([contents], { type }));
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  a.click();
  URL.revokeObjectURL(url);
}

export const csvEscape = (v: string | number) => {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** "⌘" on Apple platforms, "Ctrl" elsewhere — for shortcut hints. */
export const modKey =
  typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl";
