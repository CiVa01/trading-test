import WatchlistManager from "@/components/WatchlistManager";

export default function WatchlistPage() {
  return (
    <section>
      <h1 className="mb-1 text-lg font-semibold tracking-tight">Watchlist</h1>
      <p className="mb-4 text-sm text-zinc-500 dark:text-zinc-400">
        Tickers you follow — US and Euronext Amsterdam, persisted in Supabase.
      </p>
      <WatchlistManager />
    </section>
  );
}
