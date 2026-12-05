"use client";

import Link from "next/link";
import { BookOpen, Gamepad2, GraduationCap, NotebookPen } from "lucide-react";
import { useLocalStore } from "@/hooks/useLocalStore";
import { needsReview, reviewStore } from "@/lib/storage/learn-quiz";

export type LearnTab = "sentences" | "games" | "quiz" | "review";

const TABS: { id: LearnTab; href: string; label: string; Icon: typeof BookOpen }[] = [
  { id: "sentences", href: "/learn", label: "문장 학습", Icon: BookOpen },
  { id: "games", href: "/learn/games", label: "게임", Icon: Gamepad2 },
  { id: "quiz", href: "/learn/quiz", label: "단계 퀴즈", Icon: GraduationCap },
  { id: "review", href: "/learn/review", label: "오답 노트", Icon: NotebookPen },
];

export function LearnTabs({ active }: { active: LearnTab }) {
  const pending = Object.values(useLocalStore(reviewStore)).filter(needsReview).length;

  return (
    <nav aria-label="수준별 학습 메뉴" className="ink-card mb-5 grid grid-cols-4 gap-1.5 p-2">
      {TABS.map(({ id, href, label, Icon }) => {
        const isActive = id === active;
        const isGame = id === "games";
        return (
          <Link
            key={id}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={`relative flex min-h-16 flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-bold @sm:text-xs ${
              isActive
                ? "win-btn-primary border-2"
                : isGame
                  ? "win-btn bg-accent/80 text-foreground"
                  : "win-btn text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon className="size-5" strokeWidth={isActive || isGame ? 2.3 : 1.8} />
            {label}
            {isGame && !isActive && (
              <span className="pixel-label absolute -top-1.5 right-0 check-pattern border border-primary px-1 py-px text-primary">
                GAME
              </span>
            )}
            {id === "review" && pending > 0 && (
              <span className="absolute -top-1.5 right-0 min-w-5 border-2 border-primary bg-destructive px-1 py-px text-center text-[10px] leading-4 text-white">
                {pending}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
