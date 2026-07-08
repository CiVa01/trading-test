"use client";

import { useEffect, useState } from "react";
import type { Quote } from "@/types";
import QuoteTable from "./QuoteTable";

const POLL_INTERVAL_MS = 30_000;

interface State {
  quotes: Quote[] | null;
  error: string | null;
}

export default function LiveQuoteTable({ tickers }: { tickers: string[] }) {
  const [state, setState] = useState<State>({ quotes: null, error: null });
  const tickersParam = tickers.join(",");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch(`/api/quotes?tickers=${encodeURIComponent(tickersParam)}`);
        const body = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setState({ quotes: null, error: body.error ?? `Request failed (${res.status})` });
        } else {
          setState({ quotes: body.quotes, error: null });
        }
      } catch {
        if (!cancelled) {
          setState({ quotes: null, error: "Could not reach the quote API." });
        }
      }
    }

    load();
    const id = setInterval(load, POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [tickersParam]);

  if (state.error) {
    return (
      <p className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-400">
        {state.error}
      </p>
    );
  }
  if (state.quotes === null) {
    return (
      <p className="py-8 text-center text-sm text-zinc-400 dark:text-zinc-500">
        Loading quotes…
      </p>
    );
  }
  return <QuoteTable quotes={state.quotes} />;
}
