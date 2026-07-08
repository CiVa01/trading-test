"use client";

import type { PortfolioSnapshot } from "@/types";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

// Both series are indexed to % return from the first snapshot so they share
// one axis (portfolio value in $ and SPY price would otherwise need two).
function toIndexed(snapshots: PortfolioSnapshot[]) {
  const base = snapshots[0];
  return snapshots.map((s) => ({
    time: new Date(s.takenAt).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
    }),
    portfolio: ((s.portfolioValue / base.portfolioValue) - 1) * 100,
    spy: ((s.spyPrice / base.spyPrice) - 1) * 100,
  }));
}

const fmtPct = (v: number) => `${v >= 0 ? "+" : ""}${v.toFixed(2)}%`;

export default function PortfolioChart({
  snapshots,
}: {
  snapshots: PortfolioSnapshot[];
}) {
  if (snapshots.length < 2) {
    return (
      <div className="rounded-md border border-dashed border-zinc-300 py-16 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
        Not enough snapshots yet — the chart appears after two trading cycles.
      </div>
    );
  }

  const data = toIndexed(snapshots);

  return (
    <div className="h-72 w-full text-xs">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
          <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
          <XAxis
            dataKey="time"
            stroke="var(--chart-axis)"
            tick={{ fill: "var(--chart-muted)", fontSize: 11 }}
            tickLine={false}
          />
          <YAxis
            stroke="var(--chart-axis)"
            tick={{ fill: "var(--chart-muted)", fontSize: 11 }}
            tickLine={false}
            tickFormatter={fmtPct}
            width={56}
          />
          <Tooltip
            formatter={(value) => fmtPct(Number(value))}
            contentStyle={{
              backgroundColor: "var(--background)",
              border: "1px solid var(--chart-grid)",
              borderRadius: 6,
              color: "var(--foreground)",
            }}
          />
          <Legend
            formatter={(label) => (
              <span style={{ color: "var(--foreground)" }}>{label}</span>
            )}
          />
          <Line
            name="AI Portfolio"
            dataKey="portfolio"
            stroke="var(--series-1)"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
          <Line
            name="SPY"
            dataKey="spy"
            stroke="var(--series-2)"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
