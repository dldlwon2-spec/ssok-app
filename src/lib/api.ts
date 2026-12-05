import { analyzeSentence } from "@/lib/analysis/analyzer";
import { toAnalyzeErrorPayload } from "@/lib/analysis/analyze-errors";
import { AnalysisInputError } from "@/lib/analysis/preprocess";
import type { AnalysisResult } from "@/lib/analysis/types";
import { DEFAULT_LEVEL, type LearnerLevel } from "@/lib/learning/levels";

export class AnalysisRequestError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly hint?: string;
  readonly detail?: unknown;

  constructor(message: string, status: number, extra?: { code?: string; hint?: string; detail?: unknown }) {
    super(message);
    this.name = "AnalysisRequestError";
    this.status = status;
    this.code = extra?.code;
    this.hint = extra?.hint;
    this.detail = extra?.detail;
  }
}

/**
 * Runs sentence analysis in the browser (required for static `out/` export).
 * Uses built-in samples / Gemini (if a public or bundled key exists) / rule-based fallback.
 */
export async function requestAnalysis(
  sentence: string,
  signal?: AbortSignal,
  level: LearnerLevel = DEFAULT_LEVEL,
): Promise<AnalysisResult> {
  if (signal?.aborted) {
    const err = new Error("Aborted");
    err.name = "AbortError";
    throw err;
  }

  try {
    const result = await analyzeSentence(sentence, level);
    if (signal?.aborted) {
      const err = new Error("Aborted");
      err.name = "AbortError";
      throw err;
    }
    return result;
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") throw error;
    if (error instanceof AnalysisInputError) {
      throw new AnalysisRequestError(error.message, 400, {
        code: "input",
        hint: "입력한 문장이나 학습 모드 한도를 확인해 주세요.",
      });
    }
    const { status, payload } = toAnalyzeErrorPayload(error);
    console.error("[requestAnalysis] analyze failed", { level, sentenceLength: sentence.length, payload, error });
    throw new AnalysisRequestError(payload.error, status, {
      code: payload.code,
      hint: payload.hint,
      detail: payload.detail,
    });
  }
}
