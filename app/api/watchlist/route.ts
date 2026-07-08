import { NextResponse } from "next/server";
import { listWatchlist, addTicker, removeTicker } from "@/lib/db/watchlist";

const TICKER_RE = /^[A-Z0-9.^-]{1,12}$/;

function normalize(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const ticker = raw.trim().toUpperCase();
  return TICKER_RE.test(ticker) ? ticker : null;
}

export async function GET() {
  try {
    return NextResponse.json({ tickers: await listWatchlist() });
  } catch (err) {
    console.error("GET /api/watchlist failed:", err);
    return NextResponse.json({ error: "Could not load watchlist." }, { status: 502 });
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const ticker = normalize((body as { ticker?: unknown })?.ticker);
  if (!ticker) {
    return NextResponse.json(
      { error: "Provide a ticker like AAPL or ASML.AS" },
      { status: 400 }
    );
  }

  try {
    await addTicker(ticker);
    return NextResponse.json({ tickers: await listWatchlist() });
  } catch (err) {
    console.error("POST /api/watchlist failed:", err);
    return NextResponse.json({ error: "Could not add ticker." }, { status: 502 });
  }
}

export async function DELETE(request: Request) {
  const ticker = normalize(new URL(request.url).searchParams.get("ticker"));
  if (!ticker) {
    return NextResponse.json({ error: "Provide ?ticker=..." }, { status: 400 });
  }

  try {
    await removeTicker(ticker);
    return NextResponse.json({ tickers: await listWatchlist() });
  } catch (err) {
    console.error("DELETE /api/watchlist failed:", err);
    return NextResponse.json({ error: "Could not remove ticker." }, { status: 502 });
  }
}
