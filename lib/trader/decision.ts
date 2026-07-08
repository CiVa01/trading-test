import type { Quote } from "@/types";
import type { AlpacaAccount, AlpacaPosition } from "@/lib/alpaca/orders";
import { aiTradingUniverse } from "@/lib/tickers";
import { complete } from "./llm";
import { parseDecision, type TradeDecision } from "./schema";

const SYSTEM_PROMPT = `You are a cautious portfolio manager for a paper-trading account benchmarked against SPY.

Respond with ONLY one JSON object, no other text:
{"action": "buy" | "sell" | "hold", "ticker": string | null, "qty": number | null, "reasoning": string}

Rules:
- "ticker" and "qty" must be null when action is "hold".
- Only trade tickers from the allowed universe given by the user.
- Only sell shares you currently hold, never more than the held quantity.
- For buys, total cost (qty x price) must stay within available cash.
- qty must be a whole number of shares.
- Trade at most once per cycle; "hold" is always acceptable.
- Keep reasoning under 60 words and reference the data you were given.`;

export interface MarketContext {
  account: AlpacaAccount;
  positions: AlpacaPosition[];
  quotes: Quote[];
  recentTrades: { action: string; ticker: string | null; qty: number | null; executedAt: string }[];
}

function buildUserPrompt(ctx: MarketContext): string {
  const positions =
    ctx.positions.length === 0
      ? "none"
      : ctx.positions
          .map((p) => `${p.symbol}: ${p.qty} shares @ avg $${p.avg_entry_price} (now $${p.current_price})`)
          .join("\n");

  const quotes = ctx.quotes
    .map((q) => `${q.ticker}: $${q.price.toFixed(2)} (${q.changePercent >= 0 ? "+" : ""}${q.changePercent.toFixed(2)}% today)`)
    .join("\n");

  const trades =
    ctx.recentTrades.length === 0
      ? "none"
      : ctx.recentTrades
          .map((t) => `${t.executedAt.slice(0, 10)}: ${t.action}${t.ticker ? ` ${t.qty} ${t.ticker}` : ""}`)
          .join("\n");

  return `Allowed universe: ${aiTradingUniverse.map((t) => t.ticker).join(", ")}

Account:
cash: $${ctx.account.cash}
total equity: $${ctx.account.equity}

Current positions:
${positions}

Latest quotes:
${quotes}

Your recent trades (newest first):
${trades}

Decide your next action.`;
}

export async function decide(ctx: MarketContext): Promise<TradeDecision> {
  const raw = await complete(SYSTEM_PROMPT, buildUserPrompt(ctx));
  return parseDecision(raw);
}
