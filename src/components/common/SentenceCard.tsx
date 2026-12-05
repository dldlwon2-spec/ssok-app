"use client";

import Link from "next/link";
import { useLocalStore } from "@/hooks/useLocalStore";
import { analyzeHref } from "@/lib/learning/levels";
import { levelStore } from "@/lib/storage/preferences";

interface SentenceCardProps {
  sentence: string;
  index?: number;
  caption?: string;
  meta?: string;
}

export function SentenceCard({ sentence, index, caption, meta }: SentenceCardProps) {
  const level = useLocalStore(levelStore);
  return (
    <Link
      href={analyzeHref(sentence, level)}
      className="win-btn flex w-full items-center gap-4 px-4 py-3.5 text-left transition hover:border-primary/60"
    >
      {index !== undefined && (
        <span className="check-pattern grid min-w-8 place-items-center border border-primary/30 px-1.5 py-1 text-xs font-bold text-primary">
          {String(index + 1).padStart(2, "0")}
        </span>
      )}
      <span className="flex-1 text-[15px] leading-snug">
        {sentence}
        {caption && <small className="mt-0.5 block text-sm text-muted-foreground">{caption}</small>}
        {meta && <small className="mt-1 block text-xs font-bold text-primary">{meta}</small>}
      </span>
    </Link>
  );
}
