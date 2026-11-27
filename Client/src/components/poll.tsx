import * as React from "react";
import { Check } from "lucide-react";
import { cn, formatNumber } from "../lib/utils";
import type { PollStatus, QuestionResult } from "../lib/types";

const STATUS: Record<PollStatus, { label: string; dot: string; text: string }> = {
  live: { label: "Live", dot: "bg-success", text: "text-success" },
  draft: { label: "Draft", dot: "bg-muted-foreground/50", text: "text-muted-foreground" },
  closed: { label: "Closed", dot: "bg-foreground/70", text: "text-muted-foreground" },
  expired: { label: "Expired", dot: "bg-warning", text: "text-warning" },
};

export function StatusDot({ status, className }: { status: PollStatus; className?: string }) {
  return (
    <span className={cn("relative inline-flex size-2 shrink-0", className)}>
      {status === "live" && (
        <span className="absolute inset-0 rounded-full bg-success opacity-60 animate-ping" />
      )}
      <span className={cn("relative inline-flex size-2 rounded-full", STATUS[status].dot)} />
    </span>
  );
}

export function StatusBadge({ status, className }: { status: PollStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2 py-0.5 text-xs font-medium",
        STATUS[status].text,
        className,
      )}
    >
      <StatusDot status={status} className="size-1.5 [&>span]:size-1.5" />
      {STATUS[status].label}
    </span>
  );
}

export function LiveIndicator({
  connected,
  viewers,
  className,
}: {
  connected: boolean;
  viewers?: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground shadow-xs",
        className,
      )}
    >
      <span className="relative inline-flex size-1.5">
        {connected && <span className="absolute inset-0 rounded-full bg-brand animate-ping" />}
        <span
          className={cn(
            "relative size-1.5 rounded-full",
            connected ? "bg-brand" : "bg-muted-foreground/40",
          )}
        />
      </span>
      {connected ? "Realtime" : "Reconnecting…"}
      {connected && viewers !== undefined && viewers > 0 && (
        <>
          <span className="h-3 w-px bg-border" />
          <span className="tabular text-foreground">{viewers}</span> watching
        </>
      )}
    </span>
  );
}

export function Stat({
  label,
  value,
  sub,
  icon,
  className,
}: {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-3 p-5", className)}>
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>{label}</span>
        {icon && <span className="[&_svg]:size-4 text-muted-foreground/70">{icon}</span>}
      </div>
      <div className="tabular text-[26px] font-semibold leading-none tracking-tight text-foreground">
        {value}
      </div>
      {sub && <div className="text-xs text-muted-foreground">{sub}</div>}
    </div>
  );
}

export function Delta({
  current,
  previous,
  suffix,
}: {
  current: number;
  previous: number;
  suffix?: string;
}) {
  if (previous === 0 && current === 0) return <span>No activity yet</span>;
  if (previous === 0)
    return (
      <span>
        <span className="font-medium text-success">New</span> {suffix}
      </span>
    );
  const pct = Math.round(((current - previous) / previous) * 100);
  return (
    <span>
      <span className={cn("tabular font-medium", pct >= 0 ? "text-success" : "text-destructive")}>
        {pct >= 0 ? "+" : ""}
        {pct}%
      </span>{" "}
      {suffix}
    </span>
  );
}

export function Sparkline({ values, className }: { values: number[]; className?: string }) {
  if (values.length < 2) return null;
  const maxV = Math.max(1, ...values);
  const w = 100;
  const h = 28;
  const pts = values.map((v, i) => [(i / (values.length - 1)) * w, h - (v / maxV) * (h - 2) - 1]);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      className={cn("h-7 w-full", className)}
      aria-hidden
    >
      <path d={`${d} L${w},${h} L0,${h} Z`} className="fill-brand/10" />
      <path
        d={d}
        className="fill-none stroke-brand"
        strokeWidth={1.5}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export function ResultBars({
  question,
  highlightOptionId,
  onSelect,
}: {
  question: QuestionResult;
  highlightOptionId?: string;
  onSelect?: (optionId: string) => void;
}) {
  return (
    <ul className="space-y-2">
      {question.options.map((opt) => {
        const mine = opt.optionId === highlightOptionId;
        return (
          <li key={opt.optionId} className="relative">
            <div
              role={onSelect ? "button" : undefined}
              tabIndex={onSelect ? 0 : undefined}
              onClick={onSelect ? () => onSelect(opt.optionId) : undefined}
              onKeyDown={
                onSelect
                  ? (e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelect(opt.optionId);
                      }
                    }
                  : undefined
              }
              className={cn(
                "relative overflow-hidden rounded-lg border px-3.5 py-2.5",
                mine ? "border-foreground/25" : "border-border",
                onSelect &&
                  "cursor-pointer outline-none transition-[border-color,transform,box-shadow] duration-200 hover:border-border-strong hover:shadow-xs focus-visible:ring-2 focus-visible:ring-ring/40 active:scale-[0.99]",
              )}
            >
              <div
                className={cn(
                  "absolute inset-y-0 left-0 transition-[width] duration-700 ease-out-expo",
                  opt.isLeading ? "bg-brand/[0.13]" : "bg-muted",
                )}
                style={{ width: `${opt.percentage}%` }}
              />
              <div className="relative flex items-center justify-between gap-3">
                <span className="flex min-w-0 items-center gap-2 text-sm">
                  <span
                    className={cn(
                      "truncate",
                      opt.isLeading ? "font-medium text-foreground" : "text-foreground/85",
                    )}
                  >
                    {opt.text}
                  </span>
                  {mine && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary px-1.5 py-px text-2xs font-medium text-primary-foreground">
                      <Check className="size-2.5" strokeWidth={3} /> You
                    </span>
                  )}
                </span>
                <span className="flex shrink-0 items-baseline gap-2">
                  <span className="tabular text-xs text-muted-foreground">
                    {formatNumber(opt.votes)}
                  </span>
                  <span className="tabular w-10 text-right text-sm font-medium">
                    {opt.percentage}%
                  </span>
                </span>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
