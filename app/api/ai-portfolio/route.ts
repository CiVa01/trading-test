import { NextResponse } from "next/server";
import { listSnapshots, listTrades } from "@/lib/db/portfolio";

export async function GET() {
  try {
    const [snapshots, trades] = await Promise.all([listSnapshots(), listTrades()]);
    return NextResponse.json({ snapshots, trades });
  } catch (err) {
    console.error("GET /api/ai-portfolio failed:", err);
    return NextResponse.json(
      { error: "Could not load AI portfolio data." },
      { status: 502 }
    );
  }
}
