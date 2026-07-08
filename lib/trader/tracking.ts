// Records what the trader did: the trade (with reasoning) and a snapshot of
// portfolio value vs SPY for the benchmark chart.
import { getAccount } from "@/lib/alpaca/orders";
import { getUsQuotes } from "@/lib/alpaca/quotes";
import { insertSnapshot, insertTrade } from "@/lib/db/portfolio";
import type { TradeDecision } from "./schema";

export async function track(executed: TradeDecision): Promise<void> {
  await insertTrade({
    action: executed.action,
    ticker: executed.ticker,
    qty: executed.qty,
    reasoning: executed.reasoning,
  });

  const [account, spyQuotes] = await Promise.all([getAccount(), getUsQuotes(["SPY"])]);
  const spyPrice = spyQuotes[0]?.price;
  if (spyPrice === undefined) {
    throw new Error("Could not fetch SPY price for the benchmark snapshot.");
  }

  await insertSnapshot({
    portfolio_value: Number(account.equity),
    spy_price: spyPrice,
  });
}
