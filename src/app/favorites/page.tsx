"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Replaces next.config redirects (unsupported with `output: "export"`). */
export default function FavoritesRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/notebook/");
  }, [router]);
  return <p className="mt-10 text-center text-muted-foreground">내 노트로 이동 중…</p>;
}
