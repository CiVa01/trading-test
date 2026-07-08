import { alpacaTradingFetch } from "./client";

export interface AlpacaClock {
  is_open: boolean;
  next_open: string;
  next_close: string;
}

export function getClock(): Promise<AlpacaClock> {
  return alpacaTradingFetch<AlpacaClock>("/v2/clock");
}
