// Static ticker universes per tab. Names are kept here because Alpaca's
// snapshot endpoint doesn't return company names.
export interface TickerInfo {
  ticker: string;
  name: string;
}

export const usEtfs: TickerInfo[] = [
  { ticker: "SPY", name: "SPDR S&P 500 ETF" },
  { ticker: "VOO", name: "Vanguard S&P 500 ETF" },
  { ticker: "QQQ", name: "Invesco QQQ Trust" },
  { ticker: "VTI", name: "Vanguard Total Stock Market ETF" },
  { ticker: "IWM", name: "iShares Russell 2000 ETF" },
];

export const dutchEtfs: TickerInfo[] = [
  { ticker: "VWRL.AS", name: "Vanguard FTSE All-World UCITS" },
  { ticker: "IWDA.AS", name: "iShares Core MSCI World UCITS" },
  { ticker: "VUSA.AS", name: "Vanguard S&P 500 UCITS" },
  { ticker: "EMIM.AS", name: "iShares Core MSCI EM IMI UCITS" },
];

export const usIndices: TickerInfo[] = [
  { ticker: "VOO", name: "S&P 500 (Vanguard)" },
  { ticker: "QQQ", name: "Nasdaq-100 (Invesco)" },
  { ticker: "DIA", name: "Dow Jones Industrial (SPDR)" },
  { ticker: "VTWO", name: "Russell 2000 (Vanguard)" },
  { ticker: "VXUS", name: "Total International (Vanguard)" },
];

export const dutchIndices: TickerInfo[] = [
  { ticker: "^AEX", name: "AEX Index (Euronext Amsterdam)" },
  { ticker: "^AMX", name: "AMX Index (Amsterdam Midkap)" },
];

// What the AI trader is allowed to trade: US-listed only (Alpaca paper
// trading can't execute Euronext orders) and liquid, so paper fills are sane.
export const aiTradingUniverse: TickerInfo[] = [
  ...usEtfs,
  { ticker: "AAPL", name: "Apple Inc." },
  { ticker: "MSFT", name: "Microsoft Corp." },
  { ticker: "NVDA", name: "NVIDIA Corp." },
  { ticker: "AMZN", name: "Amazon.com Inc." },
  { ticker: "GOOGL", name: "Alphabet Inc." },
];

const allKnown = [...usEtfs, ...dutchEtfs, ...usIndices, ...dutchIndices, ...aiTradingUniverse];

export function tickerName(ticker: string): string {
  return allKnown.find((t) => t.ticker === ticker)?.name ?? ticker;
}

// Euronext (.AS) tickers and ^-prefixed indices are served by Yahoo;
// everything else is a US listing served by Alpaca.
export function isEuronextTicker(ticker: string): boolean {
  return ticker.endsWith(".AS") || ticker.startsWith("^");
}
