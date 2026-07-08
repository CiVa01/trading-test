"use client";

import { useEffect, useState } from "react";
import type { PortfolioSnapshot, Trade } from "@/types";
import PortfolioChart from "./PortfolioChart";
import TradeLog from "./TradeLog";

interface Data {
  snapshots: PortfolioSnapshot[];
  trades: Trade[];
}

export default function AiPortfolioPanel() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/ai-portfolio")
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) throw new Error(body.error);
        setData(body);
      })
      .catch((err: Error) =>
        setError(err.message || "Could not load portfolio data.")
      );
  }, []);

  if (error) {
    return (
      <p className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-400">
        {error}
      </p>
    );
  }
  if (data === null) {
    return (
      <p className="py-8 text-center text-sm text-zinc-400 dark:text-zinc-500">
        Loading portfolio…
      </p>
    );
  }

  const latest = data.snapshots.at(-1);

  return (
    <div className="space-y-8">
      {latest && (
        <p className="text-3xl font-semibold tracking-tight">
          $
          {latest.portfolioValue.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </p>
      )}
      <PortfolioChart snapshots={data.snapshots} />
      <div>
        <h2 className="mb-3 text-base font-semibold tracking-tight">
          Trade log
        </h2>
        <TradeLog trades={data.trades} />
      </div>
    </div>
  );
}
