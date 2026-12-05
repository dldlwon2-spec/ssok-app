import { withLevelDefaults } from "@/lib/analysis/schema";
import { ANALYSIS_VERSION, type AnalysisResult } from "@/lib/analysis/types";
import type { LearnerLevel } from "@/lib/learning/levels";
import { getCachedAnalysis } from "./analysis-cache";
import { createLocalStore } from "./local-store";
import { sentenceBook } from "./notebook";

const MAX_RECENT = 40;
const EMPTY: AnalysisResult[] = [];

export const recentStore = createLocalStore<AnalysisResult[]>("ssok:recent", EMPTY, (raw) =>
  Array.isArray(raw) ? raw.map(withLevelDefaults) : EMPTY,
);

export function addRecent(result: AnalysisResult) {
  // Keep one entry per sentence+mode so switching modes does not clobber other analyses.
  recentStore.set((list) =>
    [
      result,
      ...list.filter((r) => !(r.sentence === result.sentence && r.level === result.level)),
    ].slice(0, MAX_RECENT),
  );
}

export function removeRecent(id: string) {
  recentStore.set((list) => list.filter((r) => r.id !== id));
}

export function clearRecent() {
  recentStore.set(() => []);
}

/**
 * Only reuse a stored analysis when sentence AND mode match.
 * (Previously fell back to any same-sentence recent entry — that forced beginner results onto advanced.)
 */
export function findStored(sentence: string, level: LearnerLevel): AnalysisResult | undefined {
  const target = sentence.replace(/\s+/g, " ").trim();

  const cached = getCachedAnalysis(target, level);
  if (cached && cached.level === level && cached.version === ANALYSIS_VERSION) return cached;

  return [...sentenceBook.get(), ...recentStore.get()].find(
    (r) =>
      r.sentence === target &&
      r.version === ANALYSIS_VERSION &&
      r.level === level,
  );
}
