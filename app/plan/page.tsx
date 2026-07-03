"use client";

import Link from "next/link";
import { useState } from "react";
import { AppShell, Card, Pill } from "@/components/Shell";
import { planOptions, weekPlans } from "@/lib/mock";

export default function PlanPage() {
  const [active, setActive] = useState("胸背日");

  return (
    <AppShell>
      <header>
        <p className="text-white/55">周训练计划</p>
        <h1 className="mt-1 text-3xl font-black">本周安排</h1>
      </header>

      <div className="mt-6 flex gap-2 overflow-x-auto pb-1">
        {planOptions.map((item) => (
          <button
            key={item}
            onClick={() => setActive(item.includes("腿") ? "腿部日" : item.includes("肩") ? "肩臂日" : "胸背日")}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${item.includes(active.replace("日", "")) ? "bg-neon text-black" : "bg-white/[.06] text-white/65"}`}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-3">
        {weekPlans.map((plan) => {
          const rest = plan.name === "休息日";
          return (
            <Link key={plan.day} href={rest ? "/plan" : "/workout"} className="glass block rounded-4xl p-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className={`grid h-14 w-14 place-items-center rounded-3xl font-black ${plan.status === "今日" ? "bg-neon text-black" : "bg-white/[.06] text-white"}`}>
                    {plan.day.slice(1)}
                  </div>
                  <div>
                    <h2 className="text-lg font-black">{plan.name}</h2>
                    <p className="mt-1 text-sm text-white/50">{rest ? "拉伸、睡眠、低强度步行" : `${plan.exercises} 个动作 · 预计 ${plan.minutes} 分钟`}</p>
                  </div>
                </div>
                <Pill className={plan.status === "已完成" ? "bg-neon/15 text-neon" : ""}>{plan.status}</Pill>
              </div>
            </Link>
          );
        })}
      </div>

      <Card className="mt-5">
        <h2 className="text-xl font-bold">当前项目</h2>
        <p className="mt-2 text-white/55">已切换到：{active}</p>
        <Link href="/workout" className="neon-button mt-5 block rounded-3xl px-5 py-4 text-center font-bold">进入训练详情</Link>
      </Card>
    </AppShell>
  );
}
