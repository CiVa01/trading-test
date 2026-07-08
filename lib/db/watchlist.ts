import { supabaseFetch } from "./client";

interface WatchlistRow {
  ticker: string;
  added_at: string;
}

export async function listWatchlist(): Promise<string[]> {
  const rows = await supabaseFetch<WatchlistRow[]>(
    "watchlist?select=ticker,added_at&order=added_at.asc"
  );
  return rows.map((r) => r.ticker);
}

export async function addTicker(ticker: string): Promise<void> {
  // Upsert so re-adding an existing ticker is a no-op instead of a 409.
  await supabaseFetch<WatchlistRow[]>("watchlist?on_conflict=ticker", {
    method: "POST",
    body: { ticker },
    prefer: "resolution=merge-duplicates",
  });
}

export async function removeTicker(ticker: string): Promise<void> {
  await supabaseFetch<WatchlistRow[]>(
    `watchlist?ticker=eq.${encodeURIComponent(ticker)}`,
    { method: "DELETE" }
  );
}
