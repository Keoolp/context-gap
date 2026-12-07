"use client";

import { useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Eraser,
  Loader2,
  Sparkles,
  Wand2,
} from "lucide-react";
import { VariantCard } from "@/components/variant-card";
import { GENERATE_EXAMPLES, toGenerateRequest } from "@/lib/examples";
import { postJson } from "@/lib/client-api";
import {
  CHANNEL_HINTS,
  CHANNELS,
  TONES,
  VARIANT_IDS,
  VARIANT_LABELS,
  type Channel,
  type GenerateResponse,
  type Tone,
  type VariantId,
} from "@/lib/constants";
import { usePersistedState } from "@/lib/use-persisted-state";
import { cn } from "@/lib/utils";

type Example = (typeof GENERATE_EXAMPLES)[number];

const VARIANT_HINTS: Record<VariantId, string> = {
  emotional: "情绪连接与生活场景",
  conversion: "清晰卖点与行动理由",
  concise: "短句、易读、易记",
};

function emptyForm() {
  return {
    productName: "",
    productCategory: "",
    productFacts: "",
    targetAudience: "",
    channel: "通用广告" as Channel,
    tone: "亲切自然" as Tone,
    originalCopy: "",
    notes: "",
    variantTypes: [...VARIANT_IDS] as VariantId[],
  };
}

type FormState = ReturnType<typeof emptyForm>;

function mergeForm(raw: unknown, fallback: FormState): FormState {
  if (!raw || typeof raw !== "object") return fallback;
  const merged = { ...fallback, ...(raw as Partial<FormState>) };
  const valid = Array.isArray(merged.variantTypes)
    ? merged.variantTypes.filter(
        (id): id is VariantId =>
          typeof id === "string" && VARIANT_IDS.includes(id as VariantId),
      )
    : [];
  const unique = [...new Set(valid)];
  merged.variantTypes = unique.length ? unique : [...VARIANT_IDS];
  return merged;
}

