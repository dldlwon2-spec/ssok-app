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

async function analyzeOnClient(
  sentence: string,
  signal: AbortSignal | undefined,
  level: LearnerLevel,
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
    throw new AnalysisRequestError(payload.error, status, {
      code: payload.code,
      hint: payload.hint,
      detail: payload.detail,
    });
  }
}

/**
 * Prefer Netlify/Vercel `/api/analyze` so `GEMINI_API_KEY` stays server-side.
 * Falls back to in-browser analysis only if the API is unavailable (e.g. static `out/` host).
 */
export async function requestAnalysis(
  sentence: string,
  signal?: AbortSignal,
  level: LearnerLevel = DEFAULT_LEVEL,
): Promise<AnalysisResult> {
  try {
    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sentence, level }),
      signal,
    });

    // Static hosts often return 404 HTML for missing API routes — fall back to client analyze.
    const contentType = res.headers.get("content-type") ?? "";
    if (res.status === 404 || !contentType.includes("application/json")) {
      console.warn("[requestAnalysis] API unavailable — using client analysis", { status: res.status });
      return analyzeOnClient(sentence, signal, level);
    }

    const data = await res.json().catch(() => null);
    if (!res.ok) {
      throw new AnalysisRequestError(data?.error ?? "분석에 실패했어요.", res.status, {
        code: data?.code,
        hint: data?.hint,
        detail: data?.detail,
      });
    }
    return data as AnalysisResult;
  } catch (error) {
    if (error instanceof AnalysisRequestError) throw error;
    if (error instanceof Error && error.name === "AbortError") throw error;

    // Network / static hosting: try client-side path (rule/sample, or NEXT_PUBLIC key if set).
    console.warn("[requestAnalysis] fetch failed — using client analysis", error);
    return analyzeOnClient(sentence, signal, level);
  }
}
