import AiPortfolioPanel from "@/components/AiPortfolioPanel";

export default function AiPortfolioPage() {
  return (
    <section>
      <h1 className="mb-1 text-lg font-semibold tracking-tight">
        AI Portfolio
      </h1>
      <p className="mb-6 text-sm text-zinc-500 dark:text-zinc-400">
        An LLM makes scheduled paper trades via Alpaca; performance is indexed
        against SPY from the first snapshot.
      </p>
      <AiPortfolioPanel />
    </section>
  );
}
