import type { Quote } from "@/types";

const currencySymbol = { USD: "$", EUR: "€" } as const;

// onRemove is only usable from client components (functions don't cross the
// server boundary); server pages just omit it.
export default function QuoteTable({
  quotes,
  onRemove,
}: {
  quotes: Quote[];
  onRemove?: (ticker: string) => void;
}) {
  if (quotes.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
        No tickers to show.
      </p>
    );
  }

  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b border-zinc-200 text-left text-xs uppercase tracking-wide text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          <th className="py-2 pr-4 font-medium">Ticker</th>
          <th className="py-2 pr-4 font-medium">Name</th>
          <th className="py-2 pr-4 text-right font-medium">Price</th>
          <th className="py-2 text-right font-medium">Change</th>
          {onRemove && <th className="w-10" aria-label="Actions" />}
        </tr>
      </thead>
      <tbody>
        {quotes.map((q) => {
          const up = q.change >= 0;
          return (
            <tr
              key={q.ticker}
              className="border-b border-zinc-100 last:border-0 dark:border-zinc-900"
            >
              <td className="py-3 pr-4 font-mono font-medium">{q.ticker}</td>
              <td className="py-3 pr-4 text-zinc-600 dark:text-zinc-400">
                {q.name}
              </td>
              <td className="py-3 pr-4 text-right font-mono">
                {currencySymbol[q.currency]}
                {q.price.toFixed(2)}
              </td>
              <td
                className={`py-3 text-right font-mono ${
                  up ? "text-green-600 dark:text-green-500" : "text-red-600 dark:text-red-500"
                }`}
              >
                {up ? "+" : ""}
                {q.change.toFixed(2)} ({up ? "+" : ""}
                {q.changePercent.toFixed(2)}%)
              </td>
              {onRemove && (
                <td className="py-3 pl-3 text-right">
                  <button
                    type="button"
                    onClick={() => onRemove(q.ticker)}
                    aria-label={`Remove ${q.ticker}`}
                    className="rounded px-2 py-1 text-xs text-zinc-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950 dark:hover:text-red-400"
                  >
                    ✕
                  </button>
                </td>
              )}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
