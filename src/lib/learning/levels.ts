export const LEARNER_LEVELS = ["beginner", "intermediate", "advanced"] as const;
export type LearnerLevel = (typeof LEARNER_LEVELS)[number];

export const DEFAULT_LEVEL: LearnerLevel = "beginner";

/** Max sentence length by learner mode — single source of truth for UI + API. */
export const LEVEL_MAX_SENTENCE_LENGTH: Record<LearnerLevel, number> = {
  beginner: 500,
  intermediate: 700,
  advanced: 1000,
};

export const ABSOLUTE_MAX_SENTENCE_LENGTH = Math.max(...Object.values(LEVEL_MAX_SENTENCE_LENGTH));

export function maxSentenceLengthFor(level: LearnerLevel = DEFAULT_LEVEL): number {
  return LEVEL_MAX_SENTENCE_LENGTH[level];
}

export const isLearnerLevel = (value: unknown): value is LearnerLevel =>
  LEARNER_LEVELS.includes(value as LearnerLevel);

/** Maps UI/API aliases (English ids or Korean labels) to canonical LearnerLevel. */
const LEVEL_ALIASES: Record<string, LearnerLevel> = {
  beginner: "beginner",
  intermediate: "intermediate",
  advanced: "advanced",
  입문: "beginner",
  입문자: "beginner",
  "입문자 모드": "beginner",
  중급: "intermediate",
  중급자: "intermediate",
  "중급자 모드": "intermediate",
  고급: "advanced",
  고급자: "advanced",
  "고급자 모드": "advanced",
};

/** Parse any mode string from UI/query/body; returns null if unknown (caller chooses default). */
export function parseLearnerLevel(value: unknown): LearnerLevel | null {
  if (typeof value !== "string") return null;
  const key = value.trim().toLowerCase();
  if (isLearnerLevel(key)) return key;
  const exact = LEVEL_ALIASES[value.trim()];
  if (exact) return exact;
  const lower = LEVEL_ALIASES[key];
  return lower ?? null;
}

export function resolveLearnerLevel(value: unknown, fallback: LearnerLevel = DEFAULT_LEVEL): LearnerLevel {
  return parseLearnerLevel(value) ?? fallback;
}

/** Build /analyze URL with sentence + mode so navigation always carries the chosen level. */
export function analyzeHref(sentence: string, level: LearnerLevel): string {
  const q = encodeURIComponent(sentence.replace(/\s+/g, " ").trim());
  return `/analyze?q=${q}&level=${level}`;
}

export const LEVEL_INFO: Record<LearnerLevel, { name: string; short: string; description: string; focus: string[] }> = {
  beginner: {
    name: "입문자 모드",
    short: "입문",
    description: "품사와 문장 성분을 색으로 쉽게 구분하고, 해석과 자세한 문법 설명을 함께 봐요.",
    focus: ["품사 색상 표시", "문장 성분", "상세 문법 설명"],
  },
  intermediate: {
    name: "중급자 모드",
    short: "중급",
    description: "의미 단위로 끊어 읽으며 직독직해하고, 관계대명사·분사구문 같은 주요 구문을 태그로 정리해요.",
    focus: ["직독직해 끊어읽기", "구문 패턴 태그"],
  },
  advanced: {
    name: "고급자 모드",
    short: "고급",
    description: "미묘한 뉘앙스와 도치·생략 구문, 비즈니스·학술 어휘 수준, 고급 영작 팁까지 살펴봐요.",
    focus: ["뉘앙스", "도치·생략 구문", "어휘 수준", "영작 팁"],
  },
};

/** Badge copy on analysis results — “입문자 모드 해설” etc. */
export const ANALYSIS_MODE_LABEL: Record<LearnerLevel, string> = {
  beginner: "입문자 모드 해설",
  intermediate: "중급자 모드 해설",
  advanced: "고급자 모드 해설",
};
