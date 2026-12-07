"use client";

import { useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  ClipboardCheck,
  Eraser,
  Loader2,
  PenLine,
  ScanText,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { DimensionBar } from "@/components/dimension-bar";
import { IssueCard } from "@/components/issue-card";
import { ScoreRing } from "@/components/score-ring";
import { EVALUATE_EXAMPLES, toEvaluateRequest } from "@/lib/examples";
import { postJson } from "@/lib/client-api";
import {
  CHANNEL_HINTS,
  CHANNELS,
  VARIANT_LABELS,
  VERDICT_LABELS,
  type Channel,
  type EvaluateResponse,
} from "@/lib/constants";
import { usePersistedState } from "@/lib/use-persisted-state";

type Example = (typeof EVALUATE_EXAMPLES)[number];

const VERDICT_STYLE = {
  ready: {
    badge: "bg-good-soft text-good border-good/25",
    Icon: ShieldCheck,
  },
  revise: {
    badge: "bg-warn-soft text-warn border-warn/25",
    Icon: ShieldAlert,
  },
  avoid: {
    badge: "bg-danger-soft text-danger border-danger/25",
    Icon: AlertCircle,
  },
} as const;

function emptyForm() {
  return {
    adCopy: "",
    productName: "",
    productCategory: "",
    productFacts: "",
    channel: "通用广告" as Channel,
    notes: "",
  };
}

type FormState = ReturnType<typeof emptyForm>;

function mergeForm(raw: unknown, fallback: FormState): FormState {
  if (!raw || typeof raw !== "object") return fallback;
  return { ...fallback, ...(raw as Partial<FormState>) };
}

export function EvaluatePanel() {
  const [form, setForm] = usePersistedState<FormState>(
    "cg:evaluate-form",
    emptyForm,
    mergeForm,
  );
  const [activeExample, setActiveExample] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<EvaluateResponse | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function applyExample(example: Example) {
    setForm((prev) => ({
      ...toEvaluateRequest(example),
      notes: example.notes || prev.notes,
    }));
    setActiveExample(example.id);
    setError(null);
  }

  function handleClear() {
    setForm(emptyForm());
    setActiveExample(null);
    setError(null);
    setResult(null);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (loading) return;

    const adCopy = form.adCopy.trim();
    if (adCopy.length < 2) {
      setError("请先输入中文广告语。");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await postJson<EvaluateResponse>("/api/evaluate", {
        ...form,
        adCopy,
      });
      setResult(data);
      window.setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    } catch (err) {
      setError(err instanceof Error ? err.message : "评估失败，请稍后重试。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-start">
      {/* 左：输入 */}
      <form onSubmit={handleSubmit} className="card p-5 sm:p-6" noValidate>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-ink text-white">
              <ScanText className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-ink">评估一条中文广告语</h2>
              <p className="text-[11px] text-ink-faint">面向美国市场 · 整体评估</p>
            </div>
          </div>
          <button type="button" className="btn-ghost" onClick={handleClear}>
            <Eraser className="h-3.5 w-3.5" />
            清空
          </button>
        </div>

        <div className="mt-5">
          <label htmlFor="adCopy" className="field-label">
            广告语 <span className="text-danger">*</span>
          </label>
          <textarea
            id="adCopy"
            value={form.adCopy}
            onChange={(e) => update("adCopy", e.target.value)}
            rows={5}
            maxLength={1000}
            placeholder="例如：莓好一天，从这一杯开始。精选草莓，酸甜清爽，陪你开启元气满满的一天。"
            className="field-input resize-none leading-relaxed"
          />
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-ink-faint">
            <span>仅支持中文广告语</span>
            <span className="tabular-nums">{form.adCopy.length}/1000</span>
          </div>
        </div>

        <div className="mt-4">
          <p className="field-label">示例输入</p>
          <div className="flex flex-wrap gap-2">
            {EVALUATE_EXAMPLES.map((example) => (
              <button
                key={example.id}
                type="button"
                onClick={() => applyExample(example)}
                className={`chip ${
                  activeExample === example.id
                    ? "border-accent bg-accent-soft text-accent-ink"
                    : ""
                }`}
              >
                {example.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-ink-faint">
            示例只填入输入框，点击「开始评估」后仍会调用真实 AI。
          </p>
        </div>

        <div className="mt-5 rounded-xl border border-line bg-white p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[13px] font-semibold text-ink">可选信息</p>
            <span className="rounded-full bg-paper px-2 py-0.5 text-[10px] font-medium text-ink-faint">
              填写后参与评估
            </span>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-ink-faint">
            这些不是隐藏字段：留空不影响结果；填写后会一起发送给 AI，判断会更准确。
          </p>

          <div className="mt-3 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="productName" className="field-label">
                  产品名称
                </label>
                <input
                  id="productName"
                  value={form.productName}
                  onChange={(e) => update("productName", e.target.value)}
                  maxLength={120}
                  placeholder="例如：莓好酸奶杯"
                  className="field-input"
                />
              </div>
              <div>
                <label htmlFor="productCategory" className="field-label">
                  产品类别
                </label>
                <input
                  id="productCategory"
                  value={form.productCategory}
                  onChange={(e) => update("productCategory", e.target.value)}
                  maxLength={120}
                  placeholder="例如：乳制品"
                  className="field-input"
                />
              </div>
            </div>

            <div>
              <label htmlFor="productFacts" className="field-label">
                核心卖点 / 产品事实
              </label>
              <textarea
                id="productFacts"
                value={form.productFacts}
                onChange={(e) => update("productFacts", e.target.value)}
                rows={2}
                maxLength={1000}
                placeholder="例如：精选草莓，低温酸奶，每杯 200g"
                className="field-input resize-none"
              />
            </div>

            <div>
              <label htmlFor="channel" className="field-label">
                投放渠道
              </label>
              <select
                id="channel"
                value={form.channel}
                onChange={(e) => update("channel", e.target.value as Channel)}
                className="field-input"
              >
                {CHANNELS.map((channel) => (
                  <option key={channel} value={channel}>
                    {channel}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-[11px] leading-relaxed text-ink-faint">
                {CHANNEL_HINTS[form.channel]}
              </p>
            </div>

            <div>
              <label htmlFor="notes" className="field-label">
                备注 / 额外要求
              </label>
              <textarea
                id="notes"
                value={form.notes}
                onChange={(e) => update("notes", e.target.value)}
                rows={2}
                maxLength={600}
                placeholder="例如：这是新品上市，重点看有没有文化误读，语气别太夸张。"
                className="field-input resize-none"
              />
              <p className="mt-1 text-[11px] text-ink-faint">
                可以写使用场景、担心的问题或表达偏好，会作为参考影响评估。
              </p>
            </div>
          </div>
        </div>

        {error ? (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-danger/25 bg-danger-soft px-3.5 py-3 text-[13px] leading-relaxed text-danger"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </div>
        ) : null}

        <button type="submit" disabled={loading} className="btn-primary mt-5 w-full">
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              正在评估…
            </>
          ) : (
            <>
              开始评估
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      {/* 右：结果 */}
      <div ref={resultRef} className="scroll-mt-6">
        {loading ? <EvaluateSkeleton /> : null}
        {!loading && result ? <EvaluateResult data={result} /> : null}
        {!loading && !result ? <EvaluateEmpty /> : null}
      </div>
    </div>
  );
}

function EvaluateEmpty() {
  return (
    <div className="card flex min-h-[420px] flex-col items-center justify-center p-8 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-2xl border border-line bg-white text-ink-faint">
        <ClipboardCheck className="h-5 w-5" />
      </span>
      <h3 className="mt-4 text-sm font-semibold text-ink">评估结果会显示在这里</h3>
      <p className="mt-1.5 max-w-xs text-[13px] leading-relaxed text-ink-faint">
        输入或选择一条中文广告语，AI 会给出总分、五维评分、问题清单和三版英文改写。
      </p>
    </div>
  );
}

function EvaluateSkeleton() {
  return (
    <div className="card space-y-5 p-6 animate-fade-in">
      <div className="flex items-center gap-5">
        <div className="skeleton h-32 w-32 rounded-full" />
        <div className="flex-1 space-y-2">
          <div className="skeleton h-4 w-24" />
          <div className="skeleton h-3 w-full" />
          <div className="skeleton h-3 w-4/5" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="skeleton h-3 w-28" />
            <div className="skeleton h-2 w-full" />
            <div className="skeleton h-3 w-3/4" />
          </div>
        ))}
      </div>
      <div className="skeleton h-24 w-full" />
      <div className="grid gap-3 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="skeleton h-28 w-full" />
        ))}
      </div>
      <p className="text-center text-[11px] text-ink-faint">
        正在调用 AI 分析，通常需要 5–20 秒。
      </p>
    </div>
  );
}

function EvaluateResult({ data }: { data: EvaluateResponse }) {
  const verdict = VERDICT_STYLE[data.overall.verdict];
  const { Icon } = verdict;

  return (
    <div className="space-y-4 animate-fade-up">
      <section className="card p-5 sm:p-6">
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
          <ScoreRing score={data.overall.score} verdict={data.overall.verdict} />
          <div className="min-w-0 flex-1 text-center sm:text-left">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${verdict.badge}`}
            >
              <Icon className="h-3.5 w-3.5" />
              {VERDICT_LABELS[data.overall.verdict]}
            </span>
            <p className="mt-3 text-[15px] font-medium leading-relaxed text-ink text-balance">
              {data.overall.summary}
            </p>
            {data.needsHumanReview ? (
              <p className="mt-2 inline-flex items-center gap-1.5 text-[12px] text-warn">
                <ShieldAlert className="h-3.5 w-3.5" />
                投放前建议人工复核文化与合规风险
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <section className="card p-5 sm:p-6">
        <h3 className="mb-4 text-sm font-semibold text-ink">五维评分</h3>
        <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
          {data.dimensions.map((dimension) => (
            <DimensionBar
              key={dimension.key}
              dimensionKey={dimension.key}
              score={dimension.score}
              comment={dimension.comment}
            />
          ))}
        </div>
      </section>

      <section className="card p-5 sm:p-6">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-ink">问题清单</h3>
          <span className="text-[11px] text-ink-faint">
            {data.issues.length} 条
          </span>
        </div>
        {data.issues.length === 0 ? (
          <p className="rounded-xl border border-good/25 bg-good-soft px-3.5 py-3 text-[13px] text-good">
            未发现明显问题，仍建议在投放前做一次人工检查。
          </p>
        ) : (
          <div className="space-y-3">
            {data.issues.map((issue, index) => (
              <IssueCard key={index} issue={issue} />
            ))}
          </div>
        )}
      </section>

      <section className="card p-5 sm:p-6">
        <div className="mb-3 flex items-center gap-2">
          <PenLine className="h-4 w-4 text-accent" />
          <h3 className="text-sm font-semibold text-ink">三版英文改写</h3>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {data.rewrites.map((rewrite) => (
            <div
              key={rewrite.style}
              className="flex flex-col rounded-xl border border-line bg-white p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-accent-ink">
                  {VARIANT_LABELS[rewrite.style]}
                </span>
                <CopyButton text={rewrite.text} label="复制" />
              </div>
              <p className="mt-2 text-[15px] font-medium leading-snug text-ink">
                {rewrite.text}
              </p>
              <p className="mt-2 text-[12px] leading-relaxed text-ink-faint">
                {rewrite.note}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
