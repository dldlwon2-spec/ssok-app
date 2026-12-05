"use client";

import { useRef } from "react";
import { Check, ChevronDown, X } from "lucide-react";
import { PixelFolder, PixelStar } from "@/components/common/RetroDecor";
import { useLocalStore } from "@/hooks/useLocalStore";
import { LEARNER_LEVELS, LEVEL_INFO } from "@/lib/learning/levels";
import { levelStore, setLevel } from "@/lib/storage/preferences";

export function LevelSwitcher() {
  const level = useLocalStore(levelStore);
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        onClick={() => dialogRef.current?.showModal()}
        aria-haspopup="dialog"
        className="win-btn mt-1.5 inline-flex min-h-11 items-center gap-2 px-3 text-sm font-semibold text-foreground @md:mt-3"
      >
        <PixelFolder className="size-3.5 text-primary" />
        {LEVEL_INFO[level].name}
        <ChevronDown className="size-4" strokeWidth={2} />
      </button>

      <dialog
        ref={dialogRef}
        onClick={(e) => e.target === dialogRef.current && dialogRef.current?.close()}
        className="ink-card m-auto w-[min(440px,calc(100%-24px))] p-3 text-foreground backdrop:bg-primary/25"
      >
        <div className="win-titlebar mb-3">
          <PixelStar className="size-3.5 text-accent" />
          <h2 className="flex-1 text-sm font-bold">학습 수준 선택</h2>
          <button onClick={() => dialogRef.current?.close()} aria-label="닫기" className="win-btn grid size-7 place-items-center">
            <X className="size-3.5" />
          </button>
        </div>
        <p className="mb-4 px-1 text-sm text-muted-foreground">수준에 맞춰 분석 화면과 복습 퀴즈가 달라져요. 언제든 바꿀 수 있어요.</p>

        <ul className="grid gap-2" role="radiogroup" aria-label="학습 수준">
          {LEARNER_LEVELS.map((id) => {
            const info = LEVEL_INFO[id];
            const active = id === level;
            return (
              <li key={id}>
                <button
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    setLevel(id);
                    dialogRef.current?.close();
                  }}
                  className={`flex w-full items-start gap-3 border-2 p-3 text-left transition ${
                    active ? "border-primary bg-secondary shadow-soft" : "border-border bg-card hover:border-primary/50"
                  }`}
                >
                  <span className="flex-1">
                    <span className="block font-bold">{info.name}</span>
                    <span className="mt-0.5 block text-sm text-muted-foreground">{info.description}</span>
                    <span className="mt-2 flex flex-wrap gap-1.5">
                      {info.focus.map((f) => (
                        <span key={f} className="ink-chip px-2 py-0.5 text-xs">
                          {f}
                        </span>
                      ))}
                    </span>
                  </span>
                  {active && <Check className="mt-0.5 size-5 text-primary" strokeWidth={2.4} />}
                </button>
              </li>
            );
          })}
        </ul>
      </dialog>
    </>
  );
}
