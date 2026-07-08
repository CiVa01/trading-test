// Server-only Supabase client using the PostgREST endpoint directly —
// a thin fetch wrapper keeps us dependency-free (same pattern as the
// Alpaca and Yahoo clients).

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing required environment variable ${name}. Add it to .env.local (see .env.example).`
    );
  }
  return value;
}

export async function supabaseFetch<T>(
  pathWithQuery: string,
  init: { method?: string; body?: unknown; prefer?: string } = {}
): Promise<T> {
  const baseUrl = requireEnv("SUPABASE_URL");
  const anonKey = requireEnv("SUPABASE_ANON_KEY");

  const res = await fetch(`${baseUrl}/rest/v1/${pathWithQuery}`, {
    method: init.method ?? "GET",
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${anonKey}`,
      "Content-Type": "application/json",
      // Return affected rows on writes so callers can confirm the result.
      Prefer: ["return=representation", init.prefer].filter(Boolean).join(","),
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    cache: "no-store",
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(
      `Supabase ${init.method ?? "GET"} ${pathWithQuery} failed: ${res.status} ${body.slice(0, 300)}`
    );
  }

  return res.json() as Promise<T>;
}
