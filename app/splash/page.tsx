"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Icon } from "@/components/Icon";

export default function SplashPage() {
  const router = useRouter();

  useEffect(() => {
    const timer = window.setTimeout(() => router.push("/login"), 2000);
    return () => window.clearTimeout(timer);
  }, [router]);

  return (
    <main className="app-scroll relative grid min-h-full place-items-center overflow-hidden bg-ink px-8 text-center">
      <div className="absolute -right-20 top-10 h-64 w-64 rounded-full bg-neon/20 blur-3xl" />
      <div className="absolute -left-24 bottom-16 h-72 w-72 rounded-full bg-mint/10 blur-3xl" />
      <div className="relative w-full">
        <div className="mx-auto mb-9 grid h-28 w-28 place-items-center rounded-[2.2rem] bg-neon text-black shadow-glow">
          <Icon name="bolt" className="h-14 w-14" />
        </div>
        <h1 className="text-5xl font-black tracking-tight">FitFlow</h1>
        <p className="mt-4 text-lg text-white/70">你的专属健身管家</p>
        <div className="mx-auto mt-12 h-2 w-44 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-2/3 animate-pulse rounded-full bg-neon" />
        </div>
        <Link href="/login" className="neon-button mt-12 inline-flex w-full items-center justify-center rounded-3xl px-6 py-4 text-base font-bold">
          立即体验
        </Link>
      </div>
    </main>
  );
}
