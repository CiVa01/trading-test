export type Currency = "USD" | "EUR";

export type TradeAction = "buy" | "sell" | "hold";

export interface Trade {
  id: number;
  action: TradeAction;
  ticker: string | null; // null when action is "hold"
  qty: number | null;
  reasoning: string;
  executedAt: string; // ISO timestamp
}

export interface PortfolioSnapshot {
  id: number;
  portfolioValue: number;
  spyPrice: number;
  takenAt: string; // ISO timestamp
}

export interface Quote {
  ticker: string;
  name: string;
  price: number;
  change: number;        // absolute change vs previous close
  changePercent: number; // percent change vs previous close
  currency: Currency;
}
