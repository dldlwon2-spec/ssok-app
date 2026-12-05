"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, Clock, GraduationCap, House } from "lucide-react";

const TABS = [
  { href: "/", label: "홈", Icon: House, match: (p: string) => p === "/" || p.startsWith("/analyze") },
  { href: "/learn", label: "수준별 학습", Icon: GraduationCap, match: (p: string) => p.startsWith("/learn") },
  { href: "/recent", label: "최근 분석", Icon: Clock, match: (p: string) => p.startsWith("/recent") },
  { href: "/notebook", label: "내 노트", Icon: Bookmark, match: (p: string) => p.startsWith("/notebook") },
];

/** Retro taskbar pinned to the app window frame. */
export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="하단 메뉴"
      className="fixed bottom-0 left-1/2 z-20 w-full max-w-md -translate-x-1/2 border-t-2 border-primary/50 bg-secondary pb-[env(safe-area-inset-bottom)] sm:border-x-2 sm:border-primary/40 md:max-w-lg"
    >
      <div className="check-pattern h-1.5 w-full opacity-90" aria-hidden />
      <div className="flex gap-1 p-1.5">
        {TABS.map(({ href, label, Icon, match }) => {
          const active = match(pathname);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-bold @sm:min-h-16 @sm:text-xs ${
                active
                  ? "win-btn-primary border-2 shadow-ink"
                  : "win-btn text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="size-5" strokeWidth={active ? 2.4 : 1.8} fill={active && href === "/" ? "currentColor" : "none"} />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
