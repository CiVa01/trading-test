// Executes a validated trade decision against the Alpaca paper API,
// enforcing business rules the LLM might have ignored (universe membership,
// position and cash limits). A rejected decision becomes a "hold" with the
// rejection reason appended — it is logged, never silently dropped.
import type { Quote } from "@/types";
import { getPositions, placeMarketOrder, type AlpacaAccount } from "@/lib/alpaca/orders";
import { aiTradingUniverse } from "@/lib/tickers";
import type { TradeDecision } from "./schema";

export interface ExecutionResult {
  executed: TradeDecision; // what actually happened (may be a downgraded hold)
  orderId: string | null;
}

export async function execute(
  decision: TradeDecision,
  account: AlpacaAccount,
  quotes: Quote[]
): Promise<ExecutionResult> {
  if (decision.action === "hold") {
    return { executed: decision, orderId: null };
  }

  const { action, ticker, qty, reasoning } = decision;
  const reject = (why: string): ExecutionResult => ({
    executed: {
      action: "hold",
      ticker: null,
      qty: null,
      reasoning: `${reasoning} [proposed ${action} ${qty} ${ticker}; rejected: ${why}]`,
    },
    orderId: null,
  });

  if (!aiTradingUniverse.some((t) => t.ticker === ticker)) {
    return reject(`${ticker} is not in the allowed universe`);
  }

  if (action === "buy") {
    const price = quotes.find((q) => q.ticker === ticker)?.price;
    if (price === undefined) return reject(`no quote available for ${ticker}`);
    const cost = price * (qty as number);
    if (cost > Number(account.cash)) {
      return reject(`costs ~$${cost.toFixed(2)} but only $${account.cash} cash available`);
    }
  } else {
    const held = (await getPositions()).find((p) => p.symbol === ticker);
    if (!held || Number(held.qty) < (qty as number)) {
      return reject(`only ${held?.qty ?? 0} shares of ${ticker} held`);
    }
  }

  const order = await placeMarketOrder(ticker as string, qty as number, action);
  return { executed: decision, orderId: order.id };
}
