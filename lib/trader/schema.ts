// Validation for the LLM's trade proposal (architecture rule #4: never
// execute an unvalidated response). Hand-rolled instead of zod to stay
// dependency-free — the schema is four fields.
import type { TradeAction } from "@/types";

export interface TradeDecision {
  action: TradeAction;
  ticker: string | null;
  qty: number | null;
  reasoning: string;
}

export class InvalidDecisionError extends Error {}

// Models wrap JSON in prose, code fences, or <think> blocks (qwen3 does all
// three). Strip those, then extract the first balanced JSON object.
function extractJson(raw: string): string {
  const stripped = raw
    .replace(/<think>[\s\S]*?<\/think>/g, "")
    .replace(/```(?:json)?/g, "");

  const start = stripped.indexOf("{");
  if (start === -1) {
    throw new InvalidDecisionError("No JSON object found in LLM response.");
  }
  let depth = 0;
  for (let i = start; i < stripped.length; i++) {
    if (stripped[i] === "{") depth++;
    if (stripped[i] === "}") depth--;
    if (depth === 0) return stripped.slice(start, i + 1);
  }
  throw new InvalidDecisionError("Unbalanced JSON object in LLM response.");
}

export function parseDecision(raw: string): TradeDecision {
  let parsed: unknown;
  try {
    parsed = JSON.parse(extractJson(raw));
  } catch (err) {
    if (err instanceof InvalidDecisionError) throw err;
    throw new InvalidDecisionError(`LLM response is not valid JSON: ${raw.slice(0, 200)}`);
  }

  if (typeof parsed !== "object" || parsed === null) {
    throw new InvalidDecisionError("LLM response is not a JSON object.");
  }
  const obj = parsed as Record<string, unknown>;

  const action = obj.action;
  if (action !== "buy" && action !== "sell" && action !== "hold") {
    throw new InvalidDecisionError(`Invalid action: ${JSON.stringify(action)}`);
  }

  const reasoning = obj.reasoning;
  if (typeof reasoning !== "string" || reasoning.trim() === "") {
    throw new InvalidDecisionError("Missing or empty reasoning.");
  }

  if (action === "hold") {
    return { action, ticker: null, qty: null, reasoning };
  }

  const ticker = obj.ticker;
  if (typeof ticker !== "string" || !/^[A-Z]{1,10}$/.test(ticker.toUpperCase())) {
    throw new InvalidDecisionError(`Invalid ticker: ${JSON.stringify(ticker)}`);
  }

  const qty = Number(obj.qty);
  if (!Number.isInteger(qty) || qty <= 0 || qty > 1000) {
    throw new InvalidDecisionError(`Invalid qty: ${JSON.stringify(obj.qty)}`);
  }

  return { action, ticker: ticker.toUpperCase(), qty, reasoning };
}
