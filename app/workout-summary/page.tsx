"use client";

import { useRouter } from "next/navigation";
import { AppShell, Card } from "@/components/Shell";

export default function WorkoutSummaryPage() {
  const router = useRouter();

  return (
    <AppShell>
      <header className="text-center">
        <div className="mx-auto grid h-24 w-24 place-items-center rounded-[2rem] bg-neon text-4xl font-black text-black shadow-glow">✓</div>
        <h1 className="mt-5 text-3xl font-black">训练完成</h1>
        <p className="mt-2 text-white/55">这次胸背日表现很稳。</p>
      </header>

      <Card className="mt-8">
        <div className="grid grid-cols-2 gap-3">
          <Metric label="本次训练时长" value="52 分钟" />
          <Metric label="完成动作数" value="6 个" />
          <Metric label="总训练容量" value="18.6k kg" />
          <Metric label="消耗热量" value="386 kcal" />
        </div>
      </Card>

      <Card className="mt-5">
        <h2 className="text-xl font-bold">与上次训练对比</h2>
        <div className="mt-5 space-y-4">
          <Bar label="训练容量" value="+8%" width="78%" />
          <Bar label="完成速度" value="+5%" width="64%" />
          <Bar label="动作完整度" value="+12%" width="86%" />
        </div>
      </Card>

      <Card className="mt-5 bg-neon/[.08]">
        <p className="text-sm leading-6 text-neon">AI 训练评价：今天的推拉节奏很好，卧推重量保持稳定，背部动作容量有提升。建议晚间补充蛋白质并保证睡眠。</p>
      </Card>

      <button onClick={() => router.push("/")} className="neon-button mt-6 w-full rounded-3xl px-6 py-4 font-bold">完成</button>
    </AppShell>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="rounded-3xl bg-white/[.05] p-4"><p className="text-xs text-white/45">{label}</p><p className="mt-2 text-xl font-black">{value}</p></div>;
}

function Bar({ label, value, width }: { label: string; value: string; width: string }) {
  return (
    <div>
      <div className="mb-2 flex justify-between text-sm"><span className="text-white/60">{label}</span><strong className="text-neon">{value}</strong></div>
      <div className="h-3 rounded-full bg-white/[.06]"><div className="h-full rounded-full bg-neon" style={{ width }} /></div>
    </div>
  );
}
