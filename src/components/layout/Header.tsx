import Link from "next/link";
import { LevelSwitcher } from "@/components/learning/LevelSwitcher";
import { PixelHeart } from "@/components/common/RetroDecor";

export function Header() {
  return (
    <header className="flex items-start justify-between gap-3">
      <Link href="/" aria-label="문장쏙 홈" className="group relative min-h-11 pt-1">
        <span className="ink-card inline-flex items-center gap-2 px-3 py-2">
          <span className="text-2xl font-bold tracking-tight text-primary @md:text-3xl">쏙</span>
          <PixelHeart className="size-3.5 text-destructive opacity-80 transition group-hover:animate-blink" />
        </span>
      </Link>
      <LevelSwitcher />
    </header>
  );
}
