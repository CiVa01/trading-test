// One full trading cycle: market-hours gate -> gather data -> LLM decision
// -> validated execution -> tracking. Used by the manual trigger route now
// and the Vercel cron route in Phase 7.
import { getClock } from "@/lib/alpaca/market";
import { getAccount, getPositions } from "@/lib/alpaca/orders";
import { getUsQuotes } from "@/lib/alpaca/quotes";
import { listTrades } from "@/lib/db/portfolio";
import { aiTradingUniverse } from "@/lib/tickers";
import { decide } from "./decision";
import { execute } from "./execution";
import { InvalidDecisionError, type TradeDecision } from "./schema";
import { track } from "./tracking";

export interface RunResult {
  skipped: boolean;
  reason?: string;
  executed?: TradeDecision;
  orderId?: string | null;
}

export async function runTradingCycle(opts: { force?: boolean } = {}): Promise<RunResult> {
  const clock = await getClock();
  if (!clock.is_open && !opts.force) {
    return { skipped: true, reason: `Market closed (next open: ${clock.next_open})` };
  }

  const [account, positions, quotes, recentTrades] = await Promise.all([
    getAccount(),
    getPositions(),
    getUsQuotes(aiTradingUniverse.map((t) => t.ticker)),
    listTrades(10),
  ]);

  let decision: TradeDecision;
  try {
    decision = await decide({ account, positions, quotes, recentTrades });
  } catch (err) {
    if (err instanceof InvalidDecisionError) {
      // Rule #4: an unparseable/invalid proposal is never executed. Log the
      // failure as a hold so the cycle is visible in the trade log.
      decision = {
        action: "hold",
        ticker: null,
        qty: null,
        reasoning: `LLM response failed validation: ${err.message}`,
      };
      await track(decision);
      return { skipped: false, executed: decision, orderId: null };
    }
    throw err;
  }

  const result = await execute(decision, account, quotes);
  await track(result.executed);

  return { skipped: false, executed: result.executed, orderId: result.orderId };
}
