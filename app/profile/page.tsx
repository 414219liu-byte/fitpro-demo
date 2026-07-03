"use client";

import { useRouter } from "next/navigation";
import { AppShell, Card } from "@/components/Shell";
import { Icon } from "@/components/Icon";

export default function ProfilePage() {
  const router = useRouter();

  return (
    <AppShell>
      <header className="flex items-center gap-4">
        <div className="grid h-20 w-20 place-items-center rounded-[1.8rem] bg-gradient-to-br from-neon to-mint text-3xl font-black text-black">A</div>
        <div>
          <h1 className="text-3xl font-black">Alex</h1>
          <p className="mt-1 text-white/55">当前目标：减脂到 70kg</p>
        </div>
      </header>

      <Card className="mt-6">
        <h2 className="text-xl font-bold">身体数据记录</h2>
        <div className="mt-4 grid grid-cols-3 gap-3 text-center">
          <Data label="体重" value="72.5kg" />
          <Data label="体脂" value="15.2%" />
          <Data label="BMI" value="22.9" />
        </div>
      </Card>

      <div className="mt-5 space-y-3">
        <Row icon="plan" title="我的训练计划" desc="推拉分化 · 每周 5 练" />
        <Row icon="bell" title="通知设置" desc="训练提醒、补水提醒已开启" />
        <Row icon="scale" title="单位设置" desc="公制 · kg / cm" />
        <Row icon="bolt" title="关于产品" desc="FitFlow 高保真演示版" />
      </div>

      <button onClick={() => router.push("/login")} className="mt-6 w-full rounded-3xl border border-red-400/30 bg-red-500/10 px-6 py-4 font-bold text-red-200">退出登录</button>
    </AppShell>
  );
}

function Data({ label, value }: { label: string; value: string }) {
  return <div className="rounded-3xl bg-white/[.05] p-3"><p className="text-xs text-white/45">{label}</p><p className="mt-1 font-black">{value}</p></div>;
}

function Row({ icon, title, desc }: { icon: "plan" | "bell" | "scale" | "bolt"; title: string; desc: string }) {
  return (
    <button className="glass flex w-full items-center gap-4 rounded-4xl p-4 text-left">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-neon/12 text-neon"><Icon name={icon} /></span>
      <span className="flex-1">
        <strong className="block">{title}</strong>
        <span className="mt-1 block text-sm text-white/45">{desc}</span>
      </span>
      <span className="text-white/30">›</span>
    </button>
  );
}
