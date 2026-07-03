import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

type Page = "dashboard" | "create" | "records" | "detail" | "quality" | "analytics";
type Status = "已生成" | "待质检" | "质检通过" | "需优化";
type Platform = "小红书" | "抖音" | "视频号" | "微博";

type Task = {
  id: string;
  productName: string;
  audience: string;
  platform: Platform;
  sellingPoints: string;
  style: string;
  status: Status;
  createdAt: string;
  updatedAt: string;
  qualitySuggestion?: string;
  content: {
    title: string;
    body: string;
    videoScript: string;
    imagePrompt: string;
    commentReply: string;
  };
};

type Toast = { id: number; message: string; type: "success" | "info" | "warning" };

const STORAGE_KEY = "aigc_marketing_tasks_v1";
const todayKey = () => new Date().toISOString().slice(0, 10);

const seedTasks: Task[] = [
  makeTask({
    productName: "轻盈谷物代餐奶昔",
    audience: "一二线城市 25-35 岁控糖控卡女性",
    platform: "小红书",
    sellingPoints: "高蛋白、低糖、饱腹、3 分钟早餐",
    style: "专业种草",
    status: "质检通过",
    daysAgo: 0,
  }),
  makeTask({
    productName: "智能筋膜放松仪",
    audience: "经常健身和久坐办公人群",
    platform: "抖音",
    sellingPoints: "深层震动、便携静音、多档模式",
    style: "痛点转化",
    status: "待质检",
    daysAgo: 0,
  }),
  makeTask({
    productName: "胶原蛋白肽饮",
    audience: "关注皮肤状态的轻熟龄女性",
    platform: "视频号",
    sellingPoints: "小分子肽、0 蔗糖、独立条装",
    style: "温柔生活方式",
    status: "需优化",
    daysAgo: 1,
    qualitySuggestion: "标题利益点不够明确，建议增加场景和结果承诺。",
  }),
];

function makeTask(input: {
  productName: string;
  audience: string;
  platform: Platform;
  sellingPoints: string;
  style: string;
  status?: Status;
  daysAgo?: number;
  qualitySuggestion?: string;
}): Task {
  const date = new Date();
  date.setDate(date.getDate() - (input.daysAgo ?? 0));
  const stamp = date.toISOString();
  const random = Math.floor(1000 + Math.random() * 9000);
  const id = `TASK_AIGC_${date.toISOString().slice(0, 10).replaceAll("-", "")}${random}`;
  return {
    id,
    productName: input.productName,
    audience: input.audience,
    platform: input.platform,
    sellingPoints: input.sellingPoints,
    style: input.style,
    status: input.status ?? "已生成",
    createdAt: stamp,
    updatedAt: stamp,
    qualitySuggestion: input.qualitySuggestion,
    content: buildContent(input),
  };
}

function buildContent(input: Pick<Task, "productName" | "audience" | "platform" | "sellingPoints" | "style">) {
  return {
    title: `用了 7 天才敢说，${input.productName}真的适合${input.audience}`,
    body: `今天这条给正在找「${input.sellingPoints}」方案的朋友。\n\n${input.productName}的核心优势不是堆参数，而是把真实使用场景做轻：早上、通勤、办公室都能自然接入。用${input.style}的表达方式讲，它解决的是“想变好，但不想增加负担”的问题。\n\n适合人群：${input.audience}。\n推荐沟通重点：先讲痛点，再讲体验，最后用明确行动引导收藏/咨询。`,
    videoScript: `镜头 1：3 秒痛点开场，展示${input.audience}的典型场景。\n镜头 2：产品近景，突出${input.productName}。\n镜头 3：口播卖点：${input.sellingPoints}。\n镜头 4：真实使用前后对比。\n镜头 5：结尾 CTA：评论区领取专属方案。`,
    imagePrompt: `高端商业摄影，主体为${input.productName}，背景呈现${input.platform}平台常见生活方式场景，突出${input.sellingPoints}，自然光，干净构图，真实质感，适合营销封面。`,
    commentReply: `可以先告诉我你的使用场景，我帮你按「${input.productName} + ${input.sellingPoints}」整理一版更适合你的方案。`,
  };
}

