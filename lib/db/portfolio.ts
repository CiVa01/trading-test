import type { PortfolioSnapshot, Trade, TradeAction } from "@/types";
import { supabaseFetch } from "./client";

interface TradeRow {
  id: number;
  action: TradeAction;
  ticker: string | null;
  qty: number | null;
  reasoning: string;
  executed_at: string;
}

interface SnapshotRow {
  id: number;
  portfolio_value: number;
  spy_price: number;
  taken_at: string;
}

export async function listTrades(limit = 50): Promise<Trade[]> {
  const rows = await supabaseFetch<TradeRow[]>(
    `ai_trades?select=*&order=executed_at.desc&limit=${limit}`
  );
  return rows.map((r) => ({
    id: r.id,
    action: r.action,
    ticker: r.ticker,
    qty: r.qty,
    reasoning: r.reasoning,
    executedAt: r.executed_at,
  }));
}

export async function listSnapshots(): Promise<PortfolioSnapshot[]> {
  const rows = await supabaseFetch<SnapshotRow[]>(
    "portfolio_snapshots?select=*&order=taken_at.asc"
  );
  return rows.map((r) => ({
    id: r.id,
    portfolioValue: r.portfolio_value,
    spyPrice: r.spy_price,
    takenAt: r.taken_at,
  }));
}

export async function insertTrade(trade: {
  action: TradeAction;
  ticker: string | null;
  qty: number | null;
  reasoning: string;
}): Promise<void> {
  await supabaseFetch<TradeRow[]>("ai_trades", { method: "POST", body: trade });
}

export async function insertSnapshot(snapshot: {
  portfolio_value: number;
  spy_price: number;
}): Promise<void> {
  await supabaseFetch<SnapshotRow[]>("portfolio_snapshots", {
    method: "POST",
    body: snapshot,
  });
}
