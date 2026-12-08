import "server-only";

/* Minimal, dependency-free LLM client (server only).
   Supports Gemini and OpenAI over REST with JSON output, a hard timeout and a token cap.
   No request or response content is stored or logged. */

export type Provider = "gemini" | "openai";

export interface LlmConfig {
  provider: Provider;
  model: string;
  apiKey: string;
}

const DEFAULT_MODELS: Record<Provider, string> = {
  gemini: "gemini-2.5-flash",
  openai: "gpt-4.1-mini",
};

export function getLlmConfig(): LlmConfig | null {
  const forced = process.env.LLM_PROVIDER?.trim().toLowerCase() as Provider | undefined;
  const gemini = process.env.GEMINI_API_KEY?.trim();
  const openai = process.env.OPENAI_API_KEY?.trim();
  let provider: Provider | null = null;
  if (forced === "gemini" && gemini) provider = "gemini";
  else if (forced === "openai" && openai) provider = "openai";
  else if (gemini) provider = "gemini";
  else if (openai) provider = "openai";
  if (!provider) return null;
  return {
    provider,
    model: process.env.LLM_MODEL?.trim() || DEFAULT_MODELS[provider],
    apiKey: provider === "gemini" ? gemini! : openai!,
  };
}

export class LlmError extends Error {
  constructor(public code: "timeout" | "provider_error" | "bad_output", message: string) {
    super(message);
  }
}

interface CallOptions {
  system: string;
  user: string;
  maxTokens?: number;
  timeoutMs?: number;
}

export async function callJson(cfg: LlmConfig, { system, user, maxTokens = 600, timeoutMs = 15_000 }: CallOptions): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    let text: string | undefined;
    if (cfg.provider === "gemini") {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cfg.model)}:generateContent`,
        {
          method: "POST",
          signal: controller.signal,
          headers: { "Content-Type": "application/json", "x-goog-api-key": cfg.apiKey },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: system }] },
            contents: [{ role: "user", parts: [{ text: user }] }],
            generationConfig: { responseMimeType: "application/json", maxOutputTokens: maxTokens, temperature: 0.3 },
          }),
        },
      );
      if (!res.ok) throw new LlmError("provider_error", `Provider returned ${res.status}`);
      const json = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
      text = json.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("");
    } else {
      const base = (process.env.OPENAI_BASE_URL?.trim() || "https://api.openai.com/v1").replace(/\/$/, "");
      const res = await fetch(`${base}/chat/completions`, {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${cfg.apiKey}` },
        body: JSON.stringify({
          model: cfg.model,
          max_completion_tokens: maxTokens,
          temperature: 0.3,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: system },
            { role: "user", content: user },
          ],
        }),
      });
      if (!res.ok) throw new LlmError("provider_error", `Provider returned ${res.status}`);
      const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      text = json.choices?.[0]?.message?.content;
    }
    if (!text) throw new LlmError("bad_output", "Empty response from provider");
    try {
      return JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, ""));
    } catch {
      throw new LlmError("bad_output", "Provider did not return valid JSON");
    }
  } catch (err) {
    if (err instanceof LlmError) throw err;
    if ((err as Error).name === "AbortError") throw new LlmError("timeout", "The model took too long to answer");
    throw new LlmError("provider_error", "Could not reach the model provider");
  } finally {
    clearTimeout(timer);
  }
}
