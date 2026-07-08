import type { Quote } from "@/types";
import { tickerName } from "@/lib/tickers";
import { alpacaDataFetch } from "./client";
import type { AlpacaSnapshotsResponse } from "./types";

// Latest price + day change for US-listed tickers via Alpaca snapshots.
// feed=iex is the free-tier feed; snapshots include the previous daily bar,
// which we need to compute change vs previous close.
export async function getUsQuotes(tickers: string[]): Promise<Quote[]> {
  if (tickers.length === 0) return [];

  const data = await alpacaDataFetch<AlpacaSnapshotsResponse>(
    "/v2/stocks/snapshots",
    { symbols: tickers.join(","), feed: "iex" }
  );

  const quotes: Quote[] = [];
  for (const ticker of tickers) {
    const snap = data[ticker];
    const price = snap?.latestTrade?.p ?? snap?.dailyBar?.c;
    const prevClose = snap?.prevDailyBar?.c;
    if (price === undefined || prevClose === undefined) continue; // unknown/halted symbol

    const change = price - prevClose;
    quotes.push({
      ticker,
      name: tickerName(ticker),
      price,
      change,
      changePercent: (change / prevClose) * 100,
      currency: "USD",
    });
  }
  return quotes;
}
