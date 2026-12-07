"use client";

import { useState } from "react";
import { ScanText, Sparkles, Wand2 } from "lucide-react";
import { EvaluatePanel } from "@/components/evaluate-panel";
import { GeneratePanel } from "@/components/generate-panel";
import { cn } from "@/lib/utils";

type Tab = "evaluate" | "generate";

const TABS: Array<{
  id: Tab;
  label: string;
  hint: string;
  Icon: typeof ScanText;
}> = [
  {
    id: "evaluate",
    label: "评估广告语",
    hint: "给一条中文文案打分",
    Icon: ScanText,
  },
  {
    id: "generate",
    label: "生成广告语",
    hint: "按产品信息写三版",
    Icon: Wand2,
  },
];

export default function HomePage() {
  const [tab, setTab] = useState<Tab>("evaluate");

  return (
    <main className="relative min-h-screen overflow-hidden">
      {/* 背景装饰 */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px]"
        style={{
          background:
            "radial-gradient(900px 380px at 18% -10%, rgba(75,69,232,0.16), transparent 60%), radial-gradient(700px 320px at 92% 0%, rgba(216,243,107,0.35), transparent 60%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.35]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(20,20,26,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(20,20,26,0.035) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage:
            "radial-gradient(ellipse 80% 55% at 50% 0%, black 40%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 80% 55% at 50% 0%, black 40%, transparent 100%)",
        }}
      />

      <div className="relative mx-auto w-full max-w-6xl px-4 pb-14 sm:px-6">
        <header className="flex flex-wrap items-center justify-between gap-3 py-5">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink text-[15px] font-semibold text-white">
              语
            </span>
            <div className="leading-tight">
              <p className="text-[15px] font-semibold tracking-tight text-ink">
                Context Gap
              </p>
              <p className="text-[11px] text-ink-faint">语境差</p>
            </div>
          </div>
        </header>

        <section className="pb-8 pt-6 sm:pb-10 sm:pt-10">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/20 bg-accent-soft px-3 py-1 text-[11px] font-semibold tracking-wide text-accent-ink">
            <Sparkles className="h-3.5 w-3.5" />
            AI 跨文化广告本地化
          </span>

          <h1 className="mt-4 max-w-3xl text-[clamp(1.9rem,4.6vw,3.1rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-ink text-balance">
            让中文广告
            <br className="hidden sm:block" />
            在美国市场说对的话。
          </h1>

          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-ink-soft sm:text-base">
            评估一条中文广告语的整体表现，或根据产品事实生成三版可直接使用的英文文案。
            解释用中文，文案用美式英语，所有结果都提示需要人工复核的风险点。
          </p>

          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[12px] text-ink-faint">
            <span>整体评估 · 五维评分</span>
            <span className="hidden sm:inline">·</span>
            <span>三版英文改写</span>
            <span className="hidden sm:inline">·</span>
            <span>事实约束 · 不编造卖点</span>
          </div>
        </section>

        <nav
          aria-label="功能切换"
          className="mb-6 inline-flex w-full max-w-xl gap-1 rounded-2xl border border-line bg-white/80 p-1 backdrop-blur sm:w-auto"
        >
          {TABS.map(({ id, label, hint, Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                aria-pressed={active}
                className={cn(
                  "group flex flex-1 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left transition-all sm:flex-none sm:px-5",
                  active
                    ? "bg-ink text-white shadow-sm"
                    : "text-ink-soft hover:bg-paper",
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    active ? "text-lime" : "text-ink-faint",
                  )}
                />
                <span className="leading-tight">
                  <span className="block text-[13px] font-semibold">{label}</span>
                  <span
                    className={cn(
                      "block text-[10.5px]",
                      active ? "text-white/60" : "text-ink-faint",
                    )}
                  >
                    {hint}
                  </span>
                </span>
              </button>
            );
          })}
        </nav>

        <div className={tab === "evaluate" ? "animate-fade-in" : "hidden"}>
          <EvaluatePanel />
        </div>
        <div className={tab === "generate" ? "animate-fade-in" : "hidden"}>
          <GeneratePanel />
        </div>

        <footer className="mt-12 flex flex-col items-center justify-between gap-2 border-t border-line pt-6 text-[11px] text-ink-faint sm:flex-row">
          <p>语境差 Context Gap · 面向美国市场 · 结果需人工复核后投放</p>
          <p>
            AI 由 Qwen 提供 · 不替代法律与合规审查
          </p>
        </footer>
      </div>
    </main>
  );
}
