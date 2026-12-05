import { NextResponse } from "next/server";
import { analyzeSentence } from "@/lib/analysis/analyzer";
import { toAnalyzeErrorPayload } from "@/lib/analysis/analyze-errors";
import { resolveLearnerLevel } from "@/lib/analysis/preprocess";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const sentence = typeof body?.sentence === "string" ? body.sentence : "";
  const level = resolveLearnerLevel(body?.level);

  if (process.env.NODE_ENV === "development") {
    console.info("[analyze] request", {
      sentenceLength: sentence.length,
      level,
      hasKey: Boolean(process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY),
      model: process.env.GEMINI_MODEL || process.env.NEXT_PUBLIC_GEMINI_MODEL || "(default)",
      preview: sentence.slice(0, 80),
    });
  }

  try {
    const result = await analyzeSentence(sentence, level);
    if (process.env.NODE_ENV === "development") {
      console.info("[analyze] ok", { source: result.source, id: result.id, level: result.level });
    }
    return NextResponse.json(result);
  } catch (error) {
    const { status, payload } = toAnalyzeErrorPayload(error);
    console.error("[analyze] failed", {
      status,
      code: payload.code,
      level,
      sentenceLength: sentence.length,
      detail: payload.detail ?? payload.error,
      error,
    });
    return NextResponse.json(payload, { status });
  }
}
