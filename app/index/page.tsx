import LiveQuoteTable from "@/components/LiveQuoteTable";
import { usIndices, dutchIndices } from "@/lib/tickers";

export default function IndexFundsPage() {
  return (
    <section className="space-y-10">
      <div>
        <h1 className="mb-1 text-lg font-semibold tracking-tight">
          US Indices
        </h1>
        <p className="mb-4 text-sm text-zinc-500 dark:text-zinc-400">
          ETF equivalents of major index funds — live intraday prices, not
          once-daily NAV.
        </p>
        <LiveQuoteTable tickers={usIndices.map((t) => t.ticker)} />
      </div>
      <div>
        <h2 className="mb-1 text-lg font-semibold tracking-tight">
          Dutch Indices
        </h2>
        <p className="mb-4 text-sm text-zinc-500 dark:text-zinc-400">
          Euronext Amsterdam benchmarks in euros, ~15 minutes delayed.
        </p>
        <LiveQuoteTable tickers={dutchIndices.map((t) => t.ticker)} />
      </div>
    </section>
  );
}
