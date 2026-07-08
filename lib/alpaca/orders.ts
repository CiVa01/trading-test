import { alpacaTradingFetch } from "./client";

export interface AlpacaAccount {
  cash: string;
  equity: string;
  buying_power: string;
}

export interface AlpacaPosition {
  symbol: string;
  qty: string;
  avg_entry_price: string;
  current_price: string;
  market_value: string;
}

export interface AlpacaOrder {
  id: string;
  symbol: string;
  qty: string;
  side: "buy" | "sell";
  status: string;
}

export function getAccount(): Promise<AlpacaAccount> {
  return alpacaTradingFetch<AlpacaAccount>("/v2/account");
}

export function getPositions(): Promise<AlpacaPosition[]> {
  return alpacaTradingFetch<AlpacaPosition[]>("/v2/positions");
}

export function placeMarketOrder(
  symbol: string,
  qty: number,
  side: "buy" | "sell"
): Promise<AlpacaOrder> {
  return alpacaTradingFetch<AlpacaOrder>("/v2/orders", {
    method: "POST",
    body: {
      symbol,
      qty: String(qty),
      side,
      type: "market",
      time_in_force: "day",
    },
  });
}
