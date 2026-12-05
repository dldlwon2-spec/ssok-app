"use client";

import { useEffect, useState } from "react";
import { PixelHourglass } from "@/components/common/RetroDecor";

const STEPS = [
  "문장 구조 파악 중...",
  "성분과 품사 정리 중...",
  "해석 정리 중...",
  "쏙 포인트 작성 중...",
] as const;

export function AnalysisSkeleton() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setStep((n) => (n + 1) % STEPS.length);
    }, 1400);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="ink-card mt-10 px-5 py-14 text-center" role="status" aria-live="polite">
      <div className="win-titlebar mb-8 justify-center">
        <span className="pixel-label text-accent">WAIT</span>
        <span className="text-sm">문장 분석</span>
      </div>

      <div className="relative mx-auto mb-6 grid size-20 place-items-center">
        <span className="check-pattern absolute inset-0 border-2 border-primary/40 opacity-80" aria-hidden />
        <PixelHourglass className="relative size-10 animate-[shake_1.2s_ease-in-out_infinite] text-primary" />
      </div>

      <p className="font-pen text-3xl text-primary">분석하는 중</p>
      <p key={STEPS[step]} className="mt-3 animate-fade-up text-base font-semibold text-foreground">
        {STEPS[step]}
      </p>

      <div className="mx-auto mt-6 flex max-w-xs justify-center gap-1.5" aria-hidden>
        {STEPS.map((_, i) => (
          <span
            key={STEPS[i]}
            className={`h-2 flex-1 border border-primary/30 ${i <= step ? "check-pattern" : "bg-muted"}`}
          />
        ))}
      </div>
    </div>
  );
}
