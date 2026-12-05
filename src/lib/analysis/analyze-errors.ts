import { ZodError } from "zod";
import { AnalysisInputError } from "./preprocess";
import { LlmRequestError } from "./llm";

export type AnalyzeErrorCode =
  | "input"
  | "network"
  | "api"
  | "schema"
  | "config"
  | "unknown";

export interface AnalyzeErrorPayload {
  error: string;
  code: AnalyzeErrorCode;
  hint: string;
  /** Present only in development — never include secrets. */
  detail?: {
    status?: number;
    message?: string;
    name?: string;
    bodySnippet?: string;
  };
}

const isDev = process.env.NODE_ENV === "development";

export function toAnalyzeErrorPayload(error: unknown): { status: number; payload: AnalyzeErrorPayload } {
  if (error instanceof AnalysisInputError) {
    return {
      status: 400,
      payload: {
        error: error.message,
        code: "input",
        hint: "입력한 문장이나 학습 모드 한도를 확인해 주세요.",
        ...(isDev ? { detail: { name: error.name, message: error.message } } : {}),
      },
    };
  }

  if (error instanceof LlmRequestError) {
    return {
      status: 502,
      payload: {
        error: "AI 분석 요청에 실패했어요.",
        code: "api",
        hint:
          error.status === 404
            ? "Gemini 모델 이름을 확인해 주세요. (.env의 GEMINI_MODEL)"
            : error.status === 401 || error.status === 403
              ? "Gemini API 키 권한을 확인해 주세요."
              : "Gemini API 응답을 확인해 주세요.",
        ...(isDev
          ? {
              detail: {
                status: error.status,
                name: error.name,
                message: error.message,
                bodySnippet: error.body.slice(0, 400),
              },
            }
          : {}),
      },
    };
  }

  if (error instanceof ZodError) {
    return {
      status: 502,
      payload: {
        error: "AI 응답 형식을 해석하지 못했어요.",
        code: "schema",
        hint: "모델 응답이 예상 스키마와 달라요. 규칙 기반 폴백이 동작하는지 확인해 주세요.",
        ...(isDev
          ? { detail: { name: "ZodError", message: error.issues.map((i) => i.message).join("; ") } }
          : {}),
      },
    };
  }

  if (error instanceof Error) {
    const looksConfig = /GEMINI|API_KEY|api key/i.test(error.message);
    return {
      status: 502,
      payload: {
        error: "분석 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요.",
        code: looksConfig ? "config" : "unknown",
        hint: looksConfig
          ? "환경 변수(GEMINI_API_KEY / GEMINI_MODEL) 설정을 확인해 주세요."
          : "서버 로그의 [analyze] 항목을 확인해 주세요.",
        ...(isDev ? { detail: { name: error.name, message: error.message } } : {}),
      },
    };
  }

  return {
    status: 502,
    payload: {
      error: "분석 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요.",
      code: "unknown",
      hint: "알 수 없는 오류예요. 서버 로그를 확인해 주세요.",
      ...(isDev ? { detail: { message: String(error) } } : {}),
    },
  };
}
