import { DEFAULT_LEVEL, type LearnerLevel } from "@/lib/learning/levels";
import { getLlmProvider, LEVEL_MAX_OUTPUT_TOKENS, LlmRequestError } from "./llm";
import { tagSentence } from "./pos-tagger";
import { normalizeSentence } from "./preprocess";
import { buildSystemPrompt, buildUserPrompt } from "./prompt";
import { analyzeByRules } from "./rule-based";
import { findSample } from "./samples";
import { llmAnalysisSchema, type LlmAnalysis } from "./schema";
import { ANALYSIS_VERSION, type AnalysisResult, type AnalysisSource } from "./types";

/** Process-local cache so repeat requests in the same server session skip Gemini. */
const memoryCache = new Map<string, AnalysisResult>();

export function analysisCacheKey(sentence: string, level: LearnerLevel): string {
  return `${level}::${sentence}::v${ANALYSIS_VERSION}`;
}

/**
 * Pipeline: normalize → POS tagging → (built-in sample | AI analysis | rule-based fallback).
 * Throws AnalysisInputError for invalid input.
 * AI failures fall back to rule-based analysis so the UI still returns a result.
 */
export async function analyzeSentence(input: string, level: LearnerLevel = DEFAULT_LEVEL): Promise<AnalysisResult> {
  const sentence = normalizeSentence(input, level);
  const cacheKey = analysisCacheKey(sentence, level);
  const cached = memoryCache.get(cacheKey);
  if (cached) {
    if (process.env.NODE_ENV === "development") {
      console.info("[analyze] memory cache hit", { level, sentenceLength: sentence.length });
    }
    return { ...cached, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
  }

  const tokens = tagSentence(sentence);

  let analysis: LlmAnalysis;
  let source: AnalysisSource;

  // Built-in samples are beginner-oriented; only reuse them in beginner mode
  // so intermediate/advanced always go through mode-specific prompts.
  const sample = level === "beginner" ? findSample(sentence) : undefined;
  const provider = getLlmProvider();

  if (sample) {
    analysis = sample;
    source = "sample";
  } else if (provider) {
    try {
      const raw = await provider.generateJson(
        buildSystemPrompt(level),
        buildUserPrompt(sentence, tokens, level),
        { maxOutputTokens: LEVEL_MAX_OUTPUT_TOKENS[level] },
      );
      analysis = llmAnalysisSchema.parse(raw);
      source = "ai";
    } catch (error) {
      console.warn("[analyze] AI failed — falling back to rule-based analysis", {
        provider: provider.name,
        level,
        sentenceLength: sentence.length,
        error:
          error instanceof LlmRequestError
            ? { name: error.name, status: error.status, body: error.body.slice(0, 500) }
            : error instanceof Error
              ? { name: error.name, message: error.message }
              : error,
      });
      analysis = analyzeByRules(tokens);
      source = "rule";
    }
  } else {
    analysis = analyzeByRules(tokens);
    source = "rule";
  }

  const result: AnalysisResult = {
    ...analysis,
    id: crypto.randomUUID(),
    version: ANALYSIS_VERSION,
    level,
    sentence,
    tokens,
    source,
    createdAt: new Date().toISOString(),
  };

  // Cache successful AI/sample results; rule fallbacks are cheap to recompute but still cache for UX.
  memoryCache.set(cacheKey, result);
  if (memoryCache.size > 100) {
    const oldest = memoryCache.keys().next().value;
    if (oldest) memoryCache.delete(oldest);
  }

  return result;
}
