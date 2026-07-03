"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/Icon";

const tabs = [
  { href: "/", label: "今日", icon: "home" as const },
  { href: "/plan", label: "计划", icon: "plan" as const },
  { href: "/progress", label: "进度", icon: "progress" as const },
  { href: "/profile", label: "我的", icon: "profile" as const },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <main className="app-scroll relative bg-[radial-gradient(circle_at_50%_-5%,rgba(184,255,44,.16),transparent_22rem),#070a0c]">
      <div className="min-h-full px-5 pb-28 pt-12">{children}</div>
      <nav className="safe-bottom absolute inset-x-0 bottom-0 border-t border-line bg-ink/92 px-4 pt-3 backdrop-blur-xl">
        <div className="grid grid-cols-4 rounded-[1.7rem] bg-white/[.04] p-1">
          {tabs.map((tab) => {
            const active = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex flex-col items-center gap-1 rounded-3xl px-2 py-2 text-[11px] transition ${
                  active ? "bg-neon text-black" : "text-white/55"
                }`}
              >
                <Icon name={tab.icon} className="h-5 w-5" />
                {tab.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </main>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`glass rounded-4xl p-5 ${className}`}>{children}</section>;
}

export function Pill({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <span className={`rounded-full bg-white/[.07] px-3 py-1 text-xs text-white/70 ${className}`}>{children}</span>;
}
