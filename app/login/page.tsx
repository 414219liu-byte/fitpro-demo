"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/Icon";

export default function LoginPage() {
  const router = useRouter();
  const [sheet, setSheet] = useState<"注册账号" | "找回密码" | null>(null);

  return (
    <main className="app-scroll relative min-h-full bg-[radial-gradient(circle_at_50%_0%,rgba(184,255,44,.18),transparent_20rem),#070a0c] px-6 pt-16">
      <div className="mb-10">
        <div className="mb-5 grid h-16 w-16 place-items-center rounded-3xl bg-neon text-black">
          <Icon name="bolt" className="h-9 w-9" />
        </div>
        <h1 className="text-4xl font-black">欢迎回来</h1>
        <p className="mt-2 text-white/55">登录 FitFlow，继续你的训练节奏。</p>
      </div>

      <div className="space-y-4">
        <label className="block">
          <span className="mb-2 block text-sm text-white/55">手机号</span>
          <input className="w-full rounded-3xl border border-line bg-white/[.06] px-5 py-4 outline-none focus:border-neon" placeholder="请输入手机号" defaultValue="138 0000 2026" />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm text-white/55">密码</span>
          <input className="w-full rounded-3xl border border-line bg-white/[.06] px-5 py-4 outline-none focus:border-neon" placeholder="请输入密码" type="password" defaultValue="fitflow" />
        </label>
        <button onClick={() => router.push("/")} className="neon-button w-full rounded-3xl px-6 py-4 font-bold">登录</button>
      </div>

      <div className="mt-5 flex items-center justify-between text-sm text-white/60">
        <button onClick={() => setSheet("注册账号")}>注册账号</button>
        <button onClick={() => setSheet("找回密码")}>忘记密码</button>
      </div>

      <div className="mt-12">
        <p className="text-center text-sm text-white/35">其他登录方式</p>
        <div className="mt-4 grid grid-cols-3 gap-3">
          {["短信", "邮箱", "设备"].map((item) => (
            <button key={item} className="rounded-3xl border border-line bg-white/[.05] py-4 text-sm text-white/65">{item}</button>
          ))}
        </div>
      </div>

      {sheet && (
        <div className="absolute inset-0 z-40 flex items-end bg-black/60 px-4 pb-4 backdrop-blur-sm" onClick={() => setSheet(null)}>
          <div className="w-full rounded-[2rem] bg-[#12191c] p-5" onClick={(event) => event.stopPropagation()}>
            <div className="mb-5 h-1.5 w-12 rounded-full bg-white/20 mx-auto" />
            <h2 className="text-xl font-bold">{sheet}</h2>
            <p className="mt-2 text-sm text-white/55">{sheet === "注册账号" ? "输入手机号即可创建演示账号。" : "输入手机号后将展示验证码占位流程。"}</p>
            <input className="mt-5 w-full rounded-3xl border border-line bg-white/[.06] px-5 py-4 outline-none focus:border-neon" placeholder="手机号" />
            <button onClick={() => setSheet(null)} className="neon-button mt-4 w-full rounded-3xl px-6 py-4 font-bold">确认</button>
          </div>
        </div>
      )}
    </main>
  );
}
