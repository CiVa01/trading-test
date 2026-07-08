import { NextResponse } from "next/server";
import { getOrFetch } from "@/lib/cache";
import { getUsQuotes } from "@/lib/alpaca/quotes";
import { getEuronextQuotes } from "@/lib/yahoo/client";
import { isEuronextTicker } from "@/lib/tickers";

const QUOTES_TTL_MS = 30_000;
const TICKER_RE = /^[A-Z0-9.^-]{1,12}$/;

export async function GET(request: Request) {
  const raw = new URL(request.url).searchParams.get("tickers") ?? "";
  const tickers = [...new Set(raw.split(",").map((t) => t.trim().toUpperCase()).filter(Boolean))];

  if (tickers.length === 0 || tickers.length > 50) {
    return NextResponse.json(
      { error: "Provide 1–50 tickers via ?tickers=SPY,VOO" },
      { status: 400 }
    );
  }
  const bad = tickers.find((t) => !TICKER_RE.test(t));
  if (bad) {
    return NextResponse.json({ error: `Invalid ticker: ${bad}` }, { status: 400 });
  }

  // US listings go to Alpaca; Euronext (.AS / ^index) tickers go to Yahoo.
  const usTickers = tickers.filter((t) => !isEuronextTicker(t));
  const euTickers = tickers.filter(isEuronextTicker);

  try {
    // Cache keys are the sorted ticker sets, so every page/tab asking for
    // the same set within the TTL shares one upstream call per provider.
    const [usQuotes, euQuotes] = await Promise.all([
      usTickers.length > 0
        ? getOrFetch(`quotes:us:${[...usTickers].sort().join(",")}`, QUOTES_TTL_MS, () =>
            getUsQuotes(usTickers)
          )
        : [],
      euTickers.length > 0
        ? getOrFetch(`quotes:eu:${[...euTickers].sort().join(",")}`, QUOTES_TTL_MS, () =>
            getEuronextQuotes(euTickers)
          )
        : [],
    ]);

    // Return rows in the order they were requested.
    const byTicker = new Map([...usQuotes, ...euQuotes].map((q) => [q.ticker, q]));
    const quotes = tickers.flatMap((t) => byTicker.get(t) ?? []);

    return NextResponse.json({ quotes });
  } catch (err) {
    console.error("GET /api/quotes failed:", err);
    const message = err instanceof Error ? err.message : "Upstream quote fetch failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
