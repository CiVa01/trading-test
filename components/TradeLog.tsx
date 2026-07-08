import type { Trade } from "@/types";

const actionStyles = {
  buy: "text-green-600 dark:text-green-500",
  sell: "text-red-600 dark:text-red-500",
  hold: "text-zinc-500 dark:text-zinc-400",
} as const;

export default function TradeLog({ trades }: { trades: Trade[] }) {
  if (trades.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
        No trades yet.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {trades.map((t) => (
        <li
          key={t.id}
          className="rounded-md border border-zinc-200 px-4 py-3 dark:border-zinc-800"
        >
          <div className="mb-1 flex items-baseline justify-between gap-4">
            <span className="text-sm font-medium">
              <span className={`uppercase ${actionStyles[t.action]}`}>
                {t.action}
              </span>
              {t.ticker && (
                <>
                  {" "}
                  <span className="font-mono">
                    {t.qty ?? ""} {t.ticker}
                  </span>
                </>
              )}
            </span>
            <time className="shrink-0 text-xs text-zinc-400 dark:text-zinc-500">
              {new Date(t.executedAt).toLocaleString("en-US", {
                month: "short",
                day: "numeric",
                hour: "numeric",
                minute: "2-digit",
              })}
            </time>
          </div>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {t.reasoning}
          </p>
        </li>
      ))}
    </ul>
  );
}