function App() {
  const [tasks, setTasks] = usePersistentTasks();
  const [page, setPage] = useState<Page>("dashboard");
  const [activeTaskId, setActiveTaskId] = useState(tasks[0]?.id ?? "");
  const [toasts, setToasts] = useState<Toast[]>([]);

  const activeTask = tasks.find((task) => task.id === activeTaskId) ?? tasks[0];
  const notify = (message: string, type: Toast["type"] = "success") => {
    const id = Date.now();
    setToasts((items) => [...items, { id, message, type }]);
    window.setTimeout(() => setToasts((items) => items.filter((item) => item.id !== id)), 2600);
  };
  const updateTask = (id: string, patch: Partial<Task>) => {
    setTasks((items) =>
      items.map((item) =>
        item.id === id ? { ...item, ...patch, updatedAt: new Date().toISOString() } : item,
      ),
    );
  };
  const createTask = (task: Task) => {
    setTasks((items) => [task, ...items]);
    setActiveTaskId(task.id);
    setPage("detail");
    notify("生成成功");
  };

  return (
    <div className="flex min-h-screen text-slate-900">
      <Sidebar page={page} onNavigate={setPage} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onNotify={notify} />
        <main className="smooth-scroll flex-1 overflow-auto px-8 py-7">
          {page === "dashboard" && <Dashboard tasks={tasks} onNavigate={setPage} onPickTask={(id) => { setActiveTaskId(id); setPage("detail"); }} />}
          {page === "create" && <CreatePage onCreate={createTask} onNotify={notify} />}
          {page === "records" && <RecordsPage tasks={tasks} onPickTask={(id) => { setActiveTaskId(id); setPage("detail"); }} onNotify={notify} />}
          {page === "detail" && <DetailPage task={activeTask} onNavigate={setPage} onSubmitQuality={(id) => { updateTask(id, { status: "待质检" }); notify("已提交质检"); }} onNotify={notify} />}
          {page === "quality" && <QualityPage tasks={tasks} onPickTask={(id) => { setActiveTaskId(id); setPage("detail"); }} onApprove={(id) => { updateTask(id, { status: "质检通过", qualitySuggestion: undefined }); notify("质检已通过"); }} onReject={(id, suggestion) => { updateTask(id, { status: "需优化", qualitySuggestion: suggestion }); notify("已标记为需优化", "warning"); }} />}
          {page === "analytics" && <AnalyticsPage tasks={tasks} />}
        </main>
      </div>
      <ToastStack items={toasts} />
    </div>
  );
}

