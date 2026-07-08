// LLM provider abstraction for the trader. The decision logic only ever
// calls complete() — which provider answers is an env-var concern
// (LLM_PROVIDER), so swapping models never touches decision/execution code.

interface OllamaChatResponse {
  message?: { content?: string };
}

async function ollamaComplete(system: string, user: string): Promise<string> {
  const baseUrl = process.env.OLLAMA_BASE_URL ?? "http://localhost:11434";
  const model = process.env.OLLAMA_MODEL;
  if (!model) {
    throw new Error(
      "Missing required environment variable OLLAMA_MODEL (e.g. qwen3:8b). Add it to .env.local."
    );
  }

  const res = await fetch(`${baseUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      stream: false,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      options: { temperature: 0.4 },
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Ollama chat failed: ${res.status} ${body.slice(0, 300)}`);
  }

  const data = (await res.json()) as OllamaChatResponse;
  const content = data.message?.content;
  if (!content) {
    throw new Error("Ollama returned an empty response.");
  }
  return content;
}

export async function complete(system: string, user: string): Promise<string> {
  const provider = process.env.LLM_PROVIDER ?? "ollama";
  switch (provider) {
    case "ollama":
      return ollamaComplete(system, user);
    case "anthropic":
      // Wired up at deploy time (Phase 7+): hosted API for Vercel cron.
      throw new Error(
        "LLM_PROVIDER=anthropic is not implemented yet — use ollama for local runs."
      );
    default:
      throw new Error(`Unknown LLM_PROVIDER: ${provider}`);
  }
}
