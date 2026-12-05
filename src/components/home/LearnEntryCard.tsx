import Link from "next/link";
import { ArrowRight, Layers } from "lucide-react";

export function LearnEntryCard() {
  return (
    <Link
      href="/learn"
      className="ink-card mt-5 flex items-center gap-4 px-5 py-4 transition hover:-translate-y-px"
    >
      <Layers className="size-7 flex-none" strokeWidth={1.6} />
      <span className="flex-1">
        <span className="block font-bold tracking-wide">수준별 학습 시스템</span>
        <span className="block text-sm text-muted-foreground">
          기초 · 중급 · 고급 커리큘럼 문장으로 구조 분석과 해석을 연습해요.
        </span>
      </span>
      <ArrowRight className="size-5 flex-none" strokeWidth={1.7} />
    </Link>
  );
}
