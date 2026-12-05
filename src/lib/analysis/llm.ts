import type { LearnerLevel } from "@/lib/learning/levels";

export interface LlmProvider {
  name: string;
  generateJson(systemPrompt: string, userPrompt: string, options?: LlmGenerateOptions): Promise<unknown>;
}

export interface LlmGenerateOptions {
  maxOutputTokens?: number;
}

export class LlmRequestError extends Error {
  readonly status: number;
  readonly body: string;
  readonly provider: string;

  constructor(provider: string, status: number, body: string) {
    super(`${provider} request failed (${status})`);
    this.name = "LlmRequestError";
    this.provider = provider;
    this.status = status;
    this.body = body;
  }
}

/** Fast lite model for analysis JSON. Override with GEMINI_MODEL if needed. */
export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

/** Keep completions short — level-scoped prompts already limit fields. */
export const LEVEL_MAX_OUTPUT_TOKENS: Record<LearnerLevel, number> = {
  beginner: 768,
  intermediate: 1100,
  advanced: 1600,
};

function createGeminiProvider(apiKey: string, model: string): LlmProvider {
  const provider = `gemini:${model}`;
  return {
    name: provider,
    async generateJson(systemPrompt, userPrompt, options) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12_000);
      let res: Response;
      try {
        res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
            signal: controller.signal,
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: systemPrompt }] },
              contents: [{ role: "user", parts: [{ text: userPrompt }] }],
              generationConfig: {
                responseMimeType: "application/json",
                temperature: 0.2,
                maxOutputTokens: options?.maxOutputTokens ?? 1100,
              },
            }),
          },
        );
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          throw new LlmRequestError(provider, 408, "Request timed out after 12s");
        }
        throw error;
      } finally {
        clearTimeout(timeout);
      }

      if (!res.ok) {
        throw new LlmRequestError(provider, res.status, await res.text());
      }

      const data = await res.json();
      const text: string | undefined = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error("Gemini returned an empty response");
      return JSON.parse(text);
    },
  };
}

/**
 * Returns null when no AI key is configured, so callers can fall back to rule-based analysis.
 * Static `out/` builds only see NEXT_PUBLIC_* vars in the browser — prefer that for HTML hosting.
 * (Exposing the key in the client bundle is a tradeoff of static hosting.)
 */
export function getLlmProvider(): LlmProvider | null {
  const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  const model =
    process.env.NEXT_PUBLIC_GEMINI_MODEL || process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;
  return createGeminiProvider(apiKey, model);
}
