import * as React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as RTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatNumber } from "../lib/utils";
import type { TimelinePoint } from "../lib/types";

// Kept separate from ./poll so recharts only loads on pages that draw charts.

function ChartTooltip({ active, payload, granularity }: any) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload as TimelinePoint;
  const d = new Date(p.bucket);
  const label =
    granularity === "hour"
      ? d.toLocaleString(undefined, { weekday: "short", hour: "numeric" })
      : d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
  return (
    <div className="rounded-lg bg-card px-3 py-2 shadow-elevated">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="tabular mt-0.5 text-sm font-medium">
        {formatNumber(p.votes)} {p.votes === 1 ? "response" : "responses"}
      </p>
    </div>
  );
}

export function TimelineChart({
  points,
  granularity,
  height = 220,
}: {
  points: TimelinePoint[];
  granularity: "hour" | "day";
  height?: number;
}) {
  const id = React.useId().replace(/:/g, "");
  const tick = (v: string) => {
    const d = new Date(v);
    return granularity === "hour"
      ? d.toLocaleTimeString(undefined, { hour: "numeric" })
      : d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  };
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points} margin={{ top: 8, right: 4, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id={`fill-${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="hsl(var(--brand))" stopOpacity={0.22} />
              <stop offset="100%" stopColor="hsl(var(--brand))" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="hsl(var(--border))" strokeDasharray="0" />
          <XAxis
            dataKey="bucket"
            tickFormatter={tick}
            tickLine={false}
            axisLine={false}
            minTickGap={28}
            tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
            dy={6}
          />
          <YAxis
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
            width={32}
            tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
          />
          <RTooltip
            content={<ChartTooltip granularity={granularity} />}
            cursor={{ stroke: "hsl(var(--border-strong))", strokeWidth: 1 }}
          />
          <Area
            type="monotone"
            dataKey="votes"
            stroke="hsl(var(--brand))"
            strokeWidth={2}
            fill={`url(#fill-${id})`}
            activeDot={{
              r: 4,
              strokeWidth: 2,
              stroke: "hsl(var(--card))",
              fill: "hsl(var(--brand))",
            }}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
