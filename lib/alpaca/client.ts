// Server-only Alpaca HTTP client. Never import from client components —
// it reads secret keys from the environment.

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing required environment variable ${name}. Add it to .env.local (see .env.example).`
    );
  }
  return value;
}

async function alpacaFetch<T>(
  baseUrlEnv: string,
  path: string,
  init: { params?: Record<string, string>; method?: string; body?: unknown } = {}
): Promise<T> {
  // Paths are absolute (e.g. /v2/clock), so a stray /v2 suffix on the
  // configured base URL is harmless — new URL() discards the base path.
  const url = new URL(path, requireEnv(baseUrlEnv));
  for (const [key, value] of Object.entries(init.params ?? {})) {
    url.searchParams.set(key, value);
  }

  const res = await fetch(url, {
    method: init.method ?? "GET",
    headers: {
      "APCA-API-KEY-ID": requireEnv("APCA_API_KEY_ID"),
      "APCA-API-SECRET-KEY": requireEnv("APCA_API_SECRET_KEY"),
      ...(init.body !== undefined && { "Content-Type": "application/json" }),
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    cache: "no-store",
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Alpaca ${path} failed: ${res.status} ${body.slice(0, 300)}`);
  }

  return res.json() as Promise<T>;
}

export function alpacaDataFetch<T>(
  path: string,
  params: Record<string, string> = {}
): Promise<T> {
  return alpacaFetch<T>("ALPACA_DATA_BASE_URL", path, { params });
}

// Paper trading API (account, positions, orders, clock). Rule #5: this base
// URL must always point at the paper endpoint, never a live account.
export function alpacaTradingFetch<T>(
  path: string,
  init: { method?: string; body?: unknown } = {}
): Promise<T> {
  return alpacaFetch<T>("ALPACA_PAPER_BASE_URL", path, init);
}
