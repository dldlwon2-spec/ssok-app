import { withLevelDefaults } from "@/lib/analysis/schema";
import { ANALYSIS_VERSION, type AnalysisResult } from "@/lib/analysis/types";
import type { LearnerLevel } from "@/lib/learning/levels";
import { createLocalStore } from "./local-store";

const MAX_ENTRIES = 40;

interface CacheMap {
  [key: string]: AnalysisResult;
}

function cacheKey(sentence: string, level: LearnerLevel): string {
  const normalized = sentence.replace(/\s+/g, " ").trim();
  return `${level}::${normalized}::v${ANALYSIS_VERSION}`;
}

export const analysisCacheStore = createLocalStore<CacheMap>("ssok:analysis-cache", {}, (raw) => {
  if (!raw || typeof raw !== "object") return {};
  const out: CacheMap = {};
  for (const [key, value] of Object.entries(raw as CacheMap)) {
    if (!key.includes(`::v${ANALYSIS_VERSION}`)) continue;
    try {
      out[key] = withLevelDefaults(value);
    } catch {
      /* skip corrupt entry */
    }
  }
  return out;
});

export function getCachedAnalysis(sentence: string, level: LearnerLevel): AnalysisResult | undefined {
  const hit = analysisCacheStore.get()[cacheKey(sentence, level)];
  if (!hit) return undefined;
  // Guard against corrupt/mismatched entries
  return hit.level === level && hit.version === ANALYSIS_VERSION ? hit : undefined;
}

export function setCachedAnalysis(result: AnalysisResult, level: LearnerLevel) {
  const mode = result.level || level;
  const key = cacheKey(result.sentence, mode);
  analysisCacheStore.set((map) => {
    const next: CacheMap = { [key]: { ...result, level: mode }, ...map };
    const keys = Object.keys(next);
    if (keys.length <= MAX_ENTRIES) return next;
    for (const k of keys.slice(MAX_ENTRIES)) delete next[k];
    return next;
  });
}
