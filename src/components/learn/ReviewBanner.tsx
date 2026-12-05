"use client";

import { QuizLauncher } from "@/components/quiz/QuizLauncher";
import { PixelHourglass, PixelStar } from "@/components/common/RetroDecor";
import { useLocalStore } from "@/hooks/useLocalStore";
import { sentenceBook, wordBook } from "@/lib/storage/notebook";

/** Quick entry to notebook review quiz — lives on the learn hub. */
export function ReviewBanner() {
  const sentences = useLocalStore(sentenceBook).length;
  const words = useLocalStore(wordBook).length;
  if (sentences === 0 && words === 0) return null;

  return (
    <QuizLauncher className="ink-card mb-5 w-full p-2 text-left transition hover:shadow-card">
      <span className="win-titlebar mb-0">
        <PixelHourglass className="size-3.5 text-accent" />
        <span className="flex-1 text-sm">오늘의 복습 퀴즈</span>
        <PixelStar className="size-3 text-accent" />
      </span>
      <span className="flex items-center gap-3 px-2 py-3">
        <span className="check-pattern size-10 shrink-0 border border-primary/40" aria-hidden />
        <span className="text-sm text-muted-foreground">
          문장장 {sentences}개 · 단어장 {words}개로 가볍게 구조를 복습해요.
        </span>
      </span>
    </QuizLauncher>
  );
}
