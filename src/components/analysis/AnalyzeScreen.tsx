"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnalysisRequestError, requestAnalysis } from "@/lib/api";
import type { AnalysisResult } from "@/lib/analysis/types";
import { LEVEL_INFO, maxSentenceLengthFor, resolveLearnerLevel } from "@/lib/learning/levels";
import { useLocalStore } from "@/hooks/useLocalStore";
import { setCachedAnalysis } from "@/lib/storage/analysis-cache";
import { addRecent, findStored } from "@/lib/storage/history";
import { refreshSentence } from "@/lib/storage/notebook";
import { levelStore, setLevel } from "@/lib/storage/preferences";
import { AnalysisSkeleton } from "./AnalysisSkeleton";
import { AnalysisView } from "./AnalysisView";

type State =
  | { status: "loading" }
  | { status: "done"; result: AnalysisResult }
  | {
      status: "error";
      message: string;
      hint?: string;
      code?: string;
      httpStatus?: number;
      detail?: unknown;
    };

const CODE_LABEL: Record<string, string> = {
  input: "입력/한도",
  network: "네트워크",
  api: "AI API",
  schema: "응답 형식",
  config: "환경 설정",
  unknown: "알 수 없음",
};

export function AnalyzeScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const levelFromUrl = searchParams.get("level");
  const storedLevel = useLocalStore(levelStore);
  const level = resolveLearnerLevel(levelFromUrl, storedLevel);

  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const isDev = process.env.NODE_ENV === "development";

  useEffect(() => {
    if (levelFromUrl && level !== storedLevel) {
      setLevel(level);
    }
  }, [levelFromUrl, level, storedLevel]);

  useEffect(() => {
    if (!query.trim()) {
      router.replace("/");
      return;
    }

    const max = maxSentenceLengthFor(level);

    if (isDev) {
      console.info("[AnalyzeScreen] start", {
        queryLength: query.length,
        level,
        levelFromUrl,
        maxLength: max,
        modeName: LEVEL_INFO[level].name,
        overLimit: query.length > max,
        preview: query.slice(0, 80),
      });
    }

    const stored = findStored(query, level);
    if (stored) {
      if (isDev) console.info("[AnalyzeScreen] cache hit", { level, resultLevel: stored.level, id: stored.id });
      setState({ status: "done", result: stored });
      return;
    }

    const controller = new AbortController();
    setState({ status: "loading" });
    requestAnalysis(query, controller.signal, level)
      .then((result) => {
        const analyzedLevel = result.level ?? level;
        if (isDev) {
          console.info("[AnalyzeScreen] ok", {
            source: result.source,
            id: result.id,
            requestedLevel: level,
            resultLevel: analyzedLevel,
          });
        }
        setCachedAnalysis(result, analyzedLevel);
        addRecent(result);
        refreshSentence(result);
        setState({ status: "done", result });
      })
      .catch((error: Error) => {
        if (error.name === "AbortError") return;
        const payload =
          error instanceof AnalysisRequestError
            ? {
                message: error.message,
                hint: error.hint,
                code: error.code,
                httpStatus: error.status,
                detail: error.detail,
              }
            : { message: error.message };

        console.error("[AnalyzeScreen] failed", payload, error);
        setState({ status: "error", ...payload });
      });
    return () => controller.abort();
  }, [query, level, attempt, router, isDev, levelFromUrl]);

  if (state.status === "loading") return <AnalysisSkeleton />;
  if (state.status === "done") return <AnalysisView result={state.result} />;

  return (
    <section className="ink-card mt-10 border-destructive/40 p-4 @sm:p-6">
      <h2 className="mb-2 text-xl font-bold">분석하지 못했어요</h2>
      <p className="mb-3 text-muted-foreground">{state.message}</p>
      {state.hint && (
        <p className="mb-3 border-2 border-primary/30 bg-secondary px-3 py-2 text-sm">
          <span className="font-bold text-primary">힌트 · </span>
          {state.hint}
        </p>
      )}
      {isDev && (
        <div className="mb-5 space-y-1 border-2 border-dashed border-border bg-muted/60 px-3 py-2 font-mono text-xs text-muted-foreground">
          <p>
            [dev] 유형: {CODE_LABEL[state.code ?? "unknown"] ?? state.code ?? "unknown"}
            {state.httpStatus !== undefined ? ` · HTTP ${state.httpStatus || "(network)"}` : ""}
            {` · mode ${level}`}
          </p>
          {state.detail !== undefined && (
            <pre className="max-h-40 overflow-auto whitespace-pre-wrap break-all">
              {typeof state.detail === "string" ? state.detail : JSON.stringify(state.detail, null, 2)}
            </pre>
          )}
        </div>
      )}
      <div className="flex flex-wrap gap-2.5">
        <button
          onClick={() => setAttempt((n) => n + 1)}
          className="win-btn-primary border-2 px-5 py-3 font-bold"
        >
          다시 시도
        </button>
        <Link href="/" className="win-btn border-2 px-5 py-3 font-bold">
          다른 문장 입력
        </Link>
      </div>
    </section>
  );
}
