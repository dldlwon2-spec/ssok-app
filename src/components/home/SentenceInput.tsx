"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { PixelCursor, PixelStar } from "@/components/common/RetroDecor";
import { useLocalStore } from "@/hooks/useLocalStore";
import { analyzeHref, LEVEL_INFO, maxSentenceLengthFor } from "@/lib/learning/levels";
import { levelStore } from "@/lib/storage/preferences";

export function SentenceInput() {
  const router = useRouter();
  const level = useLocalStore(levelStore);
  const maxLength = maxSentenceLengthFor(level);
  const [value, setValue] = useState("");

  const overLimit = value.length > maxLength;
  const canSubmit = value.trim().length > 0 && !overLimit;
  // When switching to a stricter mode, keep existing text (no silent trim).
  // Cap new typing at the mode limit once the text is within range again.
  const inputMaxLength = overLimit ? value.length : maxLength;

  const submit = () => {
    if (!canSubmit) return;
    router.push(analyzeHref(value.trim(), level));
  };

  return (
    <section className="ink-card p-3 @sm:p-4 @md:p-5">
      <div className="win-titlebar">
        <PixelStar className="size-3.5 text-accent" />
        <span className="flex-1 text-sm @sm:text-base">문장을 입력하세요</span>
        <PixelCursor className="size-3.5 opacity-90" />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className={`win-inset relative transition focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 ${
          overLimit ? "focus-within:outline-destructive" : "focus-within:outline-primary"
        }`}
      >
        <textarea
          aria-label="분석할 영어 문장"
          value={value}
          maxLength={inputMaxLength}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submit();
            }
          }}
          placeholder="예) She studies English every morning."
          className="block min-h-40 w-full resize-none bg-white px-4 pt-4 pb-16 text-base leading-relaxed text-foreground outline-none placeholder:text-muted-foreground/70 @sm:min-h-48 @sm:text-lg"
        />
        <span
          className={`absolute bottom-4 left-4 text-xs font-medium @sm:text-sm ${
            overLimit ? "font-bold text-destructive" : "text-muted-foreground"
          }`}
        >
          {value.length}/{maxLength}
        </span>
        <button
          type="submit"
          aria-label="문장 분석하기"
          disabled={!canSubmit}
          className="win-btn-primary absolute right-3 bottom-3 grid size-12 place-items-center border-2 disabled:cursor-not-allowed disabled:opacity-40 @sm:size-14"
        >
          <ArrowRight className="size-5" strokeWidth={2.4} />
        </button>
      </form>

      {overLimit && (
        <p role="alert" className="mt-3 border-2 border-destructive/40 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          {LEVEL_INFO[level].name}는 최대 {maxLength}자까지예요. 문장을 줄이거나 더 높은 모드로 바꾼 뒤 분석해 주세요.
          입력한 내용은 그대로 유지됩니다.
        </p>
      )}
    </section>
  );
}
