import { NextResponse } from "next/server";
import { runTradingCycle } from "@/lib/trader/run";

// Manual trigger for one trading cycle. ?force=true bypasses the
// market-hours gate for testing (the order is then queued by Alpaca until
// the next open). Paper trading only — worst case is a fake-money trade.
export async function POST(request: Request) {
  const force = new URL(request.url).searchParams.get("force") === "true";

  try {
    const result = await runTradingCycle({ force });
    return NextResponse.json(result);
  } catch (err) {
    console.error("POST /api/ai-portfolio/run failed:", err);
    const message = err instanceof Error ? err.message : "Trading cycle failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
