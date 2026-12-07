import { DIMENSION_LABELS } from "@/lib/constants";

type DimensionProps = {
  dimensionKey: string;
  score: number;
  comment: string;
};

function barColor(score: number): string {
  if (score <= 2) return "var(--color-danger)";
  if (score === 3) return "var(--color-warn)";
  return "var(--color-good)";
}

export function DimensionBar({ dimensionKey, score, comment }: DimensionProps) {
  const label =
    DIMENSION_LABELS[dimensionKey as keyof typeof DIMENSION_LABELS] ??
    dimensionKey;
  const clamped = Math.min(5, Math.max(1, score));
  const width = (clamped / 5) * 100;

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-medium text-ink">{label}</span>
        <span className="text-xs font-semibold tabular-nums text-ink-soft">
          {clamped}/5
        </span>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-line">
        <div
          className="h-full rounded-full"
          style={{
            width: `${width}%`,
            backgroundColor: barColor(clamped),
            transition: "width 650ms cubic-bezier(0.22,1,0.36,1)",
          }}
        />
      </div>
      <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{comment}</p>
    </div>
  );
}