function usePersistentTasks() {
  const [tasks, setTasksState] = useState<Task[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw) as Task[];
    } catch {
      // Ignore malformed storage and reseed below.
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seedTasks));
    return seedTasks;
  });

  const setTasks: React.Dispatch<React.SetStateAction<Task[]>> = (value) => {
    setTasksState((current) => {
      const next = typeof value === "function" ? (value as (prev: Task[]) => Task[])(current) : value;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  return [tasks, setTasks] as const;
}

function Sidebar({ page, onNavigate }: { page: Page; onNavigate: (page: Page) => void }) {
  const items: { page: Page; label: string; icon: string }[] = [
    { page: "dashboard", label: "工作台", icon: "grid" },
    { page: "create", label: "内容生产", icon: "spark" },
    { page: "records", label: "任务记录", icon: "list" },
    { page: "quality", label: "内容质检", icon: "shield" },
    { page: "analytics", label: "数据看板", icon: "chart" },
  ];
  return (
    <aside className="w-72 border-r border-slate-200 bg-slate-950 px-5 py-6 text-white">
      <div className="flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-blue-500 font-black">AI</div>
        <div>
          <div className="text-lg font-black">AIGC 营销中台</div>
          <div className="text-xs text-slate-400">Content Ops Console</div>
        </div>
      </div>
      <nav className="mt-9 space-y-2">
        {items.map((item) => (
          <button
            key={item.page}
            onClick={() => onNavigate(item.page)}
            className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-semibold transition ${
              page === item.page ? "bg-blue-600 text-white shadow-lg shadow-blue-950/30" : "text-slate-300 hover:bg-white/8 hover:text-white"
            }`}
          >
            <Icon name={item.icon} />
            {item.label}
          </button>
        ))}
      </nav>
      <div className="mt-10 rounded-3xl border border-white/10 bg-white/[0.04] p-4">
        <div className="text-sm font-bold">演示环境</div>
        <p className="mt-2 text-xs leading-5 text-slate-400">数据存储在浏览器 localStorage，可刷新验证任务状态和统计结果。</p>
      </div>
    </aside>
  );
}

function Topbar({ onNotify }: { onNotify: (message: string, type?: Toast["type"]) => void }) {
  return (
    <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white/80 px-8 backdrop-blur-xl">
      <div>
        <div className="text-sm text-slate-500">企业后台原型</div>
        <h1 className="text-xl font-black">AIGC 营销内容生产中台</h1>
      </div>
      <div className="flex items-center gap-3">
        <button onClick={() => onNotify("已刷新工作流状态", "info")} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold hover:bg-slate-50">刷新</button>
        <button onClick={() => onNotify("演示报告已加入导出队列", "info")} className="rounded-xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800">导出演示报告</button>
        <div className="grid h-10 w-10 place-items-center rounded-full bg-blue-100 text-sm font-black text-blue-700">PM</div>
      </div>
    </header>
  );
}

function Dashboard({ tasks, onNavigate, onPickTask }: { tasks: Task[]; onNavigate: (page: Page) => void; onPickTask: (id: string) => void }) {
  const stats = getStats(tasks);
  return (
    <div className="space-y-7">
      <SectionHeader title="工作台 Dashboard" desc="实时查看内容生产、质检和平台投放任务的运营概览。" action={<button onClick={() => onNavigate("create")} className="primary-btn">新建内容任务</button>} />
      <div className="grid grid-cols-4 gap-5">
        <Metric title="今日生成数" value={stats.todayGenerated} tone="blue" />
        <Metric title="待质检数" value={stats.pendingQuality} tone="amber" />
        <Metric title="总任务数" value={stats.total} tone="slate" />
        <Metric title="质检通过数" value={stats.approved} tone="green" />
      </div>
      <div className="grid grid-cols-[1.2fr_.8fr] gap-6">
        <Panel title="最近任务">
          <TaskTable tasks={tasks.slice(0, 6)} onPickTask={onPickTask} compact />
        </Panel>
        <Panel title="快捷操作">
          <div className="grid gap-3">
            <QuickAction title="生成营销内容" desc="填写商品与人群信息，一键生成多平台素材。" onClick={() => onNavigate("create")} />
            <QuickAction title="进入质检队列" desc="处理待质检任务，通过或退回优化。" onClick={() => onNavigate("quality")} />
            <QuickAction title="查看数据看板" desc="按平台和内容类型分析产能。" onClick={() => onNavigate("analytics")} />
          </div>
        </Panel>
      </div>
    </div>
  );
}

function CreatePage({ onCreate, onNotify }: { onCreate: (task: Task) => void; onNotify: (message: string, type?: Toast["type"]) => void }) {
  const [form, setForm] = useState({
    productName: "轻盈谷物代餐奶昔",
    audience: "一二线城市 25-35 岁控糖控卡女性",
    platform: "小红书" as Platform,
    sellingPoints: "高蛋白、低糖、饱腹、3 分钟早餐",
    style: "专业种草",
  });
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!loading) return;
    setProgress(8);
    const timer = window.setInterval(() => setProgress((value) => Math.min(value + 14, 92)), 220);
    const done = window.setTimeout(() => {
      window.clearInterval(timer);
      setProgress(100);
      const task = makeTask(form);
      onCreate(task);
      setLoading(false);
    }, 2000);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(done);
    };
  }, [loading]);

  const update = (key: keyof typeof form, value: string) => setForm((data) => ({ ...data, [key]: value }));
  const submit = () => {
    if (!form.productName.trim() || !form.audience.trim() || !form.sellingPoints.trim()) {
      onNotify("请补全产品名称、目标人群和卖点", "warning");
      return;
    }
    setLoading(true);
  };

  return (
    <div className="space-y-7">
      <SectionHeader title="内容生产页" desc="填写营销 brief，模拟 AIGC 自动生成小红书、抖音、图片提示词和评论话术。" />
      <div className="grid grid-cols-[.92fr_1.08fr] gap-6">
        <Panel title="营销 Brief">
          <div className="grid gap-4">
            <Field label="产品名称" value={form.productName} onChange={(value) => update("productName", value)} />
            <Field label="目标人群" value={form.audience} onChange={(value) => update("audience", value)} />
            <label className="grid gap-2 text-sm font-semibold text-slate-700">
              平台
              <select value={form.platform} onChange={(event) => update("platform", event.target.value)} className="input">
                {(["小红书", "抖音", "视频号", "微博"] as Platform[]).map((platform) => <option key={platform}>{platform}</option>)}
              </select>
            </label>
            <Field label="核心卖点" value={form.sellingPoints} onChange={(value) => update("sellingPoints", value)} multiline />
            <Field label="内容风格" value={form.style} onChange={(value) => update("style", value)} />
            <button disabled={loading} onClick={submit} className="primary-btn mt-2 disabled:cursor-not-allowed disabled:opacity-60">
              {loading ? "生成中..." : "生成内容"}
            </button>
            {loading && (
              <div className="rounded-2xl bg-blue-50 p-4">
                <div className="flex justify-between text-sm font-semibold text-blue-700"><span>正在编排多平台内容</span><span>{progress}%</span></div>
                <div className="mt-3 h-3 overflow-hidden rounded-full bg-blue-100">
                  <div className="h-full rounded-full bg-blue-600 transition-all duration-200" style={{ width: `${progress}%` }} />
                </div>
              </div>
            )}
          </div>
        </Panel>
        <Panel title="生成结果预览">
          <GeneratedPreview form={form} />
        </Panel>
      </div>
    </div>
  );
}

function RecordsPage({ tasks, onPickTask, onNotify }: { tasks: Task[]; onPickTask: (id: string) => void; onNotify: (message: string, type?: Toast["type"]) => void }) {
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState<"全部" | Status>("全部");
  const [createdRange, setCreatedRange] = useState<"全部时间" | "今天" | "近7天" | "近30天" | "本月">("全部时间");
  const filtered = tasks.filter((task) => {
    const matchKeyword = `${task.id}${task.productName}${task.platform}`.toLowerCase().includes(keyword.toLowerCase());
    const matchStatus = status === "全部" || task.status === status;
    const matchCreatedAt = matchesCreatedRange(task.createdAt, createdRange);
    return matchKeyword && matchStatus && matchCreatedAt;
  });
  return (
    <div className="space-y-7">
      <SectionHeader title="任务记录列表页" desc="查看所有 AIGC 内容生产任务，点击任意行进入详情。" />
      <Panel title="任务列表">
        <div className="mb-5 flex items-center gap-3">
          <input value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="搜索任务编号 / 产品 / 平台" className="input max-w-md" />
          <select value={status} onChange={(event) => setStatus(event.target.value as "全部" | Status)} className="input max-w-44">
            {["全部", "已生成", "待质检", "质检通过", "需优化"].map((item) => <option key={item}>{item}</option>)}
          </select>
          <select value={createdRange} onChange={(event) => setCreatedRange(event.target.value as typeof createdRange)} className="input max-w-44">
            {["全部时间", "今天", "近7天", "近30天", "本月"].map((item) => <option key={item}>{item}</option>)}
          </select>
          <button onClick={() => onNotify("筛选条件已应用", "info")} className="secondary-btn">应用筛选</button>
        </div>
        <TaskTable tasks={filtered} onPickTask={onPickTask} />
      </Panel>
    </div>
  );
}

function matchesCreatedRange(value: string, range: "全部时间" | "今天" | "近7天" | "近30天" | "本月") {
  if (range === "全部时间") return true;

  const createdAt = new Date(value);
  const now = new Date();
  const createdDate = createdAt.toISOString().slice(0, 10);
  const today = now.toISOString().slice(0, 10);

  if (range === "今天") return createdDate === today;
  if (range === "本月") return createdAt.getFullYear() === now.getFullYear() && createdAt.getMonth() === now.getMonth();

  const days = range === "近7天" ? 7 : 30;
  const start = new Date(now);
  start.setDate(now.getDate() - days + 1);
  start.setHours(0, 0, 0, 0);

  return createdAt >= start && createdAt <= now;
}

function DetailPage({ task, onNavigate, onSubmitQuality, onNotify }: { task?: Task; onNavigate: (page: Page) => void; onSubmitQuality: (id: string) => void; onNotify: (message: string, type?: Toast["type"]) => void }) {
  if (!task) return <Empty title="暂无任务" desc="请先在内容生产页生成一条任务。" action={<button onClick={() => onNavigate("create")} className="primary-btn">去生成内容</button>} />;

  const copyAllContent = async () => {
    try {
      await navigator.clipboard.writeText(formatTaskExportText(task));
      onNotify("已复制全部内容");
    } catch {
      onNotify("复制失败，请手动复制", "warning");
    }
  };

  const exportTxt = () => {
    const blob = new Blob([formatTaskExportText(task)], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const safeProductName = task.productName.replace(/[\\/:*?"<>|]/g, "_");

    link.href = url;
    link.download = `${task.id}_${safeProductName}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    onNotify("TXT 文件已导出");
  };

  return (
    <div className="space-y-7">
      <SectionHeader
        title="任务详情页"
        desc={task.id}
        action={
          <div className="flex gap-3">
            <button onClick={copyAllContent} className="primary-btn">批量复制全部内容</button>
            <button onClick={exportTxt} className="secondary-btn">导出 TXT</button>
            <button onClick={() => onNavigate("records")} className="secondary-btn">返回列表</button>
          </div>
        }
      />
      <div className="grid grid-cols-[.75fr_1.25fr] gap-6">
        <Panel title="任务信息">
          <Info label="产品名称" value={task.productName} />
          <Info label="目标人群" value={task.audience} />
          <Info label="平台" value={task.platform} />
          <Info label="内容风格" value={task.style} />
          <Info label="状态" value={<StatusBadge status={task.status} />} />
          {task.qualitySuggestion && <Info label="优化建议" value={task.qualitySuggestion} />}
          <button
            onClick={() => {
              if (task.status === "已生成") onSubmitQuality(task.id);
              else onNotify(`当前状态为「${task.status}」，无需重复提交质检`, "info");
            }}
            className="primary-btn mt-5 w-full"
          >
            提交质检
          </button>
        </Panel>
        <Panel title="自动生成内容">
          <ContentBlocks task={task} onNotify={onNotify} />
        </Panel>
      </div>
    </div>
  );
}

function formatTaskExportText(task: Task) {
  return [
    "【任务编号】",
    task.id,
    "",
    "【产品名称】",
    task.productName,
    "",
    "【小红书标题】",
    task.content.title,
    "",
    "【小红书正文】",
    task.content.body,
    "",
    "【抖音短视频脚本】",
    task.content.videoScript,
    "",
    "【图片提示词】",
    task.content.imagePrompt,
    "",
    "【评论区互动话术】",
    task.content.commentReply,
  ].join("\n");
}

function QualityPage({ tasks, onPickTask, onApprove, onReject }: { tasks: Task[]; onPickTask: (id: string) => void; onApprove: (id: string) => void; onReject: (id: string, suggestion: string) => void }) {
  const [rejecting, setRejecting] = useState<Task | null>(null);
  const [suggestion, setSuggestion] = useState("建议强化标题利益点，并补充更明确的使用场景。");
  const queue = tasks.filter((task) => task.status === "待质检" || task.status === "需优化");
  return (
    <div className="space-y-7">
      <SectionHeader title="内容质检页" desc="对待质检内容进行审核，通过后进入可投放状态，不通过则填写优化建议。" />
      <Panel title="质检队列">
        {queue.length === 0 ? (
          <Empty title="当前没有待质检任务" desc="从任务详情提交质检后会出现在这里。" />
        ) : (
          <div className="grid gap-4">
            {queue.map((task) => (
              <div key={task.id} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-5">
                  <div>
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-black">{task.productName}</h3>
                      <StatusBadge status={task.status} />
                    </div>
                    <p className="mt-2 text-sm text-slate-500">{task.id} · {task.platform} · {formatTime(task.createdAt)}</p>
                    <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600">{task.content.body}</p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button onClick={() => onPickTask(task.id)} className="secondary-btn">查看详情</button>
                    <button onClick={() => onApprove(task.id)} className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700">通过</button>
                    <button onClick={() => { setRejecting(task); setSuggestion(task.qualitySuggestion || "建议强化标题利益点，并补充更明确的使用场景。"); }} className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-bold text-white hover:bg-rose-700">不通过</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>
      {rejecting && (
        <Modal title="填写优化建议" onClose={() => setRejecting(null)}>
          <textarea value={suggestion} onChange={(event) => setSuggestion(event.target.value)} className="input min-h-32" />
          <div className="mt-5 flex justify-end gap-3">
            <button onClick={() => setRejecting(null)} className="secondary-btn">取消</button>
            <button onClick={() => { onReject(rejecting.id, suggestion.trim() || "请优化内容表达和卖点呈现。"); setRejecting(null); }} className="primary-btn">确认不通过</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function AnalyticsPage({ tasks }: { tasks: Task[] }) {
  const stats = getStats(tasks);
  const platformData = countBy(tasks, "platform");
  const typeData = [
    ["小红书标题", tasks.length],
    ["小红书正文", tasks.length],
    ["抖音短视频脚本", tasks.length],
    ["图片提示词", tasks.length],
    ["评论区互动话术", tasks.length],
  ] as [string, number][];
  return (
    <div className="space-y-7">
      <SectionHeader title="数据看板页" desc="所有指标均从 localStorage 任务数据动态计算。" />
      <div className="grid grid-cols-4 gap-5">
        <Metric title="总任务数" value={stats.total} tone="slate" />
        <Metric title="质检通过数" value={stats.approved} tone="green" />
        <Metric title="质检不通过数" value={stats.rejected} tone="rose" />
        <Metric title="今日生成数" value={stats.todayGenerated} tone="blue" />
      </div>
      <div className="grid grid-cols-2 gap-6">
        <Panel title="平台分布">
          <BarList data={platformData} />
        </Panel>
        <Panel title="内容类型分布">
          <BarList data={typeData} />
        </Panel>
      </div>
    </div>
  );
}

function TaskTable({ tasks, onPickTask, compact = false }: { tasks: Task[]; onPickTask: (id: string) => void; compact?: boolean }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200">
      <table className="w-full border-collapse bg-white text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-3">任务编号</th>
            <th className="px-4 py-3">产品</th>
            <th className="px-4 py-3">平台</th>
            <th className="px-4 py-3">状态</th>
            {!compact && <th className="px-4 py-3">创建时间</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {tasks.map((task) => (
            <tr key={task.id} onClick={() => onPickTask(task.id)} className="cursor-pointer transition hover:bg-blue-50/70">
              <td className="px-4 py-4 font-semibold text-blue-700">{task.id}</td>
              <td className="px-4 py-4 font-medium">{task.productName}</td>
              <td className="px-4 py-4">{task.platform}</td>
              <td className="px-4 py-4"><StatusBadge status={task.status} /></td>
              {!compact && <td className="px-4 py-4 text-slate-500">{formatTime(task.createdAt)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function GeneratedPreview({ form }: { form: Pick<Task, "productName" | "audience" | "platform" | "sellingPoints" | "style"> }) {
  const content = buildContent(form);
  return (
    <div className="grid gap-4">
      <PreviewItem title="小红书标题" text={content.title} />
      <PreviewItem title="小红书正文" text={content.body} />
      <PreviewItem title="抖音短视频脚本" text={content.videoScript} />
      <PreviewItem title="图片提示词" text={content.imagePrompt} />
      <PreviewItem title="评论区互动话术" text={content.commentReply} />
    </div>
  );
}

function ContentBlocks({ task, onNotify }: { task: Task; onNotify: (message: string, type?: Toast["type"]) => void }) {
  const blocks = [
    ["小红书标题", task.content.title],
    ["小红书正文", task.content.body],
    ["抖音短视频脚本", task.content.videoScript],
    ["图片提示词", task.content.imagePrompt],
    ["评论区互动话术", task.content.commentReply],
  ];
  return (
    <div className="grid gap-4">
      {blocks.map(([title, text]) => (
        <div key={title} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold">{title}</h3>
            <button onClick={() => { navigator.clipboard?.writeText(text); onNotify(`${title}已复制`, "info"); }} className="text-sm font-bold text-blue-700">复制</button>
          </div>
          <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-600">{text}</p>
        </div>
      ))}
    </div>
  );
}

function Metric({ title, value, tone }: { title: string; value: number; tone: "blue" | "amber" | "green" | "slate" | "rose" }) {
  const color = {
    blue: "bg-blue-50 text-blue-700",
    amber: "bg-amber-50 text-amber-700",
    green: "bg-emerald-50 text-emerald-700",
    slate: "bg-slate-100 text-slate-800",
    rose: "bg-rose-50 text-rose-700",
  }[tone];
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-soft">
      <div className={`inline-flex rounded-xl px-3 py-1 text-xs font-bold ${color}`}>{title}</div>
      <div className="mt-5 text-4xl font-black">{value}</div>
      <div className="mt-2 text-sm text-slate-500">实时同步 localStorage</div>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft">
      <h2 className="mb-5 text-lg font-black">{title}</h2>
      {children}
    </section>
  );
}

function SectionHeader({ title, desc, action }: { title: string; desc: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-6">
      <div>
        <h2 className="text-3xl font-black tracking-tight">{title}</h2>
        <p className="mt-2 text-slate-500">{desc}</p>
      </div>
      {action}
    </div>
  );
}

function Field({ label, value, onChange, multiline = false }: { label: string; value: string; onChange: (value: string) => void; multiline?: boolean }) {
  return (
    <label className="grid gap-2 text-sm font-semibold text-slate-700">
      {label}
      {multiline ? (
        <textarea value={value} onChange={(event) => onChange(event.target.value)} className="input min-h-24" />
      ) : (
        <input value={value} onChange={(event) => onChange(event.target.value)} className="input" />
      )}
    </label>
  );
}

function PreviewItem({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <div className="text-sm font-black text-slate-700">{title}</div>
      <p className="mt-2 line-clamp-3 whitespace-pre-line text-sm leading-6 text-slate-600">{text}</p>
    </div>
  );
}

function QuickAction({ title, desc, onClick }: { title: string; desc: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left transition hover:border-blue-200 hover:bg-blue-50">
      <div className="font-bold">{title}</div>
      <p className="mt-1 text-sm text-slate-500">{desc}</p>
    </button>
  );
}

function Info({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="border-b border-slate-100 py-3 last:border-b-0">
      <div className="text-xs font-bold uppercase tracking-wide text-slate-400">{label}</div>
      <div className="mt-1 text-sm font-semibold leading-6 text-slate-700">{value}</div>
    </div>
  );
}

function StatusBadge({ status }: { status: Status }) {
  const cls = {
    已生成: "bg-blue-50 text-blue-700 ring-blue-100",
    待质检: "bg-amber-50 text-amber-700 ring-amber-100",
    质检通过: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    需优化: "bg-rose-50 text-rose-700 ring-rose-100",
  }[status];
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-black ring-1 ${cls}`}>{status}</span>;
}

function BarList({ data }: { data: [string, number][] }) {
  const max = Math.max(...data.map(([, value]) => value), 1);
  return (
    <div className="space-y-4">
      {data.map(([label, value]) => (
        <div key={label}>
          <div className="mb-2 flex justify-between text-sm font-semibold"><span>{label}</span><span>{value}</span></div>
          <div className="h-3 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-blue-600" style={{ width: `${(value / max) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function Empty({ title, desc, action }: { title: string; desc: string; action?: React.ReactNode }) {
  return (
    <div className="grid min-h-80 place-items-center rounded-3xl border border-dashed border-slate-300 bg-white">
      <div className="text-center">
        <div className="text-xl font-black">{title}</div>
        <p className="mt-2 text-slate-500">{desc}</p>
        {action && <div className="mt-5">{action}</div>}
      </div>
    </div>
  );
}

function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-slate-950/40 p-6 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl" onClick={(event) => event.stopPropagation()}>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-black">{title}</h2>
          <button onClick={onClose} className="rounded-xl px-3 py-2 text-sm font-bold text-slate-500 hover:bg-slate-100">关闭</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function ToastStack({ items }: { items: Toast[] }) {
  return (
    <div className="fixed right-6 top-6 z-50 grid gap-3">
      {items.map((item) => (
        <div key={item.id} className={`rounded-2xl px-5 py-4 text-sm font-bold text-white shadow-2xl ${item.type === "warning" ? "bg-amber-600" : item.type === "info" ? "bg-slate-900" : "bg-emerald-600"}`}>
          {item.message}
        </div>
      ))}
    </div>
  );
}

function Icon({ name }: { name: string }) {
  const path: Record<string, React.ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></>,
    spark: <><path d="m12 2 1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9L12 2Z" /><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" /></>,
    list: <><path d="M8 6h13M8 12h13M8 18h13" /><path d="M3 6h.01M3 12h.01M3 18h.01" /></>,
    shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />,
    chart: <><path d="M4 19V5" /><path d="M4 19h16" /><path d="M8 16v-5M12 16V8M16 16v-9" /></>,
  };
  return <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{path[name]}</svg>;
}

function getStats(tasks: Task[]) {
  return {
    total: tasks.length,
    todayGenerated: tasks.filter((task) => task.createdAt.slice(0, 10) === todayKey()).length,
    pendingQuality: tasks.filter((task) => task.status === "已生成" || task.status === "待质检").length,
    approved: tasks.filter((task) => task.status === "质检通过").length,
    rejected: tasks.filter((task) => task.status === "需优化").length,
  };
}

function countBy(tasks: Task[], key: "platform"): [string, number][] {
  const map = new Map<string, number>();
  tasks.forEach((task) => map.set(task[key], (map.get(task[key]) ?? 0) + 1));
  return Array.from(map.entries());
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat("zh-CN", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(value));
}

createRoot(document.getElementById("root")!).render(<App />);
