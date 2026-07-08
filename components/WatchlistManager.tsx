"use client";

import { useCallback, useEffect, useState } from "react";
import type { Quote } from "@/types";
import QuoteTable from "./QuoteTable";

const POLL_INTERVAL_MS = 30_000;

export default function WatchlistManager() {
  const [tickers, setTickers] = useState<string[] | null>(null);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load the persisted watchlist once.
  useEffect(() => {
    fetch("/api/watchlist")
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) throw new Error(body.error);
        setTickers(body.tickers);
      })
      .catch((err: Error) =>
        setError(err.message || "Could not load watchlist.")
      );
  }, []);

  // Fetch quotes for the current tickers, and poll.
  const refreshQuotes = useCallback(async (current: string[]) => {
    if (current.length === 0) {
      setQuotes([]);
      return;
    }
    try {
      const res = await fetch(
        `/api/quotes?tickers=${encodeURIComponent(current.join(","))}`
      );
      const body = await res.json();
      if (!res.ok) throw new Error(body.error);
      setQuotes(body.quotes);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load quotes.");
    }
  }, []);

  useEffect(() => {
    if (tickers === null) return;
    refreshQuotes(tickers);
    const id = setInterval(() => refreshQuotes(tickers), POLL_INTERVAL_MS);
    return () => clearInterval(id);
  }, [tickers, refreshQuotes]);

  async function mutate(method: "POST" | "DELETE", ticker: string) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(
        method === "POST"
          ? "/api/watchlist"
          : `/api/watchlist?ticker=${encodeURIComponent(ticker)}`,
        method === "POST"
          ? {
              method,
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ticker }),
            }
          : { method }
      );
      const body = await res.json();
      if (!res.ok) throw new Error(body.error);
      setTickers(body.tickers);
      if (method === "POST") setInput("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (input.trim()) mutate("POST", input.trim().toUpperCase());
        }}
        className="flex gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Add ticker (e.g. AAPL or ASML.AS)"
          className="w-64 rounded-md border border-zinc-300 bg-transparent px-3 py-1.5 text-sm outline-none focus:border-zinc-500 dark:border-zinc-700 dark:focus:border-zinc-400"
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          className="rounded-md bg-zinc-900 px-4 py-1.5 text-sm font-medium text-white disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-900"
        >
          Add
        </button>
      </form>

      {error && (
        <p className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-400">
          {error}
        </p>
      )}

      {tickers === null ? (
        <p className="py-8 text-center text-sm text-zinc-400 dark:text-zinc-500">
          Loading watchlist…
        </p>
      ) : tickers.length === 0 ? (
        <p className="py-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
          Your watchlist is empty — add a ticker above.
        </p>
      ) : quotes.length === 0 ? (
        <p className="py-8 text-center text-sm text-zinc-400 dark:text-zinc-500">
          Loading quotes…
        </p>
      ) : (
        <QuoteTable
          quotes={quotes}
          onRemove={(ticker) => mutate("DELETE", ticker)}
        />
      )}
    </div>
  );
}
