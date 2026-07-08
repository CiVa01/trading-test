// Subset of Alpaca's market-data API responses that we actually use.
// Docs: https://docs.alpaca.markets/reference/stocksnapshots

export interface AlpacaTrade {
  p: number; // price
  t: string; // timestamp
}

export interface AlpacaBar {
  c: number; // close
  o: number; // open
  h: number;
  l: number;
  v: number;
  t: string;
}

export interface AlpacaSnapshot {
  latestTrade?: AlpacaTrade;
  dailyBar?: AlpacaBar;
  prevDailyBar?: AlpacaBar;
}

export type AlpacaSnapshotsResponse = Record<string, AlpacaSnapshot>;
