import {
  ABSOLUTE_MAX_SENTENCE_LENGTH,
  DEFAULT_LEVEL,
  maxSentenceLengthFor,
  resolveLearnerLevel as resolveLevel,
  type LearnerLevel,
} from "@/lib/learning/levels";

/** Absolute ceiling (고급 모드). Prefer `maxSentenceLengthFor(level)` for mode-aware checks. */
export const MAX_SENTENCE_LENGTH = ABSOLUTE_MAX_SENTENCE_LENGTH;

export class AnalysisInputError extends Error {}

export function resolveLearnerLevel(value: unknown): LearnerLevel {
  return resolveLevel(value, DEFAULT_LEVEL);
}

export function normalizeSentence(input: string, level: LearnerLevel = DEFAULT_LEVEL): string {
  const sentence = input.replace(/\s+/g, " ").trim();
  const max = maxSentenceLengthFor(level);

  if (!sentence) throw new AnalysisInputError("문장을 입력해 주세요.");
  if (sentence.length > max) {
    throw new AnalysisInputError(
      `현재 ${level === "beginner" ? "입문자" : level === "intermediate" ? "중급자" : "고급자"} 모드는 ${max}자까지 입력할 수 있어요.`,
    );
  }

  const letters = sentence.replace(/[\s\d\p{P}\p{S}]/gu, "");
  const latin = letters.match(/[A-Za-z]/g)?.length ?? 0;
  if (latin === 0 || latin / letters.length < 0.8) {
    throw new AnalysisInputError("영어 문장을 입력해 주세요.");
  }

  return sentence;
}
