import { AppShell, Card, Pill } from "@/components/Shell";
import { dailyMinutes, progressDays, sixWeekCounts } from "@/lib/mock";

export default function ProgressPage() {
  return (
    <AppShell>
      <header>
        <p className="text-white/55">训练进度</p>
        <h1 className="mt-1 text-3xl font-black">六月表现</h1>
      </header>

      <Card className="mt-6 bg-[linear-gradient(145deg,rgba(184,255,44,.14),rgba(255,255,255,.03))]">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black">月度打卡日历</h2>
          <Pill>今日 12 日</Pill>
        </div>
        <div className="mt-5 grid grid-cols-7 gap-2">
          {["一", "二", "三", "四", "五", "六", "日"].map((day) => <span key={day} className="text-center text-xs text-white/35">{day}</span>)}
          {progressDays.map((day) => (
            <div
              key={day.day}
              className={`grid aspect-square place-items-center rounded-2xl text-sm font-bold ${
                day.state === "trained" ? "bg-neon text-black" : day.state === "today" ? "border border-neon text-neon" : "bg-white/[.05] text-white/38"
              }`}
            >
              {day.day}
            </div>
          ))}
        </div>
        <div className="mt-5 flex gap-3 text-xs text-white/55">
          <Legend className="bg-neon" label="已训练" />
          <Legend className="bg-white/[.08]" label="未训练" />
          <Legend className="border border-neon" label="今日" />
        </div>
      </Card>

      <section className="mt-5 grid grid-cols-2 gap-3">
        <Stat label="本周训练次数" value="3 次" />
        <Stat label="本周训练时长" value="156 分钟" />
        <Stat label="连续打卡天数" value="5 天" />
        <Stat label="历史最长连续" value="21 天" />
      </section>

      <Card className="mt-5">
        <h2 className="text-xl font-black">本周每日训练时长</h2>
        <div className="mt-6 flex h-40 items-end justify-between gap-2">
          {dailyMinutes.map((value, index) => (
            <div key={index} className="flex flex-1 flex-col items-center gap-2">
              <div className="flex h-32 w-full items-end rounded-full bg-white/[.04] p-1">
                <div className="w-full rounded-full bg-gradient-to-t from-neon to-mint" style={{ height: `${Math.max(8, value * 1.8)}%` }} />
              </div>
              <span className="text-xs text-white/45">{["一", "二", "三", "四", "五", "六", "日"][index]}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card className="mt-5">
        <h2 className="text-xl font-black">近 6 周训练次数趋势</h2>
        <svg className="mt-5 h-40 w-full overflow-visible" viewBox="0 0 320 150" role="img" aria-label="近 6 周训练次数趋势图">
          <defs>
            <linearGradient id="trend" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#b8ff2c" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#b8ff2c" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[30, 60, 90, 120].map((y) => <line key={y} x1="0" x2="320" y1={y} y2={y} stroke="rgba(255,255,255,.07)" />)}
          <path d="M 0 102 L 64 78 L 128 102 L 192 54 L 256 78 L 320 54 L 320 150 L 0 150 Z" fill="url(#trend)" />
          <polyline points="0,102 64,78 128,102 192,54 256,78 320,54" fill="none" stroke="#b8ff2c" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          {sixWeekCounts.map((value, index) => (
            <g key={index}>
              <circle cx={index * 64} cy={126 - value * 24} r="5" fill="#b8ff2c" />
              <text x={index * 64} y="146" textAnchor="middle" fill="rgba(255,255,255,.45)" fontSize="11">W{index + 1}</text>
            </g>
          ))}
        </svg>
      </Card>
    </AppShell>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return <div className="glass rounded-4xl p-4"><p className="text-xs text-white/45">{label}</p><p className="mt-2 text-2xl font-black">{value}</p></div>;
}

function Legend({ className, label }: { className: string; label: string }) {
  return <span className="inline-flex items-center gap-2"><i className={`h-3 w-3 rounded-full ${className}`} />{label}</span>;
}
