"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AppShell, Card, Pill } from "@/components/Shell";
import { Icon } from "@/components/Icon";
import { exercises, planOptions, todayPlan } from "@/lib/mock";

export default function HomePage() {
  const [weight, setWeight] = useState(72.5);
  const [water, setWater] = useState(900);
  const [weightOpen, setWeightOpen] = useState(false);
  const [planOpen, setPlanOpen] = useState(false);
  const [draftWeight, setDraftWeight] = useState("72.5");
  const [planName, setPlanName] = useState(todayPlan.name);
  const dateText = useMemo(() => new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric", weekday: "long" }).format(new Date()), []);

  return (
    <AppShell>
      <header className="flex items-start justify-between">
        <div>
          <p className="text-white/55">早上好，Alex</p>
          <h1 className="mt-1 text-3xl font-black">{dateText}</h1>
        </div>
        <button className="grid h-12 w-12 place-items-center rounded-2xl bg-white/[.06] text-neon">
          <Icon name="bell" />
        </button>
      </header>

      <Card className="mt-6 overflow-hidden bg-[linear-gradient(145deg,rgba(184,255,44,.16),rgba(255,255,255,.04))]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <Pill>今日训练计划</Pill>
            <h2 className="mt-4 text-2xl font-black">{planName}</h2>
            <p className="mt-2 text-sm text-white/55">预计 {todayPlan.minutes} 分钟 · {todayPlan.exercises} 个动作 · 上次完成 {todayPlan.lastCompleted}</p>
          </div>
          <div className="ring-progress grid h-20 w-20 shrink-0 place-items-center rounded-full">
            <div className="grid h-14 w-14 place-items-center rounded-full bg-card text-sm font-black">72%</div>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2">
          {exercises.map((item) => (
            <div key={item.id} className="rounded-2xl bg-black/20 px-3 py-2 text-sm text-white/75">{item.name}</div>
          ))}
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <Link href="/workout" className="neon-button rounded-3xl px-4 py-3 text-center font-bold">开始训练</Link>
          <button onClick={() => setPlanOpen(true)} className="rounded-3xl border border-line bg-white/[.06] px-4 py-3 font-bold text-white">更换项目</button>
        </div>
      </Card>

      <Card className="mt-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">身体数据</h2>
          <button onClick={() => setWeightOpen(true)} className="text-sm font-bold text-neon">记录体重</button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[
            ["当前体重", `${weight.toFixed(1)}kg`],
            ["目标体重", "70kg"],
            ["BMI", "22.9"],
            ["体脂率", "15.2%"],
            ["本周训练", "3 次"],
            ["本周时长", "156 分钟"],
          ].map(([label, value]) => (
            <div key={label} className="rounded-3xl bg-white/[.05] p-4">
              <p className="text-xs text-white/45">{label}</p>
              <p className="mt-2 text-xl font-black">{value}</p>
            </div>
          ))}
        </div>
      </Card>

      <section className="mt-5 grid grid-cols-2 gap-3">
        <Quick href="/workout-summary" icon="clock" label="上次训练" value="胸背日 49分钟" />
        <button onClick={() => setWater((value) => value + 250)} className="glass rounded-4xl p-4 text-left">
          <Icon name="drop" className="h-6 w-6 text-neon" />
          <p className="mt-3 font-bold">补水提醒</p>
          <p className="mt-1 text-sm text-white/50">今日 {water}ml</p>
        </button>
        <Quick href="/plan" icon="calendar" label="计划日历" value="查看本周" />
        <button onClick={() => setWeightOpen(true)} className="glass rounded-4xl p-4 text-left">
          <Icon name="scale" className="h-6 w-6 text-neon" />
          <p className="mt-3 font-bold">体重记录</p>
          <p className="mt-1 text-sm text-white/50">更新身体数据</p>
        </button>
      </section>

      {weightOpen && (
        <Modal title="记录体重" onClose={() => setWeightOpen(false)}>
          <input value={draftWeight} onChange={(event) => setDraftWeight(event.target.value)} className="w-full rounded-3xl border border-line bg-white/[.06] px-5 py-4 outline-none focus:border-neon" type="number" step="0.1" />
          <button
            onClick={() => {
              setWeight(Number(draftWeight) || weight);
              setWeightOpen(false);
            }}
            className="neon-button mt-4 w-full rounded-3xl px-6 py-4 font-bold"
          >
            保存
          </button>
        </Modal>
      )}

      {planOpen && (
        <Modal title="选择训练计划" onClose={() => setPlanOpen(false)}>
          <div className="space-y-3">
            {planOptions.map((option) => (
              <button
                key={option}
                onClick={() => {
                  setPlanName(option);
                  setPlanOpen(false);
                }}
                className="w-full rounded-3xl bg-white/[.06] px-4 py-4 text-left font-bold"
              >
                {option}
              </button>
            ))}
          </div>
        </Modal>
      )}
    </AppShell>
  );
}

function Quick({ href, icon, label, value }: { href: string; icon: "clock" | "calendar"; label: string; value: string }) {
  return (
    <Link href={href} className="glass rounded-4xl p-4">
      <Icon name={icon} className="h-6 w-6 text-neon" />
      <p className="mt-3 font-bold">{label}</p>
      <p className="mt-1 text-sm text-white/50">{value}</p>
    </Link>
  );
}

function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="absolute inset-0 z-40 flex items-end bg-black/60 px-4 pb-4 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full rounded-[2rem] bg-[#12191c] p-5" onClick={(event) => event.stopPropagation()}>
        <div className="mx-auto mb-5 h-1.5 w-12 rounded-full bg-white/20" />
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">{title}</h2>
          <button onClick={onClose} className="text-white/45">关闭</button>
        </div>
        {children}
      </div>
    </div>
  );
}
