import { AlertTriangle, CircleAlert, Info } from "lucide-react";
import type { EvaluateResponse } from "@/lib/constants";

type Issue = EvaluateResponse["issues"][number];

const SEVERITY = {
  high: {
    label: "高",
    Icon: AlertTriangle,
    className: "border-danger/25 bg-danger-soft",
    iconClass: "text-danger",
    badgeClass: "bg-danger text-white",
  },
  medium: {
    label: "中",
    Icon: CircleAlert,
    className: "border-warn/25 bg-warn-soft",
    iconClass: "text-warn",
    badgeClass: "bg-warn text-white",
  },
  low: {
    label: "低",
    Icon: Info,
    className: "border-line bg-white",
    iconClass: "text-ink-faint",
    badgeClass: "bg-line-strong text-ink",
  },
} as const;

export function IssueCard({ issue }: { issue: Issue }) {
  const config = SEVERITY[issue.severity];
  const { Icon } = config;

  return (
    <article className={`rounded-2xl border p-4 ${config.className}`}>
      <div className="flex items-start gap-3">
        <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${config.iconClass}`} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${config.badgeClass}`}
            >
              {config.label}风险
            </span>
            <span className="rounded-full border border-line-strong bg-white/70 px-2 py-0.5 text-[11px] font-medium text-ink-soft">
              {issue.type}
            </span>
            <span className="truncate text-[13px] font-medium text-ink">
              「{issue.quote}」
            </span>
          </div>

          <p className="mt-2 text-sm font-semibold leading-relaxed text-ink">
            {issue.problem}
          </p>
          <dl className="mt-2 space-y-1.5 text-[13px] leading-relaxed">
            <div className="flex gap-2">
              <dt className="shrink-0 font-medium text-ink-soft">为什么</dt>
              <dd className="text-ink-soft">{issue.why}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="shrink-0 font-medium text-ink-soft">怎么改</dt>
              <dd className="text-ink">{issue.fix}</dd>
            </div>
          </dl>
        </div>
      </div>
    </article>
  );
}
