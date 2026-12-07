import { Sparkles, Target, Zap } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { VARIANT_LABELS, type GenerateResponse } from "@/lib/constants";

type Variant = GenerateResponse["variants"][number];

const VARIANT_META = {
  emotional: {
    Icon: Sparkles,
    accent: "text-accent-ink",
    chip: "bg-accent-soft text-accent-ink",
    ring: "hover:border-accent/40",
  },
  conversion: {
    Icon: Target,
    accent: "text-good",
    chip: "bg-good-soft text-good",
    ring: "hover:border-good/40",
  },
  concise: {
    Icon: Zap,
    accent: "text-warn",
    chip: "bg-warn-soft text-warn",
    ring: "hover:border-warn/40",
  },
} as const;

export function VariantCard({ variant }: { variant: Variant }) {
  const meta = VARIANT_META[variant.id];
  const { Icon } = meta;
  const copyText = `${variant.title}\n\n${variant.body}`;

  return (
    <article
      className={`card flex flex-col p-5 transition-colors ${meta.ring}`}
    >
      <header className="flex items-center justify-between gap-3">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${meta.chip}`}
        >
          <Icon className="h-3.5 w-3.5" />
          {VARIANT_LABELS[variant.id]}
        </span>
        <CopyButton text={copyText} label="复制文案" />
      </header>

      <h3 className="mt-4 text-lg font-semibold leading-snug tracking-tight text-ink">
        {variant.title}
      </h3>
      <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
        {variant.body}
      </p>

      <div className="my-4 divider" />

      <div className="space-y-3 text-[13px] leading-relaxed">
        <div>
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-faint">
            中文回译
          </p>
          <p className="text-ink-soft">{variant.translation}</p>
        </div>
        <div>
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-faint">
            创作说明
          </p>
          <p className="text-ink-soft">{variant.reason}</p>
        </div>
      </div>

      <div className="mt-auto pt-4">
        <div className="rounded-xl border border-line bg-[#fffdf6] p-3">
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-warn">
            投放前需确认
          </p>
          <p className="text-[12.5px] leading-relaxed text-ink-soft">
            {variant.riskNote}
          </p>
        </div>
      </div>
    </article>
  );
}
