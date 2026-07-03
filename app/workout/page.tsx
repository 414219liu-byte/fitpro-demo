"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell, Card } from "@/components/Shell";
import { exercises as initialExercises, type Exercise } from "@/lib/mock";

export default function WorkoutPage() {
  const router = useRouter();
  const [items, setItems] = useState<Exercise[]>(initialExercises);
  const [seconds, setSeconds] = useState(18 * 60 + 26);
  const [summary, setSummary] = useState(false);

  const completeCount = items.filter((item) => item.done).length;
  const volume = items.reduce((sum, item) => sum + item.sets * item.reps * item.weight, 0);
  const time = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  useEffect(() => {
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, []);

  function update(id: number, key: keyof Exercise, delta: number) {
    setItems((current) =>
      current.map((item) => {
        if (item.id !== id) return item;
        const next = Math.max(key === "weight" ? 0 : 1, Number(item[key]) + delta);
        return { ...item, [key]: next };
      }),
    );
  }

  return (
    <AppShell>
      <header className="sticky top-0 z-10 -mx-5 -mt-12 bg-ink/85 px-5 pb-4 pt-12 backdrop-blur-xl">
        <p className="text-white/55">训练详情</p>
        <div className="mt-1 flex items-center justify-between">
          <h1 className="text-3xl font-black">胸背日</h1>
          <div className="rounded-2xl bg-neon px-4 py-2 font-mono font-black text-black">{time}</div>
        </div>
      </header>

      <div className="mt-5 space-y-4">
        {items.map((item) => (
          <Card key={item.id} className={item.done ? "border-neon/35 bg-neon/[.08]" : ""}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-black">{item.name}</h2>
                <p className="mt-1 text-sm text-white/50">{item.sets} 组 · {item.reps} 次 · {item.weight}kg</p>
              </div>
              <button
                onClick={() => setItems((current) => current.map((row) => (row.id === item.id ? { ...row, done: !row.done } : row)))}
                className={`grid h-10 w-10 place-items-center rounded-2xl border ${item.done ? "border-neon bg-neon text-black" : "border-line bg-white/[.04] text-white/45"}`}
              >
                ✓
              </button>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              <Stepper label="组数" value={item.sets} onMinus={() => update(item.id, "sets", -1)} onPlus={() => update(item.id, "sets", 1)} />
              <Stepper label="次数" value={item.reps} onMinus={() => update(item.id, "reps", -1)} onPlus={() => update(item.id, "reps", 1)} />
              <Stepper label="重量" value={item.weight} onMinus={() => update(item.id, "weight", -2.5)} onPlus={() => update(item.id, "weight", 2.5)} />
            </div>
          </Card>
        ))}
      </div>

      <button onClick={() => setSummary(true)} className="neon-button mt-5 w-full rounded-3xl px-6 py-4 font-bold">完成训练</button>

      {summary && (
        <div className="absolute inset-0 z-40 grid place-items-end bg-black/65 px-4 pb-4 backdrop-blur-sm">
          <div className="w-full rounded-[2rem] bg-[#12191c] p-5">
            <h2 className="text-2xl font-black">训练总结</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Summary label="训练时长" value={time} />
              <Summary label="完成动作" value={`${completeCount}/6`} />
              <Summary label="训练容量" value={`${Math.round(volume / 1000)}k kg`} />
              <Summary label="消耗热量" value="386 kcal" />
            </div>
            <p className="mt-4 rounded-3xl bg-neon/10 p-4 text-sm text-neon">AI 评价：卧推容量稳定提升，背部动作完成度很好，下一次可以尝试增加一组划船。</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <button onClick={() => setSummary(false)} className="rounded-3xl bg-white/[.07] px-5 py-4 font-bold">继续修改</button>
              <button onClick={() => router.push("/workout-summary")} className="neon-button rounded-3xl px-5 py-4 font-bold">查看完整总结</button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}

function Stepper({ label, value, onMinus, onPlus }: { label: string; value: number; onMinus: () => void; onPlus: () => void }) {
  return (
    <div className="rounded-3xl bg-white/[.05] p-2 text-center">
      <p className="text-[11px] text-white/40">{label}</p>
      <div className="mt-2 flex items-center justify-between gap-1">
        <button onClick={onMinus} className="grid h-7 w-7 place-items-center rounded-full bg-white/[.08]">-</button>
        <strong className="text-sm">{value}</strong>
        <button onClick={onPlus} className="grid h-7 w-7 place-items-center rounded-full bg-neon text-black">+</button>
      </div>
    </div>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return <div className="rounded-3xl bg-white/[.06] p-4"><p className="text-xs text-white/45">{label}</p><p className="mt-1 text-xl font-black">{value}</p></div>;
}
