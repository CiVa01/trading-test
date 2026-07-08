// Quotes for Euronext Amsterdam tickers (.AS and ^-prefixed indices) via
// Yahoo Finance's public chart endpoint. This API is unofficial and can
// change or start blocking without notice — keep all Yahoo-specific code in
// this file so a breakage (or provider swap) only touches one place.
// AMS quotes are ~15-min delayed.
import type { Quote } from "@/types";
import { tickerName } from "@/lib/tickers";

interface YahooChartMeta {
  currency?: string;
  symbol?: string;
  longName?: string;
  regularMarketPrice?: number;
  chartPreviousClose?: number;
}

interface YahooChartResponse {
  chart?: {
    result?: Array<{ meta?: YahooChartMeta }>;
    error?: { description?: string } | null;
  };
}

async function fetchOne(ticker: string): Promise<Quote | null> {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
    ticker
  )}?interval=1d&range=1d`;

  const res = await fetch(url, {
    // Yahoo rejects requests without a browser-like User-Agent.
    headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Yahoo quote for ${ticker} failed: ${res.status}`);
  }

  const body = (await res.json()) as YahooChartResponse;
  const meta = body.chart?.result?.[0]?.meta;
  const price = meta?.regularMarketPrice;
  const prevClose = meta?.chartPreviousClose;
  if (price === undefined || prevClose === undefined) return null; // unknown symbol

  const change = price - prevClose;
  return {
    ticker,
    name: meta?.longName ?? tickerName(ticker),
    price,
    change,
    changePercent: (change / prevClose) * 100,
    currency: meta?.currency === "USD" ? "USD" : "EUR",
  };
}

export async function getEuronextQuotes(tickers: string[]): Promise<Quote[]> {
  if (tickers.length === 0) return [];
  const results = await Promise.all(tickers.map(fetchOne));
  return results.filter((q): q is Quote => q !== null);
}
