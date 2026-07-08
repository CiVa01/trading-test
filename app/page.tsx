import LiveQuoteTable from "@/components/LiveQuoteTable";
import { usEtfs, dutchEtfs } from "@/lib/tickers";

export default function EtfsPage() {
  return (
    <section className="space-y-10">
      <div>
        <h1 className="mb-1 text-lg font-semibold tracking-tight">
          Major US ETFs
        </h1>
        <p className="mb-4 text-sm text-zinc-500 dark:text-zinc-400">
          Live IEX prices, refreshed every 30 seconds.
        </p>
        <LiveQuoteTable tickers={usEtfs.map((t) => t.ticker)} />
      </div>
      <div>
        <h2 className="mb-1 text-lg font-semibold tracking-tight">
          Dutch / UCITS ETFs
        </h2>
        <p className="mb-4 text-sm text-zinc-500 dark:text-zinc-400">
          Euronext Amsterdam listings in euros, ~15 minutes delayed.
        </p>
        <LiveQuoteTable tickers={dutchEtfs.map((t) => t.ticker)} />
      </div>
    </section>
  );
}