export function GeneratePanel() {
  const [form, setForm] = usePersistedState<FormState>(
    "cg:generate-form",
    emptyForm,
    mergeForm,
  );
  const [activeExample, setActiveExample] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GenerateResponse | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function applyExample(example: Example) {
    setForm((prev) => ({
      ...toGenerateRequest(example),
      variantTypes: prev.variantTypes,
    }));
    setActiveExample(example.label);
    setError(null);
  }

  function toggleVariantType(id: VariantId) {
    setForm((prev) => {
      const selected = prev.variantTypes.includes(id);
      if (selected && prev.variantTypes.length === 1) return prev;
      return {
        ...prev,
        variantTypes: selected
          ? prev.variantTypes.filter((item) => item !== id)
          : VARIANT_IDS.filter(
              (item) => item === id || prev.variantTypes.includes(item),
            ),
      };
    });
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

    if (!form.productName.trim()) {
      setError("请填写产品名称。");
      return;
    }
    if (!form.productFacts.trim()) {
      setError("请填写核心卖点或产品事实，避免 AI 编造。");
      return;
    }
    if (!form.targetAudience.trim()) {
      setError("请填写目标受众。");
      return;
    }
    if (form.variantTypes.length === 0) {
      setError("请至少选择一种文案类型。");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await postJson<GenerateResponse>("/api/generate", form);
      setResult(data);
      window.setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    } catch (err) {
      setError(err instanceof Error ? err.message : "生成失败，请稍后重试。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="card p-5 sm:p-6" noValidate>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-ink text-white">
              <Wand2 className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-ink">生成英文广告语</h2>
              <p className="text-[11px] text-ink-faint">
                基于你提供的产品事实 · 不是逐字翻译
              </p>
            </div>
          </div>
          <button type="button" className="btn-ghost" onClick={handleClear}>
            <Eraser className="h-3.5 w-3.5" />
            清空
          </button>
        </div>

        <div className="mt-5">
          <p className="field-label">示例配置</p>
          <div className="flex flex-wrap gap-2">
            {GENERATE_EXAMPLES.map((example) => (
              <button
                key={example.label}
                type="button"
                onClick={() => applyExample(example)}
                className={`chip ${
                  activeExample === example.label
                    ? "border-accent bg-accent-soft text-accent-ink"
                    : ""
                }`}
              >
                {example.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-ink-faint">
            示例只填入表单，点击「生成文案」后仍会调用真实 AI。
          </p>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="g-productName" className="field-label">
              产品名称 <span className="text-danger">*</span>
            </label>
            <input
              id="g-productName"
              value={form.productName}
              onChange={(e) => update("productName", e.target.value)}
              maxLength={120}
              placeholder="例如：莓好酸奶杯"
              className="field-input"
            />
          </div>

          <div>
            <label htmlFor="g-targetAudience" className="field-label">
              目标受众 <span className="text-danger">*</span>
            </label>
            <input
              id="g-targetAudience"
              value={form.targetAudience}
              onChange={(e) => update("targetAudience", e.target.value)}
              maxLength={200}
              placeholder="例如：18–35 岁注重早餐的美国年轻人"
              className="field-input"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="g-productFacts" className="field-label">
              核心卖点 / 产品事实 <span className="text-danger">*</span>
            </label>
            <textarea
              id="g-productFacts"
              value={form.productFacts}
              onChange={(e) => update("productFacts", e.target.value)}
              rows={3}
              maxLength={1200}
              placeholder="只填写真实信息，例如：精选草莓，低温酸奶，每杯 200g，独立杯装。"
              className="field-input resize-none"
            />
            <p className="mt-1 text-[11px] text-ink-faint">
              AI 只会使用这里提供的事实，不会自行添加功效或优惠。
            </p>
          </div>

          <div>
            <label htmlFor="g-channel" className="field-label">
              投放渠道 <span className="text-danger">*</span>
            </label>
            <select
              id="g-channel"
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
            <label htmlFor="g-tone" className="field-label">
              品牌语气 <span className="text-danger">*</span>
            </label>
            <select
              id="g-tone"
              value={form.tone}
              onChange={(e) => update("tone", e.target.value as Tone)}
              className="field-input"
            >
              {TONES.map((tone) => (
                <option key={tone} value={tone}>
                  {tone}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="field-label">生成类型</span>
              <span className="rounded-full bg-paper px-2 py-0.5 text-[10px] font-medium text-ink-faint">
                默认全选 · 至少选一种
              </span>
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              {VARIANT_IDS.map((id) => {
                const active = form.variantTypes.includes(id);
                const locked = active && form.variantTypes.length === 1;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => toggleVariantType(id)}
                    disabled={locked}
                    aria-pressed={active}
                    title={locked ? "至少保留一种类型" : undefined}
                    className={cn(
                      "flex items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors",
                      active
                        ? "border-accent bg-accent-soft"
                        : "border-line bg-white hover:bg-paper",
                      locked && "cursor-not-allowed",
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded border",
                        active
                          ? "border-accent bg-accent text-white"
                          : "border-line bg-white text-transparent",
                      )}
                    >
                      <Check className="h-3 w-3" />
                    </span>
                    <span className="min-w-0">
                      <span
                        className={cn(
                          "block text-[13px] font-semibold",
                          active ? "text-accent-ink" : "text-ink",
                        )}
                      >
                        {VARIANT_LABELS[id]}
                      </span>
                      <span className="mt-0.5 block text-[11px] leading-relaxed text-ink-faint">
                        {VARIANT_HINTS[id]}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-ink-faint">
              只会生成你勾选的类型；勾选几个就生成几个，不再由 AI 猜测。
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-line bg-white p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[13px] font-semibold text-ink">可选信息</p>
            <span className="rounded-full bg-paper px-2 py-0.5 text-[10px] font-medium text-ink-faint">
              填写后参与生成
            </span>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-ink-faint">
            这些不是隐藏字段：留空不影响结果；填写后会一起发送给 AI。
          </p>

          <div className="mt-3 space-y-3">
            <div>
              <label htmlFor="g-productCategory" className="field-label">
                产品类别
              </label>
              <input
                id="g-productCategory"
                value={form.productCategory}
                onChange={(e) => update("productCategory", e.target.value)}
                maxLength={120}
                placeholder="例如：乳制品"
                className="field-input"
              />
            </div>
            <div>
              <label htmlFor="g-originalCopy" className="field-label">
                原始中文广告语 / 创意方向
              </label>
              <textarea
                id="g-originalCopy"
                value={form.originalCopy}
                onChange={(e) => update("originalCopy", e.target.value)}
                rows={2}
                maxLength={1000}
                placeholder="例如：莓好一天，从这一杯开始。"
                className="field-input resize-none"
              />
            </div>
            <div>
              <label htmlFor="g-notes" className="field-label">
                备注 / 额外要求
              </label>
              <textarea
                id="g-notes"
                value={form.notes}
                onChange={(e) => update("notes", e.target.value)}
                rows={2}
                maxLength={600}
                placeholder="例如：这是新品上市，突出真实草莓和早餐场景，语气轻松但不要夸张。"
                className="field-input resize-none"
              />
              <p className="mt-1 text-[11px] text-ink-faint">
                可以写投放目标、想强调或避免的表达，会作为参考影响生成。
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
              正在生成…
            </>
          ) : (
            <>
              生成 {form.variantTypes.length} 版文案
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      <div ref={resultRef} className="scroll-mt-6">
        {loading ? <GenerateSkeleton count={form.variantTypes.length} /> : null}
        {!loading && result ? <GenerateResult data={result} /> : null}
        {!loading && !result ? <GenerateEmpty /> : null}
      </div>
    </div>
  );
}

function GenerateEmpty() {
  return (
    <div className="card flex min-h-[200px] flex-col items-center justify-center p-8 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-2xl border border-line bg-white text-ink-faint">
        <Sparkles className="h-5 w-5" />
      </span>
      <h3 className="mt-4 text-sm font-semibold text-ink">
        广告文案会显示在这里
      </h3>
      <p className="mt-1.5 max-w-xs text-[13px] leading-relaxed text-ink-faint">
        每版都附中文回译、创作说明与投放前风险提示。可勾选情感型、转化型、简洁型中的任意几版。
      </p>
    </div>
  );
}

function GenerateSkeleton({ count }: { count: number }) {
  return (
    <div className="space-y-4 animate-fade-in">
      <div
        className={cn(
          "grid gap-4",
          count === 1 ? "max-w-md" : count === 2 ? "md:grid-cols-2" : "md:grid-cols-3",
        )}
      >
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="card space-y-3 p-5">
            <div className="skeleton h-5 w-20 rounded-full" />
            <div className="skeleton h-5 w-3/4" />
            <div className="skeleton h-3 w-full" />
            <div className="skeleton h-3 w-5/6" />
            <div className="skeleton h-20 w-full" />
            <div className="skeleton h-16 w-full" />
          </div>
        ))}
      </div>
      <p className="text-center text-[11px] text-ink-faint">
        正在调用 AI 创作，通常需要 8–25 秒。
      </p>
    </div>
  );
}

function GenerateResult({ data }: { data: GenerateResponse }) {
  const count = data.variants.length;
  return (
    <div className="space-y-4 animate-fade-up">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-ink">生成结果</h3>
        <span className="text-[11px] text-ink-faint">
          真实 AI 生成 · 使用前请人工复核
        </span>
      </div>
      <div
        className={cn(
          "grid gap-4",
          count === 1 ? "max-w-md" : count === 2 ? "md:grid-cols-2" : "md:grid-cols-3",
        )}
      >
        {data.variants.map((variant) => (
          <VariantCard key={variant.id} variant={variant} />
        ))}
      </div>
    </div>
  );
}
